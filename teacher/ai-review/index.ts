// Easy Python — ночной ИИ-разбор решений (Supabase Edge Function «ai-review»).
// Раз в сутки (do=submit) собирает новые принятые решения и отправляет их пакетом
// в Claude Haiku 5.5 (Message Batches API — вдвое дешевле обычных запросов).
// Каждый час (do=poll) забирает готовые разборы и сохраняет их в базу.
//
// Секреты функции (Supabase → Edge Functions → Secrets):
//   ANTHROPIC_API_KEY — ключ из Anthropic Console (задаёт учитель сам);
//   SUPABASE_DB_URL   — есть по умолчанию.
// Запускает её pg_cron с заголовком x-cron-secret (см. supabase_ai.sql).

import Anthropic from "npm:@anthropic-ai/sdk";
import postgres from "npm:postgres@3";

const MODEL = "claude-haiku-5-5";

const SYSTEM = `Ты — опытный учитель информатики. Ты проверяешь решения школьников 10–11 классов (курс Python, подготовка к ЕНТ) и пишешь короткий разбор для их учителя.

Решение уже прошло автоматические тесты, то есть выдаёт правильные ответы на проверочных данных. Твоя задача:
1. Качество: верна ли идея в общем случае (а не только на тестах), есть ли лишнее, неэффективное или неаккуратное; что посоветовать ученику, чтобы он вырос.
2. Самостоятельность: оцени, похоже ли, что ученик написал код сам. Опирайся на факты: тему модуля и что в нём уже пройдено; число неудачных попыток и как менялся код между ними; данные о наборе (meta); сравнение со стилем других решений этого же ученика; совпадение с эталонным решением; признаки сгенерированного кода (приёмы и конструкции сильно выше уровня курса, профессиональные комментарии и docstring, аннотации типов, обработка исключений, которой не требовали, «идеально» оформленный код у ученика, чьи другие решения проще).
   Значения meta: t — символов набрано вручную, p — символов вставлено, mp — самая большая вставка за раз, a — сколько раз уходил с вкладки, as — секунд вне вкладки, ap — символов вставлено сразу после возвращения на вкладку, ac — секунд активной работы, r — запусков программы, sv — ученику было доступно эталонное решение (после 3 ошибок).
   Никакой признак не доказывает списывание. Не обвиняй, пиши «есть признаки», а не «списал». Если данных мало — ставь "unclear". Короткое простое решение ученика уровня курса с первой попытки — это нормально, это "likely_own".
3. Вопросы: 2–3 коротких вопроса, которые учитель может задать ученику устно, чтобы проверить понимание именно этого кода.

Пиши по-русски, просто и кратко, без воды. Обращайся к учителю, а не к ученику (кроме поля advice — это совет ученику на «ты»).`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["quality", "summary", "issues", "advice", "independence", "independence_reason", "questions"],
  properties: {
    quality: { type: "string", enum: ["good", "ok", "weak"], description: "good — хорошее решение; ok — работает, но есть что улучшить; weak — работает лишь на тестах или очень неаккуратно" },
    summary: { type: "string", description: "1–2 предложения для учителя: что сделано и насколько хорошо" },
    issues: { type: "array", items: { type: "string" }, description: "0–4 конкретных замечания по коду" },
    advice: { type: "string", description: "1–2 предложения: совет ученику" },
    independence: { type: "string", enum: ["likely_own", "unclear", "likely_copied"] },
    independence_reason: { type: "string", description: "на каких фактах основана оценка самостоятельности, 1–2 предложения" },
    questions: { type: "array", items: { type: "string" }, description: "2–3 вопроса ученику по этому коду" },
  },
};

const strip = (html: string) =>
  String(html || "").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();

type Item = {
  id: number; key: string; title: string; module: string; statement: string; solution: string;
  code: string; meta: string; failed: number; tries: string[]; other: string[];
};

