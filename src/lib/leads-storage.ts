import { createLeadFromInput } from "@/lib/create-lead";
import { buildDemoLeadInputs } from "@/lib/demo-data";
import { getBusinessSettings } from "@/lib/business-settings";
import {
  applyScoredResultToLead,
  LEAD_SCORING_MODEL_VERSION,
  scoreLead,
} from "@/lib/lead-scoring";
import type {
  JobValueLabel,
  Lead,
  LeadStatus,
} from "@/lib/types/lead";

export const LEADS_STORAGE_KEY = "shineroute.leads.v1";

const DEMO_LEADS_SEEDED_KEY = "shineroute.demo-leads-seeded.v3";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

const TIMELINES: Lead["timeline"][] = [
  "Today",
  "Tomorrow",
  "This Week",
  "Next Week",
  "Flexible",
  "Just Checking",
];

const SERVICE_TYPES: Lead["serviceType"][] = [
  "Express Detail",
  "Interior Reset",
  "Exterior Detail",
  "Full Detail",
  "Not Sure",
];

const SOURCES: Lead["source"][] = ["Quote Form", "Chat Agent", "Missed Call"];

const PIPELINES: Lead["pipelineStatus"][] = [
  "New",
  "Contacted",
  "Quoted",
  "Booked",
  "Completed",
  "Lost",
];

const STATUSES: LeadStatus[] = ["Hot", "Warm", "Cool", "Cold"];

const JOB_LABELS: JobValueLabel[] = [
  "High Value",
  "Standard Value",
  "Low Value",
];

function normalizeTimeline(v: unknown): Lead["timeline"] {
  return TIMELINES.includes(v as Lead["timeline"])
    ? (v as Lead["timeline"])
    : "Flexible";
}

function normalizeService(v: unknown): Lead["serviceType"] {
  return SERVICE_TYPES.includes(v as Lead["serviceType"])
    ? (v as Lead["serviceType"])
    : "Not Sure";
}

function normalizeSource(v: unknown): Lead["source"] {
  return SOURCES.includes(v as Lead["source"])
    ? (v as Lead["source"])
    : "Quote Form";
}

function normalizePipeline(v: unknown): Lead["pipelineStatus"] {
  return PIPELINES.includes(v as Lead["pipelineStatus"])
    ? (v as Lead["pipelineStatus"])
    : "New";
}

function normalizeStatus(v: unknown): LeadStatus {
  return STATUSES.includes(v as LeadStatus) ? (v as LeadStatus) : "Cold";
}

function normalizeJobValueLabel(v: unknown): JobValueLabel {
  return JOB_LABELS.includes(v as JobValueLabel)
    ? (v as JobValueLabel)
    : "Low Value";
}

function scoringBreakdownIsCurrent(
  b: Lead["scoringBreakdown"],
): b is NonNullable<Lead["scoringBreakdown"]> {
  if (!b || typeof b !== "object") return false;
  const bd = b as Record<string, unknown>;
  if (bd.modelVersion !== LEAD_SCORING_MODEL_VERSION) return false;
  const intent = bd.intent;
  if (!intent || typeof intent !== "object") return false;
  const intentKeys = [
    "timeline",
    "phone",
    "serviceClarity",
    "location",
    "buyingLanguage",
    "negativeBuyingPenalty",
  ] as const;
  if (!intentKeys.every((k) => k in (intent as object))) return false;
  const jobValue = bd.jobValue;
  if (!jobValue || typeof jobValue !== "object") return false;
  const jobKeys = [
    "servicePackage",
    "vehicleSize",
    "conditionSeverity",
    "addOnsPhotosNotes",
  ] as const;
  return jobKeys.every((k) => k in (jobValue as object));
}

