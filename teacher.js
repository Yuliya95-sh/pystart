/* =========================================================
   Easy Python — страница учителя (#/teacher).
   Читает журнал из Google-таблицы по паролю учителя:
   сводка по ученикам, лента действий, история каждого ученика.
   ========================================================= */
(function () {
  "use strict";
  const LS_KEY = "ep.teacherKey";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const getKey = () => { try { return localStorage.getItem(LS_KEY) || ""; } catch (e) { return ""; } };
  const setKey = (k) => { try { k ? localStorage.setItem(LS_KEY, k) : localStorage.removeItem(LS_KEY); } catch (e) {} };
  const endpoint = () => window.EPDB && EPDB.enabled();

  const TYPE = {
    login: ["👤", "Вход"], open: ["👁", "Открыл(а)"], lesson: ["📖", "Урок изучен"],
    check: ["💻", "Проверка задачи"], quiz: ["📝", "Тест"], run: ["▶", "Запуск"],
  };
  let state = { data: null, filterCls: "", search: "", sort: "last", showOpens: false, timer: null };

  function when(v) {
    const d = new Date(v);
    if (isNaN(d)) return esc(v);
    const s = (Date.now() - d) / 1000;
    const rel = s < 60 ? "только что" : s < 3600 ? `${Math.floor(s / 60)} мин назад` : s < 86400 ? `${Math.floor(s / 3600)} ч назад` : s < 7 * 86400 ? `${Math.floor(s / 86400)} дн назад` : "";
    const abs = d.toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    return rel ? `<span title="${abs}">${rel}</span>` : abs;
  }
  const modTitle = (C, id) => { const i = C.modules.findIndex((m) => m.id === id); return i < 0 ? id || "" : `М${i + 1}. ${C.modules[i].title}`; };
  const ok = (v) => v === true || v === "да";
  const bad = (v) => v === false || v === "нет";

  const where = () => (window.EPDB && EPDB.usesSupabase() ? "базой данных" : "Google");
  async function api(params) {
    try { return await EPDB.get(Object.assign({}, params, { key: getKey() })); }
    catch (x) { throw new Error(`нет связи с ${where()} (проверьте интернет)`); }
  }

  async function post(data) {
    let j;
    try { j = await EPDB.teacherPost(Object.assign({ key: getKey() }, data)); }
    catch (x) { throw new Error(`нет связи с ${where()} (проверьте интернет)`); }
    if (!j || !j.ok) {
      // ошибка базы приходит как { code, message, details, hint } — покажем её целиком
      const msg = j && (j.error || [j.message, j.details, j.hint, j.code && `код ${j.code}`].filter(Boolean).join(" · ") || j.raw);
      throw new Error(j && j.error === "no student" ? "скрипт таблицы старый — обновите Code.gs (новая версия развертывания)" : msg || "ошибка");
    }
    return j;
  }

  // Копии одного ученика: одинаковые имя и класс (без учёта регистра, пробелов, ё/е)
  const normName = (s) => String(s ?? "").trim().toLowerCase().replace(/\s+/g, " ").replace(/ё/g, "е");
  const dupKey = (s) => normName(s.name) + "|" + normName(s.cls);
  // основной аккаунт — с наибольшим прогрессом, затем с большим числом решённого, затем недавний
  const mainFirst = (a, b) => (Number(b.pct) || 0) - (Number(a.pct) || 0)
    || ((Number(b.lessons) || 0) + (Number(b.tasks) || 0) + (Number(b.extra) || 0) + (Number(b.quizzes) || 0))
     - ((Number(a.lessons) || 0) + (Number(a.tasks) || 0) + (Number(a.extra) || 0) + (Number(a.quizzes) || 0))
    || new Date(b.last) - new Date(a.last);

  async function mergeAll(groups, card) {
    const copies = groups.reduce((n, g) => n + g.length - 1, 0);
    if (!confirm(`Объединить все копии автоматически?\n\nУчеников: ${groups.length}, копий к удалению: ${copies}.\nДля каждого ученика останется аккаунт с наибольшим прогрессом, история копий перейдёт к нему. Прогресс копий не переносится. Отменить нельзя.`)) return;
    const status = h(`<div class="note" style="margin:10px 0"><div class="note-title">Объединяем…</div><p class="small" style="margin:4px 0 0">0 из ${groups.length}. Не закрывайте страницу.</p></div>`);
    card.querySelectorAll("button").forEach((b) => (b.disabled = true));
    card.insertBefore(status, card.children[2] || null);
    let done = 0, removed = 0, failed = [];
    for (const g of groups) {
      const [keep, ...rest] = g.slice().sort(mainFirst);
      try {
        const j = await post({ action: "deleteStudents", sids: rest.map((s) => s.sid), keep: keep.sid });
        removed += j.removed || 0;
      } catch (x) { failed.push(`${keep.name}: ${x.message}`); }
      done++;
      status.querySelector("p").textContent = `${done} из ${groups.length}. Не закрывайте страницу.`;
    }
    state.data = null;
    alert(`Готово: объединено учеников — ${done - failed.length}, удалено копий — ${removed}.` + (failed.length ? `\n\nНе получилось (${failed.length}):\n${failed.slice(0, 10).join("\n")}` : ""));
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  function dupGroups(students) {
    const g = {};
    students.forEach((s) => (g[dupKey(s)] = g[dupKey(s)] || []).push(s));
    return Object.values(g).filter((l) => l.length > 1);
  }

  // Удаление / объединение: keep — оставить этот аккаунт и перенести к нему историю копий
  async function removeStudents(list, keep) {
    const names = list.map((s) => `• ${s.name}, ${s.cls} — ${Number(s.pct) || 0}%, последняя активность ${new Date(s.last).toLocaleDateString("ru-RU")}`).join("\n");
    const msg = keep
      ? `Оставить аккаунт «${keep.name}» (${Number(keep.pct) || 0}%) и удалить копии:\n${names}\n\nИстория действий копий перейдёт к оставленному аккаунту. Прогресс копий не переносится. Отменить нельзя.`
      : `Удалить ученика и всю его историю?\n${names}\n\nОтменить нельзя.`;
    if (!confirm(msg)) return false;
    try {
      const j = await post({ action: "deleteStudents", sids: list.map((s) => s.sid), keep: keep ? keep.sid : "" });
      state.data = null;
      alert(keep ? `Готово: удалено копий — ${j.removed}, перенесено действий — ${j.moved}.` : `Готово: ученик удалён.`);
      return true;
    } catch (x) { alert("Не удалось удалить: " + x.message); return false; }
  }

  // Google-таблица превращала результат «1/5» в дату. Восстанавливаем такие старые записи:
  // число пройденных тестов не больше общего, поэтому берём меньшее из «день / месяц».
  function fixScore(s) {
    s = String(s ?? "");
    if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
      const d = new Date(s);
      const a = d.getDate(), b = d.getMonth() + 1;
      return `${Math.min(a, b)} из ${Math.max(a, b)}`;
    }
    return s.replace(/^(\d+)\/(\d+)$/, "$1 из $2");
  }

  function resultBadge(e) {
    if (e.type === "check") {
      if (ok(e.ok)) return `<span class="tl-badge good">✓ решено</span>`;
      const sc = fixScore(e.score);
      return `<span class="tl-badge bad">✗ ${esc(sc)}${sc ? " тестов" : ""}</span>`;
    }
    if (e.type === "quiz") return `<span class="tl-badge ${ok(e.ok) ? "good" : "bad"}">${esc(e.score)}% · ${ok(e.ok) ? "сдан" : "не сдан"}</span>`;
    if (e.type === "lesson") return `<span class="tl-badge good">✓ изучен</span>`;
    return "";
  }

  // Подряд идущие одинаковые действия одного ученика (например, 5 неудачных проверок одной задачи) — одной строкой
  function compact(list) {
    const out = [];
    for (const e of list) {
      const p = out[out.length - 1];
      if (p && p.sid === e.sid && p.type === e.type && p.module === e.module && p.item === e.item && String(p.ok) === String(e.ok) && e.type !== "quiz") {
        p.times = (p.times || 1) + 1;
        continue;
      }
      out.push(Object.assign({}, e));
    }
    return out;
  }

  function eventLine(C, e, withName) {
    const [ic, label] = TYPE[e.type] || ["•", e.type];
    const what = e.type === "check" ? `Задача «${esc(e.title)}»` : e.type === "quiz" ? esc(e.title || "Тест") : e.type === "lesson" ? `Урок «${esc(e.title)}»` : esc(e.title || label);
    return `<div class="tl-row ev-${esc(e.type)}">
      <span class="tl-time">${when(e.ts || e.at)}</span>
      <div class="tl-body">
        ${withName ? `<div class="tl-who"><a href="#/teacher/${encodeURIComponent(e.sid)}"><b>${esc(e.name)}</b></a> <span class="tl-cls">${esc(e.cls)}</span></div>` : ""}
        <div class="tl-what"><span class="tl-ic">${ic}</span> ${what}${e.times > 1 ? ` <span class="tl-times">× ${e.times} ${e.times < 5 ? "попытки" : "попыток"}</span>` : ""}</div>
        <div class="tl-meta">${e.module ? esc(modTitle(C, e.module)) : label}${cleanDetail(e.detail) ? ` · ${esc(cleanDetail(e.detail))}` : ""}</div>
      </div>
      <span class="tl-res">${resultBadge(e)}</span></div>`;
  }

  function view(C) {
    const el = h(`<div class="container teacher"></div>`);
    clearInterval(state.timer);
    if (!endpoint()) {
      el.appendChild(h(`<div class="card"><span class="ep-label">Для учителя</span><h1 style="margin:8px 0 10px">Журнал учеников</h1>
        <p>Журнал ещё не подключён. Нужно один раз создать Google-таблицу со скриптом и вписать её адрес в файл <code>config.js</code> — инструкция в файле <code>teacher/НАСТРОЙКА.md</code> в репозитории сайта.</p>
        <p class="muted small">Пока журнал выключен, ученики занимаются без входа, прогресс хранится только в их браузере.</p></div>`));
      return el;
    }
    if (!getKey()) {
      const f = h(`<form class="card" style="max-width:460px"><span class="ep-label">Для учителя</span><h1 style="margin:8px 0 10px">Вход для учителя</h1>
        <p class="muted small">Введите пароль учителя. Он сохранится только в этом браузере.</p>
        <input type="password" name="k" required placeholder="Пароль учителя" style="width:100%;height:44px;padding:0 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--text);font:inherit">
        <div class="small t-bad" style="min-height:1.4em;margin:6px 0"></div>
        <button class="btn btn-primary">Войти</button></form>`);
      f.onsubmit = async (e) => {
        e.preventDefault(); setKey(f.k.value.trim());
        $err.textContent = "Проверяем…";
        try { const j = await api({ action: "summary" }); if (!j.ok) { setKey(""); $err.textContent = j.error || "Ошибка"; return; } state.data = j; location.hash = "#/teacher"; window.dispatchEvent(new HashChangeEvent("hashchange")); }
        catch (x) { setKey(""); $err.textContent = "Нет связи с таблицей. Проверьте адрес в config.js."; }
      };
      const $err = f.querySelector(".t-bad");
      el.appendChild(f);
      return el;
    }

    const route = location.hash.split("/");
    const sid = route[2] ? decodeURIComponent(route[2]) : "";
    const head = h(`<div class="page-head"><div><span class="ep-label">Для учителя</span><h1 style="margin:6px 0 0">${sid ? "История ученика" : "Журнал учеников"}</h1></div>
      <div class="btn-row">${sid ? `<a class="btn btn-ghost btn-sm" href="#/teacher">← Все ученики</a>` : ""}<button class="btn btn-ghost btn-sm" data-a="reload">↻ Обновить</button><button class="btn btn-ghost btn-sm" data-a="out">Выйти</button></div></div>`);
    el.appendChild(head);
    const body = h(`<div><p class="muted">Загрузка…</p></div>`);
    el.appendChild(body);
    head.querySelector('[data-a="out"]').onclick = () => { setKey(""); state.data = null; window.dispatchEvent(new HashChangeEvent("hashchange")); };
    const load = async () => {
      let j;
      try { j = await api({ action: "summary" }); }
      catch (x) { body.innerHTML = `<p class="t-bad">Не удалось загрузить журнал: ${esc(x.message)}.</p><p class="small muted">Попробуйте «↻ Обновить». Если ошибка повторяется — пришлите её текст.</p>`; return; }
      if (!j.ok) { body.innerHTML = `<p class="t-bad">${esc(j.error)}</p>`; if (/парол/i.test(j.error || "")) setKey(""); return; }
      state.data = j;
      try {
        if (sid) await renderStudent(C, body, sid); else renderAll(C, body);
      } catch (x) {
        console.error(x);
        body.insertAdjacentHTML("afterbegin", `<p class="t-bad">Ошибка отображения: ${esc(x.message)}. Пришлите этот текст — исправим.</p>`);
      }
    };
    head.querySelector('[data-a="reload"]').onclick = load;
    if (state.data && !sid) renderAll(C, body);
    load();
    if (!sid) state.timer = setInterval(() => { if (location.hash.startsWith("#/teacher") && document.visibilityState === "visible") load(); else clearInterval(state.timer); }, 60000);
    return el;
  }

  // Перенос из Google-таблицы в базу данных: ученики, удалённые копии и вся история действий (частями)
  function importCard() {
    if (!(window.EPDB && EPDB.usesSupabase() && EPDB.hasGoogle())) return null;
    try { if (localStorage.getItem("ep.importDone")) return null; } catch (e) {}   // перенос уже завершён
    const card = h(`<div class="card t-import"><b>📦 Перенос из Google-таблицы</b>
      <p class="small muted" style="margin:6px 0 10px">Журнал уже работает на базе данных. Перенесите сюда учеников, их прогресс и всю историю действий из Google-таблицы. Это можно сделать один раз; повторное нажатие ничего не задвоит, а после обрыва связи перенос продолжится с того же места.</p>
      <div class="btn-row"><button class="btn btn-primary btn-sm" data-a="imp">Перенести данные</button></div>
      <div class="small t-import-log" style="margin-top:8px"></div></div>`);
    const log = card.querySelector(".t-import-log"), btn = card.querySelector('[data-a="imp"]');
    const say = (t, bad) => { log.innerHTML = bad ? `<span class="t-bad">${t}</span>` : t; };
    btn.onclick = async () => {
      btn.disabled = true;
      try {
        let gkey = getKey();
        let st = await EPDB.google.get({ action: "export", what: "students", key: gkey });
        if (!st.ok && /парол/i.test(st.error || "")) {
          gkey = prompt("Пароль учителя от Google-таблицы (TEACHER_KEY в скрипте) отличается. Введите его:") || "";
          st = await EPDB.google.get({ action: "export", what: "students", key: gkey });
        }
        if (!st.ok) throw new Error(st.error || "Google-таблица не ответила");
        if (!st.students) throw new Error("скрипт таблицы старый — обновите Code.gs (новая версия развертывания)");
        say(`Ученики: ${st.students.length}…`);
        const r1 = await post({ action: "import", batch: "students", students: st.students, deleted: st.deleted || [] });
        const nSt = r1.skipped ? `${st.students.length} (уже были перенесены)` : r1.students;
        // история: сервер помнит, сколько строк уже перенесено, — начинаем с этого места
        const probe = await post({ action: "import", offset: -1, events: [] });
        if (probe.done === undefined) throw new Error("в базе старая функция переноса — запустите в Supabase файл teacher/supabase_fix1.sql");
        let off = Number(probe.done) || 0, total = null, moved = 0, L = 300;
        for (;;) {
          const ev = await EPDB.google.get({ action: "export", what: "events", offset: off, limit: L, key: gkey });
          if (!ev.ok) throw new Error(ev.error || "Google-таблица не ответила");
          total = ev.total;
          if (off >= total) break;
          const next = Math.min(off + L, total);
          let r;
          try { r = await post({ action: "import", offset: off, next, events: ev.events }); }
          catch (x) {
            // порция слишком большая (много кода) — уменьшаем и пробуем ещё раз
            if (L > 20) { L = Math.max(20, Math.floor(L / 2)); say(`Уменьшаю порцию до ${L}… (${esc(x.message)})`); continue; }
            throw x;
          }
          if (r.skipped) { off = Number(r.done) || off; continue; }
          moved += r.events || 0;
          off = next;
          say(`Ученики: ${nSt} ✓ · история: ${off} из ${total}…`);
        }
        try { localStorage.setItem("ep.importDone", "1"); } catch (e) {}
        say(`✅ Готово: учеников ${nSt}, история перенесена полностью (${total} строк${moved < total ? `, из них сейчас ${moved}, остальные раньше` : ""}). Нажмите «↻ Обновить».`);
      } catch (x) { say("Перенос прервался: " + esc(x.message) + ". Нажмите кнопку ещё раз — продолжим с того же места.", true); }
      btn.disabled = false;
    };
    return card;
  }

  function renderAll(C, body) {
    const { students, events } = state.data;
    const classes = [...new Set(students.map((s) => String(s.cls)))].sort();
    const q = state.search.toLowerCase();
    let list = students.filter((s) => (!state.filterCls || String(s.cls) === state.filterCls) && (!q || String(s.name).toLowerCase().includes(q)));
    const sorters = { last: (a, b) => new Date(b.last) - new Date(a.last), name: (a, b) => String(a.name).localeCompare(String(b.name), "ru"), pct: (a, b) => b.pct - a.pct };
    list.sort(sorters[state.sort]);
    const ready = C.modules.filter((m) => m.status !== "soon");
    const dayAgo = Date.now() - 86400000;
    const activeToday = students.filter((s) => new Date(s.last) > dayAgo).length;
    const avg = students.length ? Math.round(students.reduce((a, s) => a + (Number(s.pct) || 0), 0) / students.length) : 0;

    body.innerHTML = "";
    const imp = importCard(); if (imp) body.appendChild(imp);
    body.appendChild(h(`<div class="stats ep-stats" style="margin-bottom:16px">
      <div class="stat hl"><b>${students.length}</b><span>учеников</span></div>
      <div class="stat"><b>${activeToday}</b><span>активны за 24 часа</span></div>
      <div class="stat"><b>${avg}%</b><span>средний прогресс</span></div>
      <div class="stat"><b>${events.filter((e) => e.type === "check" && ok(e.ok)).length}</b><span>задач решено (в ленте)</span></div></div>`));

    const tools = h(`<div class="t-tools">
      <select data-f="cls"><option value="">Все классы</option>${classes.map((c) => `<option ${c === state.filterCls ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
      <input type="text" data-f="q" placeholder="Поиск по имени" value="${esc(state.search)}">
      <select data-f="sort"><option value="last" ${state.sort === "last" ? "selected" : ""}>Сначала активные</option><option value="name" ${state.sort === "name" ? "selected" : ""}>По алфавиту</option><option value="pct" ${state.sort === "pct" ? "selected" : ""}>По прогрессу</option></select></div>`);
    tools.querySelector('[data-f="cls"]').onchange = (e) => { state.filterCls = e.target.value; renderAll(C, body); };
    tools.querySelector('[data-f="sort"]').onchange = (e) => { state.sort = e.target.value; renderAll(C, body); };
    tools.querySelector('[data-f="q"]').oninput = (e) => { state.search = e.target.value; clearTimeout(state.st); state.st = setTimeout(() => { renderAll(C, body); const i = body.querySelector('[data-f="q"]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
    body.appendChild(tools);

    const dups = dupGroups(students);
    if (dups.length) {
      const card = h(`<div class="card t-dups" style="margin-bottom:16px"><h2 style="margin:0 0 4px">👥 Возможные копии аккаунтов: ${dups.length}</h2>
        <p class="small muted" style="margin:0 0 10px">Ученики с одинаковыми именем и классом — обычно это один человек, который забыл PIN и зарегистрировался заново.
        Нажмите «Оставить этот» у основного аккаунта (обычно с большим прогрессом) — остальные удалятся, их история перейдёт к нему.</p>
        <button class="btn btn-primary btn-sm" data-a="mergeAll" style="margin-bottom:8px">⚡ Объединить все автоматически</button></div>`);
      card.querySelector('[data-a="mergeAll"]').onclick = () => mergeAll(dups, card);
      dups.forEach((grp) => {
        grp.sort(mainFirst);
        const box = h(`<div class="t-dup"><div class="t-dup-name"><b>${esc(grp[0].name)}</b> <span class="muted">${esc(grp[0].cls)}</span> · аккаунтов: ${grp.length}</div></div>`);
        grp.forEach((s) => {
          const row = h(`<div class="t-dup-row"><div><a href="#/teacher/${encodeURIComponent(s.sid)}"><b>${Number(s.pct) || 0}%</b> · уроков ${s.lessons}, задач ${s.tasks}+${s.extra}, тестов ${s.quizzes}</a>
            <div class="small muted">первый вход ${new Date(s.first).toLocaleDateString("ru-RU")} · активность ${when(s.last)}</div></div>
            <span class="btn-row"><button class="btn btn-primary btn-sm" data-a="keep">Оставить этот</button><button class="btn btn-ghost btn-sm" data-a="del">Удалить</button></span></div>`);
          row.querySelector('[data-a="keep"]').onclick = async () => { if (await removeStudents(grp.filter((x) => x !== s), s)) window.dispatchEvent(new HashChangeEvent("hashchange")); };
          row.querySelector('[data-a="del"]').onclick = async () => { if (await removeStudents([s], null)) window.dispatchEvent(new HashChangeEvent("hashchange")); };
          box.appendChild(row);
        });
        card.appendChild(box);
      });
      body.appendChild(card);
    }

    if (!students.length) {
      body.appendChild(h(`<div class="card"><p style="margin:0">Пока никто не входил. Как только ученик введёт имя на сайте, он появится здесь.</p></div>`));
    } else {
      const tbl = h(`<div class="t-table-wrap card" style="padding:0"><table class="t-table"><thead><tr>
        <th>Ученик</th><th>Класс</th><th>Прогресс</th><th>Уроки</th><th>Задачи</th><th>Отработка</th>
        <th title="Отработка 2.0 — решено из ${bonusTotal(C, "x2")} (бонус, в процент не входит)">⚡ 2.0</th><th title="Отработка 3.0 — решено из ${bonusTotal(C, "x3")} (бонус, в процент не входит)">🔥 3.0</th><th>Тесты</th>
        ${ready.map((m, i) => `<th title="${esc(m.title)}">М${C.modules.indexOf(m) + 1}</th>`).join("")}<th>Активность</th></tr></thead><tbody></tbody></table></div>`);
      const tb = tbl.querySelector("tbody");
      list.forEach((s) => {
        const cells = ready.map((m) => {
          const v = s.mods && s.mods[m.id] != null ? Number(s.mods[m.id]) : 0;
          return `<td class="t-heat" style="--v:${v}" title="${esc(m.title)}: ${v}%">${v ? v : "·"}</td>`;
        }).join("");
        const tr = h(`<tr data-sid="${esc(s.sid)}"><td><a href="#/teacher/${encodeURIComponent(s.sid)}"><b>${esc(s.name)}</b></a></td><td>${esc(s.cls)}</td>
          <td><div class="t-pct"><div class="bar"><span style="width:${Number(s.pct) || 0}%"></span></div><b>${Number(s.pct) || 0}%</b></div></td>
          <td>${s.lessons}</td><td>${s.tasks}</td><td>${s.extra}</td>${bonusCell(C, s, "x2")}${bonusCell(C, s, "x3")}<td>${s.quizzes}</td>${cells}<td class="nowrap">${when(s.last)}</td></tr>`);
        tr.onclick = (e) => { if (!e.target.closest("a")) location.hash = `#/teacher/${encodeURIComponent(s.sid)}`; };
        tb.appendChild(tr);
      });
      body.appendChild(tbl);
      body.appendChild(h(`<p class="small muted">М1, М2… — процент прохождения модуля (уроки, задачи, отработка и тест). ⚡ 2.0 и 🔥 3.0 — сколько решено бонусных задач повышенного, сложного и сверхсложного уровня (в процент не входят). Нажмите на ученика, чтобы открыть всю его историю.</p>`));
    }

    const feed = h(`<div class="card"><div class="t-feed-head"><h2 style="margin:0">Лента действий</h2>
      <label class="small"><input type="checkbox" ${state.showOpens ? "checked" : ""}> показывать открытия страниц</label></div><div class="tl"></div></div>`);
    feed.querySelector("input").onchange = (e) => { state.showOpens = e.target.checked; renderAll(C, body); };
    const evs = compact(events.filter((e) => (state.showOpens || e.type !== "open") && (!state.filterCls || String(e.cls) === state.filterCls))).slice(0, 150);
    feed.querySelector(".tl").innerHTML = evs.length ? evs.map((e) => eventLine(C, e, true)).join("") : `<p class="muted">Пока пусто.</p>`;
    body.appendChild(h(`<h2>Последние действия</h2>`));
    body.appendChild(feed);
  }

  async function renderStudent(C, body, sid) {
    const s = state.data.students.find((x) => x.sid === sid);
    if (!s) { body.innerHTML = `<p>Ученик не найден.</p>`; return; }
    let events, warn = "";
    try {
      const j = await api({ action: "student", sid });
      if (!j.ok) throw new Error(j.error || "ошибка скрипта");
      events = j.events || [];
    } catch (x) {
      // запасной вариант: последние события из общей ленты (без кода решений)
      events = (state.data.events || []).filter((e) => e.sid === sid).map((e) => Object.assign({}, e, { code: "" }));
      warn = `Полную историю загрузить не удалось (${x.message}). Показаны только последние действия из общей ленты, без кода и ответов.`;
    }
    const checks = events.filter((e) => e.type === "check");
    const quizzes = events.filter((e) => e.type === "quiz");
    const solvedSet = new Set(checks.filter((e) => ok(e.ok)).map((e) => e.module + "." + e.item));
    const tries = checks.length;

    body.innerHTML = "";
    if (warn) body.appendChild(h(`<div class="note warn" style="margin-bottom:14px"><div class="note-title">Не всё загрузилось</div><p>${esc(warn)}</p></div>`));
    body.appendChild(h(`<div class="card" style="margin-bottom:14px"><h2 style="margin:0 0 4px;text-transform:none">${esc(s.name)} <span class="muted" style="font-weight:500">${esc(s.cls)}</span></h2>
      <p class="small muted" style="margin:0">Первый вход: ${when(s.first)} · последняя активность: ${when(s.last)} · действий: ${s.actions}</p>
      <div class="btn-row t-pin" style="margin-top:10px"><button class="btn btn-ghost btn-sm" data-a="pin">🔑 Сбросить PIN</button><button class="btn btn-ghost btn-sm" data-a="del">🗑 Удалить ученика</button></div></div>`));
    body.querySelector('[data-a="pin"]').onclick = async (e) => {
      if (!confirm(`Выдать ученику «${s.name}» новый PIN? Старый PIN перестанет работать.`)) return;
      e.target.disabled = true;
      try {
        const r = await post({ action: "resetPin", sid });
        body.querySelector(".t-pin").insertAdjacentHTML("afterend", `<div class="note" style="margin-top:10px"><div class="note-title">Новый PIN: <span style="font-size:1.4em;letter-spacing:.15em">${esc(r.pin)}</span></div>
          <p class="small" style="margin:6px 0 0">Передайте ученику. На сайте он открывает вкладку «Вход» и вводит: имя <b>${esc(r.name)}</b>, класс <b>${esc(r.cls)}</b>, PIN <b>${esc(r.pin)}</b>. Весь прогресс вернётся.</p></div>`);
      } catch (x) { alert("Не удалось сбросить PIN: " + x.message); e.target.disabled = false; }
    };
    const copies = state.data.students.filter((x) => x.sid !== s.sid && dupKey(x) === dupKey(s));
    if (copies.length) {
      const n = h(`<div class="note warn" style="margin-bottom:14px"><div class="note-title">👥 У этого ученика есть копии: ${copies.length}</div>
        <p class="small" style="margin:4px 0 8px">${copies.map((c) => `<a href="#/teacher/${encodeURIComponent(c.sid)}">${Number(c.pct) || 0}%, активность ${new Date(c.last).toLocaleDateString("ru-RU")}</a>`).join(" · ")}</p>
        <button class="btn btn-primary btn-sm" data-a="merge">Оставить этот аккаунт, копии удалить</button></div>`);
      n.querySelector('[data-a="merge"]').onclick = async () => { if (await removeStudents(copies, s)) location.hash = "#/teacher"; };
      body.appendChild(n);
    }
    body.querySelector('[data-a="del"]').onclick = async () => { if (await removeStudents([s], null)) location.hash = "#/teacher"; };
    body.appendChild(h(`<div class="stats ep-stats" style="margin-bottom:16px">
      <div class="stat hl"><b>${Number(s.pct) || 0}%</b><span>общий прогресс</span></div>
      <div class="stat"><b>${s.lessons}</b><span>уроков изучено</span></div>
      <div class="stat"><b>${s.tasks} + ${s.extra}</b><span>задач решено (основные + отработка)</span></div>
      <div class="stat"><b>${tries}</b><span>проверок решений${tries ? `, успешных ${Math.round(checks.filter((e) => ok(e.ok)).length / tries * 100)}%` : ""}</span></div>
      <div class="stat"><b>${s.quizzes}</b><span>тестов сдано</span></div>
      <div class="stat t-bonus-x2"><b>${bonusVal(s, "x2") ?? "—"}<small> / ${bonusTotal(C, "x2")}</small></b><span>⚡ Отработка 2.0 (повышенный уровень)</span></div>
      <div class="stat t-bonus-x3"><b>${bonusVal(s, "x3") ?? "—"}<small> / ${bonusTotal(C, "x3")}</small></b><span>🔥 Отработка 3.0 (сложный и сверхсложный)</span></div></div>`));

    const openTask = (key) => {
      show("tasks");
      const d = pane.querySelector(`details[data-key="${CSS.escape(key)}"]`);
      if (d) { d.open = true; d.scrollIntoView({ behavior: "smooth", block: "start" }); }
    };
    body.appendChild(analysisCard(C, checks, events, openTask));
    if (window.EPAI && EPDB.usesSupabase()) body.appendChild(EPAI.card(C, sid, openTask, { scope: "main", key: getKey() }));

    const mods = h(`<div class="card" style="margin-bottom:14px"><h2 style="margin-top:0">По модулям</h2><div class="t-mods"></div></div>`);
    C.modules.filter((m) => m.status !== "soon").forEach((m) => {
      const v = s.mods && s.mods[m.id] != null ? Number(s.mods[m.id]) : 0;
      const mine = quizzes.filter((e) => e.module === m.id);
      const qz = mine.filter((e) => !String(e.item).includes(":bank"));
      const tr = mine.filter((e) => String(e.item).includes(":bank"));
      const best = qz.length ? Math.max(...qz.map((e) => Number(e.score) || 0)) : null;
      const trBest = tr.length ? Math.max(...tr.map((e) => Number(e.score) || 0)) : null;
      mods.querySelector(".t-mods").appendChild(h(`<div class="t-mod"><div class="small"><b>${esc(modTitle(C, m.id))}</b></div>
        <div class="t-pct"><div class="bar"><span style="width:${v}%"></span></div><b>${v}%</b></div>
        <div class="small muted">${best != null ? `тест: лучший ${best}%, попыток ${qz.length}` : "тест не начат"}${trBest != null ? ` · тренажёр: лучший ${trBest}%, попыток ${tr.length}` : ""}</div></div>`));
    });
    body.appendChild(mods);

    // ---------- вкладки: задачи / тесты / история ----------
    const tabs = [
      ["tasks", `💻 Задачи <span class="count">${new Set(checks.map((e) => e.module + "." + e.item)).size}</span>`],
      ["tests", `📝 Тесты <span class="count">${quizzes.length}</span>`],
      ["history", "🕘 История"],
    ];
    const nav = h(`<div class="lesson-nav t-tabs">${tabs.map(([k, l]) => `<button type="button" class="lesson-pill" data-tab="${k}">${l}</button>`).join("")}</div>`);
    const pane = h(`<div></div>`);
    body.appendChild(nav);
    body.appendChild(pane);
    const show = (k) => {
      state.studentTab = k;
      nav.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.tab === k));
      pane.innerHTML = "";
      ({ tasks: tasksPane, tests: testsPane, history: historyPane })[k](C, pane, events, checks, quizzes);
    };
    nav.querySelectorAll("button").forEach((b) => (b.onclick = () => show(b.dataset.tab)));
    show(state.studentTab || "tasks");
  }


  /* ---------- анализ самостоятельности: как ученик решает задачи ---------- */
  // в detail проверки сайт дописывает ⟦{…}⟧ — как набирался код (см. app.js)
  function parseMeta(detail) {
    const s = String(detail || "");
    const m = s.match(/\s*⟦(\{.*\})⟧\s*$/);
    if (!m) return { text: s, meta: null };
    let meta = null;
    try { meta = JSON.parse(m[1]); } catch (e) {}
    return { text: s.slice(0, m.index), meta };
  }
  const cleanDetail = (d) => parseMeta(d).text;
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c);
  const times = (n) => plural(n, "раз", "раза", "раз");
  const tries = (n) => plural(n, "попытка", "попытки", "попыток");

  const codeNorm = (c) => String(c || "").split("\n").map((l) => l.replace(/#.*$/, "").trim()).filter(Boolean).join("\n").replace(/\s+/g, " ").replace(/'/g, '"');
  const codeLines = (c) => String(c || "").split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).length;
  function similar(a, b) {   // доля общих строк
    const A = new Set(String(a || "").split("\n").map((l) => l.trim()).filter(Boolean));
    const B = new Set(String(b || "").split("\n").map((l) => l.trim()).filter(Boolean));
    if (!A.size || !B.size) return 0;
    let n = 0; A.forEach((x) => { if (B.has(x)) n++; });
    return n / Math.max(A.size, B.size);
  }

  // приёмы, которые в курсе появляются не сразу: если ученик пользуется ими раньше — повод спросить, откуда он их знает
  const FEATURES = [
    ["функции def", /\bdef\s+\w+\s*\(/],
    ["lambda", /\blambda\b/],
    ["генератор списка [… for …]", /[\[{]\s*[^\]\n]+\bfor\b[^\]\n]+\bin\b/],
    ["try / except", /\btry\s*:/],
    ["словари / множества", /\bdict\s*\(|\bset\s*\(|=\s*\{\s*\}|=\s*\{\s*["'\w]+\s*:/],
    ["enumerate", /\benumerate\s*\(/],
    ["zip", /\bzip\s*\(/],
    ["map / filter", /\b(map|filter)\s*\(\s*(lambda|\w+\s*,)/],
    ["sorted(…, key=…)", /\bkey\s*=/],
    ["with open", /\bwith\s+open\b/],
    ["import модулей", /\bimport\s+[a-z_]+|\bfrom\s+[a-z_]+\s+import\b/],
    ["аннотации типов", /def\s+\w+\s*\([^)]*:\s*(int|str|float|list|dict)\b|\)\s*->\s*\w+/],
    ["if __name__ == …", /__name__/],
    ["class", /\bclass\s+\w+\s*[:(]/],
    ["yield", /\byield\b/],
  ];
  const AI_STYLE = [
    ["документирующие строки \"\"\"…\"\"\"", /^\s*("{3}|'{3})/m],
    ["комментарии на английском", /#\s*[A-Za-z][a-z]+(\s+[a-z]+){2,}/],
    ["функция main()", /def\s+main\s*\(/],
  ];
  let featCache = null;
  function featureStart(C) {   // номер модуля, где приём впервые встречается в курсе (теория, задачи, тесты)
    if (featCache) return featCache;
    featCache = {};
    C.modules.forEach((m, i) => {
      const own = Object.assign({}, m); own.tasks = (m.tasks || []).filter((t) => !t.x2 && !t.x3);
      let txt = "";
      try { txt = JSON.stringify(own); } catch (e) {}
      txt = txt.replace(/\\n/g, "\n").replace(/\\"/g, '"') + "\n" + own.tasks.map((t) => [t.solution, t.starter].join("\n")).join("\n");
      FEATURES.forEach(([name, re]) => { if (featCache[name] == null && re.test(txt)) featCache[name] = i; });
    });
    return featCache;
  }

  function analyzeStudent(C, checks, events) {
    const fs = featureStart(C);
    const midx = (id) => C.modules.findIndex((m) => m.id === id);
    const findTask = (mid, id) => { const m = C.modules.find((x) => x.id === mid); return m ? m.tasks.find((t) => t.id === id) : null; };
    // первые открытия задач (item «tasks/N»)
    const opened = {};
    events.filter((e) => e.type === "open" && /^tasks\/\d+$/.test(e.item)).forEach((e) => {
      const m = C.modules.find((x) => x.id === e.module);
      const t = m && m.tasks[Number(e.item.split("/")[1])];
      if (!t) return;
      const k = m.id + "." + t.id, ts = new Date(e.ts || e.at).getTime();
      if (!opened[k] || ts < opened[k]) opened[k] = ts;
    });
    const byTask = new Map();
    [...checks].reverse().forEach((e) => {   // от старых к новым
      const k = e.module + "." + e.item;
      if (!byTask.has(k)) byTask.set(k, { key: k, module: e.module, item: e.item, title: e.title, list: [] });
      byTask.get(k).list.push(e);
    });
    const tasks = [];
    byTask.forEach((t) => {
      const firstOk = t.list.findIndex((e) => ok(e.ok));
      if (firstOk < 0) return;
      const win = t.list[firstOk];
      const attempts = firstOk + 1;
      const code = String(win.code || "");
      const len = code.replace(/\s+/g, "").length;
      const lines = codeLines(code);
      const meta = parseMeta(win.detail).meta;
      const task = findTask(t.module, t.item);
      const mi = midx(t.module);
      const flags = [], good = [];
      let strong = 0;
      if (meta) {
        if (meta.ap >= 60) { flags.push(`ушёл с вкладки и сразу после возвращения вставил код (${meta.ap} символов)`); strong += 2; }
        else if (meta.mp >= 60 && meta.mp >= len * 0.5) { flags.push(`решение вставлено целиком (${meta.mp} символов за раз)`); strong += 2; }
        else if (meta.p > meta.t && meta.p >= 40) { flags.push("вставлено больше, чем набрано вручную"); strong += 1; }
        if (meta.a >= 1 && meta.as >= 20 && attempts === 1 && !(meta.ap >= 60)) flags.push(`уходил с вкладки ${meta.a} ${times(meta.a)} (${Math.round(meta.as / 60) || "<1"} мин)`);
        if (meta.t >= len * 0.7 && !meta.mp) good.push("набирал вручную");
        if (meta.r >= 2) good.push(`запускал программу ${meta.r} ${times(meta.r)}`);
      } else if (opened[t.key]) {
        const sec = (new Date(win.ts || win.at).getTime() - opened[t.key]) / 1000;
        if (sec > 0 && attempts === 1 && lines >= 8 && sec < lines * 6) { flags.push(`${lines} строк кода с первой попытки за ${Math.round(sec)} сек`); strong += 1; }
      }
      if (task && task.solution && lines >= 5 && codeNorm(code) === codeNorm(task.solution)) {
        if (meta && meta.sv) flags.push("переписал эталонное решение (оно открылось после 3 ошибок)");
        else { flags.push("код слово в слово совпадает с эталонным решением"); strong += 1; }
      }
      const early = FEATURES.filter(([name, re]) => re.test(code) && (fs[name] == null || fs[name] > mi)).map(([n]) => n);
      if (early.length) { flags.push("использует то, чего в курсе ещё не было: " + early.join(", ")); strong += early.length >= 2 ? 2 : 1; }
      const style = AI_STYLE.filter(([, re]) => re.test(code)).map(([n]) => n);
      if (style.length) { flags.push("стиль, типичный для ИИ: " + style.join(", ")); strong += 1; }
      if (attempts >= 2) {
        const steps = t.list.slice(0, firstOk + 1);
        let gradual = 0;
        for (let i = 1; i < steps.length; i++) if (similar(steps[i - 1].code, steps[i].code) >= 0.5) gradual++;
        good.push(gradual >= Math.ceil((steps.length - 1) / 2) ? `исправлял ошибки постепенно (${attempts} ${tries(attempts)})` : `${attempts} ${tries(attempts)}`);
        if (strong) strong -= 1;   // попытки с постепенными правками — довод в пользу самостоятельности
      }
      const level = strong >= 2 ? "bad" : strong === 1 || flags.length ? "warn" : "good";
      tasks.push({ key: t.key, title: t.title, module: t.module, attempts, lines, flags, good, level, ts: win.ts || win.at });
    });
    const n = tasks.length;
    const multi = tasks.filter((t) => t.attempts >= 2).length;
    const firstTry = n - multi;
    const totalAttempts = tasks.reduce((a, t) => a + t.attempts, 0);
    const bad = tasks.filter((t) => t.level === "bad"), warn = tasks.filter((t) => t.level === "warn");
    const metaN = checks.filter((e) => parseMeta(e.detail).meta).length;
    return { tasks, n, multi, firstTry, avg: n ? totalAttempts / n : 0, bad, warn, metaN };
  }

  function analysisCard(C, checks, events, openTask) {
    const a = analyzeStudent(C, checks, events);
    const card = h(`<div class="card t-anal" style="margin-bottom:14px"><h2 style="margin-top:0">🧠 Анализ: как ученик решает задачи</h2></div>`);
    if (!a.n) { card.appendChild(h(`<p class="muted" style="margin:0">Пока нет решённых задач — анализировать нечего.</p>`)); return card; }
    const badShare = a.bad.length / a.n, warnShare = (a.bad.length + a.warn.length) / a.n;
    const verdict = badShare >= 0.25 ? ["bad", "🔴 Много признаков готовых решений", "Похоже, значительная часть решений получена не самостоятельно (ИИ, интернет или чужой код). Попросите ученика объяснить своё решение вслух или решить похожую задачу при вас."]
      : badShare >= 0.08 || warnShare >= 0.3 ? ["warn", "🟡 Есть задачи, которые стоит обсудить", "В основном решает сам, но по некоторым задачам есть вопросы — посмотрите их ниже."]
      : ["good", "🟢 Похоже, решает сам", a.multi / a.n >= 0.2 ? "Ученик ошибается, исправляет и доводит решения до конца — так выглядит самостоятельная работа."
        : "Признаков готовых решений не найдено. Почти всё решено с первой попытки — если задачи были трудными, можно попросить объяснить пару решений."];
    const pctMulti = Math.round(a.multi / a.n * 100);
    card.appendChild(h(`<div class="t-verdict ${verdict[0]}"><b>${verdict[1]}</b><div class="small">${verdict[2]}</div></div>`));
    card.appendChild(h(`<div class="stats ep-stats" style="margin:12px 0">
      <div class="stat"><b>${a.avg.toFixed(1)}</b><span>попыток в среднем на решённую задачу</span></div>
      <div class="stat"><b>${pctMulti}%</b><span>задач решено после ошибок (${a.multi} из ${a.n}) — исправлял сам</span></div>
      <div class="stat"><b>${a.firstTry}</b><span>решено с первой попытки</span></div>
      <div class="stat ${a.bad.length ? "t-stat-bad" : ""}"><b>${a.bad.length} + ${a.warn.length}</b><span>подозрительных + под вопросом</span></div></div>`));
    card.appendChild(h(`<div class="t-bar3" title="зелёные — сам, жёлтые — под вопросом, красные — подозрительно">
      <span class="good" style="flex:${a.n - a.bad.length - a.warn.length}"></span><span class="warn" style="flex:${a.warn.length}"></span><span class="bad" style="flex:${a.bad.length}"></span></div>`));
    const list = [...a.bad, ...a.warn];
    if (list.length) {
      const order = (mid) => C.modules.findIndex((m) => m.id === mid);
      list.sort((x, y) => (x.level === y.level ? order(x.module) - order(y.module) : x.level === "bad" ? -1 : 1));
      const box = h(`<div class="t-flags"><div class="small muted" style="margin:10px 0 6px">Задачи, на которые стоит посмотреть (нажмите, чтобы открыть код):</div></div>`);
      list.slice(0, 40).forEach((t) => {
        const row = h(`<button type="button" class="t-flag ${t.level}"><span class="t-flag-title">${t.level === "bad" ? "🔴" : "🟡"} ${esc(t.title)} <span class="muted small">· ${esc(modTitle(C, t.module))} · ${t.attempts} ${tries(t.attempts)}</span></span>
          <span class="small">${t.flags.map(esc).join("; ")}${t.good.length ? ` <span class="muted">(${t.good.map(esc).join(", ")})</span>` : ""}</span></button>`);
        row.onclick = () => openTask(t.key);
        box.appendChild(row);
      });
      if (list.length > 40) box.appendChild(h(`<div class="small muted">…и ещё ${list.length - 40}</div>`));
      card.appendChild(box);
    }
    card.appendChild(h(`<p class="small muted" style="margin:10px 0 0">Чем больше попыток и постепенных исправлений, тем вероятнее, что ученик решает сам. Признаки — подсказка, а не доказательство: спросите ученика объяснить код.
      ${a.metaN ? "" : "<br>Данные о вставке кода и уходе с вкладки собираются с сегодняшнего дня — для старых решений анализ идёт по попыткам, времени и самому коду."}</p>`));
    return card;
  }

  // Учитель перепроверяет код ученика: видны все тесты, включая скрытые (ученику они не показываются)
  function recheckBox(task, code) {
    const box = h(`<div class="t-recheck"><button type="button" class="btn btn-ghost btn-sm">🔍 Проверить этот код (все тесты, со скрытыми)</button><div class="t-recheck-out"></div></div>`);
    const btn = box.querySelector("button"), out = box.querySelector(".t-recheck-out");
    const pre = (s) => `<pre>${esc(s)}</pre>`;
    const fmtIn = (t) => t.label || t.assert || (t.input != null ? String(t.input) : "") || "(без ввода)";
    btn.onclick = async () => {
      btn.disabled = true;
      out.innerHTML = `<p class="small muted">Проверяю… (первый запуск Python может занять несколько секунд)</p>`;
      try {
        const res = await PyStart.gradeTask(task, code);
        const passed = res.filter((r) => r.pass).length;
        out.innerHTML = `<p class="small" style="margin:8px 0 4px"><b>Пройдено ${passed} из ${res.length}</b></p>
          <div class="t-recheck-wrap"><table class="tests"><thead><tr><th>#</th><th>Ввод / проверка</th><th>Ожидается</th><th>Получено</th><th>Результат</th></tr></thead><tbody>${res.map((r) => {
            const t = r.test;
            let got = r.res.status === "timeout" ? "— (превышено время)" : (r.res.out || "") + (r.res.err ? "\n" + r.res.err : "");
            if (t.assert && r.res.status === "ok") got = "✓ " + (t.expect || "без ошибок");
            if (t.assert && r.res.status === "assert") got = r.res.err.trim().split("\n").pop().replace(/^AssertionError:\s*/, "");
            return `<tr class="${r.pass ? "" : "t-recheck-bad"}"><td>${r.index + 1}${t.hidden ? " 🔒" : ""}</td><td>${pre(fmtIn(t))}</td>
              <td>${pre(r.expected ?? t.expect ?? "без ошибок")}</td><td>${pre(got.trim() || "(пусто)")}</td>
              <td class="${r.pass ? "t-ok" : "t-bad"}">${r.pass ? "✓ пройден" : "✗ " + esc(r.reason)}</td></tr>`;
          }).join("")}</tbody></table></div>`;
      } catch (x) { out.innerHTML = `<p class="small t-bad">Не удалось проверить: ${esc(x.message)}</p>`; }
      btn.disabled = false;
    };
    return box;
  }

  // «Отработка 2.0 / 3.0»: всего задач в курсе и сколько решил ученик (графа таблицы или запасной путь — в JSON модулей)
  const bonusTotal = (C, f) => C.modules.reduce((a, m) => a + (m.tasks || []).filter((t) => t[f]).length, 0);
  const bonusVal = (s, f) => {
    const v = s[f] !== "" && s[f] != null ? s[f] : s.mods ? s.mods[f] : null;
    return v == null || v === "" ? null : Number(v) || 0;
  };
  const bonusCell = (C, s, f) => {
    const v = bonusVal(s, f), tot = bonusTotal(C, f);
    return `<td class="t-bonus" title="решено ${v ?? 0} из ${tot}">${v == null ? '<span class="muted">—</span>' : v ? `<b>${v}</b>` : "0"}</td>`;
  };

  const codeBox = (code) => {
    const pre = document.createElement("pre");
    pre.className = "t-pre";
    pre.textContent = code;
    return pre;
  };

  /* Задачи: по модулям, по каждой задаче — статус, число попыток, код каждой попытки */
  function tasksPane(C, pane, events, checks) {
    if (!checks.length) { pane.appendChild(h(`<div class="card"><p style="margin:0">Ученик ещё не отправлял решения на проверку.</p></div>`)); return; }
    const byTask = new Map();
    checks.forEach((e) => {   // события идут от новых к старым
      const k = e.module + "." + e.item;
      if (!byTask.has(k)) byTask.set(k, { module: e.module, item: e.item, title: e.title, list: [] });
      byTask.get(k).list.push(e);
    });
    const hard = [...byTask.values()].filter((t) => t.list.filter((e) => !ok(e.ok)).length >= 3);
    if (hard.length) {
      pane.appendChild(h(`<div class="note warn" style="margin-bottom:14px"><div class="note-title">Где трудно</div>
        ${hard.map((t) => `<div>• ${esc(t.title)} — ${t.list.filter((e) => !ok(e.ok)).length} неудачных проверок, ${t.list.some((e) => ok(e.ok)) ? "в итоге решено" : "<b>не решено</b>"}</div>`).join("")}</div>`));
    }
    const order = (mid) => C.modules.findIndex((m) => m.id === mid);
    const groups = {};
    byTask.forEach((t) => (groups[t.module] = groups[t.module] || []).push(t));
    Object.keys(groups).sort((a, b) => order(a) - order(b)).forEach((mid) => {
      const card = h(`<div class="card" style="margin-bottom:14px"><h2 style="margin:0 0 8px;text-transform:none;font-size:17px">${esc(modTitle(C, mid))}</h2></div>`);
      groups[mid].forEach((t) => {
        const solved = t.list.some((e) => ok(e.ok));
        const last = t.list[0];
        const d = h(`<details class="t-task" data-key="${esc(t.module + "." + t.item)}"><summary>
          <span class="t-task-title">${esc(t.title)}</span>
          <span class="t-task-meta">${t.list.length} ${t.list.length === 1 ? "проверка" : t.list.length < 5 ? "проверки" : "проверок"} · ${when(last.ts || last.at)}</span>
          <span class="tl-badge ${solved ? "good" : "bad"}">${solved ? "✓ решено" : "✗ не решено"}</span></summary><div class="t-attempts"></div></details>`);
        const box = d.querySelector(".t-attempts");
        t.list.forEach((e, i) => {
          const a = h(`<div class="t-attempt"><div class="t-attempt-head"><b>Попытка ${t.list.length - i}</b> · <span class="muted">${when(e.ts || e.at)}</span> ${resultBadge(e)}</div>
            ${cleanDetail(e.detail) ? `<div class="small muted">${esc(cleanDetail(e.detail))}</div>` : ""}</div>`);
          if (e.code) {
            a.appendChild(codeBox(e.code));
            const task = (C.modules.find((x) => x.id === t.module) || { tasks: [] }).tasks.find((x) => x.id === t.item);
            if (task && task.tests && window.PyStart) a.appendChild(recheckBox(task, e.code));
          }
          box.appendChild(a);
        });
        card.appendChild(d);
      });
      pane.appendChild(card);
    });
  }

  /* Тесты: каждая попытка с ответами ученика на каждый вопрос */
  function testsPane(C, pane, events, checks, quizzes) {
    if (!quizzes.length) { pane.appendChild(h(`<div class="card"><p style="margin:0">Ученик ещё не сдавал тесты.</p></div>`)); return; }
    const top = h(`<label class="small t-only"><input type="checkbox" ${state.onlyWrong ? "checked" : ""}> показывать только вопросы с ошибками</label>`);
    pane.appendChild(top);
    const list = h(`<div></div>`);
    pane.appendChild(list);
    const draw = () => {
      list.innerHTML = "";
      quizzes.forEach((e, idx) => {
        let data = null;
        try { data = e.code ? JSON.parse(e.code) : null; } catch (x) { data = null; }
        const ans = data && data.answers;
        const d = h(`<details class="card t-quiz" ${idx === 0 ? "open" : ""}><summary>
          <span class="t-task-title">${esc(e.title || "Тест")}</span>
          <span class="t-task-meta">${esc(modTitle(C, e.module))} · ${when(e.ts || e.at)} · ${esc(e.detail || "")}</span>
          ${resultBadge(e)}</summary><div class="t-answers"></div></details>`);
        const box = d.querySelector(".t-answers");
        if (!ans) box.appendChild(h(`<p class="small muted">Ответы по вопросам не сохранялись: тест пройден до обновления журнала.</p>`));
        else {
          ans.forEach((r, i) => {
            if (state.onlyWrong && r.g === r.m) return;
            const cls = r.g === r.m ? "good" : r.g > 0 ? "part" : "bad";
            const mark = r.g === r.m ? "✓" : r.g > 0 ? "◐" : "✗";
            const q = h(`<div class="t-ans ${cls}"><div class="t-ans-head"><span class="t-ans-mark">${mark}</span> <b>Вопрос ${i + 1}</b> <span class="muted small">· ${r.g} из ${r.m} балл.</span></div>
              <div class="t-ans-q">${esc(r.q)}</div></div>`);
            if (r.code) q.appendChild(codeBox(r.code));
            const row = (label, val, kind) => {
              const el = h(`<div class="t-ans-row ${kind}"><span class="t-ans-label">${label}</span><span class="t-ans-val"></span></div>`);
              el.querySelector(".t-ans-val").textContent = val || "— (нет ответа)";
              return el;
            };
            q.appendChild(row("Ответ ученика:", r.a, cls));
            if (r.g !== r.m) q.appendChild(row("Правильно:", r.c, "good"));
            box.appendChild(q);
          });
          if (!box.children.length) box.appendChild(h(`<p class="small muted">Ошибок нет.</p>`));
        }
        list.appendChild(d);
      });
    };
    top.querySelector("input").onchange = (ev) => { state.onlyWrong = ev.target.checked; draw(); };
    draw();
  }

  /* История: все действия по времени */
  function historyPane(C, pane, events) {
    const tl = h(`<div class="card"><div class="t-feed-head"><h2 style="margin:0">Вся история</h2>
      <label class="small"><input type="checkbox" ${state.showOpens ? "checked" : ""}> показывать открытия страниц</label></div><div class="tl"></div></div>`);
    const draw = () => {
      const evs = events.filter((e) => state.showOpens || e.type !== "open");
      tl.querySelector(".tl").innerHTML = evs.length ? "" : `<p class="muted">Пока пусто.</p>`;
      evs.forEach((e) => {
        const row = h(eventLine(C, e, false));
        if (e.code && e.type === "check") {
          const d = h(`<details class="t-code"><summary class="small">код решения</summary></details>`);
          d.appendChild(codeBox(e.code));
          row.querySelector(".tl-body").appendChild(d);
        }
        tl.querySelector(".tl").appendChild(row);
      });
    };
    tl.querySelector("input").onchange = (e) => { state.showOpens = e.target.checked; draw(); };
    draw();
    pane.appendChild(tl);
  }

  window.EPTeacher = { view };
})();
