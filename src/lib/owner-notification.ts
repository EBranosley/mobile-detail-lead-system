import {
  DEFAULT_BUSINESS_SETTINGS,
  type BusinessSettings,
} from "@/lib/business-settings";
import type { Lead } from "@/lib/types/lead";

function resolveBusinessName(
  settings?: Pick<BusinessSettings, "businessName"> | string,
): string {
  if (settings == null) return DEFAULT_BUSINESS_SETTINGS.businessName;
  if (typeof settings === "string") {
    const t = settings.trim();
    return t.length > 0 ? t : DEFAULT_BUSINESS_SETTINGS.businessName;
  }
  const t = settings.businessName?.trim() ?? "";
  return t.length > 0 ? t : DEFAULT_BUSINESS_SETTINGS.businessName;
}

/** SMS-style owner alert when a new lead is captured (Twilio placeholder). */
export function buildOwnerNotificationSmsBody(
  lead: Lead,
  settings?: Pick<BusinessSettings, "businessName"> | string,
): string {
  const notes = (lead.notes ?? "").trim() || "—";
  const businessName = resolveBusinessName(settings);
  return [
    `New ${lead.status} / ${lead.jobValueLabel} lead for ${businessName}`,
    "",
    `Total Score: ${lead.totalScore}/100`,
    `Intent Score: ${lead.intentScore}/70`,
    `Job Value Score: ${lead.jobValueScore}/30`,
    "",
    `Service: ${lead.serviceType}`,
    `Vehicle: ${lead.vehicle}`,
    `Location: ${lead.location}`,
    `Timeline: ${lead.timeline}`,
    `Customer: ${lead.name}`,
    `Phone: ${lead.phone}`,
    "",
    "Recommended Action:",
    lead.recommendedAction,
    "",
    "Notes:",
    notes,
  ].join("\n");
}
