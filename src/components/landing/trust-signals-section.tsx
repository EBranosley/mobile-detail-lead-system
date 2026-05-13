"use client";

import { useMemo } from "react";
import {
  CalendarHeart,
  Car,
  Dog,
  MapPin,
  MessageCircleHeart,
  Sparkles,
} from "lucide-react";

import { useLandingSettings } from "@/components/landing/landing-settings-provider";

export function TrustSignalsSection() {
  const settings = useLandingSettings();
  const brandLabel = settings.shortName.trim() || settings.businessName;

  const items = useMemo(
    () =>
      [
        {
          icon: MapPin,
          title: "Mobile service across Tampa Bay",
          body: "We roll to your driveway, office, or fleet lot—no shop visit, no waiting room.",
        },
        {
          icon: CalendarHeart,
          title: "Same-week availability",
          body: "Tight timeline? Tell us when you need it—we route efficiently and confirm honest windows.",
        },
        {
          icon: Dog,
          title: "Pet hair and stain help",
          body: "Dog hair, kid messes, coffee spills, and stubborn odors are our specialty—not upsells.",
        },
        {
          icon: MessageCircleHeart,
          title: "Quote-first process",
          body: "You approve scope and pricing before we book. No surprise add-ons at the door.",
        },
        {
          icon: Car,
          title: "No shop visit required",
          body: "Interior, exterior, or full packages—everything happens where your vehicle is parked.",
        },
        {
          icon: Sparkles,
          title: "Review-focused service",
          body: `We finish like we are detailing for neighbors—because with ${brandLabel}, across Tampa Bay, we are.`,
        },
      ] as const,
    [brandLabel],
  );

  return (
    <section className="scroll-mt-24 border-y border-white/10 bg-gradient-to-b from-background to-muted/20 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Why owners choose us
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Built for busy Tampa Bay drivers—with {brandLabel}.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Fast responses, clear packages, and detailing that respects your time and your
            property.
          </p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-card/50 p-6 shadow-sm ring-1 ring-white/[0.04] transition hover:border-primary/25 hover:shadow-md"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Icon className="size-6" aria-hidden />
              </span>
              <div>
                <p className="text-base font-semibold text-foreground">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
