"use client";
import { useEffect, useMemo, useState } from "react";
import { ToolShell } from "@/components/Field";
import { US_STATES } from "@/data/us-states";
import { createClient } from "@/lib/supabase/client";
import { checkPdf, formatDate, imageToCertificatePdf, mergePdfs } from "@/lib/ce/certificate";
import { creditsByYear, cycleStatus, sortCredits, toIso, type CeCredit, type CeSettings, type SortKey } from "@/lib/ce/cycle";

const BUCKET = "ce-certificates";
const EMPTY_SETTINGS: CeSettings = { license_state: null, required_credits: null, renewal_date: null, cycle_years: 2 };

function download(bytes: Uint8Array | string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const fileSafe = (s: string) => s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 60) || "certificate";

export function CeTracker({ userId }: { userId: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [credits, setCredits] = useState<CeCredit[]>([]);
  const [settings, setSettings] = useState<CeSettings>(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "date", desc: true });
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [list, set] = await Promise.all([
        supabase.from("ce_credits").select("id, course_name, provider, completed_on, credits, certificate_path").order("completed_on", { ascending: false }),
        supabase.from("ce_settings").select("license_state, required_credits, renewal_date, cycle_years").maybeSingle(),
      ]);
      if (list.error) setError("We couldn't load your CE records. Refresh to try again.");
      setCredits((list.data ?? []).map((c) => ({ ...c, credits: Number(c.credits) })));
      if (set.data) setSettings(set.data);
      setLoading(false);
    })();
  }, [supabase]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? credits.filter((c) => `${c.course_name} ${c.provider} ${c.completed_on}`.toLowerCase().includes(q))
      : credits;
    return sortCredits(filtered, sort.key, sort.desc);
  }, [credits, query, sort]);

  const total = credits.reduce((s, c) => s + c.credits, 0);
  const cycle = cycleStatus(credits, settings);
  const byYear = creditsByYear(credits);

  async function viewCertificate(c: CeCredit) {
    if (!c.certificate_path) return;
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(c.certificate_path, 300);
    if (error || !data) return setError("We couldn't open that certificate. Try again.");
    window.open(data.signedUrl, "_blank", "noopener");
  }

  async function remove(c: CeCredit) {
    setBusy(c.id);
    const { error } = await supabase.from("ce_credits").delete().eq("id", c.id);
    if (!error && c.certificate_path) await supabase.storage.from(BUCKET).remove([c.certificate_path]);
    if (error) setError("We couldn't delete that course. Try again.");
    else setCredits((list) => list.filter((x) => x.id !== c.id));
    setBusy(null);
  }

  async function downloadAll() {
    setBusy("all");
    setError(null);
    try {
      const files: Uint8Array[] = [];
      for (const c of shown) {
        if (!c.certificate_path) continue;
        const { data, error } = await supabase.storage.from(BUCKET).download(c.certificate_path);
        if (error || !data) throw error;
        files.push(new Uint8Array(await data.arrayBuffer()));
      }
      download(await mergePdfs(files), `CE-certificates-${toIso(new Date())}.pdf`, "application/pdf");
    } catch {
      setError("We couldn't build the combined PDF. Try again.");
    }
    setBusy(null);
  }

  function downloadCsv() {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = [["Date completed", "Course", "Provider", "Credits"], ...shown.map((c) => [c.completed_on, c.course_name, c.provider, c.credits])];
    download(rows.map((r) => r.map(esc).join(",")).join("\n"), `CE-log-${toIso(new Date())}.csv`, "text/csv");
  }

  const header = (key: SortKey, label: string, className = "") => (
    <th className={`px-3 py-2 font-medium ${className}`}>
      <button
        onClick={() => setSort((s) => ({ key, desc: s.key === key ? !s.desc : key === "date" || key === "credits" }))}
        className="inline-flex items-center gap-1 hover:text-teal-700"
      >
        {label}
        <span className="text-xs text-slate-400">{sort.key === key ? (sort.desc ? "▼" : "▲") : ""}</span>
      </button>
    </th>
  );

  return (
    <ToolShell
      title="CE tracker"
      intro="Snap a photo of each certificate of completion. We turn it into a clean PDF, file it by date, course and provider, and count your credits toward your next license renewal."
    >
      {error && <p className="mb-6 rounded-md bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg bg-slate-50 p-4">
          <div className="text-xs uppercase tracking-wide text-slate-500">Total CE credits</div>
          <div className="mt-1 text-2xl font-semibold" data-testid="total-credits">{loading ? "…" : total}</div>
          <div className="mt-1 text-sm text-slate-600">
            {credits.length} course{credits.length === 1 ? "" : "s"}
            {byYear.length > 0 && ` · ${byYear.slice(0, 3).map(([y, t]) => `${y}: ${t}`).join(", ")}`}
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 p-4 md:col-span-2">
          <div className="text-xs uppercase tracking-wide text-slate-500">This renewal cycle</div>
          {cycle ? (
            <>
              <div className={`mt-1 text-2xl font-semibold ${cycle.tone === "good" ? "text-teal-700" : cycle.tone === "warn" ? "text-amber-700" : "text-rose-700"}`}>
                {cycle.earned} of {cycle.required} credits
              </div>
              <div className="mt-2 h-2 rounded-full bg-slate-200">
                <div
                  className={`h-2 rounded-full ${cycle.tone === "good" ? "bg-teal-600" : cycle.tone === "warn" ? "bg-amber-500" : "bg-rose-600"}`}
                  style={{ width: `${Math.min(100, (cycle.earned / cycle.required) * 100)}%` }}
                />
              </div>
              <div className="mt-2 text-sm text-slate-600">
                {cycle.remaining === 0
                  ? "You've met your requirement for this cycle."
                  : `${cycle.remaining} more needed`}
                {" · "}
                {cycle.daysLeft >= 0
                  ? `renewal due ${formatDate(cycle.end)} (${cycle.daysLeft} days)`
                  : `renewal date ${formatDate(cycle.end)} has passed`}
                {` · counting courses from ${formatDate(cycle.start)}`}
              </div>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-600">Add your renewal date and required credits below to track your progress.</p>
          )}
        </div>
      </div>

      {!loading && (
      <RenewalSettings
        settings={settings}
        onSave={async (next) => {
          const { error } = await supabase
            .from("ce_settings")
            .upsert({ user_id: userId, ...next, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
          if (error) {
            setError("We couldn't save your renewal settings. Try again.");
            return false;
          }
          setSettings(next);
          return true;
        }}
      />
      )}

      <AddCertificate
        onAdd={async (info, file) => {
          const bytes = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf") ? await checkPdf(file) : await imageToCertificatePdf(file, info);
          const id = crypto.randomUUID();
          const path = `${userId}/${id}.pdf`;
          const up = await supabase.storage.from(BUCKET).upload(path, new Blob([bytes as BlobPart], { type: "application/pdf" }), { contentType: "application/pdf" });
          if (up.error) throw up.error;
          const { data, error } = await supabase
            .from("ce_credits")
            .insert({ id, user_id: userId, course_name: info.courseName, provider: info.provider, completed_on: info.completedOn, credits: info.credits, certificate_path: path })
            .select("id, course_name, provider, completed_on, credits, certificate_path")
            .single();
          if (error || !data) {
            await supabase.storage.from(BUCKET).remove([path]);
            throw error;
          }
          setCredits((list) => [{ ...data, credits: Number(data.credits) }, ...list]);
          return bytes;
        }}
      />

      <div className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-xl font-semibold">Your courses</h2>
          <div className="flex flex-wrap gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search course or provider"
              className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />
            <button onClick={downloadCsv} disabled={!shown.length} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-40">
              Export CSV
            </button>
            <button onClick={downloadAll} disabled={!shown.length || busy === "all"} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-40">
              {busy === "all" ? "Building PDF…" : "Download all as one PDF"}
            </button>
          </div>
        </div>

        {loading ? (
          <p className="mt-6 text-slate-500">Loading…</p>
        ) : !credits.length ? (
          <p className="mt-6 text-slate-600">No courses yet. Add your first certificate above.</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  {header("date", "Date")}
                  {header("course", "Course")}
                  {header("provider", "Provider")}
                  {header("credits", "Credits", "text-right")}
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {shown.map((c) => (
                  <Row key={c.id} c={c} busy={busy === c.id} onView={() => viewCertificate(c)} onDelete={() => remove(c)} />
                ))}
              </tbody>
              <tfoot className="border-t border-slate-200 bg-slate-50 font-medium">
                <tr>
                  <td className="px-3 py-2" colSpan={3}>{query ? `${shown.length} matching` : "Total"}</td>
                  <td className="px-3 py-2 text-right">{shown.reduce((s, c) => s + c.credits, 0)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
      <p className="mt-6 text-sm text-slate-600">
        Requirements differ by state, and some states limit self-study hours or require set topics such as infection
        control or opioid prescribing. Check your state dental board for the exact rules.
      </p>
    </ToolShell>
  );
}

function Row({ c, busy, onView, onDelete }: { c: CeCredit; busy: boolean; onView: () => void; onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <tr className="border-t border-slate-100">
      <td className="whitespace-nowrap px-3 py-2">{formatDate(c.completed_on)}</td>
      <td className="px-3 py-2">{c.course_name}</td>
      <td className="px-3 py-2">{c.provider}</td>
      <td className="px-3 py-2 text-right">{c.credits}</td>
      <td className="whitespace-nowrap px-3 py-2 text-right">
        {confirming ? (
          <>
            <span className="mr-2 text-slate-600">Delete?</span>
            <button onClick={onDelete} disabled={busy} className="mr-2 font-medium text-rose-700 hover:underline">Yes</button>
            <button onClick={() => setConfirming(false)} className="text-slate-600 hover:underline">No</button>
          </>
        ) : (
          <>
            {c.certificate_path && <button onClick={onView} className="mr-3 font-medium text-teal-700 hover:underline">View PDF</button>}
            <button onClick={() => setConfirming(true)} className="text-slate-500 hover:text-rose-700">Delete</button>
          </>
        )}
      </td>
    </tr>
  );
}

function RenewalSettings({ settings, onSave }: { settings: CeSettings; onSave: (s: CeSettings) => Promise<boolean> }) {
  const [draft, setDraft] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(!settings.renewal_date);

  return (
    <details className="mt-6 rounded-xl border border-slate-200 p-4" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="cursor-pointer font-medium">License renewal settings</summary>
      <div className="mt-4 grid gap-4 sm:grid-cols-4">
        <label className="block text-sm">
          <span className="text-slate-700">License state</span>
          <select
            value={draft.license_state ?? ""}
            onChange={(e) => setDraft({ ...draft, license_state: e.target.value || null })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
          >
            <option value="">Choose a state</option>
            {US_STATES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Credits required per cycle</span>
          <input
            type="number"
            min={0}
            value={draft.required_credits ?? ""}
            onChange={(e) => setDraft({ ...draft, required_credits: e.target.value === "" ? null : Number(e.target.value) })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Cycle length</span>
          <select
            value={draft.cycle_years ?? 2}
            onChange={(e) => setDraft({ ...draft, cycle_years: Number(e.target.value) })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
          >
            {[1, 2, 3, 4, 5].map((y) => <option key={y} value={y}>{y} year{y === 1 ? "" : "s"}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Next renewal date</span>
          <input
            type="date"
            value={draft.renewal_date ?? ""}
            onChange={(e) => setDraft({ ...draft, renewal_date: e.target.value || null })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
      </div>
      <button
        onClick={async () => {
          setSaving(true);
          setSaved(await onSave(draft));
          setSaving(false);
        }}
        disabled={saving}
        className="mt-4 rounded-md bg-teal-700 px-5 py-2 font-medium text-white hover:bg-teal-800 disabled:opacity-40"
      >
        {saving ? "Saving…" : "Save renewal settings"}
      </button>
      {saved && <span className="ml-3 text-sm text-teal-700">Saved</span>}
    </details>
  );
}

interface AddInfo {
  courseName: string;
  provider: string;
  completedOn: string;
  credits: number;
}

function AddCertificate({ onAdd }: { onAdd: (info: AddInfo, file: File) => Promise<Uint8Array> }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [info, setInfo] = useState<AddInfo>({ courseName: "", provider: "", completedOn: toIso(new Date()), credits: 1 });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [last, setLast] = useState<{ bytes: Uint8Array; name: string } | null>(null);
  const [inputKey, setInputKey] = useState(0);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const isPdf = file ? file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf") : false;
  const ready = file && info.courseName.trim() && info.provider.trim() && info.completedOn && info.credits > 0;

  return (
    <div className="mt-10 rounded-xl border border-slate-200 p-6">
      <h2 className="text-xl font-semibold">Add a certificate</h2>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div>
          <label className="flex h-full min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 p-4 text-center hover:border-teal-600">
            {preview && !isPdf ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Certificate preview" className="max-h-72 rounded object-contain" />
            ) : (
              <>
                <span className="font-medium text-teal-800">{file ? file.name : "Take a photo or choose a file"}</span>
                <span className="mt-1 text-sm text-slate-500">{file ? "Tap to change" : "JPG, PNG, HEIC, or PDF"}</span>
              </>
            )}
            <input
              key={inputKey}
              type="file"
              accept="image/*,application/pdf"
              className="sr-only"
              data-testid="certificate-input"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setFile(f);
                setMessage(null);
                setPreview(f && !f.type.includes("pdf") ? URL.createObjectURL(f) : null);
              }}
            />
          </label>
        </div>
        <div className="space-y-3">
          <Text label="Course name" value={info.courseName} onChange={(v) => setInfo({ ...info, courseName: v })} placeholder="e.g. Implant Restorations Update" />
          <Text label="CE provider" value={info.provider} onChange={(v) => setInfo({ ...info, provider: v })} placeholder="e.g. ADA CE Online" />
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="text-slate-700">Date completed</span>
              <input
                type="date"
                value={info.completedOn}
                max={toIso(new Date())}
                onChange={(e) => setInfo({ ...info, completedOn: e.target.value })}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-700">CE credits</span>
              <input
                type="number"
                min={0}
                step={0.25}
                value={info.credits}
                onChange={(e) => setInfo({ ...info, credits: Number(e.target.value) })}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
          </div>
          <button
            disabled={!ready || saving}
            onClick={async () => {
              if (!file) return;
              setSaving(true);
              setMessage(null);
              try {
                const bytes = await onAdd({ ...info, courseName: info.courseName.trim(), provider: info.provider.trim() }, file);
                setLast({ bytes, name: `${info.completedOn}-${fileSafe(info.courseName)}.pdf` });
                setMessage({ ok: true, text: `Saved "${info.courseName.trim()}" as a PDF.` });
                setFile(null);
                setPreview(null);
                setInputKey((k) => k + 1);
                setInfo((i) => ({ ...i, courseName: "", credits: 1 }));
              } catch {
                setMessage({ ok: false, text: "We couldn't save that certificate. Check the file and try again." });
              }
              setSaving(false);
            }}
            className="w-full rounded-md bg-teal-700 px-6 py-3 font-medium text-white hover:bg-teal-800 disabled:opacity-40"
          >
            {saving ? "Saving…" : isPdf ? "Save certificate" : "Convert to PDF and save"}
          </button>
          {message && (
            <p className={`text-sm ${message.ok ? "text-teal-700" : "text-rose-700"}`}>
              {message.text}{" "}
              {message.ok && last && (
                <button onClick={() => download(last.bytes, last.name, "application/pdf")} className="font-medium underline">
                  Download it
                </button>
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Text({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block text-sm">
      <span className="text-slate-700">{label}</span>
      <input
        value={value}
        maxLength={300}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-teal-600"
      />
    </label>
  );
}