function prompt(it: Item): string {
  const parts = [
    `Задача: «${it.title}»${it.module ? ` (модуль «${it.module}»)` : ""}`,
    it.statement ? `Условие:\n${strip(it.statement)}` : "Условие: недоступно — суди по названию и коду.",
    it.solution ? `Эталонное решение из курса:\n\`\`\`python\n${it.solution}\n\`\`\`` : "",
    `Принятое решение ученика:\n\`\`\`python\n${it.code}\n\`\`\``,
    `Неудачных проверок до этого решения: ${it.failed}.`,
    ...(it.tries || []).map((c, i) => `Неудачная попытка ${i + 1} из последних (по порядку):\n\`\`\`python\n${c}\n\`\`\``),
    it.meta ? `meta набора: ${it.meta}` : "meta набора: нет данных.",
    ...(it.other || []).map((c, i) => `Другое решение этого же ученика ${i + 1} (для сравнения стиля):\n\`\`\`python\n${c}\n\`\`\``),
  ];
  return parts.filter(Boolean).join("\n\n");
}

Deno.serve(async (req) => {
  const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 1 });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  try {
    const secret = req.headers.get("x-cron-secret") || "";
    const [{ ok }] = await sql`select ai_secret_ok(${secret}) as ok`;
    if (!ok) return json({ ok: false, error: "forbidden" }, 403);

    const url = new URL(req.url);
    const mode = url.searchParams.get("do") || "poll";
    const client = new Anthropic(); // ключ — из секрета ANTHROPIC_API_KEY

    if (mode === "submit") {
      const [{ ai_collect: queued }] = await sql`select ai_collect()`;
      const [{ ai_quota: quota }] = await sql`select ai_quota()`;
      const lim = Math.min(quota, Number(url.searchParams.get("limit")) || quota);
      const [{ ai_pending: items }] = await sql`select ai_pending(${lim})`;
      const list = (items || []) as Item[];
      if (!list.length) return json({ ok: true, queued, sent: 0 });
      const batch = await client.messages.batches.create({
        requests: list.map((it) => ({
          custom_id: "r" + it.id,
          params: {
            model: MODEL,
            max_tokens: 8000,
            system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
            output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
            messages: [{ role: "user", content: prompt(it) }],
          },
        })),
      } as any);
      await sql`select ai_mark_sent(${list.map((i) => i.id)}::bigint[], ${batch.id})`;
      return json({ ok: true, queued, sent: list.length, batch: batch.id });
    }

    // poll: забрать готовые пакеты
    const [{ ai_open_batches: open }] = await sql`select ai_open_batches()`;
    const report: Record<string, unknown> = {};
    for (const id of (open || []) as string[]) {
      const b = await client.messages.batches.retrieve(id);
      if (b.processing_status !== "ended") { report[id] = b.processing_status; continue; }
      const out: unknown[] = [];
      for await (const r of await client.messages.batches.results(id)) {
        const rid = Number(String(r.custom_id).slice(1));
        if (r.result.type === "succeeded") {
          const m = r.result.message;
          const text = m.content.filter((c: any) => c.type === "text").map((c: any) => c.text).join("");
          if (m.stop_reason === "refusal") { out.push({ id: rid, status: "error", result: { error: "ИИ отказался разбирать это решение" } }); continue; }
          try { out.push({ id: rid, status: "done", model: m.model, result: JSON.parse(text) }); }
          catch { out.push({ id: rid, status: "error", result: { error: m.stop_reason === "max_tokens" ? "разбор оборвался" : "ответ ИИ не разобран" } }); }
        } else if (r.result.type === "errored" && r.result.error?.error?.type === "invalid_request_error") {
          out.push({ id: rid, status: "error", result: { error: "запрос отклонён: " + String(r.result.error.error.message || "").slice(0, 200) } });
        } else {
          out.push({ id: rid, status: "queued" }); // ошибка сервера / истёк срок — повторим следующей ночью
        }
      }
      const [{ ai_save: saved }] = await sql`select ai_save(${sql.json(out as any)}, ${id})`;
      report[id] = { saved };
    }
    return json({ ok: true, batches: report });
  } catch (e) {
    return json({ ok: false, error: String((e as Error)?.message || e) }, 500);
  } finally {
    await sql.end();
  }
});
