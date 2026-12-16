"use client";
import { useRef, useState } from "react";

type Turn = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "Which dental schools should I apply to?",
  "Is a 30% of collections offer good?",
  "When should I think about buying a practice?",
  "How do I plan for selling my practice?",
];

export function CoachChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const next: Turn[] = [...turns, { role: "user", content }];
    setTurns([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      if (!res.ok || !res.body) {
        setError(await res.text());
        setTurns(next.slice(0, -1));
        setInput(content);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setTurns([...next, { role: "assistant", content: reply }]);
        bottom.current?.scrollIntoView({ behavior: "smooth" });
      }
    } catch {
      setError("Couldn't reach the coach. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col">
      {turns.length === 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {STARTERS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="rounded-lg border border-slate-200 p-4 text-left text-sm hover:border-teal-600"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-4">
        {turns.map((t, i) => (
          <div key={i} className={t.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                t.role === "user" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-900"
              }`}
            >
              {t.content || (busy && i === turns.length - 1 ? "Thinking…" : "")}
            </div>
          </div>
        ))}
        <div ref={bottom} />
      </div>

      {error && <p className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="sticky bottom-0 mt-6 flex gap-2 bg-white py-3"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={2}
          maxLength={4000}
          placeholder="Ask about schools, contracts, loans, ownership, retirement…"
          className="flex-1 resize-none rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-teal-600"
        />
        <button
          disabled={busy || !input.trim()}
          className="rounded-md bg-teal-700 px-5 font-medium text-white hover:bg-teal-800 disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  );
}
