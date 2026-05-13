import type { Lead } from "@/lib/types/lead";
import type { BusinessSettings, ServicePackage } from "@/types/settings";

export type { BusinessSettings, ServicePackage } from "@/types/settings";

/** Canonical package ids used on the marketing site and for ticket estimates. */
export type PackageKey = "express-detail" | "interior-reset" | "full-detail";

export const SETTINGS_STORAGE_KEY = "mobile-detailer-business-settings";

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  businessName: "Demo Mobile Detailing Co.",
  shortName: "Demo Detail",
  tagline: "Professional mobile detailing where you park—fast quotes, honest windows.",
  phone: "(555) 100-0200",
  email: "owner@example.com",
  serviceAreas: [
    "Tampa",
    "Brandon",
    "Riverview",
    "St. Petersburg",
    "Clearwater",
    "Wesley Chapel",
    "Apollo Beach",
    "Valrico",
    "Lakeland",
  ],
  packages: [
    {
      id: "express-detail",
      name: "Express Detail",
      description: "A quick refresh for lightly used vehicles.",
      startingPrice: 89,
      includes: [
        "Exterior hand wash",
        "Wheels and tires cleaned",
        "Interior wipe down",
        "Vacuum",
      ],
    },
    {
      id: "interior-reset",
      name: "Interior Reset",
      description: "Deep interior cleaning for vehicles that need more attention.",
      startingPrice: 149,
      includes: [
        "Full vacuum",
        "Seat and carpet cleaning",
        "Panels and console cleaned",
        "Odor attention",
        "Pet hair add-on available",
      ],
    },
    {
      id: "full-detail",
      name: "Full Detail",
      description:
        "Interior and exterior detail for customers who want the full vehicle refreshed.",
      startingPrice: 229,
      includes: [
        "Exterior wash",
        "Interior deep clean",
        "Wheels and tires",
        "Windows",
        "Light stain attention",
      ],
    },
  ],
  googleReviewLink: "",
  primaryBrandColor: "#0f172a",
};

export const BUSINESS_SETTINGS_CHANGED_EVENT = "shineroute-settings-changed";

/** Dispatched after settings are persisted (alongside `BUSINESS_SETTINGS_CHANGED_EVENT`). */
export const BUSINESS_SETTINGS_UPDATED_EVENT = "business-settings-updated";

const LEGACY_STORAGE_KEYS = ["shineroute.settings.v2", "shineroute.settings.v1"] as const;

const LEGACY_PACKAGE_ID_TO_CANONICAL: Record<string, PackageKey> = {
  express: "express-detail",
  interior: "interior-reset",
  full: "full-detail",
};

type LegacyPackageNamesShape = Partial<
  Record<"express" | "interior" | "full", string>
> & {
  express?: string;
  interior?: string;
  full?: string;
};

type LegacyPartial = Partial<BusinessSettings> & {
  serviceArea?: string;
  googleReviewUrl?: string;
  primaryBrandColorHex?: string;
  packageNames?: LegacyPackageNamesShape;
  packageDescriptions?: LegacyPackageNamesShape;
  packageStartingPrices?: Partial<Record<"express" | "interior" | "full", number>>;
};

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

let settingsReadCache: { serialized: string; settings: BusinessSettings } | null =
  null;

function invalidateSettingsReadCache(): void {
  settingsReadCache = null;
}

function cloneDefaults(): BusinessSettings {
  return structuredClone(DEFAULT_BUSINESS_SETTINGS);
}

