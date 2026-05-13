/**
 * Lead scoring: intent (max 70) + job value (max 30) = total /100.
 * Future: plug in ML on message embeddings or CRM engagement signals for dynamic weights.
 */

import type { BusinessSettings } from "@/lib/business-settings";
import type {
  JobValueLabel,
  Lead,
  LeadScoringBreakdownStored,
  LeadStatus,
  ScoredLeadResult,
} from "@/lib/types/lead";

export type {
  JobValueLabel,
  LeadStatus,
  ScoredLeadResult,
} from "@/lib/types/lead";

/**
 * Increment when scoring rules, caps, or stored breakdown shape changes.
 * Leads with a different `modelVersion` on `scoringBreakdown` are re-scored on load.
 */
export const LEAD_SCORING_MODEL_VERSION = 1;

const DEFAULT_SERVICE_AREAS = [
  "Tampa",
  "Brandon",
  "Riverview",
  "St. Petersburg",
  "Clearwater",
  "Wesley Chapel",
  "Apollo Beach",
  "Valrico",
  "Lakeland",
] as const;

const POSITIVE_INTENT_PHRASES = [
  "book",
  "available",
  "can you come",
  "need it done",
  "today",
  "tomorrow",
  "this weekend",
  "selling my car",
  "road trip",
  "trip",
  "spilled",
  "dog hair",
  "smoke smell",
  "appointment",
  "schedule",
  "ready",
] as const;

const SOFT_NEGATIVE_PHRASES = [
  "just checking",
  "browsing",
  "maybe later",
  "only looking",
  "not ready",
] as const;

const STRONG_NEGATIVE_PHRASES = [
  "too expensive",
  "cheapest",
  "cheap only",
] as const;

const LARGE_VEHICLE_KEYWORDS = [
  "suv",
  "tahoe",
  "suburban",
  "expedition",
  "escalade",
  "truck",
  "f-150",
  "f150",
  "ram",
  "silverado",
  "sierra",
  "van",
  "minivan",
  "yukon",
  "4runner",
  "explorer",
  "pilot",
  "telluride",
  "palisade",
] as const;

const STANDARD_VEHICLE_KEYWORDS = [
  "sedan",
  "coupe",
  "civic",
  "accord",
  "camry",
  "corolla",
  "altima",
  "maxima",
  "malibu",
  "charger",
  "mustang",
  "sonata",
  "elantra",
  "prius",
] as const;

const HEAVY_CONDITION_KEYWORDS = [
  "heavy",
  "pet hair",
  "dog hair",
  "cat hair",
  "stains",
  "stain",
  "odor",
  "odour",
  "smell",
  "smoke",
  "spilled",
  "spill",
  "vomit",
  "mold",
  "mildew",
  "sand",
  "mud",
] as const;

const MODERATE_CONDITION_KEYWORDS = [
  "moderate",
  "dirty",
  "needs cleaning",
  "kid mess",
  "crumbs",
  "dust",
  "used",
] as const;

const LIGHT_CONDITION_KEYWORDS = [
  "light",
  "clean",
  "maintenance",
  "quick refresh",
  "basic",
] as const;

function normalizeText(value?: string): string {
  return (value ?? "").toLowerCase();
}

function containsPhrase(haystack: string, phrase: string): boolean {
  return haystack.includes(phrase);
}

function countPositiveIntentMatches(text: string): number {
  let count = 0;
  for (const phrase of POSITIVE_INTENT_PHRASES) {
    if (containsPhrase(text, phrase)) count += 1;
  }
  return count;
}

function computeNegativeBuyingPenalty(text: string): {
  penalty: number;
  hadStrong: boolean;
  hadSoft: boolean;
} {
  let hadStrong = false;
  let hadSoft = false;
  for (const phrase of STRONG_NEGATIVE_PHRASES) {
    if (containsPhrase(text, phrase)) {
      hadStrong = true;
      break;
    }
  }
  if (!hadStrong) {
    for (const phrase of SOFT_NEGATIVE_PHRASES) {
      if (containsPhrase(text, phrase)) {
        hadSoft = true;
        break;
      }
    }
  }
  if (hadStrong) return { penalty: 15, hadStrong: true, hadSoft };
  if (hadSoft) return { penalty: 10, hadStrong: false, hadSoft: true };
  return { penalty: 0, hadStrong: false, hadSoft: false };
}

function timelineScore(timeline: Lead["timeline"]): number {
  switch (timeline) {
    case "Today":
      return 25;
    case "Tomorrow":
      return 23;
    case "This Week":
      return 20;
    case "Next Week":
      return 12;
    case "Flexible":
      return 8;
    case "Just Checking":
      return 3;
    default:
      return 0;
  }
}

function intentServiceClarityScore(serviceType: Lead["serviceType"]): number {
  switch (serviceType) {
    case "Full Detail":
      return 10;
    case "Interior Reset":
      return 9;
    case "Exterior Detail":
      return 8;
    case "Express Detail":
      return 6;
    case "Not Sure":
      return 3;
    default:
      return 0;
  }
}

