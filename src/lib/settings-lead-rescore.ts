import { rescoreAllLeadsWithCurrentSettings } from "@/lib/leads-storage";

/** Call after business settings are saved so location/service-area scoring stays aligned. */
export function onBusinessSettingsSaved(): void {
  rescoreAllLeadsWithCurrentSettings();
}
