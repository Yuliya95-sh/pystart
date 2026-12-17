/**
 * Easy Python — серверная часть журнала учеников (Google Apps Script).
 *
 * Хранит всё в этой Google-таблице:
 *   лист «События» — каждое действие ученика (урок, проверка задачи, тест, открытие страницы);
 *   лист «Ученики» — одна строка на ученика: последний снимок прогресса.
 *
 * Установка — см. teacher/НАСТРОЙКА.md. Обязательно поменяйте TEACHER_KEY.
 */

// Пароль учителя: его вводят на странице «Для учителя». Поменяйте на свой!
const TEACHER_KEY = "поменяйте-меня";

const EVENTS = "События";
const STUDENTS = "Ученики";
const DELETED = "Удалённые";
const EV_HEAD = ["Время (сервер)", "Время (ученик)", "ID ученика", "Ученик", "Класс", "Действие", "Модуль", "Элемент", "Название", "Успех", "Результат", "Подробности", "Код"];
const DEL_HEAD = ["ID ученика", "Ученик", "Класс", "Удалён", "История перенесена к"];
const ST_HEAD = ["ID ученика", "Ученик", "Класс", "PIN (хэш)", "Первый вход", "Последняя активность", "Прогресс %", "Уроки", "Задачи", "Отработка", "Тесты", "Модули (JSON)", "Прогресс (JSON)", "Действий", "Отработка 2.0", "Отработка 3.0"];

function sheet_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(head);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, head.length).setFontWeight("bold");
  } else if (sh.getLastColumn() < head.length) {
    // в старой таблице добавились новые графы — дописываем заголовки
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight("bold");
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

const cut_ = (s, n) => (s == null ? "" : String(s).slice(0, n));

/* ---------- приём событий от учеников ---------- */
function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: "bad json" }); }
  if (body.action) return json_(teacherPost_(body));
  const st = body.student || {};
  if (!st.sid || !st.name) return json_({ ok: false, error: "no student" });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    // учитель удалил этот аккаунт (например, копию) — ничего не записываем, сайт ученика выйдет из него
    if (deletedIds_().has(st.sid)) return json_({ ok: true, deleted: true });
    const now = new Date();
    const events = (body.events || []).slice(0, 200);
    if (events.length) {
      const rows = events.map((ev) => [
        now, cut_(ev.ts, 40), cut_(ev.sid || st.sid, 40), cut_(ev.name || st.name, 80), cut_(ev.cls || st.cls, 20),
        cut_(ev.type, 20), cut_(ev.module, 20), cut_(ev.item, 60), cut_(ev.title, 200),
        ev.ok === true ? "да" : ev.ok === false ? "нет" : "", cut_(ev.score, 40), cut_(ev.detail, 1000), cut_(ev.code, 20000),
      ]);
      const sh = sheet_(EVENTS, EV_HEAD);
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, EV_HEAD.length).setValues(rows);
    }
    const sent = body.progress;
    const merged = upsertStudent_(st, body.snapshot, sent, events.filter((ev) => !ev.sid || ev.sid === st.sid).length, now, body.progressReset);
    if (!merged) return json_({ ok: true });
    // задачи, решённые на другом устройстве, — вместе с кодом решения
    const fresh = Object.keys(merged.tasks || {}).filter((k) => merged.tasks[k] && !((sent || {}).tasks || {})[k]);
    let code = {};
    if (fresh.length) {
      const all = solvedCode_(st.sid);
      fresh.forEach((k) => { if (all[k]) code[k] = all[k]; });
    }
    return json_({ ok: true, progress: merged, code: code });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- прогресс с нескольких устройств (компьютер + телефон): объединяем, ничего не теряя ---------- */
