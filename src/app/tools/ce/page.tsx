import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { CeTracker } from "./CeTracker";

export const metadata = { title: "CE tracker | Clinician Compass" };

export default function Page() {
  return (
    <Suspense fallback={<section className="mx-auto max-w-3xl px-6 py-16 text-slate-500">Loading…</section>}>
      <Tracker />
    </Suspense>
  );
}

async function Tracker() {
  await connection();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-3xl font-bold">CE tracker</h1>
        <p className="mt-3 text-slate-600">The CE tracker saves certificates to your account. Connect Supabase to use it.</p>
      </section>
    );
  }
  const user = await getUser();
  if (!user) redirect("/login?next=/tools/ce");
  return <CeTracker userId={user.id} />;
}
