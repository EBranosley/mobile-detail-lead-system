"use client";

import { useCallback, useEffect, useState } from "react";

import {
  BUSINESS_SETTINGS_CHANGED_EVENT,
  BUSINESS_SETTINGS_UPDATED_EVENT,
  DEFAULT_BUSINESS_SETTINGS,
  getBusinessSettings,
  mergeWithDefaultSettings,
  resetBusinessSettings,
  saveBusinessSettings,
  type BusinessSettings,
} from "@/lib/business-settings";

/**
 * Client-only business settings with SSR-safe initial state.
 * Does not read `localStorage` until after mount (avoids hydration mismatch).
 */
export function useBusinessSettings() {
  const [settings, setSettings] = useState<BusinessSettings>(
    DEFAULT_BUSINESS_SETTINGS,
  );
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setSettings(getBusinessSettings());
      setIsLoaded(true);
    });
  }, []);

  useEffect(() => {
    function onSettingsUpdated() {
      setSettings(getBusinessSettings());
    }
    window.addEventListener(BUSINESS_SETTINGS_UPDATED_EVENT, onSettingsUpdated);
    window.addEventListener(BUSINESS_SETTINGS_CHANGED_EVENT, onSettingsUpdated);
    window.addEventListener("storage", onSettingsUpdated);
    return () => {
      window.removeEventListener(BUSINESS_SETTINGS_UPDATED_EVENT, onSettingsUpdated);
      window.removeEventListener(BUSINESS_SETTINGS_CHANGED_EVENT, onSettingsUpdated);
      window.removeEventListener("storage", onSettingsUpdated);
    };
  }, []);

  const saveSettings = useCallback((nextSettings: Partial<BusinessSettings>) => {
    const merged = mergeWithDefaultSettings(nextSettings);
    saveBusinessSettings(merged);
    setSettings(merged);
    window.dispatchEvent(new Event(BUSINESS_SETTINGS_UPDATED_EVENT));
  }, []);

  const resetSettings = useCallback(() => {
    const next = resetBusinessSettings();
    setSettings(next);
    window.dispatchEvent(new Event(BUSINESS_SETTINGS_UPDATED_EVENT));
  }, []);

  return {
    settings,
    setSettings,
    saveSettings,
    resetSettings,
    isLoaded,
  };
}