function mergeProgress_(a, b) {
  a = a || {}; b = b || {};
  const out = {};
  ["lessons", "tasks"].forEach((k) => {
    out[k] = Object.assign({}, a[k] || {});
    Object.keys(b[k] || {}).forEach((x) => { if (b[k][x]) out[k][x] = b[k][x]; });
  });
  out.fails = Object.assign({}, a.fails || {});
  Object.keys(b.fails || {}).forEach((x) => { out.fails[x] = Math.max(Number(out.fails[x]) || 0, Number(b.fails[x]) || 0); });
  out.quiz = Object.assign({}, a.quiz || {});
  Object.keys(b.quiz || {}).forEach((x) => {
    const p = out.quiz[x], q = b.quiz[x];
    if (!p) { out.quiz[x] = q; return; }
    const top = (Number(q.best) || 0) > (Number(p.best) || 0) ? q : p;
    out.quiz[x] = Object.assign({}, top, {
      best: Math.max(Number(p.best) || 0, Number(q.best) || 0),
      attempts: Math.max(Number(p.attempts) || 0, Number(q.attempts) || 0),
      passed: !!(p.passed || q.passed),
    });
  });
  return out;
}

// → объединённый прогресс, если в журнале есть то, чего нет на этом устройстве (иначе null)
function upsertStudent_(st, snap, progress, nEvents, now, reset) {
  const sh = sheet_(STUDENTS, ST_HEAD);
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => r[0]) : [];
  const i = ids.indexOf(st.sid);
  let s = snap || {};
  const prev = i >= 0 ? sh.getRange(i + 2, 1, 1, ST_HEAD.length).getValues()[0] : null;
  let merged = null;
  if (progress && prev && prev[12] && !reset) {
    const m = mergeProgress_(progress, safeParse_(prev[12], {}));
    if (JSON.stringify(m) !== JSON.stringify(mergeProgress_(progress, {}))) {
      merged = m;
      s = {}; // снимок с этого устройства неполный — оставим прежние цифры, устройство пришлёт новые после объединения
    }
    progress = m;
  }
  const row = [
    // PIN из таблицы главнее: его мог сбросить учитель, а старое устройство ученика помнит прежний
    st.sid, cut_(st.name, 80), cut_(st.cls, 20), prev && prev[3] ? "'" + prev[3] : st.pin ? "'" + st.pin : "",
    prev ? prev[4] : now, now,
    s.pct != null ? s.pct : prev ? prev[6] : 0,
    s.lessons != null ? s.lessons : prev ? prev[7] : 0,
    s.tasks != null ? s.tasks : prev ? prev[8] : 0,
    s.extra != null ? s.extra : prev ? prev[9] : 0,
    s.quizzes != null ? s.quizzes : prev ? prev[10] : 0,
    s.mods ? cut_(JSON.stringify(s.mods), 20000) : prev ? prev[11] : "{}",
    progress ? cut_(JSON.stringify(progress), 49000) : prev ? prev[12] : "",
    (prev ? Number(prev[13]) || 0 : 0) + nEvents,
    s.x2 != null ? s.x2 : prev ? prev[14] : 0,
    s.x3 != null ? s.x3 : prev ? prev[15] : 0,
  ];
  if (i >= 0) sh.getRange(i + 2, 1, 1, ST_HEAD.length).setValues([row]);
  else sh.appendRow(row);
  return merged;
}

/* ---------- действия учителя (POST с паролем) ---------- */
function teacherPost_(b) {
  if (b.key !== TEACHER_KEY) return { ok: false, error: "Неверный пароль учителя" };
  if (b.action === "deleteStudents") return deleteStudents_(b.sids || [], b.keep || "");
  if (b.action === "resetPin") return resetPin_(String(b.sid || ""));
  return { ok: false, error: "Неизвестное действие" };
}

const norm_ = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ").replace(/ё/g, "е");

// Хэш PIN — так же, как на сайте (tracker.js → pinHash): SHA-256 от "ep|имя|класс|PIN"
function pinHash_(name, cls, pin) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "ep|" + norm_(name) + "|" + norm_(cls) + "|" + pin, Utilities.Charset.UTF_8);
  return bytes.map((b) => ((b < 0 ? b + 256 : b).toString(16)).padStart(2, "0")).join("");
}

function resetPin_(sid) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_(STUDENTS, ST_HEAD);
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => String(r[0])) : [];
    const i = ids.indexOf(sid);
    if (i < 0) return { ok: false, error: "Ученик не найден" };
    const r = sh.getRange(i + 2, 1, 1, 3).getValues()[0];
    const pin = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    sh.getRange(i + 2, 4).setValue("'" + pinHash_(r[1], r[2], pin));
    return { ok: true, pin, name: r[1], cls: r[2] };
  } finally {
    lock.releaseLock();
  }
}

