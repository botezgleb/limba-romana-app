import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const Body = z.object({
  direction: z.enum(["ru-ro", "ro-ru"]),
  source: z.string().min(1).max(500),
  answer: z.string().min(1).max(500),
  references: z.array(z.string().max(500)).max(10),
});

const Verdict = z.object({
  verdict: z.enum(["correct", "minor", "wrong"]),
  feedback: z.string(),
  corrected: z.string(),
});

const SYSTEM = `Ты — преподаватель румынского языка для русскоязычных учеников.
Оцени перевод ученика. Эталонные переводы — лишь примеры: любой естественный и грамматически правильный перевод с тем же смыслом считается верным.
- verdict: "correct" — смысл передан и ошибок нет; "minor" — смысл передан, но есть мелкие ошибки (диакритика, опечатка, артикль, порядок слов); "wrong" — смысл искажён или серьёзные грамматические ошибки.
- feedback: 1–3 коротких предложения по-русски: что именно не так и почему (форма глагола, род, падеж, артикль…). Если всё верно — короткая похвала и, если уместно, альтернативный вариант.
- corrected: исправленный вариант перевода ученика с минимальными правками (если ошибок нет — перевод ученика как есть).`;

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Некорректный запрос" }, { status: 400 });
  const { direction, source, answer, references } = parsed.data;

  const target = direction === "ru-ro" ? "румынский" : "русский";
  const prompt = `Направление: перевод на ${target}.
Исходное предложение: ${source}
Эталонные переводы: ${references.join(" | ")}
Перевод ученика: ${answer}`;

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM,
      messages: [{ role: "user", content: prompt }],
      output_config: { effort: "low", format: betaZodOutputFormat(Verdict) },
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return Response.json({ error: "Модель не смогла оценить перевод" }, { status: 502 });
    }
    return Response.json(response.parsed_output);
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return Response.json({ error: "нет доступа к Claude API — задайте ANTHROPIC_API_KEY в .env.local" }, { status: 503 });
    }
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "слишком много запросов, попробуйте позже" }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      return Response.json({ error: `ошибка API (${error.status ?? "сеть"})` }, { status: 502 });
    }
    // Не APIError — как правило, клиент не нашёл ключ/профиль ещё до запроса.
    console.error(error);
    return Response.json({ error: "не настроен доступ к Claude API — задайте ANTHROPIC_API_KEY в .env.local" }, { status: 503 });
  }
}
