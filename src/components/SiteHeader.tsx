import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold text-teal-800">
          Clinician Compass
        </Link>
        <div className="flex items-center gap-6 text-sm text-slate-700">
          <Link href="/roadmap" className="hover:text-teal-700">My roadmap</Link>
          <Link href="/coach" className="hover:text-teal-700">
            Coach <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-900">Soon</span>
          </Link>
          <Link href="/tools" className="hover:text-teal-700">Tools</Link>
          <Link href="/pricing" className="hover:text-teal-700">Pricing</Link>
          <Link href="/login" className="rounded-md bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800">
            Sign in
          </Link>
        </div>
      </nav>
    </header>
  );
}
