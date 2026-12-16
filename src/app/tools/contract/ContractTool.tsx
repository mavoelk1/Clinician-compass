"use client";
import { useState } from "react";
import { ToolShell } from "@/components/Field";
import { checkContract } from "@/lib/calc/contract";

export function ContractTool() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof checkContract> | null>(null);

  return (
    <ToolShell title="Contract red-flag checker" intro="Paste the text of an associate agreement. We flag the clauses dentists most often regret not negotiating, give you a question to ask for each, and note common terms that seem to be missing. Your text stays in your browser.">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={12}
        placeholder="Paste your contract text here…"
        className="w-full rounded-md border border-slate-300 p-4 font-mono text-sm outline-none focus:border-teal-600"
      />
      <button
        onClick={() => setResult(checkContract(text))}
        disabled={text.trim().length < 50}
        className="mt-4 rounded-md bg-teal-700 px-6 py-3 font-medium text-white hover:bg-teal-800 disabled:opacity-40"
      >
        Check contract
      </button>

      {result && (
        <div className="mt-10 space-y-8">
          <div>
            <h2 className="text-xl font-semibold">Clauses to review ({result.found.length})</h2>
            {result.found.length === 0 && <p className="mt-2 text-slate-600">No common red-flag clauses detected. Have an attorney confirm.</p>}
            <ul className="mt-4 space-y-4">
              {result.found.map((c) => (
                <li key={c.id} className="rounded-lg border border-amber-300 bg-amber-50 p-4">
                  <h3 className="font-semibold">{c.title}</h3>
                  <p className="mt-1 text-sm text-slate-700">{c.whyItMatters}</p>
                  <p className="mt-2 text-sm"><span className="font-medium">Ask:</span> {c.askThis}</p>
                </li>
              ))}
            </ul>
          </div>
          {result.missing.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold">Possibly missing</h2>
              <ul className="mt-3 list-disc space-y-1 pl-6 text-slate-700">
                {result.missing.map((m) => <li key={m.id}>{m.title}</li>)}
              </ul>
            </div>
          )}
          <p className="text-sm text-slate-600">
            This checker looks for common wording and can miss clauses written differently. Always have a contract
            attorney review before you sign.
          </p>
        </div>
      )}
    </ToolShell>
  );
}
