"use client";

import Link from "next/link";
import { PhoneIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { formatTelHref } from "@/lib/business-settings";
import { useLandingSettings } from "@/components/landing/landing-settings-provider";
import { cn } from "@/lib/utils";

type CtaBandProps = {
  variant?: "dark" | "light";
  eyebrow: string;
  title: string;
  description: string;
};

export function CtaBand({
  variant = "dark",
  eyebrow,
  title,
  description,
}: CtaBandProps) {
  const { phone } = useLandingSettings();
  const isDark = variant === "dark";

  return (
    <section
      className={cn(
        "border-y py-14 sm:py-16",
        isDark
          ? "border-white/10 bg-gradient-to-br from-primary/15 via-background to-background"
          : "border-slate-200 bg-slate-50"
      )}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 sm:flex-row sm:items-center sm:px-6 lg:gap-12">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            {eyebrow}
          </p>
          <h2
            className={cn(
              "mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl",
              isDark ? "text-foreground" : "text-slate-900"
            )}
          >
            {title}
          </h2>
          <p
            className={cn(
              "mt-3 text-base leading-relaxed sm:text-lg",
              isDark ? "text-muted-foreground" : "text-slate-600"
            )}
          >
            {description}
          </p>
        </div>
        <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <Link
            href="#quote"
            className={cn(
              buttonVariants({ size: "lg" }),
              "w-full justify-center shadow-md sm:w-auto"
            )}
          >
            Get a Free Quote
          </Link>
          <a
            href={formatTelHref(phone)}
            title={phone}
            className={cn(
              buttonVariants({
                variant: isDark ? "outline" : "secondary",
                size: "lg",
              }),
              "w-full justify-center sm:w-auto",
              isDark &&
                "border-white/25 bg-white/5 text-foreground hover:bg-white/10"
            )}
          >
            <PhoneIcon className="size-4" />
            Call now
          </a>
        </div>
      </div>
    </section>
  );
}