function normalizeStoredLead(raw: unknown): Lead {
  const o = raw as Record<string, unknown>;
  const scoreNum = Number(o.score ?? 0);
  /** Prefer persisted `totalScore`; fall back to legacy `score` only. */
  const total =
    typeof o.totalScore === "number" && !Number.isNaN(o.totalScore)
      ? o.totalScore
      : scoreNum;
  /** `score` mirrors `totalScore` for backward compatibility after refresh. */
  const score = total;
  return {
    id: String(o.id ?? ""),
    createdAt: String(o.createdAt ?? new Date().toISOString()),
    name: String(o.name ?? "Unknown"),
    phone: String(o.phone ?? ""),
    email: typeof o.email === "string" ? o.email : undefined,
    vehicle: String(o.vehicle ?? ""),
    serviceType: normalizeService(o.serviceType),
    condition: String(o.condition ?? ""),
    location: String(o.location ?? ""),
    preferredDate:
      typeof o.preferredDate === "string" ? o.preferredDate : undefined,
    timeline: normalizeTimeline(o.timeline),
    notes: typeof o.notes === "string" ? o.notes : undefined,
    source: normalizeSource(o.source),
    hasPhotos: Boolean(o.hasPhotos),
    pipelineStatus: normalizePipeline(o.pipelineStatus),
    score,
    totalScore: total,
    intentScore:
      typeof o.intentScore === "number" && !Number.isNaN(o.intentScore)
        ? o.intentScore
        : 0,
    jobValueScore:
      typeof o.jobValueScore === "number" && !Number.isNaN(o.jobValueScore)
        ? o.jobValueScore
        : 0,
    jobValueLabel: normalizeJobValueLabel(o.jobValueLabel),
    status: normalizeStatus(o.status),
    recommendedAction:
      typeof o.recommendedAction === "string" ? o.recommendedAction : "",
    scoringBreakdown: (o.scoringBreakdown ?? undefined) as
      | Lead["scoringBreakdown"]
      | undefined,
    scoringReasons: Array.isArray(o.scoringReasons)
      ? (o.scoringReasons as string[])
      : undefined,
  };
}

function migrateLeadRow(lead: Lead): { lead: Lead; changed: boolean } {
  if (
    lead.id &&
    scoringBreakdownIsCurrent(lead.scoringBreakdown) &&
    typeof lead.totalScore === "number" &&
    typeof lead.intentScore === "number" &&
    typeof lead.jobValueScore === "number"
  ) {
    const synced = lead.totalScore ?? lead.score;
    if (lead.score === synced) {
      return { lead, changed: false };
    }
    return { lead: { ...lead, score: synced }, changed: true };
  }
  const settings = getBusinessSettings();
  const scored = scoreLead(lead, settings);
  return { lead: applyScoredResultToLead(lead, scored), changed: true };
}

function notifyLeadsChanged(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent("shineroute-leads-changed"));
}

export function loadLeads(): Lead[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(LEADS_STORAGE_KEY);
    let rows: unknown[] = [];
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) rows = parsed;
    }

    if (rows.length === 0 && !localStorage.getItem(DEMO_LEADS_SEEDED_KEY)) {
      const settings = getBusinessSettings();
      const seeded = buildDemoLeadInputs().map((input) =>
        createLeadFromInput(input, settings),
      );
      saveLeads(seeded);
      localStorage.setItem(DEMO_LEADS_SEEDED_KEY, "1");
      notifyLeadsChanged();
      return seeded;
    }

    const normalized = rows
      .map((r) => normalizeStoredLead(r))
      .filter((l) => l.id.length > 0);
    const results = normalized.map(migrateLeadRow);
    const migrated = results.map((r) => r.lead);
    if (results.some((r) => r.changed)) {
      saveLeads(migrated);
    }
    return migrated;
  } catch {
    return [];
  }
}

export function saveLeads(leads: Lead[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
  } catch {
    // ignore quota / private mode
  }
}

/**
 * Re-run `scoreLead` for every stored lead using the latest business settings.
 * Does not call `loadLeads` (avoids recursion); persists and fires `shineroute-leads-changed`.
 */
export function rescoreAllLeadsWithCurrentSettings(): Lead[] {
  if (!isBrowser()) return [];
  const raw = localStorage.getItem(LEADS_STORAGE_KEY);
  if (!raw) return [];
  let parsed: unknown[];
  try {
    const p = JSON.parse(raw) as unknown;
    parsed = Array.isArray(p) ? p : [];
  } catch {
    return [];
  }
  const leads = parsed
    .map((row) => normalizeStoredLead(row))
    .filter((l) => l.id.length > 0);
  if (leads.length === 0) return [];
  const settings = getBusinessSettings();
  const next = leads.map((lead) => {
    const scored = scoreLead(lead, settings);
    return applyScoredResultToLead(lead, scored);
  });
  saveLeads(next);
  notifyLeadsChanged();
  return next;
}

export function appendLead(lead: Lead): Lead[] {
  const existing = loadLeads();
  const next = [lead, ...existing];
  saveLeads(next);
  notifyLeadsChanged();
  return next;
}

export function updateLead(updated: Lead): Lead[] {
  const existing = loadLeads();
  const next = existing.map((l) => (l.id === updated.id ? updated : l));
  saveLeads(next);
  notifyLeadsChanged();
  return next;
}
