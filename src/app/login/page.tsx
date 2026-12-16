import { Suspense } from "react";
import { sendMagicLink } from "./actions";

export const metadata = { title: "Sign in | Clinician Compass" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<section className="mx-auto max-w-md px-6 py-20 text-slate-500">Loading…</section>}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { next, sent, error } = await searchParams;
  return (
    <section className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-3xl font-bold">Sign in</h1>
      {sent ? (
        <p className="mt-6 rounded-md bg-teal-50 p-4 text-teal-900">Check your email for a sign-in link.</p>
      ) : (
        <form action={sendMagicLink} className="mt-6 space-y-4">
          <p className="text-slate-600">We&apos;ll email you a one-time link. No password needed.</p>
          <input type="hidden" name="next" value={typeof next === "string" ? next : "/account"} />
          <input
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-teal-600"
          />
          {error && <p className="text-sm text-rose-700">Something went wrong sending your link. Please try again.</p>}
          <button className="w-full rounded-md bg-teal-700 px-4 py-3 font-medium text-white hover:bg-teal-800">
            Email me a link
          </button>
        </form>
      )}
    </section>
  );
}
