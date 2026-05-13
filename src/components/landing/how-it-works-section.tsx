const steps = [
  {
    n: "1",
    title: "Request a quote",
    body: "Share your vehicle, location, and timeline—takes under two minutes on your phone.",
  },
  {
    n: "2",
    title: "Get a clear game plan",
    body: "We confirm package fit, realistic on-site hours, and pricing before you commit.",
  },
  {
    n: "3",
    title: "Pick your arrival window",
    body: "We coordinate a same-week slot that respects your meetings, kids, and driveway access.",
  },
  {
    n: "4",
    title: "We roll up prepared",
    body: "Supplies, water management, and pro lighting—your space stays as tidy as we found it.",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-y border-slate-200 bg-white py-20 text-slate-900 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Simple by design
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.5rem]">
            White-glove service without the friction.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            No shuttles, no waiting rooms, no guessing how long you will be without your
            vehicle. We show up ready and leave quietly.
          </p>
        </div>
        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li
              key={step.n}
              className="flex flex-col rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50 to-white p-7 shadow-sm ring-1 ring-slate-200/60"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/12 text-sm font-bold text-primary">
                {step.n}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
