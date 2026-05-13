"use client";

import Link from "next/link";
import { PhoneIcon, Sparkles } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { formatTelHref } from "@/lib/business-settings";
import { useLandingSettings } from "@/components/landing/landing-settings-provider";
import { cn } from "@/lib/utils";

export function FinalCtaSection() {
  const settings = useLandingSettings();
  const { phone, businessName, shortName } = settings;
  const brandLabel = shortName.trim() || businessName;

  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-gradient-to-b from-primary/[0.12] via-background to-background py-20 sm:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 top-1/2 size-[24rem] -translate-y-1/2 rounded-full bg-primary/10 blur-3xl"
      />
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
        <span className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.05] p-2 text-primary shadow-inner">
          <Sparkles className="size-5" aria-hidden />
        </span>
        <h2 className="mt-6 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-[2.5rem]">
          Your driveway is the waiting room—make it a showroom.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Join Tampa Bay drivers who want pro results without losing half a Saturday.{" "}
          <span className="font-medium text-foreground/90">{brandLabel}</span> routes daily—one
          short quote puts you next in line for a route day.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="#quote"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 w-full min-w-[200px] px-8 text-base shadow-lg shadow-primary/25 sm:w-auto"
            )}
          >
            Get a Free Quote
          </Link>
          <a
            href={formatTelHref(phone)}
            title={phone}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 w-full min-w-[200px] border-white/25 bg-white/[0.04] px-8 text-base text-foreground hover:bg-white/[0.08] sm:w-auto"
            )}
          >
            <PhoneIcon className="size-4" />
            Call now
          </a>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          Prefer voice? Call <span className="font-medium text-foreground">{phone}</span>{" "}
          and reference this site—we will still capture your lead in the dashboard demo.
        </p>
      </div>
    </section>
  );
}