function deletedIds_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DELETED);
  if (!sh || sh.getLastRow() < 2) return new Set();
  return new Set(sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => String(r[0])));
}

// Удаляет учеников (строки в «Ученики»). keep — ID аккаунта, к которому переносится история копий;
// без keep история удалённых учеников тоже удаляется.
function deleteStudents_(sids, keep) {
  sids = sids.map(String).filter((x) => x && x !== keep);
  if (!sids.length) return { ok: false, error: "Не выбраны ученики" };
  const kill = new Set(sids);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const st = sheet_(STUDENTS, ST_HEAD);
    const n = st.getLastRow() - 1;
    const rows = n > 0 ? st.getRange(2, 1, n, ST_HEAD.length).getValues() : [];
    if (keep && !rows.some((r) => String(r[0]) === keep)) return { ok: false, error: "Аккаунт, который нужно оставить, не найден" };
    const del = sheet_(DELETED, DEL_HEAD), now = new Date();
    let removed = 0;
    for (let i = rows.length - 1; i >= 0; i--) {
      if (!kill.has(String(rows[i][0]))) continue;
      del.appendRow([rows[i][0], rows[i][1], rows[i][2], now, keep]);
      st.deleteRow(i + 2);
      removed++;
    }
    // история действий: переносим к оставшемуся аккаунту или удаляем
    const ev = sheet_(EVENTS, EV_HEAD);
    const m = ev.getLastRow() - 1;
    let moved = 0;
    if (m > 0) {
      const all = ev.getRange(2, 1, m, EV_HEAD.length).getValues();
      if (keep) {
        const keepRow = rows.find((r) => String(r[0]) === keep);
        const col = all.map((r) => {
          if (!kill.has(String(r[2]))) return [r[2], r[3], r[4]];
          moved++;
          return [keep, keepRow[1], keepRow[2]];
        });
        if (moved) ev.getRange(2, 3, m, 3).setValues(col);
      } else {
        const rest = all.filter((r) => !kill.has(String(r[2])));
        if (rest.length < all.length) {
          ev.getRange(2, 1, m, EV_HEAD.length).clearContent();
          // «=…» в коде ученика не должно стать формулой
          const safe = rest.map((r) => r.map((v) => (typeof v === "string" && /^[=+]/.test(v) ? "'" + v : v)));
          if (safe.length) ev.getRange(2, 1, safe.length, EV_HEAD.length).setValues(safe);
          // очищенные строки внизу пустые — getLastRow() их не считает
        }
      }
    }
    return { ok: true, removed, moved };
  } finally {
    lock.releaseLock();
  }
}

/* ---------- чтение: страница учителя и восстановление прогресса ---------- */
function doGet(e) {
  const p = e.parameter || {};
  if (p.action === "restore") return restore_(p);
  if (p.action === "exists") {
    const sh = sheet_(STUDENTS, ST_HEAD);
    const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues() : [];
    return json_({ ok: true, exists: rows.some((r) => r[0] && norm_(r[1]) === norm_(p.name) && norm_(r[2]) === norm_(p.cls)) });
  }
  if (p.key !== TEACHER_KEY) return json_({ ok: false, error: "Неверный пароль учителя" });
  if (p.action === "summary") return json_({ ok: true, students: students_(), events: lastEvents_(400, null) });
  if (p.action === "student") return json_({ ok: true, events: lastEvents_(2000, p.sid) });
  if (p.action === "export") return json_(export_(p));
  return json_({ ok: true, hello: "Easy Python" });
}

function students_() {
  const sh = sheet_(STUDENTS, ST_HEAD);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, ST_HEAD.length).getValues().map((r) => ({
    sid: r[0], name: r[1], cls: r[2], first: r[4], last: r[5], pct: r[6], lessons: r[7], tasks: r[8], extra: r[9], quizzes: r[10],
    mods: safeParse_(r[11], {}), actions: r[13], x2: r[14], x3: r[15],
  }));
}

