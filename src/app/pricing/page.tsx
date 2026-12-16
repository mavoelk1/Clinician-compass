import type { Metadata } from "next";
import { PricingCards } from "@/components/PricingCards";

export const metadata: Metadata = { title: "Pricing | Clinician Compass" };

export default function PricingPage() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-center text-4xl font-bold">Simple pricing for your whole career</h1>
      <p className="mx-auto mt-4 max-w-2xl text-center text-slate-600">
        Less than one contract review a year. Cancel anytime, and switch from Student to Dentist when you graduate.
      </p>
      <div className="mt-12">
        <PricingCards />
      </div>
    </section>
  );
}
