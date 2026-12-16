export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-8 text-xs leading-relaxed text-slate-500">
        <p>
          Clinician Compass provides educational tools and general information only. It is not legal,
          tax, or financial advice. Talk to a qualified attorney, accountant, or financial planner
          before making decisions.
        </p>
        <p className="mt-2">© {new Date().getFullYear()} Clinician Compass</p>
      </div>
    </footer>
  );
}
