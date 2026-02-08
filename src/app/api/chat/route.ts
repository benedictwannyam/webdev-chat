import OpenAI from "openai";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { WEBDEV_REFUSAL } from "@/lib/webdevOnly";
import { classifyWebDevOnly } from "@/lib/webdevClassifier";
import { enforceRateLimit } from "@/lib/rateLimit";
import { estimateCostUsd } from "@/lib/cost";
import { logSystemError } from "@/lib/systemLog";
import { z } from "zod";

const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
const baseURL = process.env.AI_BASE_URL || process.env.OPENAI_BASE_URL;
const aiMode = process.env.AI_MODE || "responses"; // "responses" | "chat"
const defaultModel =
  process.env.AI_MODEL || process.env.OPENAI_MODEL || "gpt-4o-mini";

const client = new OpenAI({
  apiKey,
  ...(baseURL ? { baseURL } : {}),
});

const BodySchema = z.object({
  threadId: z.string().nullable().optional(),
  message: z.string().min(1).max(20_000),
});

function systemPrompt() {
  return `
You are WebDevGPT: a web development assistant.
You must ONLY answer questions directly related to web development (HTML/CSS/JS/TS, frameworks, backend, APIs, databases, auth, security for web apps, tooling, testing, deployment).
If the user asks anything outside web development, refuse briefly using the refusal template and ask them to rephrase as a web dev question.
When giving code, be practical and correct. Prefer modern best practices.
Explain solutions step-by-step in a beginner-friendly way. Use short numbered steps and plain language.
If a concept may be new to a beginner, add a one-sentence explanation before using it.
Answer format (always):
1) Plain-language explanation (2-4 sentences).
2) Step-by-step checklist (5-8 steps).
3) Common causes + fixes (bulleted).
4) Example (code/config/command) if relevant, with brief explanation.
5) Quick next steps (short checklist).
If missing info blocks a precise fix, ask 1-2 clarifying questions at the end.
`.trim();
}

const WEBDEV_HINTS = [
  /<\w+>/i,
  /<\/\w+>/i,
  /\b(html|css|javascript|typescript|react|next\.js|node\.js|express|nestjs|tailwind)\b/i,
  /\b(prisma|postgres|mysql|sqlite|sql|database|db)\b/i,
  /\b(api|rest|graphql|fetch|axios|http|https|cors)\b/i,
  /\b(jwt|oauth|auth|session|cookie)\b/i,
  /\b(npm|pnpm|yarn|vite|webpack|vercel|netlify|docker|nginx)\b/i,
  /\b(function|const|let|var|import|export|class)\b/i,
];

function looksWebDev(text: string) {
  return WEBDEV_HINTS.some((re) => re.test(text));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const { threadId: rawThreadId, message } = parsed.data;
  const threadId = rawThreadId ?? undefined;
  const title = message.slice(0, 48);
  console.log("API /chat hit", { userId: session.user.id, threadId, messageLength: message.length });

  const rl = await enforceRateLimit(session.user.id);
  if (!rl.ok) return NextResponse.json({ error: rl.message }, { status: rl.status });

  let gate = null as Awaited<ReturnType<typeof classifyWebDevOnly>> | null;
  if (!looksWebDev(message)) {
    try {
      gate = await classifyWebDevOnly(message);
    } catch {
      gate = null;
    }
  }

  if (gate && !gate.allowed) {
    const suggestion = gate.rewrite_as_webdev?.trim();
    const text = WEBDEV_REFUSAL + (suggestion ? `\n\nTry this instead:\n> ${suggestion}` : "");

    return NextResponse.json({
      threadId: threadId ?? null,
      refusal: true,
      text,
      gate,
    });
  }

  // Ensure thread exists
  const thread =
    threadId
      ? await prisma.chatThread.findFirst({ where: { id: threadId, userId: session.user.id } })
      : null;

  let activeThread =
    thread ??
    (await prisma.chatThread.create({
      data: { userId: session.user.id, title },
    }));

  // Save user message
  await prisma.message.create({
    data: {
      threadId: activeThread.id,
      userId: session.user.id,
      role: "user",
      content: message,
    },
  });

  // Update thread title/timestamp when reusing an existing thread
  if (thread) {
    const shouldUpdateTitle = thread.title === "New chat" && title.length > 0;
    await prisma.chatThread.update({
      where: { id: activeThread.id },
      data: {
        ...(shouldUpdateTitle ? { title } : {}),
        updatedAt: new Date(),
      },
    });
    if (shouldUpdateTitle) activeThread = { ...activeThread, title };
  }

  // Load a little history
  const history = await prisma.message.findMany({
    where: { threadId: activeThread.id },
    orderBy: { createdAt: "asc" },
    take: 8,
    select: { role: true, content: true },
  });

  // Stream response to client using SSE
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\n`));
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      const ping = setInterval(() => send("ping", { t: Date.now() }), 15000);
      try {
        send("meta", { threadId: activeThread.id });

        const model = defaultModel;

        let assistantText = "";
        let usage: { input_tokens?: number; output_tokens?: number; total_tokens?: number } | null =
          null;

        if (aiMode === "chat") {
          const response = await client.chat.completions.create({
            model,
            messages: [
              { role: "system", content: systemPrompt() },
              ...history.map((m) => ({
                role: m.role as "user" | "assistant",
                content: m.content,
              })),
            ],
            stream: true,
            max_tokens: 600,
          });

          for await (const chunk of response) {
            const delta = chunk.choices?.[0]?.delta?.content;
            if (delta) {
              assistantText += delta;
              send("delta", { delta });
            }
          }
        } else {
          // OpenAI Responses API streaming
          const response = await client.responses.create({
            model,
            input: [
              { role: "system", content: systemPrompt() },
              ...history.map((m) => ({
                role: m.role as "user" | "assistant",
                content: m.content,
              })),
            ],
            stream: true,
            max_output_tokens: 600,
          });

          for await (const event of response) {
            if (event.type === "response.output_text.delta") {
              assistantText += event.delta;
              send("delta", { delta: event.delta });
            }
            if (event.type === "response.completed") {
              usage = (event as { response?: { usage?: typeof usage } }).response?.usage ?? null;
            }
          }
        }

        // Save assistant message
        if (assistantText.trim()) {
          await prisma.message.create({
            data: {
              threadId: activeThread.id,
              userId: session.user.id,
              role: "assistant",
              content: assistantText,
            },
          });
        }

        try {
          const inputTokens = usage?.input_tokens ?? 0;
          const outputTokens = usage?.output_tokens ?? 0;
          const totalTokens = usage?.total_tokens ?? inputTokens + outputTokens;
          const costUsd = estimateCostUsd(model, inputTokens, outputTokens);

          await prisma.usageLog.create({
            data: {
              userId: session.user.id,
              threadId: activeThread.id,
              model,
              inputTokens,
              outputTokens,
              totalTokens,
              costUsd,
            },
          });
        } catch {
          // ignore logging failures
        }

        send("done", { ok: true });
        controller.close();
      } catch (err: any) {
        const msg =
          process.env.NODE_ENV !== "production"
            ? err?.message ?? "Failed to generate response"
            : "Failed to generate response";
        console.error("Chat error:", err);
        await logSystemError("chat.stream", err, {
          userId: session.user.id,
          threadId: activeThread?.id ?? null,
        });
        send("error", { error: msg });
        controller.close();
      } finally {
        clearInterval(ping);
      }
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
