"use client";

import { useEffect } from "react";

import { useBusinessSettings } from "@/hooks/useBusinessSettings";

/** Pushes owner-selected brand color to the document for marketing CTAs. */
export function SiteBrandVariables() {
  const { settings } = useBusinessSettings();
  const { primaryBrandColor } = settings;
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--site-brand-accent",
      primaryBrandColor || "#38bdf8",
    );
  }, [primaryBrandColor]);
  return null;
}
