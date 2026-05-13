"use client";

import { createContext, useContext, type ReactNode } from "react";

import { useBusinessSettings } from "@/hooks/useBusinessSettings";
import type { BusinessSettings } from "@/lib/business-settings";

type LandingSettingsApi = ReturnType<typeof useBusinessSettings>;

const LandingSettingsContext = createContext<LandingSettingsApi | null>(null);

export function LandingSettingsProvider({ children }: { children: ReactNode }) {
  const api = useBusinessSettings();
  return (
    <LandingSettingsContext.Provider value={api}>
      {children}
    </LandingSettingsContext.Provider>
  );
}

export function useLandingSettingsContext(): LandingSettingsApi {
  const ctx = useContext(LandingSettingsContext);
  if (!ctx) {
    throw new Error(
      "Landing settings hooks must be used within LandingSettingsProvider (see app/page.tsx).",
    );
  }
  return ctx;
}

/** Current `BusinessSettings` for the public landing (single source via provider). */
export function useLandingSettings(): BusinessSettings {
  return useLandingSettingsContext().settings;
}
