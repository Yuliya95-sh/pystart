/* =========================================================
   Easy Python — ИИ-разбор решений в журнале учителя.
   Разборы делает Claude Haiku 5.5 ночью, пакетом (см. teacher/supabase_ai.sql
   и teacher/ai-review/index.ts). Здесь — только показ и отправка условий задач.
   Общий файл для основного сайта и PRO.
   ========================================================= */
(function () {
  "use strict";
  const sb = () => (window.EP_CONFIG || {}).supabase;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const when = (d) => { const t = new Date(d); return isNaN(t) ? "" : t.toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); };

  async function rpc(fn, p) {
    const s = sb();
    if (!s || !s.url || !s.key) return { ok: false, error: "база не подключена" };
    const r = await fetch(`${s.url.replace(/\/$/, "")}/rest/v1/rpc/${fn}?apikey=${encodeURIComponent(s.key)}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ p }), cache: "no-store",
    });
    const j = await r.json().catch(() => null);
    if (j && j.ok === undefined && (j.message || j.code)) return { ok: false, error: j.message || j.code };
    return j || { ok: false, error: `HTTP ${r.status}` };
  }

  // условия задач курса → в базу (один раз, пока курс не изменится)
  let synced = null;
  function hash(str) { let a = 5381, b = 52711; for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); a = (a * 33) ^ c; b = (b * 33) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + str.length.toString(36); }
  function syncTasks(C, auth) {
    if (synced) return synced;
    synced = (async () => {
      const tasks = [];
      (C.modules || []).forEach((m) => (m.tasks || []).forEach((t) => {
        if (!t || !t.id) return;
        tasks.push({ k: m.id + "." + t.id, t: t.title || "", s: t.statement || "", sol: t.solution || "", m: m.title || "" });
      }));
      const hs = hash(JSON.stringify(tasks));
      const cur = await rpc("ai_get", Object.assign({ action: "hash" }, auth));
      if (cur.ok && cur.hash === hs) return;
      if (cur.ok) await rpc("ai_put_tasks", Object.assign({ tasks, hash: hs }, auth));
    })().catch(() => { synced = null; });
    return synced;
  }

  const Q = { good: ["🟢", "хорошее решение"], ok: ["🟡", "работает, но есть что улучшить"], weak: ["🟠", "слабое решение"] };
  const I = { likely_own: ["good", "🟢", "похоже, сам"], unclear: ["warn", "🟡", "неясно"], likely_copied: ["bad", "🔴", "есть признаки готового решения"] };

  function card(C, sid, openTask, auth) {
    const box = h(`<div class="card t-ai" style="margin-bottom:14px"><h2 style="margin-top:0">🤖 ИИ-разбор решений <span class="small muted" style="font-weight:500">· Claude Haiku 5.5</span></h2>
      <p class="small muted t-ai-load" style="margin:0">Загружаю разборы…</p></div>`);
    (async () => {
      await syncTasks(C, auth);
      const j = await rpc("ai_get", Object.assign({ sid }, auth));
      const load = box.querySelector(".t-ai-load");
      if (!j.ok) { load.textContent = j.error === "Could not find the function public.ai_get(p) in the schema cache" ? "ИИ-разбор ещё не подключён в базе." : "Разборы не загрузились: " + (j.error || "ошибка"); return; }
      const list = j.reviews || [];
      const titles = {};
      (C.modules || []).forEach((m) => (m.tasks || []).forEach((t) => { titles[m.id + "." + t.id] = t.title; }));
      const done = list.filter((r) => r.result && !r.result.error);
      const wait = list.filter((r) => r.status === "queued" || r.status === "sent");
      if (!list.length) { load.textContent = "Разборов пока нет. Новые решения разбираются каждую ночь — к утру здесь появится результат."; return; }
      load.remove();
      const cnt = { likely_own: 0, unclear: 0, likely_copied: 0 };
      done.forEach((r) => { if (cnt[r.result.independence] != null) cnt[r.result.independence]++; });
      const share = done.length ? cnt.likely_copied / done.length : 0;
      const v = !done.length ? null : share >= 0.25 ? ["bad", "🔴 ИИ видит много признаков готовых решений", "Попросите ученика объяснить несколько решений из списка ниже — для каждого ИИ подготовил вопросы."]
        : cnt.likely_copied || cnt.unclear >= Math.max(2, done.length * 0.3) ? ["warn", "🟡 Есть решения, которые стоит обсудить", "Большая часть выглядит самостоятельной, но по некоторым задачам у ИИ есть вопросы."]
        : ["good", "🟢 По мнению ИИ, ученик решает сам", "Признаков готовых решений ИИ не нашёл."];
      if (v) box.appendChild(h(`<div class="t-verdict ${v[0]}"><b>${v[1]}</b><div class="small">${v[2]}</div></div>`));
      box.appendChild(h(`<div class="stats ep-stats" style="margin:12px 0">
        <div class="stat"><b>${done.length}</b><span>решений разобрано</span></div>
        <div class="stat"><b>${cnt.likely_own}</b><span>похоже, сам</span></div>
        <div class="stat"><b>${cnt.unclear}</b><span>неясно</span></div>
        <div class="stat ${cnt.likely_copied ? "t-stat-bad" : ""}"><b>${cnt.likely_copied}</b><span>признаки готового решения</span></div>
        ${wait.length ? `<div class="stat"><b>${wait.length}</b><span>в очереди — будут готовы к утру</span></div>` : ""}</div>`));
      const order = { likely_copied: 0, unclear: 1, likely_own: 2 };
      done.sort((a, b) => (order[a.result.independence] ?? 3) - (order[b.result.independence] ?? 3) || String(b.done).localeCompare(String(a.done)));
      const wrap = h(`<div class="t-ai-list"></div>`);
      const row = (r) => {
        const x = r.result, ind = I[x.independence] || I.unclear, q = Q[x.quality] || Q.ok;
        const d = h(`<details class="t-ai-item ${ind[0]}"><summary><span>${ind[1]} <b>${esc(titles[r.key] || r.key)}</b> <span class="small muted">· ${esc(ind[2])} · ${q[0]} ${esc(q[1])}${r.status !== "done" ? " · обновится ночью" : ""}</span></span></summary>
          <div class="t-ai-body small">
            <p><b>Разбор:</b> ${esc(x.summary)}</p>
            ${(x.issues || []).length ? `<p><b>Замечания:</b></p><ul>${x.issues.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
            <p><b>Самостоятельность:</b> ${esc(x.independence_reason)}</p>
            ${(x.questions || []).length ? `<p><b>Спросите ученика:</b></p><ol>${x.questions.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
            <p><b>Совет ученику:</b> ${esc(x.advice)}</p>
            <p class="muted">Разбор от ${esc(when(r.done))}. ИИ может ошибаться — это подсказка, а не доказательство.</p>
            <button type="button" class="btn btn-ghost btn-sm">Открыть код решения</button></div></details>`);
        d.querySelector("button").onclick = () => openTask(r.key);
        return d;
      };
      const LIM = 30;
      done.slice(0, LIM).forEach((r) => wrap.appendChild(row(r)));
      if (done.length > LIM) {
        const more = h(`<button type="button" class="btn btn-ghost btn-sm" style="margin-top:6px">Показать ещё ${done.length - LIM}</button>`);
        more.onclick = () => { done.slice(LIM).forEach((r) => wrap.insertBefore(row(r), more)); more.remove(); };
        wrap.appendChild(more);
      }
      box.appendChild(wrap);
      const errs = list.filter((r) => r.status === "error").length;
      box.appendChild(h(`<p class="small muted" style="margin:10px 0 0">Каждую ночь ИИ разбирает новые принятые решения. ИИ не может доказать списывание — используйте вопросы, чтобы проверить понимание.${errs ? ` Не удалось разобрать: ${errs}.` : ""}</p>`));
    })().catch((x) => { const l = box.querySelector(".t-ai-load"); if (l) l.textContent = "Разборы не загрузились: " + x.message; });
    return box;
  }

  window.EPAI = { card, syncTasks };
})();
