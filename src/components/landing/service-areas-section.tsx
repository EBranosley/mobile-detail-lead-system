"use client";

import { MapPinned } from "lucide-react";

import { useLandingSettings } from "@/components/landing/landing-settings-provider";

export function ServiceAreasSection() {
  const settings = useLandingSettings();
  const areas = settings.serviceAreas;

  return (
    <section
      id="areas"
      className="scroll-mt-24 border-b border-slate-200 bg-white py-20 text-slate-900 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Service areas
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Tampa Bay routes, neighborhood care.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">
              We bundle efficient routes so neighbors get fair pricing and predictable arrival
              windows—without sacrificing quality on your driveway.
            </p>
          </div>
          <div className="flex max-w-md items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-5 py-4 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200/60">
            <MapPinned className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <p>
              Serving the greater Tampa Bay region. Not sure if you are in range? Request a
              quote—we will confirm before we book.
            </p>
          </div>
        </div>
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {areas.length > 0 ? (
            areas.map((city) => (
              <li
                key={city}
                className="rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-800 shadow-sm"
              >
                {city}
              </li>
            ))
          ) : (
            <li className="col-span-full rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-4 py-6 text-center text-sm text-slate-600">
              Service areas are configured in{" "}
              <span className="font-semibold text-slate-800">Business settings</span>—add your
              cities so visitors know where you roll.
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