function jobValuePackageScore(serviceType: Lead["serviceType"]): number {
  switch (serviceType) {
    case "Full Detail":
      return 10;
    case "Interior Reset":
      return 8;
    case "Exterior Detail":
      return 6;
    case "Express Detail":
      return 3;
    case "Not Sure":
      return 2;
    default:
      return 0;
  }
}

function resolveServiceAreas(settings?: BusinessSettings): string[] {
  if (settings?.serviceAreas?.length) return [...settings.serviceAreas];
  return [...DEFAULT_SERVICE_AREAS];
}

/** Public helper: score location fit against service areas (default list if none). */
export function getLocationScore(
  location?: string,
  serviceAreas?: string[],
): number {
  const loc = (location ?? "").trim();
  if (!loc) return 0;
  const areas = serviceAreas?.length ? serviceAreas : [...DEFAULT_SERVICE_AREAS];
  const hay = normalizeText(loc);
  for (const area of areas) {
    if (hay.includes(normalizeText(area))) return 10;
  }
  return 5;
}

export function isValidPhone(phone?: string): boolean {
  if (!phone?.trim()) return false;
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10;
}

export function isLargeVehicle(vehicle?: string): boolean {
  const v = normalizeText(vehicle);
  if (!v.trim()) return false;
  return LARGE_VEHICLE_KEYWORDS.some((k) => v.includes(k));
}

export function isStandardVehicle(vehicle?: string): boolean {
  const v = normalizeText(vehicle);
  if (!v.trim()) return false;
  if (isLargeVehicle(vehicle)) return false;
  return STANDARD_VEHICLE_KEYWORDS.some((k) => v.includes(k));
}

function vehicleSizeScore(vehicle?: string): number {
  if (isLargeVehicle(vehicle)) return 8;
  if (isStandardVehicle(vehicle)) return 4;
  return 0;
}

function conditionBlob(lead: Lead): string {
  return normalizeText(
    [lead.condition, lead.notes, lead.vehicle].filter(Boolean).join(" "),
  );
}

function conditionSeverityScore(lead: Lead): number {
  const blob = conditionBlob(lead);
  if (!blob.trim()) return 0;
  if (HEAVY_CONDITION_KEYWORDS.some((k) => containsPhrase(blob, k))) return 8;
  if (MODERATE_CONDITION_KEYWORDS.some((k) => containsPhrase(blob, k)))
    return 5;
  if (LIGHT_CONDITION_KEYWORDS.some((k) => containsPhrase(blob, k))) return 2;
  return 0;
}

function addOnsPhotosNotesScore(lead: Lead): number {
  let pts = 0;
  const notes = (lead.notes ?? "").trim();
  if (notes.length > 20) pts += 2;
  if (lead.hasPhotos) pts += 2;
  return Math.min(4, pts);
}

export function getLeadStatus(totalScore: number): LeadStatus {
  if (totalScore >= 80) return "Hot";
  if (totalScore >= 60) return "Warm";
  if (totalScore >= 35) return "Cool";
  return "Cold";
}

export function getJobValueLabel(jobValueScore: number): JobValueLabel {
  if (jobValueScore >= 23) return "High Value";
  if (jobValueScore >= 12) return "Standard Value";
  return "Low Value";
}

export function getRecommendedAction(
  status: LeadStatus,
  jobValueLabel: JobValueLabel,
): string {
  const matrix: Record<LeadStatus, Record<JobValueLabel, string>> = {
    Hot: {
      "High Value": "Call immediately. This is a high-priority, high-value lead.",
      "Standard Value":
        "Text or call immediately while intent is high.",
      "Low Value": "Respond quickly, but keep the quote efficient.",
    },
    Warm: {
      "High Value":
        "Follow up same day and ask missing booking details.",
      "Standard Value": "Follow up same day with package options.",
      "Low Value": "Send a quick quote range and ask if they want to book.",
    },
    Cool: {
      "High Value":
        "Nurture this lead. Ask missing questions because the job could be valuable.",
      "Standard Value": "Send package options and ask for timeline.",
      "Low Value": "Let automation qualify before owner spends time.",
    },
    Cold: {
      "High Value":
        "Use automation to collect missing details before owner follow-up.",
      "Standard Value": "Send a basic qualifying message.",
      "Low Value":
        "Low priority. Let automation handle initial follow-up.",
    },
  };
  return matrix[status][jobValueLabel];
}