function splitAreasText(raw: string): string[] {
  return raw
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function shortNameFromBusinessName(name: string): string {
  const first = name.trim().split(/\s+/)[0];
  return first || DEFAULT_BUSINESS_SETTINGS.shortName;
}

function scrubLegacySettingsKeys(): void {
  if (!isBrowser()) return;
  try {
    for (const k of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(k);
    }
  } catch {
    // ignore
  }
}

/** Map legacy row id / name onto a canonical default package id, if any. */
function resolveCanonicalPackageId(saved: Partial<ServicePackage>): PackageKey | null {
  const rawId = typeof saved.id === "string" ? saved.id.trim() : "";
  if (rawId && LEGACY_PACKAGE_ID_TO_CANONICAL[rawId]) {
    return LEGACY_PACKAGE_ID_TO_CANONICAL[rawId];
  }
  if (
    rawId &&
    DEFAULT_BUSINESS_SETTINGS.packages.some((p) => p.id === rawId)
  ) {
    return rawId as PackageKey;
  }
  const name = typeof saved.name === "string" ? saved.name.trim() : "";
  if (name) {
    const hit = DEFAULT_BUSINESS_SETTINGS.packages.find((p) => p.name === name);
    if (hit) return hit.id as PackageKey;
  }
  return null;
}

function packagesFromLegacyFields(partial: LegacyPartial): ServicePackage[] | null {
  const pn = partial.packageNames;
  if (!pn || typeof pn !== "object") return null;
  const pd = partial.packageDescriptions ?? {};
  const pp = partial.packageStartingPrices ?? {};
  const legacyIds = ["express", "interior", "full"] as const;
  if (!legacyIds.some((k) => pn[k] != null || pd[k] != null || pp[k] != null)) {
    return null;
  }
  return legacyIds.map((legacyId) => {
    const canon = LEGACY_PACKAGE_ID_TO_CANONICAL[legacyId];
    const def = DEFAULT_BUSINESS_SETTINGS.packages.find((p) => p.id === canon)!;
    const name =
      typeof pn[legacyId] === "string" && String(pn[legacyId]).trim()
        ? String(pn[legacyId]).trim()
        : def.name;
    const description =
      typeof pd[legacyId] === "string" && String(pd[legacyId]).trim()
        ? String(pd[legacyId]).trim()
        : def.description;
    const sp = pp[legacyId];
    const startingPrice =
      typeof sp === "number" && Number.isFinite(sp) && sp >= 0 ? sp : def.startingPrice;
    return {
      id: legacyId,
      name,
      description,
      startingPrice,
      includes: [...def.includes],
    };
  });
}

/**
 * Returns a complete `BusinessSettings` object, filling from `DEFAULT_BUSINESS_SETTINGS`.
 * Merges `packages` by canonical id; keeps default `includes` when saved includes are empty.
 * `serviceAreas` is always a string[] (comma-separated string supported).
 */
export function mergeWithDefaultSettings(
  settings?: Partial<BusinessSettings> | null,
): BusinessSettings {
  const base = cloneDefaults();
  if (!settings || typeof settings !== "object") return base;

  const partial = settings as LegacyPartial & Record<string, unknown>;
  const ext = partial as Record<string, unknown>;

  let serviceAreas = [...base.serviceAreas];
  if (Array.isArray(partial.serviceAreas)) {
    const next = partial.serviceAreas
      .filter((x): x is string => typeof x === "string")
      .map((s) => s.trim())
      .filter(Boolean);
    if (next.length > 0) serviceAreas = next;
  } else if (
    typeof ext.serviceAreas === "string" &&
    ext.serviceAreas.trim()
  ) {
    serviceAreas = splitAreasText(ext.serviceAreas);
  }
  if (
    serviceAreas.length === 0 &&
    typeof ext.serviceArea === "string" &&
    ext.serviceArea.trim()
  ) {
    serviceAreas = splitAreasText(ext.serviceArea);
  }

  const businessName =
    typeof partial.businessName === "string" && partial.businessName.trim()
      ? partial.businessName.trim()
      : base.businessName;

  const shortName =
    typeof partial.shortName === "string" && partial.shortName.trim()
      ? partial.shortName.trim()
      : shortNameFromBusinessName(businessName);

  const tagline =
    typeof partial.tagline === "string" && partial.tagline.trim()
      ? partial.tagline.trim()
      : base.tagline;

  const phone =
    typeof partial.phone === "string" && partial.phone.trim()
      ? partial.phone.trim()
      : base.phone;

  const email =
    typeof partial.email === "string" && partial.email.trim()
      ? partial.email.trim()
      : base.email;

  const googleReviewLink =
    typeof partial.googleReviewLink === "string"
      ? partial.googleReviewLink.trim()
      : typeof partial.googleReviewUrl === "string" && partial.googleReviewUrl.trim()
        ? partial.googleReviewUrl.trim()
        : base.googleReviewLink;

  const primaryBrandColor =
    typeof partial.primaryBrandColor === "string" &&
    partial.primaryBrandColor.trim()
      ? partial.primaryBrandColor.trim()
      : typeof partial.primaryBrandColorHex === "string" &&
          partial.primaryBrandColorHex.trim()
        ? partial.primaryBrandColorHex.trim()
        : base.primaryBrandColor;

  let savedPackages: unknown[] | null = Array.isArray(partial.packages)
    ? partial.packages
    : null;
  if (!savedPackages) {
    const synthetic = packagesFromLegacyFields(partial);
    if (synthetic) savedPackages = synthetic;
  }

  const mergedPackages: ServicePackage[] = base.packages.map((defPkg) => {
    const match =
      savedPackages?.find((row) => {
        if (!row || typeof row !== "object") return false;
        const canon = resolveCanonicalPackageId(row as Partial<ServicePackage>);
        return canon === defPkg.id;
      }) ?? null;

    if (!match || typeof match !== "object") {
      return { ...defPkg, includes: [...defPkg.includes] };
    }

    const m = match as Partial<ServicePackage>;
    const name =
      typeof m.name === "string" && m.name.trim() ? m.name.trim() : defPkg.name;
    const description =
      typeof m.description === "string" && m.description.trim()
        ? m.description.trim()
        : defPkg.description;
    const sp = Number(m.startingPrice);
    const startingPrice =
      Number.isFinite(sp) && sp >= 0 ? sp : defPkg.startingPrice;

    let includes = [...defPkg.includes];
    if (Array.isArray(m.includes)) {
      const lines = m.includes
        .filter((x): x is string => typeof x === "string")
        .map((s) => s.trim())
        .filter(Boolean);
      if (lines.length > 0) includes = lines;
    }

    return {
      id: defPkg.id,
      name,
      description,
      startingPrice,
      includes,
    };
  });

  return {
    businessName,
    shortName,
    tagline,
    phone,
    email,
    serviceAreas,
    packages: mergedPackages,
    googleReviewLink,
    primaryBrandColor,
  };
}

function tryMigrateLegacyStorageKeys(): string | null {
  if (!isBrowser()) return null;
  for (const key of LEGACY_STORAGE_KEYS) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as unknown;
      const merged = mergeWithDefaultSettings(
        parsed as Partial<BusinessSettings>,
      );
      const serialized = JSON.stringify(merged);
      localStorage.setItem(SETTINGS_STORAGE_KEY, serialized);
      localStorage.removeItem(key);
      scrubLegacySettingsKeys();
      return serialized;
    } catch {
      try {
        localStorage.removeItem(key);
      } catch {
        // ignore
      }
    }
  }
  return null;
}

