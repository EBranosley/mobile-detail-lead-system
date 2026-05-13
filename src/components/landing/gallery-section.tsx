"use client";

import { useLandingSettings } from "@/components/landing/landing-settings-provider";

const tiles = [
  {
    title: "Interior reset",
    caption: "Deep vacuum, panels, and fabric refresh",
    from: "from-slate-800",
    to: "to-slate-600",
  },
  {
    title: "Wheel cleaning",
    caption: "Brake dust off, rubber dressed, faces sealed",
    from: "from-slate-700",
    to: "to-zinc-900",
  },
  {
    title: "Seat stain cleanup",
    caption: "Safe spotting on cloth and leather",
    from: "from-indigo-950",
    to: "to-slate-800",
  },
  {
    title: "Exterior shine",
    caption: "Hand wash, dry, and gloss-ready finish",
    from: "from-sky-900",
    to: "to-slate-900",
  },
  {
    title: "SUV full detail",
    caption: "Extra real estate, same standard",
    from: "from-slate-900",
    to: "to-neutral-800",
  },
  {
    title: "Pet hair removal",
    caption: "Crevice tools + interior reset bundle",
    from: "from-stone-800",
    to: "to-slate-900",
  },
] as const;

export function GallerySection() {
  const settings = useLandingSettings();
  const galleryBrand = settings.shortName.trim() || settings.businessName;
  return (
    <section id="gallery" className="scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Proof of work
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.5rem]">
            Results you can see before you book.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Styled preview tiles for your marketing site—swap in real before/after photos
            anytime without changing the layout.
          </p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((tile) => (
            <div
              key={tile.title}
              className={`group relative aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br ${tile.from} ${tile.to} shadow-lg ring-1 ring-white/10 transition hover:ring-white/20`}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.14),transparent_55%)]" />
              <div className="absolute inset-0 flex flex-col justify-end p-6">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/75">
                  {galleryBrand}
                </p>
                <p className="mt-1 text-lg font-semibold text-white">{tile.title}</p>
                <p className="mt-1.5 text-sm text-white/80">{tile.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