function lastEvents_(limit, sid) {
  const sh = sheet_(EVENTS, EV_HEAD);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  // для одного ученика просматриваем больше строк с конца, для общей ленты — только последние
  const take = Math.min(n, sid ? 20000 : limit);
  const rows = sh.getRange(n + 1 - take + 1, 1, take, EV_HEAD.length).getValues();
  const out = [];
  for (let k = rows.length - 1; k >= 0 && out.length < limit; k--) {
    const r = rows[k];
    if (sid && r[2] !== sid) continue;
    out.push({ at: r[0], ts: r[1], sid: r[2], name: r[3], cls: r[4], type: r[5], module: r[6], item: r[7], title: r[8], ok: r[9], score: r[10], detail: r[11], code: sid ? r[12] : (r[12] ? "1" : "") });
  }
  return out;
}

function restore_(p) {
  const sh = sheet_(STUDENTS, ST_HEAD);
  if (sh.getLastRow() < 2 || !p.pin) return json_({ ok: false, error: "Ученик не найден" });
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, ST_HEAD.length).getValues();
  const norm = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ").replace(/ё/g, "е");
  for (let k = rows.length - 1; k >= 0; k--) {
    const r = rows[k];
    if (norm(r[1]) === norm(p.name) && norm(r[2]) === norm(p.cls) && r[3] && String(r[3]) === p.pin) {
      return json_({ ok: true, sid: r[0], name: r[1], cls: r[2], progress: safeParse_(r[12], null), code: solvedCode_(r[0]) });
    }
  }
  return json_({ ok: false, error: "Ученик с таким именем, классом и PIN не найден" });
}

// Код последнего принятого решения каждой задачи ученика — чтобы на новом устройстве задачи открывались с его кодом
function solvedCode_(sid) {
  const sh = sheet_(EVENTS, EV_HEAD);
  const n = sh.getLastRow() - 1;
  if (n < 1) return {};
  const take = Math.min(n, 40000);
  const rows = sh.getRange(n + 1 - take + 1, 1, take, EV_HEAD.length).getValues();
  const out = {};
  for (let k = rows.length - 1; k >= 0; k--) {
    const r = rows[k];
    if (String(r[2]) !== String(sid) || r[5] !== "check" || r[9] !== "да" || !r[12]) continue;
    const key = r[6] + "." + r[7];
    if (!(key in out)) out[key] = String(r[12]);
  }
  return out;
}

// Полная выгрузка для переноса в базу данных: ученики целиком (с PIN-хэшем и прогрессом) и события частями
function export_(p) {
  if (p.what === "students") {
    const sh = sheet_(STUDENTS, ST_HEAD);
    const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, ST_HEAD.length).getValues() : [];
    const dsh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DELETED);
    const drows = dsh && dsh.getLastRow() > 1 ? dsh.getRange(2, 1, dsh.getLastRow() - 1, DEL_HEAD.length).getValues() : [];
    return {
      ok: true,
      students: rows.filter((r) => r[0]).map((r) => ({
        sid: String(r[0]), name: r[1], cls: r[2], pin: String(r[3] || ""), first: r[4], last: r[5], pct: r[6], lessons: r[7], tasks: r[8],
        extra: r[9], quizzes: r[10], mods: safeParse_(r[11], {}), progress: safeParse_(r[12], null), actions: r[13], x2: r[14], x3: r[15],
      })),
      deleted: drows.filter((r) => r[0]).map((r) => ({ sid: String(r[0]), name: r[1], cls: r[2], keep: String(r[4] || "") })),
    };
  }
  const sh = sheet_(EVENTS, EV_HEAD);
  const total = Math.max(sh.getLastRow() - 1, 0);
  const from = Math.max(Number(p.offset) || 0, 0), n = Math.min(Math.max(Number(p.limit) || 500, 1), 2000);
  if (from >= total) return { ok: true, total, events: [] };
  const rows = sh.getRange(2 + from, 1, Math.min(n, total - from), EV_HEAD.length).getValues();
  return {
    ok: true, total,
    events: rows.filter((r) => r[2]).map((r) => ({ at: r[0], ts: String(r[1] || ""), sid: String(r[2]), name: r[3], cls: r[4], type: r[5], module: r[6],
      item: String(r[7]), title: r[8], ok: r[9], score: String(r[10] ?? ""), detail: String(r[11] || ""), code: String(r[12] || "") })),
  };
}

function safeParse_(s, d) {
  try { return s ? JSON.parse(s) : d; } catch (e) { return d; }
}
