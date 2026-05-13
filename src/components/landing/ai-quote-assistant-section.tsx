"use client";

import { BotIcon, MessageCircleIcon, ShieldCheckIcon } from "lucide-react";

import { useLandingSettings } from "@/components/landing/landing-settings-provider";

export function AiQuoteAssistantSection() {
  const settings = useLandingSettings();
  const welcomeLine = `Hey, welcome to ${settings.businessName}. What kind of vehicle are you looking to get detailed today?`;
  return (
    <section className="border-y border-white/10 bg-gradient-to-b from-background via-white/[0.02] to-background py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Instant intake
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.45rem]">
            Capture hot leads while you are under a hood.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            The floating assistant walks visitors through vehicle, service intent, urgency,
            location, and phone—then drops a scored lead into your owner dashboard. It is
            scripted today so demos never break; plug in OpenAI when you are ready.
          </p>
          <ul className="mt-10 space-y-5 text-sm leading-relaxed text-muted-foreground">
            <li className="flex gap-4">
              <MessageCircleIcon className="mt-0.5 size-5 shrink-0 text-primary" />
              <span>
                <span className="font-semibold text-foreground">Never miss a night owl.</span>{" "}
                After-hours browsers still convert because the flow feels human—even before
                you wire real AI.
              </span>
            </li>
            <li className="flex gap-4">
              <BotIcon className="mt-0.5 size-5 shrink-0 text-primary" />
              <span>
                <span className="font-semibold text-foreground">Swap in models later.</span>{" "}
                Drop your key into{" "}
                <code className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-foreground">
                  src/lib/integrations.ts
                </code>{" "}
                without touching the UI.
              </span>
            </li>
            <li className="flex gap-4">
              <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-primary" />
              <span>
                <span className="font-semibold text-foreground">Privacy-friendly MVP.</span>{" "}
                Everything stays in-browser for demos—perfect for pitch meetings and owner
                training.
              </span>
            </li>
          </ul>
        </div>
        <div className="relative rounded-3xl border border-white/12 bg-card/80 p-8 text-card-foreground shadow-2xl ring-1 ring-white/10 backdrop-blur-sm">
          <div className="space-y-3.5">
            <div className="mr-10 rounded-2xl rounded-tl-md bg-muted/85 px-4 py-3.5 text-sm leading-relaxed shadow-sm">
              {welcomeLine}
            </div>
            <div className="ml-10 rounded-2xl rounded-tr-md bg-primary/18 px-4 py-3.5 text-sm font-medium shadow-sm">
              2021 Tesla Model Y
            </div>
            <div className="mr-10 rounded-2xl rounded-tl-md bg-muted/85 px-4 py-3.5 text-sm leading-relaxed shadow-sm">
              Thanks. Are you looking for an interior detail, exterior detail, or a full
              detail?
            </div>
          </div>
          <p className="mt-8 text-center text-xs font-medium text-muted-foreground">
            Tap the chat bubble in the corner—complete the flow to see a scored lead hit
            your dashboard instantly.
          </p>
        </div>
      </div>
    </section>
  );
}
