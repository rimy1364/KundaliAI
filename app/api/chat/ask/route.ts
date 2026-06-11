import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getClaudeClient, CLAUDE_MODEL } from "@/lib/ai/claude";
import { buildSystemPrompt } from "@/lib/ai/prompts";

export const runtime = "nodejs";

const bodySchema = z.object({
  kundaliId: z.string().uuid(),
  question: z.string().trim().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })
    )
    .optional()
    .default([]),
});

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);

  if (!parsed.success) {
    return new Response(JSON.stringify(parsed.error.flatten()), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { kundaliId, question, history } = parsed.data;

  const { data: kundali, error } = await supabase
    .from("kundalis")
    .select("name, chart_json")
    .eq("id", kundaliId)
    .single();

  if (error || !kundali) {
    return new Response("Kundali not found", { status: 404 });
  }

  await supabase.from("messages").insert({
    kundali_id: kundaliId,
    user_id: user.id,
    role: "user",
    content: question,
  });

  const client = getClaudeClient();
  const messages = [
    ...history.slice(-4).map((m) => ({ role: m.role, content: m.content })),
    { role: "user" as const, content: question },
  ];

  const stream = client.messages.stream({
    model: CLAUDE_MODEL,
    max_tokens: 500,
    system: buildSystemPrompt(kundali.chart_json, kundali.name),
    messages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    start(controller) {
      let errored = false;

      stream.on("text", (text) => {
        controller.enqueue(encoder.encode(text));
      });

      stream.on("error", (err) => {
        console.error("Claude stream error", err);
        errored = true;
        controller.error(err);
      });

      stream
        .finalMessage()
        .then(async (final) => {
          const fullText = final.content
            .filter((block): block is Extract<typeof block, { type: "text" }> => block.type === "text")
            .map((block) => block.text)
            .join("");

          if (fullText) {
            await supabase.from("messages").insert({
              kundali_id: kundaliId,
              user_id: user.id,
              role: "assistant",
              content: fullText,
            });
          }
        })
        .catch(() => {
          // Stream error already surfaced via the 'error' handler above.
        })
        .finally(() => {
          if (!errored) {
            controller.close();
          }
        });
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
