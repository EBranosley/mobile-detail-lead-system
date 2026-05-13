"use client";

import { useMemo } from "react";
import { ChevronDownIcon } from "lucide-react";

import { useLandingSettings } from "@/components/landing/landing-settings-provider";

const REST_FAQS = [
  {
    q: "How long does a detail take?",
    a: "Most visits land between 2 and 5 hours depending on the package, vehicle size, and how much love the interior needs. We quote a realistic window up front so you can plan your day.",
  },
  {
    q: "Do you need access to water or power?",
    a: "We roll self-contained for most jobs. If your situation needs something special—gated community, water hookup, or commercial lot—we note it when we confirm your booking.",
  },
  {
    q: "Can you remove pet hair?",
    a: "Absolutely. It is one of our most requested add-ons in Tampa Bay. Pair it with an interior reset for the cleanest outcome.",
  },
  {
    q: "Do you offer same-day appointments?",
    a: "When the route allows, yes. Flag urgency in your quote request and we will tell you honestly if we can swing it—or offer the next best window.",
  },
  {
    q: "How do I get an exact quote?",
    a: "Send year/make/model, condition notes, and (soon) a few photos. We align on scope, confirm travel, and lock pricing before you pay or book.",
  },
] as const;

function areasSentence(areas: string[]): string {
  if (areas.length === 0) {
    return "your home, office, or fleet lot—we confirm travel before we book.";
  }
  if (areas.length <= 4) {
    return `your home, office, or fleet lot across ${areas.join(", ")}, and nearby neighborhoods.`;
  }
  const head = areas.slice(0, 4).join(", ");
  return `your home, office, or fleet lot across ${head}, and ${areas.length - 4} more communities we serve.`;
}

export function FaqSection() {
  const { serviceAreas } = useLandingSettings();

  const faqs = useMemo(() => {
    const first = {
      q: "Do you come to my location?",
      a: `Yes—that is the whole point. We set up at ${areasSentence(serviceAreas)}`,
    };
    return [first, ...REST_FAQS];
  }, [serviceAreas]);

  return (
    <section id="faq" className="scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Questions
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.5rem]">
            Answers customers ask before they book.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Transparency wins the route. If you do not see your question, ask it in the quote
            form—we read every line.
          </p>
        </div>
        <div className="mt-12 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.035] shadow-lg ring-1 ring-white/5">
          {faqs.map((item) => (
            <details
              key={item.q}
              className="group px-5 py-5 sm:px-8 sm:py-6 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-foreground sm:text-lg">
                {item.q}
                <ChevronDownIcon className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