/**
 * Safe on the server (returns merged defaults). Reads `localStorage` only in the browser.
 */
export function getBusinessSettings(): BusinessSettings {
  if (!isBrowser()) return mergeWithDefaultSettings(null);
  try {
    let raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      const migrated = tryMigrateLegacyStorageKeys();
      raw = migrated ?? localStorage.getItem(SETTINGS_STORAGE_KEY);
    }
    if (!raw) return mergeWithDefaultSettings(null);

    if (settingsReadCache?.serialized === raw) {
      return settingsReadCache.settings;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return mergeWithDefaultSettings(null);
    }

    const merged = mergeWithDefaultSettings(
      parsed as Partial<BusinessSettings>,
    );
    const serialized = JSON.stringify(merged);
    settingsReadCache = { serialized, settings: merged };
    return merged;
  } catch {
    return mergeWithDefaultSettings(null);
  }
}

/**
 * Persists merged settings and notifies listeners. No-op when `window` is undefined.
 */
export function saveBusinessSettings(settings: BusinessSettings): void {
  if (!isBrowser()) return;
  try {
    const merged = mergeWithDefaultSettings(settings);
    const serialized = JSON.stringify(merged);
    localStorage.setItem(SETTINGS_STORAGE_KEY, serialized);
    scrubLegacySettingsKeys();
    settingsReadCache = { serialized, settings: merged };
    window.dispatchEvent(new CustomEvent(BUSINESS_SETTINGS_CHANGED_EVENT));
  } catch {
    invalidateSettingsReadCache();
  }
}

/** Writes defaults to storage (when in browser), clears legacy keys, and returns defaults. */
export function resetBusinessSettings(): BusinessSettings {
  const defaults = mergeWithDefaultSettings(null);
  if (isBrowser()) {
    try {
      const serialized = JSON.stringify(defaults);
      localStorage.setItem(SETTINGS_STORAGE_KEY, serialized);
      scrubLegacySettingsKeys();
      settingsReadCache = { serialized, settings: defaults };
      window.dispatchEvent(new CustomEvent(BUSINESS_SETTINGS_CHANGED_EVENT));
    } catch {
      invalidateSettingsReadCache();
    }
  }
  return defaults;
}

/** Strips non-digits and returns `tel:${digits}` (empty digits → `tel:`). */
export function formatTelHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `tel:${digits}`;
}

export function formatPriceUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function averagePackageTicket(settings: BusinessSettings): number {
  const { packages } = settings;
  if (!packages.length) return 0;
  const sum = packages.reduce((acc, p) => acc + p.startingPrice, 0);
  return sum / packages.length;
}

function priceByCanonicalId(
  settings: BusinessSettings,
  id: PackageKey,
): number {
  return (
    settings.packages.find((p) => p.id === id)?.startingPrice ??
    DEFAULT_BUSINESS_SETTINGS.packages.find((p) => p.id === id)!.startingPrice
  );
}

/** Map lead service type to a starting-price estimate for revenue math. */
export function estimateLeadTicketDollars(
  lead: Pick<Lead, "serviceType">,
  settings: BusinessSettings,
): number {
  const express = priceByCanonicalId(settings, "express-detail");
  const interior = priceByCanonicalId(settings, "interior-reset");
  const full = priceByCanonicalId(settings, "full-detail");
  switch (lead.serviceType) {
    case "Express Detail":
      return express;
    case "Interior Reset":
      return interior;
    case "Full Detail":
      return full;
    case "Exterior Detail":
      return Math.round((express + full) / 2);
    case "Not Sure":
    default:
      return Math.round((express + interior + full) / 3);
  }
}

/** Marketing line: comma-separated service areas. */
export function formatServiceAreasLine(settings: BusinessSettings): string {
  return settings.serviceAreas.join(", ");
}
