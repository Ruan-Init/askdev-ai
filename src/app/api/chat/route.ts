import type { NextRequest } from "next/server";
import { getMockReply } from "@/lib/mock";

// NOTE: no `export const runtime` here — with `cacheComponents` enabled in
// next.config.ts, the route-segment `runtime` config is not allowed.
// Route Handlers default to the Node.js runtime, which is what we need
// (ReadableStream + fetch to OpenAI).

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Current answer mode. The key itself is never exposed to the client. */
export async function GET() {
  return Response.json({ mode: process.env.OPENAI_API_KEY ? "openai" : "demo" });
}

function mockStream(reply: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  // Split on word boundaries so the client receives token-like chunks.
  const chunks = reply.split(/(?<=\s)/);
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
        await sleep(14 + Math.random() * 26);
      }
      controller.close();
    },
  });
}

function openAiStream(res: Response): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const data = trimmed.slice(5).trim();
            if (data === "[DONE]") continue;
            try {
              const json: unknown = JSON.parse(data);
              const delta =
                (json as { choices?: { delta?: { content?: string } }[] })
                  .choices?.[0]?.delta?.content ?? "";
              if (delta) controller.enqueue(encoder.encode(delta));
            } catch {
              // Ignore malformed SSE lines.
            }
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
    cancel() {
      reader.cancel().catch(() => undefined);
    },
  });
}

export async function POST(req: NextRequest) {
  let messages: { role: string; content: string }[] = [];
  try {
    const body: unknown = await req.json();
    if (typeof body === "object" && body !== null && Array.isArray((body as { messages?: unknown }).messages)) {
      messages = (body as { messages: { role: string; content: string }[] }).messages;
    }
  } catch {
    return new Response("Invalid JSON body.", { status: 400 });
  }

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const prompt = lastUser?.content ?? "";

  const apiKey = process.env.OPENAI_API_KEY;

  // --- Live mode: stream from OpenAI -------------------------------------
  if (apiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          stream: true,
          messages: [
            {
              role: "system",
              content:
                "You are AskDev AI, a friendly assistant that explains programming concepts clearly and concisely. Use Markdown (bold, inline code, lists, fenced code blocks) in your answers.",
            },
            ...messages.slice(-10),
          ],
        }),
      });
      if (res.ok && res.body) {
        return new Response(openAiStream(res), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
            "X-AskDev-Mode": "openai",
          },
        });
      }
      // OpenAI error (bad key, quota, ...): fall through to the demo reply
      // so the chat never breaks.
    } catch {
      // Network error: fall through to the demo reply.
    }
  }

  // --- Demo mode: stream a local mock reply -------------------------------
  return new Response(mockStream(getMockReply(prompt)), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-AskDev-Mode": "demo",
    },
  });
}
