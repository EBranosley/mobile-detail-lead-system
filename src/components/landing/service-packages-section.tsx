"use client";

import { CheckIcon } from "lucide-react";

import { useLandingSettings } from "@/components/landing/landing-settings-provider";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPriceUsd, type PackageKey } from "@/lib/business-settings";
import type { ServicePackage } from "@/types/settings";

const PACKAGE_UI: Record<
  PackageKey,
  { tag: string; highlight: boolean; badge: string | null }
> = {
  "express-detail": { tag: "Quick refresh", highlight: false, badge: null },
  "interior-reset": { tag: "Most booked", highlight: true, badge: "Best value" },
  "full-detail": { tag: "Full reset", highlight: false, badge: null },
};

function uiForPackage(pkg: ServicePackage, index: number, total: number) {
  const known = PACKAGE_UI[pkg.id as PackageKey];
  if (known) return known;
  return {
    tag: total > 1 && index === 1 ? "Featured" : "Route-ready",
    highlight: false,
    badge: null as string | null,
  };
}

export function ServicePackagesSection() {
  const settings = useLandingSettings();
  const packages = settings.packages;

  return (
    <section
      id="services"
      className="scroll-mt-24 border-b border-slate-200 bg-white py-20 text-slate-900 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Packages
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.5rem]">
            Choose your level of clean—upgrade anytime.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600 sm:text-xl">
            Every package lists what is included up front. Final price depends on vehicle
            size and condition; we confirm everything before you book.
          </p>
        </div>
        <div className="mt-14 grid gap-8 lg:grid-cols-3">
          {packages.map((pkg, index) => {
            const meta = uiForPackage(pkg, index, packages.length);
            const priceLabel = `From ${formatPriceUsd(pkg.startingPrice)}`;
            return (
              <Card
                key={pkg.id}
                className={
                  meta.highlight
                    ? "relative border-primary/45 bg-gradient-to-b from-slate-50 to-white shadow-xl ring-2 ring-primary/20"
                    : "border-slate-200/90 bg-white shadow-sm ring-1 ring-slate-200/60"
                }
              >
                {meta.badge ? (
                  <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2">
                    <Badge className="border border-primary/30 bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-md">
                      {meta.badge}
                    </Badge>
                  </div>
                ) : null}
                <CardHeader className={cnHeaderPad(meta.highlight)}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                    {meta.tag}
                  </p>
                  <CardTitle className="mt-2 text-xl text-slate-900 sm:text-2xl">
                    {pkg.name}
                  </CardTitle>
                  <CardDescription className="text-base leading-relaxed text-slate-600">
                    {pkg.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className={cnContentPad(meta.highlight, "space-y-4")}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    What is included
                  </p>
                  <ul className="space-y-3">
                    {pkg.includes.map((line, i) => (
                      <li
                        key={`${pkg.id}-${i}-${line}`}
                        className="flex gap-3 text-sm leading-relaxed text-slate-700"
                      >
                        <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter className="border-slate-200/90 bg-slate-50/90">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Starting at
                    </p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">
                      <span className="text-primary">{priceLabel}</span>
                      <span className="ml-2 text-sm font-normal text-slate-500">
                        + tax · confirmed on quote
                      </span>
                    </p>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function cnHeaderPad(highlight: boolean) {
  return highlight ? "pb-2 pt-8" : "";
}

function cnContentPad(highlight: boolean, base: string) {
  return highlight ? `${base} pt-2` : base;
}
