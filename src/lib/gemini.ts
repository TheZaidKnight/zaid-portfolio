/** Small REST client for the Gemini API. Runs on the server only, because it needs the API key. */

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const EMBEDDING_MODEL = "gemini-embedding-2";
const DEFAULT_CHAT_MODEL = "gemini-3.5-flash-lite";

export function geminiKey() {
  return process.env.GEMINI_API_KEY?.trim() || null;
}

async function post(path: string, body: unknown, signal: AbortSignal) {
  const response = await fetch(`${BASE_URL}/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Api-Revision": "2026-05-20",
      "x-goog-api-key": geminiKey() ?? "",
    },
    body: JSON.stringify(body),
    signal,
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Gemini ${path} failed with ${response.status}: ${detail}`);
  }
  return response;
}

/** Returns one vector per text. They come back normalized, so a dot product is their cosine similarity. */
export async function embed(texts: string[]): Promise<number[][]> {
  const model = `models/${EMBEDDING_MODEL}`;
  const response = await post(
    `${model}:batchEmbedContents`,
    {
      requests: texts.map((text) => ({
        model,
        content: { parts: [{ text }] },
        output_dimensionality: 768,
      })),
    },
    AbortSignal.timeout(5000)
  );
  const { embeddings } = (await response.json()) as { embeddings: { values: number[] }[] };
  return embeddings.map(({ values }) => values);
}

interface StreamEvent {
  event_type?: string;
  delta?: { type: string; text?: string };
  error?: { message?: string };
}

/** Yields the answer piece by piece as Gemini writes it. */
export async function* streamAnswer(
  systemInstruction: string,
  input: string,
  signal: AbortSignal
): AsyncGenerator<string> {
  const response = await post(
    "interactions?alt=sse",
    {
      model: process.env.GEMINI_MODEL?.trim() || DEFAULT_CHAT_MODEL,
      system_instruction: systemInstruction,
      input,
      // The token limit includes the model's thinking, so keep that short.
      generation_config: { max_output_tokens: 1200, thinking_level: "low" },
      stream: true,
      // Visitors' questions are not kept on Google's side.
      store: false,
    },
    AbortSignal.any([signal, AbortSignal.timeout(30_000)])
  );
  if (!response.body) return;

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const data = line.startsWith("data:") ? line.slice(5).trim() : "";
      if (!data || data === "[DONE]") continue;
      const event = JSON.parse(data) as StreamEvent;
      if (event.error) throw new Error(`Gemini stream failed: ${event.error.message}`);
      if (event.event_type === "step.delta" && event.delta?.type === "text" && event.delta.text) {
        yield event.delta.text;
      }
    }
  }
}
