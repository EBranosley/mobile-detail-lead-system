"use client";

import Link from "next/link";
import { MapPinIcon, PhoneIcon } from "lucide-react";

import { useLandingSettings } from "@/components/landing/landing-settings-provider";
import { formatServiceAreasLine, formatTelHref } from "@/lib/business-settings";

export function SiteFooter() {
  const settings = useLandingSettings();

  return (
    <footer className="border-t border-white/10 bg-background py-14">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        <div>
          <p className="text-lg font-semibold tracking-tight text-foreground">
            {settings.businessName}
          </p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {settings.tagline}
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="font-medium text-foreground">Service areas</p>
          <p className="flex gap-2 text-muted-foreground">
            <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            {formatServiceAreasLine(settings)}
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="font-medium text-foreground">Contact</p>
          <a
            href={formatTelHref(settings.phone)}
            className="flex items-center gap-2 font-medium text-foreground hover:text-primary"
          >
            <PhoneIcon className="size-4 text-primary" />
            {settings.phone}
          </a>
          {settings.email ? (
            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              {settings.email}
            </a>
          ) : null}
          <div className="flex flex-wrap gap-x-4 gap-y-2 pt-2 text-muted-foreground">
            <Link href="/dashboard" className="hover:text-foreground">
              Lead dashboard
            </Link>
            <span className="text-border">|</span>
            <Link href="/admin/settings" className="hover:text-foreground">
              Business settings
            </Link>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-6xl border-t border-white/10 px-4 pt-8 text-center text-xs text-muted-foreground sm:px-6">
        © {new Date().getFullYear()} {settings.businessName}. Demo MVP — local
        storage only.
      </div>
    </footer>
  );
}
