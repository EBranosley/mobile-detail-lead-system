import {
  CalendarCheck2,
  Droplets,
  MapPinned,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";

const items = [
  {
    icon: Sparkles,
    title: "Showroom-level finish",
    body: "Hand correction, careful edges, and interiors that feel fresh—not perfumed over.",
  },
  {
    icon: Droplets,
    title: "True mobile convenience",
    body: "We work at your home, office, or fleet lot so your day never pauses for a waiting room.",
  },
  {
    icon: CalendarCheck2,
    title: "Routes built for speed",
    body: "Same-week holds are common. Tell us your timeline—we prioritize urgent requests.",
  },
  {
    icon: Timer,
    title: "Fast, human follow-up",
    body: "Most quote requests get a text or call back the same day (often within a few hours).",
  },
  {
    icon: ShieldCheck,
    title: "Licensed & insured",
    body: "Professional coverage and clear scope before we book—no surprise add-ons.",
  },
  {
    icon: MapPinned,
    title: "Tampa Bay coverage",
    body: "Serving Tampa, Brandon, Riverview, St. Petersburg, Clearwater, and nearby neighborhoods.",
  },
] as const;

export function TrustRow() {
  return (
    <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ icon: Icon, title, body }) => (
        <div
          key={title}
          className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-left shadow-sm ring-1 ring-white/[0.04] transition hover:border-white/15 hover:bg-white/[0.06]"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Icon className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold leading-snug text-foreground">{title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
