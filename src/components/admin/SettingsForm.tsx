"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useBusinessSettings } from "@/hooks/useBusinessSettings";
import { SETTINGS_STORAGE_KEY } from "@/lib/business-settings";
import { onBusinessSettingsSaved } from "@/lib/settings-lead-rescore";
import type { ServicePackage } from "@/types/settings";

function parseServiceAreasCsv(csv: string): string[] {
  return csv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function updatePackage(
  packages: ServicePackage[],
  id: string,
  patch: Partial<ServicePackage>,
): ServicePackage[] {
  return packages.map((p) => (p.id === id ? { ...p, ...patch } : p));
}

export function SettingsForm() {
  const { settings, setSettings, saveSettings, isLoaded } = useBusinessSettings();
  const [priceText, setPriceText] = useState<Record<string, string>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);
  const priceTextSeeded = useRef(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!priceTextSeeded.current) {
      priceTextSeeded.current = true;
      setPriceText(
        Object.fromEntries(
          settings.packages.map((p) => [p.id, String(p.startingPrice)]),
        ),
      );
    }
  }, [isLoaded, settings.packages]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    const packages = settings.packages.map((p) => {
      const raw = (priceText[p.id] ?? String(p.startingPrice)).trim();
      const n = Number(raw);
      const startingPrice =
        raw !== "" && Number.isFinite(n) && !Number.isNaN(n) && n >= 0
          ? n
          : p.startingPrice;
      return {
        id: p.id,
        name: p.name,
        description: p.description,
        startingPrice,
        includes: p.includes,
      };
    });

    saveSettings({
      ...settings,
      packages,
    });
    setPriceText(
      Object.fromEntries(packages.map((p) => [p.id, String(p.startingPrice)])),
    );
    onBusinessSettingsSaved();
    setSaveSuccess(true);
    toast.success("Settings saved. They will persist after refresh.");
    window.setTimeout(() => setSaveSuccess(false), 6000);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {saveSuccess ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100"
        >
          Settings saved successfully. Your changes are stored in this browser and will
          load on refresh.
        </div>
      ) : null}

      <Card className="border-white/10 bg-card/40">
        <CardHeader>
          <CardTitle>Brand & contact</CardTitle>
          <CardDescription>
            Used across the header, footer, notifications, and customer-facing messages.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="businessName">Business name</Label>
            <Input
              id="businessName"
              disabled={!isLoaded}
              value={settings.businessName}
              onChange={(e) =>
                setSettings((s) => ({ ...s, businessName: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shortName">Short name</Label>
            <Input
              id="shortName"
              disabled={!isLoaded}
              value={settings.shortName}
              onChange={(e) =>
                setSettings((s) => ({ ...s, shortName: e.target.value }))
              }
            />
            <p className="text-xs text-muted-foreground">
              Shown under the logo on the public site (compact label).
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="tagline">Tagline</Label>
            <Input
              id="tagline"
              disabled={!isLoaded}
              value={settings.tagline}
              onChange={(e) =>
                setSettings((s) => ({ ...s, tagline: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="serviceAreas">Service areas</Label>
            <Input
              id="serviceAreas"
              disabled={!isLoaded}
              placeholder="Tampa, Brandon, Riverview, …"
              value={settings.serviceAreas.join(", ")}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  serviceAreas: parseServiceAreasCsv(e.target.value),
                }))
              }
            />
            <p className="text-xs text-muted-foreground">
              Comma-separated. Whitespace is trimmed; empty entries are dropped.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Business email</Label>
            <Input
              id="email"
              type="email"
              disabled={!isLoaded}
              value={settings.email}
              onChange={(e) =>
                setSettings((s) => ({ ...s, email: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone number</Label>
            <Input
              id="phone"
              type="tel"
              disabled={!isLoaded}
              value={settings.phone}
              onChange={(e) =>
                setSettings((s) => ({ ...s, phone: e.target.value }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-white/10 bg-card/40">
        <CardHeader>
          <CardTitle>Packages & pricing</CardTitle>
          <CardDescription>
            Each package drives the marketing cards on `/` and estimated job value on the
            dashboard. Package ids and included line items are preserved automatically.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {settings.packages.map((pkg) => (
            <div
              key={pkg.id}
              className="space-y-4 rounded-xl border border-white/10 bg-muted/10 p-4"
            >
              <p className="text-sm font-semibold text-foreground">
                Package <span className="text-muted-foreground">({pkg.id})</span>
              </p>
              <div className="space-y-2">
                <Label htmlFor={`pkgName-${pkg.id}`}>Package name</Label>
                <Input
                  id={`pkgName-${pkg.id}`}
                  disabled={!isLoaded}
                  value={pkg.name}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      packages: updatePackage(s.packages, pkg.id, {
                        name: e.target.value,
                      }),
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`pkgDesc-${pkg.id}`}>Description</Label>
                <Textarea
                  id={`pkgDesc-${pkg.id}`}
                  rows={3}
                  disabled={!isLoaded}
                  value={pkg.description}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      packages: updatePackage(s.packages, pkg.id, {
                        description: e.target.value,
                      }),
                    }))
                  }
                />
              </div>
              <div className="space-y-2 sm:max-w-xs">
                <Label htmlFor={`pkgPrice-${pkg.id}`}>Starting price (USD)</Label>
                <Input
                  id={`pkgPrice-${pkg.id}`}
                  type="text"
                  inputMode="decimal"
                  disabled={!isLoaded}
                  value={priceText[pkg.id] ?? String(pkg.startingPrice)}
                  onChange={(e) =>
                    setPriceText((prev) => ({
                      ...prev,
                      [pkg.id]: e.target.value,
                    }))
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Invalid or empty values keep the last saved price when you click Save.
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-white/10 bg-card/40">
        <CardHeader>
          <CardTitle>Reviews & brand accent</CardTitle>
          <CardDescription>
            Review link is appended to the dashboard review-request template. Brand color
            drives primary quote CTAs on the marketing site.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="googleReviewLink">Google review link</Label>
            <Input
              id="googleReviewLink"
              disabled={!isLoaded}
              value={settings.googleReviewLink}
              onChange={(e) =>
                setSettings((s) => ({ ...s, googleReviewLink: e.target.value }))
              }
              placeholder="https://maps.google.com/..."
            />
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[10rem] flex-1 space-y-2">
              <Label htmlFor="primaryBrandColor">Primary brand color (hex)</Label>
              <Input
                id="primaryBrandColor"
                disabled={!isLoaded}
                value={settings.primaryBrandColor}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    primaryBrandColor: e.target.value,
                  }))
                }
                placeholder="#0f172a"
              />
            </div>
            <div className="space-y-2">
              <Label className="invisible">Picker</Label>
              <input
                type="color"
                aria-label="Pick brand color"
                disabled={!isLoaded}
                className="h-11 w-16 cursor-pointer rounded-md border border-white/15 bg-transparent p-1 disabled:opacity-50"
                value={
                  /^#[0-9A-Fa-f]{6}$/.test(settings.primaryBrandColor.trim())
                    ? settings.primaryBrandColor.trim()
                    : "#0f172a"
                }
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    primaryBrandColor: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator className="bg-white/10" />

      <Button type="submit" className="w-full sm:w-auto" disabled={!isLoaded}>
        Save settings
      </Button>

      {process.env.NODE_ENV === "development" && (
        <pre className="mt-6 overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-200">
          {`localStorage key: ${SETTINGS_STORAGE_KEY}\ncurrent settings: ${JSON.stringify(settings, null, 2)}`}
        </pre>
      )}
    </form>
  );
}
