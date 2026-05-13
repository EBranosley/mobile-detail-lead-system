"use client";

import { AiQuoteAssistantSection } from "@/components/landing/ai-quote-assistant-section";
import { ChatWidget } from "@/components/landing/chat-widget";
import { CtaBand } from "@/components/landing/cta-band";
import { FaqSection } from "@/components/landing/faq-section";
import { FinalCtaSection } from "@/components/landing/final-cta-section";
import { GallerySection } from "@/components/landing/gallery-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { LandingSettingsProvider } from "@/components/landing/landing-settings-provider";
import { QuoteRequestForm } from "@/components/landing/quote-request-form";
import { ServiceAreasSection } from "@/components/landing/service-areas-section";
import { ServicePackagesSection } from "@/components/landing/service-packages-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { TrustSignalsSection } from "@/components/landing/trust-signals-section";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock3, MessageCircle } from "lucide-react";

export default function HomePage() {
  return (
    <LandingSettingsProvider>
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <HeroSection />
        <ServicePackagesSection />
        <GallerySection />
        <TrustSignalsSection />
        <ServiceAreasSection />
        <HowItWorksSection />
        <CtaBand
          eyebrow="Straightforward pricing"
          title="Know what you are booking before we ever touch your paint."
          description="Pick a package, share your vehicle and timeline, and we will confirm scope, arrival window, and pricing—then lock your detail in."
        />
        <AiQuoteAssistantSection />
        <section
          id="quote"
          className="scroll-mt-24 border-t border-slate-200 bg-gradient-to-b from-slate-50 to-white py-20 text-slate-900 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16 xl:gap-20">
              <div className="lg:pt-2">
                <Badge
                  variant="outline"
                  className="border-primary/35 bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary shadow-sm"
                >
                  Free quote · No obligation
                </Badge>
                <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-[2.35rem] lg:leading-tight">
                  Tell us about your vehicle—we will handle the rest.
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-slate-600">
                  Most requests get a personal reply the same day. If you are in a rush,
                  say so—we prioritize tight timelines when our route allows.
                </p>
                <ul className="mt-8 space-y-4 text-sm text-slate-700">
                  <li className="flex gap-3">
                    <CheckCircle2
                      className="mt-0.5 size-5 shrink-0 text-primary"
                      aria-hidden
                    />
                    <span>
                      <span className="font-semibold text-slate-900">No spam.</span>{" "}
                      We only use your info to quote and schedule your detail.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <MessageCircle
                      className="mt-0.5 size-5 shrink-0 text-primary"
                      aria-hidden
                    />
                    <span>
                      <span className="font-semibold text-slate-900">Text-first.</span>{" "}
                      Fast questions and confirmations—call anytime if you prefer voice.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <Clock3
                      className="mt-0.5 size-5 shrink-0 text-primary"
                      aria-hidden
                    />
                    <span>
                      <span className="font-semibold text-slate-900">Honest windows.</span>{" "}
                      We confirm realistic on-site times before you commit.
                    </span>
                  </li>
                </ul>
              </div>
              <div className="min-w-0">
                <QuoteRequestForm />
              </div>
            </div>
          </div>
        </section>
        <FaqSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
      <ChatWidget />
    </LandingSettingsProvider>
  );
}
