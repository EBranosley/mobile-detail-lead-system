"use client";

import Link from "next/link";
import { PhoneIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { formatTelHref } from "@/lib/business-settings";
import { cn } from "@/lib/utils";
import { useLandingSettings } from "@/components/landing/landing-settings-provider";

const heroTrust = [
  "Same-week appointments",
  "Interior & exterior details",
  "Mobile service",
  "Quote response within 24 hours",
] as const;

export function HeroSection() {
  const settings = useLandingSettings();
  const callHref = formatTelHref(settings.phone);
  const brand = settings.primaryBrandColor || "#38bdf8";
  const areaLine =
    settings.serviceAreas.length > 0
      ? `Convenient scheduling across ${settings.serviceAreas.slice(0, 5).join(", ")}${
          settings.serviceAreas.length > 5 ? ", and nearby communities" : ""
        }.`
      : "Fast quotes and honest arrival windows—we confirm travel before we book.";

  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 -top-40 size-[32rem] rounded-full bg-primary/18 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-sky-500/12 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          {settings.shortName.trim() || settings.businessName}
        </p>
        <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[3.15rem] lg:leading-[1.08]">
          Mobile Detailing That Comes to You
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
          Book a professional interior or exterior detail without leaving your driveway.{" "}
          <span className="text-foreground/90">{settings.businessName}</span> brings
          showroom-level care to your curb—{areaLine}
        </p>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-foreground/90">
          {settings.tagline}
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="#quote"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 px-8 text-center text-base font-semibold text-white shadow-lg transition hover:opacity-95",
            )}
            style={{ backgroundColor: brand, boxShadow: `0 12px 40px ${brand}44` }}
          >
            Get a Free Quote
          </Link>
          <a
            href={callHref}
            title={settings.phone}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 border-white/20 bg-white/[0.03] px-8 text-base text-foreground hover:bg-white/[0.07]",
            )}
          >
            <PhoneIcon className="size-4" />
            Call Now
          </a>
        </div>

        <div className="mt-12 flex flex-wrap gap-2">
          {heroTrust.map((label) => (
            <span
              key={label}
              className="rounded-full border border-white/12 bg-white/[0.05] px-4 py-2 text-xs font-medium text-foreground/90 shadow-sm"
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
