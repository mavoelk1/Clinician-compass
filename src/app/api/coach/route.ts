import Anthropic from "@anthropic-ai/sdk";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { COACH_INSTRUCTIONS, GUIDES } from "@/lib/coach/guides";
import { memberContext } from "@/lib/coach/context";
import { DAILY_COACH_LIMIT, MAX_HISTORY_MESSAGES, MAX_MESSAGE_CHARS } from "@/lib/coach/limits";
import type { CareerProfile } from "@/lib/profile";
import type { PlanId } from "@/lib/plans";
import { COACH_ENABLED } from "@/lib/features";

const anthropic = new Anthropic();

type ChatTurn = { role: "user" | "assistant"; content: string };

function parseHistory(body: unknown): ChatTurn[] | null {
  const msgs = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(msgs) || msgs.length === 0) return null;
  const turns = msgs.slice(-MAX_HISTORY_MESSAGES).filter(
    (m): m is ChatTurn =>
      (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim() !== "",
  );
  while (turns.length && turns[0].role !== "user") turns.shift();
  if (!turns.length || turns[turns.length - 1].role !== "user") return null;
  return turns.map((t) => ({ role: t.role, content: t.content.slice(0, MAX_MESSAGE_CHARS) }));
}

/** Streams the coach's reply as plain text. Members only, with a daily message cap per plan. */
export async function POST(request: Request) {
  if (!COACH_ENABLED) return new Response("The coach is coming soon.", { status: 503 });
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new Response("Please sign in.", { status: 401 });

  const { data: sub } = await supabase
    .from("subscriptions")
    .select("plan, status")
    .eq("user_id", auth.user.id)
    .maybeSingle();
  const active = sub?.status === "active" || sub?.status === "trialing";
  const plan = (active ? sub?.plan : null) as PlanId | null;
  if (!plan) return new Response("The coach is included with a membership.", { status: 402 });

  const history = parseHistory(await request.json().catch(() => null));
  if (!history) return new Response("Send at least one message.", { status: 400 });

  const { data: used, error: usageError } = await createAdminClient().rpc("increment_coach_usage", {
    p_user: auth.user.id,
  });
  if (usageError) return new Response("Couldn't check your usage. Please try again.", { status: 500 });
  if ((used as number) > DAILY_COACH_LIMIT[plan]) {
    return new Response(
      `You've reached today's limit of ${DAILY_COACH_LIMIT[plan]} coach messages. It resets tomorrow.`,
      { status: 429 },
    );
  }

  const { data: profile } = await supabase
    .from("career_profiles")
    .select("*")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  const stream = anthropic.beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 64000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: [
      // Stable prefix: cached across every member and conversation.
      { type: "text", text: `${COACH_INSTRUCTIONS}\n\n${GUIDES}`, cache_control: { type: "ephemeral" } },
      { type: "text", text: memberContext(profile as CareerProfile | null, plan) },
    ],
    messages: history,
  });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode("\n\nSorry, I can't help with that one. Try asking another way."));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(encoder.encode("\n\n(Reply cut short. Ask me to continue.)"));
        }
      } catch (err) {
        const msg =
          err instanceof Anthropic.RateLimitError
            ? "The coach is busy right now. Please try again in a minute."
            : "Something went wrong reaching the coach. Please try again.";
        console.error("coach error", err);
        controller.enqueue(encoder.encode(`\n\n${msg}`));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
