import {
  DEFAULT_BUSINESS_SETTINGS,
  type BusinessSettings,
} from "@/lib/business-settings";
import type { Lead } from "@/lib/types/lead";

function firstName(lead: Pick<Lead, "name">): string {
  return lead.name.trim().split(/\s+/)[0] || "there";
}

/** Resolves a display name from either a string or saved settings. */
function resolveBusinessName(
  businessNameOrSettings:
    | string
    | Pick<BusinessSettings, "businessName">,
): string {
  if (typeof businessNameOrSettings === "string") {
    const t = businessNameOrSettings.trim();
    return t.length > 0 ? t : DEFAULT_BUSINESS_SETTINGS.businessName;
  }
  const t = businessNameOrSettings.businessName?.trim() ?? "";
  return t.length > 0 ? t : DEFAULT_BUSINESS_SETTINGS.businessName;
}

/**
 * Suggested SMS/text first reply. Pass `settings` from `useBusinessSettings` or a plain
 * `businessName` string.
 */
export function buildFirstReplyMessage(
  lead: Pick<Lead, "name" | "serviceType" | "vehicle">,
  businessNameOrSettings:
    | string
    | Pick<BusinessSettings, "businessName">,
): string {
  const businessName = resolveBusinessName(businessNameOrSettings);
  const fn = firstName(lead);
  return `Hey ${fn}, thanks for reaching out to ${businessName}. I saw you're looking for a ${lead.serviceType} for your ${lead.vehicle}. Are you available for a quick quote confirmation today?`;
}

/** @see {@link buildFirstReplyMessage} — same behavior, naming aligned with dashboard copy. */
export function getSuggestedFirstReply(
  lead: Parameters<typeof buildFirstReplyMessage>[0],
  businessNameOrSettings: Parameters<typeof buildFirstReplyMessage>[1],
): string {
  return buildFirstReplyMessage(lead, businessNameOrSettings);
}

export function buildQuoteFollowUpMessage(
  lead: Pick<Lead, "name">,
  businessNameOrSettings:
    | string
    | Pick<BusinessSettings, "businessName">,
): string {
  const businessName = resolveBusinessName(businessNameOrSettings);
  const fn = firstName(lead);
  return `Hey ${fn}, just following up on your mobile detailing quote from ${businessName}. Are you still looking to get your vehicle detailed this week?`;
}

export function buildReviewRequestMessage(
  _lead: Pick<Lead, "name">,
  brand:
    | string
    | Pick<BusinessSettings, "businessName" | "googleReviewLink">,
): string {
  const businessName = resolveBusinessName(brand);
  const googleReviewLink =
    typeof brand === "string" ? "" : (brand.googleReviewLink?.trim() ?? "");
  const linkLine =
    googleReviewLink.length > 0 ? `\n\nReview link: ${googleReviewLink}` : "";
  return `Thanks again for choosing ${businessName}. If you were happy with the detail, would you mind leaving us a quick Google review? It really helps our small business.${linkLine}`;
}
