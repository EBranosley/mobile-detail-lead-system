import type { BusinessSettings } from "@/lib/business-settings";
import { getBusinessSettings } from "@/lib/business-settings";
import {
  applyScoredResultToLead,
  scoreLead,
} from "@/lib/lead-scoring";
import type { Lead, LeadInput } from "@/lib/types/lead";

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `lead_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

/**
 * MVP path for quote form + chat: runs `scoreLead` before any persistence, then merges via
 * `applyScoredResultToLead` so `lead.score === lead.totalScore` and intent / job value /
 * status / recommendedAction are populated.
 */
export function createLeadFromInput(
  input: LeadInput,
  settings?: BusinessSettings,
): Lead {
  const business = settings ?? getBusinessSettings();
  const id = newId();
  const createdAt = new Date().toISOString();
  const leadForScore: Lead = {
    ...input,
    id,
    createdAt,
    score: 0,
    totalScore: 0,
    intentScore: 0,
    jobValueScore: 0,
    jobValueLabel: "Low Value",
    status: "Cold",
    recommendedAction: "",
  };
  const scored = scoreLead(leadForScore, business);
  return applyScoredResultToLead(leadForScore, scored);
}