export function scoreLead(
  lead: Lead,
  settings?: BusinessSettings,
): ScoredLeadResult {
  // Future: swap keyword lists for embedding classifiers, or weight features from CRM stage / ad source.
  const reasons: string[] = [];
  const serviceAreas = resolveServiceAreas(settings);

  const timelinePts = Math.min(25, timelineScore(lead.timeline));
  reasons.push(`Timeline (${lead.timeline}): +${timelinePts}`);

  const phonePts = isValidPhone(lead.phone) ? 15 : 0;
  reasons.push(
    phonePts
      ? "Valid phone number on file (+15)"
      : "Missing or invalid phone number (+0)",
  );

  const clarityPts = Math.min(10, intentServiceClarityScore(lead.serviceType));
  reasons.push(`Service clarity (${lead.serviceType}): +${clarityPts}`);

  const locationPts = Math.min(
    10,
    getLocationScore(lead.location, serviceAreas),
  );
  if (locationPts === 10)
    reasons.push("Location matches a listed service area (+10)");
  else if (locationPts === 5)
    reasons.push("Location provided but no exact service-area match (+5)");
  else reasons.push("Location missing or too vague for area match (+0)");

  const buyingBlob = normalizeText(
    [lead.notes, lead.condition, lead.vehicle].filter(Boolean).join(" "),
  );
  const positiveMatches = countPositiveIntentMatches(buyingBlob);
  const buyingLanguagePts = Math.min(10, positiveMatches * 5);
  if (buyingLanguagePts > 0)
    reasons.push(
      `Positive buying signals (${positiveMatches} matches, cap 10): +${buyingLanguagePts}`,
    );
  else reasons.push("No strong positive buying language detected (+0)");

  const neg = computeNegativeBuyingPenalty(buyingBlob);
  if (neg.penalty > 0) {
    reasons.push(
      neg.penalty === 15
        ? "Strong price-sensitivity language detected (−15 from intent)"
        : "Soft browsing / not-ready language detected (−10 from intent)",
    );
  }

  const intentRaw =
    timelinePts +
    phonePts +
    clarityPts +
    locationPts +
    buyingLanguagePts;
  const intentScore = Math.max(
    0,
    Math.min(70, intentRaw - neg.penalty),
  );

  const servicePackagePts = Math.min(10, jobValuePackageScore(lead.serviceType));
  reasons.push(`Job value — package (${lead.serviceType}): +${servicePackagePts}`);

  const vehiclePts = Math.min(8, vehicleSizeScore(lead.vehicle));
  if (vehiclePts === 8) reasons.push("Large vehicle signals detected (+8)");
  else if (vehiclePts === 4)
    reasons.push("Standard-size vehicle or reasonable vehicle detail (+4)");
  else reasons.push("Vehicle size unclear (+0)");

  const conditionPts = Math.min(8, conditionSeverityScore(lead));
  if (conditionPts === 8)
    reasons.push("Heavy / high-lift condition keywords (+8)");
  else if (conditionPts === 5)
    reasons.push("Moderate condition keywords (+5)");
  else if (conditionPts === 2)
    reasons.push("Light / maintenance-style condition (+2)");
  else reasons.push("Condition detail light or missing (+0)");

  const extrasPts = Math.min(4, addOnsPhotosNotesScore(lead));
  if (extrasPts >= 2 && (lead.notes ?? "").trim().length > 20) {
    reasons.push("Useful notes over 20 characters (+2 toward add-ons)");
  }
  if (extrasPts >= 2 && lead.hasPhotos) {
    reasons.push("Photos provided (+2 toward add-ons)");
  }

  const jobValueScore = Math.min(
    30,
    servicePackagePts + vehiclePts + conditionPts + extrasPts,
  );

  const totalScore = Math.max(0, Math.min(100, intentScore + jobValueScore));
  const status = getLeadStatus(totalScore);
  const jobValueLabel = getJobValueLabel(jobValueScore);
  const recommendedAction = getRecommendedAction(status, jobValueLabel);

  reasons.push(
    `Intent subtotal before penalties: ${intentRaw}/70; penalties: −${neg.penalty}; intent final: ${intentScore}/70`,
  );
  reasons.push(`Job value total: ${jobValueScore}/30`);
  reasons.push(`Combined total: ${totalScore}/100 → ${status} / ${jobValueLabel}`);

  return {
    totalScore,
    status,
    intentScore,
    jobValueScore,
    jobValueLabel,
    recommendedAction,
    breakdown: {
      intent: {
        timeline: timelinePts,
        phone: phonePts,
        serviceClarity: clarityPts,
        location: locationPts,
        buyingLanguage: buyingLanguagePts,
        negativeBuyingPenalty: neg.penalty,
      },
      jobValue: {
        servicePackage: servicePackagePts,
        vehicleSize: vehiclePts,
        conditionSeverity: conditionPts,
        addOnsPhotosNotes: extrasPts,
      },
    },
    reasons,
  };
}

/** Merge a fresh `scoreLead` result onto a lead for persistence (localStorage, etc.). */
export function applyScoredResultToLead(
  lead: Lead,
  scored: ScoredLeadResult,
): Lead {
  return {
    ...lead,
    score: scored.totalScore,
    totalScore: scored.totalScore,
    intentScore: scored.intentScore,
    jobValueScore: scored.jobValueScore,
    jobValueLabel: scored.jobValueLabel,
    status: scored.status,
    recommendedAction: scored.recommendedAction,
    scoringBreakdown: {
      ...scored.breakdown,
      modelVersion: LEAD_SCORING_MODEL_VERSION,
    } satisfies LeadScoringBreakdownStored,
    scoringReasons: scored.reasons,
  };
}
