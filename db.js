/* =========================================================
   Easy Python — связь с журналом.
   Основное хранилище — база Supabase (config.js → supabase).
   Google-таблица (config.js → endpoint) на время перехода получает
   копию действий учеников и служит источником для переноса данных.
   Если supabase не задан, всё работает через Google, как раньше.
   ========================================================= */
(function () {
  "use strict";
  const cfg = () => window.EP_CONFIG || {};
  const ov = (k) => { try { return JSON.parse(localStorage.getItem(k) || '""'); } catch (e) { return ""; } };
  // переопределения — только для локальной проверки
  const sb = () => { const s = cfg().supabase; return s && s.url && s.key ? s : ov("ep.supabase.override") || null; };
  const gas = () => cfg().endpoint || ov("ep.endpoint.override") || "";
  const mirror = () => !!sb() && !!gas() && cfg().mirrorToGoogle !== false;

  const rpcUrl = (fn) => { const s = sb(); return `${s.url.replace(/\/$/, "")}/rest/v1/rpc/${fn}?apikey=${encodeURIComponent(s.key)}`; };
  const TEXT = { "Content-Type": "text/plain;charset=utf-8" };

  async function readJson(r) {
    const t = await r.text();
    try { return JSON.parse(t); } catch (e) { return { ok: false, error: `ответ сервера не прочитан (HTTP ${r.status})`, raw: t.slice(0, 300) }; }
  }

  // ----- Google Apps Script -----
  const G = {
    async post(body) {
      const r = await fetch(gas(), { method: "POST", body, headers: TEXT, redirect: "follow" });
      return readJson(r);
    },
    async get(params) {
      const u = new URL(gas());
      Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
      u.searchParams.set("_", Date.now());
      return readJson(await fetch(u));
    },
  };

  // ----- Supabase: text/plain и apikey в адресе — «простые» запросы без предварительной проверки CORS -----
  const S = {
    async post(body) {
      const r = await fetch(rpcUrl("ep_beacon"), { method: "POST", body, headers: TEXT });
      return readJson(r);
    },
    async get(params) {
      const u = rpcUrl("ep_get") + "&p=" + encodeURIComponent(JSON.stringify(params));
      return readJson(await fetch(u, { cache: "no-store" }));
    },
  };

  window.EPDB = {
    enabled: () => !!(sb() || gas()),
    usesSupabase: () => !!sb(),
    hasGoogle: () => !!gas(),
    google: G,
    // запись от ученика: события + снимок прогресса
    async post(body) {
      if (!sb()) return G.post(body);
      if (mirror()) G.post(body).catch(() => {});   // копия в Google-таблицу, ответ не ждём
      return S.post(body);
    },
    // отправка при закрытии вкладки
    beacon(body) {
      if (!navigator.sendBeacon) return false;
      const blob = () => new Blob([body], { type: "text/plain;charset=utf-8" });
      if (!sb()) return navigator.sendBeacon(gas(), blob());
      if (mirror()) navigator.sendBeacon(gas(), blob());
      return navigator.sendBeacon(rpcUrl("ep_beacon"), blob());
    },
    // чтение: вход ученика, журнал учителя
    async get(params) { return sb() ? S.get(params) : G.get(params); },
    // действия учителя (удаление копий, новый PIN, перенос) — только в основном хранилище
    async teacherPost(data) { const body = JSON.stringify(data); return sb() ? S.post(body) : G.post(body); },
  };
})();
