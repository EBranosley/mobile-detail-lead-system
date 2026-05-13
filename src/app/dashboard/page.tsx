"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowLeftIcon, CopyIcon } from "lucide-react";

import { DashboardMetrics } from "@/components/dashboard/dashboard-metrics";
import { LeadsTable } from "@/components/dashboard/leads-table";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useBusinessSettings } from "@/hooks/useBusinessSettings";
import {
  BUSINESS_SETTINGS_CHANGED_EVENT,
} from "@/lib/business-settings";
import { scoreLead } from "@/lib/lead-scoring";
import {
  buildQuoteFollowUpMessage,
  buildReviewRequestMessage,
  getSuggestedFirstReply,
} from "@/lib/message-templates";
import { buildOwnerNotificationSmsBody } from "@/lib/owner-notification";
import { LEADS_STORAGE_KEY, loadLeads, updateLead } from "@/lib/leads-storage";
import { cn } from "@/lib/utils";
import type {
  JobValueLabel,
  Lead,
  LeadStatus,
  ScoringBreakdownIntent,
  ScoringBreakdownJobValue,
} from "@/lib/types/lead";

const pipelineOptions: Lead["pipelineStatus"][] = [
  "New",
  "Contacted",
  "Quoted",
  "Booked",
  "Completed",
  "Lost",
];

const STATUS_FILTER_OPTIONS: Array<{ value: "all" | LeadStatus; label: string }> =
  [
    { value: "all", label: "All priorities" },
    { value: "Hot", label: "Hot" },
    { value: "Warm", label: "Warm" },
    { value: "Cool", label: "Cool" },
    { value: "Cold", label: "Cold" },
  ];

const JOB_VALUE_FILTER_OPTIONS: Array<{
  value: "all" | JobValueLabel;
  label: string;
}> = [
  { value: "all", label: "All job values" },
  { value: "High Value", label: "High Value" },
  { value: "Standard Value", label: "Standard Value" },
  { value: "Low Value", label: "Low Value" },
];

function leadStatusBadgeClass(status: Lead["status"]): string {
  switch (status) {
    case "Hot":
      return "border-red-500/60 bg-red-600/25 text-red-50 shadow-sm shadow-red-950/30";
    case "Warm":
      return "border-amber-400/55 bg-amber-500/20 text-amber-50";
    case "Cool":
      return "border-sky-500/50 bg-sky-600/25 text-sky-50";
    case "Cold":
    default:
      return "border-slate-500/50 bg-slate-800/80 text-slate-200";
  }
}

function jobValueBadgeClass(label: JobValueLabel): string {
  switch (label) {
    case "High Value":
      return "border-emerald-500/55 bg-emerald-600/20 text-emerald-50";
    case "Standard Value":
      return "border-sky-500/50 bg-sky-600/25 text-sky-50";
    case "Low Value":
    default:
      return "border-slate-500/50 bg-slate-800/80 text-slate-200";
  }
}

const INTENT_ROWS: { key: keyof ScoringBreakdownIntent; label: string }[] = [
  { key: "timeline", label: "Timeline / urgency (max 25)" },
  { key: "phone", label: "Phone number (max 15)" },
  { key: "serviceClarity", label: "Service clarity (max 10)" },
  { key: "location", label: "Location / service area (max 10)" },
  { key: "buyingLanguage", label: "Positive buying language (max 10)" },
  { key: "negativeBuyingPenalty", label: "Negative buying language (penalty)" },
];

const JOB_VALUE_ROWS: { key: keyof ScoringBreakdownJobValue; label: string }[] = [
  { key: "servicePackage", label: "Service package (max 10)" },
  { key: "vehicleSize", label: "Vehicle size / type (max 8)" },
  { key: "conditionSeverity", label: "Condition severity (max 8)" },
  { key: "addOnsPhotosNotes", label: "Add-ons / photos / notes (max 4)" },
];

export default function DashboardPage() {
  const { settings } = useBusinessSettings();
  /** Empty on first paint (SSR + hydration) to avoid server/client localStorage mismatch. */
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all");
  const [jobValueFilter, setJobValueFilter] = useState<"all" | JobValueLabel>(
    "all",
  );

  const refresh = useCallback(() => {
    const next = loadLeads();
    setLeads(next);
    setSelectedId((id) => {
      if (id == null) return null;
      return next.some((l) => l.id === id) ? id : null;
    });
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      refresh();
    });
  }, [refresh]);

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === LEADS_STORAGE_KEY) refresh();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh]);

  useEffect(() => {
    function onSettingsChanged() {
      refresh();
    }
    window.addEventListener(BUSINESS_SETTINGS_CHANGED_EVENT, onSettingsChanged);
    return () =>
      window.removeEventListener(BUSINESS_SETTINGS_CHANGED_EVENT, onSettingsChanged);
  }, [refresh]);

  useEffect(() => {
    function onLeadsChanged() {
      refresh();
    }
    window.addEventListener("shineroute-leads-changed", onLeadsChanged);
    return () =>
      window.removeEventListener("shineroute-leads-changed", onLeadsChanged);
  }, [refresh]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (jobValueFilter !== "all" && l.jobValueLabel !== jobValueFilter)
        return false;
      if (!q) return true;
      const hay = [
        l.name,
        l.phone,
        l.vehicle,
        l.serviceType,
        l.location,
        l.source,
        l.pipelineStatus,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [leads, statusFilter, jobValueFilter, searchQuery]);

  const selected = useMemo(
    () => leads.find((l) => l.id === selectedId) ?? null,
    [leads, selectedId],
  );

  const scoringView = useMemo(() => {
    if (!selected) return null;
    if (selected.scoringBreakdown) {
      return {
        breakdown: selected.scoringBreakdown,
        reasons: selected.scoringReasons ?? [],
        source: "stored" as const,
      };
    }
    const live = scoreLead(selected, settings);
    return {
      breakdown: live.breakdown,
      reasons: live.reasons,
      source: "recalculated" as const,
    };
  }, [selected, settings]);

  const reviewText = useMemo(() => {
    if (!selected) return "";
    return buildReviewRequestMessage(selected, settings);
  }, [selected, settings]);

  const firstReplyText = useMemo(() => {
    if (!selected) return "";
    return getSuggestedFirstReply(selected, settings);
  }, [selected, settings]);

  const quoteFollowUpText = useMemo(() => {
    if (!selected) return "";
    return buildQuoteFollowUpMessage(selected, settings);
  }, [selected, settings]);

  const ownerSmsText = useMemo(() => {
    if (!selected) return "";
    return buildOwnerNotificationSmsBody(selected, settings);
  }, [selected, settings]);

  function onPipelineChange(next: Lead["pipelineStatus"]) {
    if (!selected) return;
    const updated: Lead = { ...selected, pipelineStatus: next };
    setLeads(updateLead(updated));
    toast.success("Pipeline updated");
  }

  async function copyReview() {
    await copyToClipboard("Review request", reviewText);
  }

  async function copyToClipboard(label: string, text: string) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-white/10 bg-background/90">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Lead dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Local demo data — stored in this browser only.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <ArrowLeftIcon className="size-4" />
              Back to site
            </Link>
            <Link
              href="/admin/settings"
              className={cn(buttonVariants({ variant: "secondary" }))}
            >
              Business settings
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <DashboardMetrics leads={leads} settings={settings} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <Card className="border-white/10 bg-card/40">
          <CardHeader>
            <CardTitle>Captured leads</CardTitle>
            <CardDescription>
              Newest first. Search, filter by priority and job value, then select a row
              for details and suggested replies.
            </CardDescription>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <div className="min-w-[10rem] flex-1 space-y-1.5">
                <Label className="text-xs text-muted-foreground">Priority</Label>
                <Select
                  value={statusFilter}
                  onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
                >
                  <SelectTrigger className="w-full" size="default">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_FILTER_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[10rem] flex-1 space-y-1.5">
                <Label className="text-xs text-muted-foreground">Job value</Label>
                <Select
                  value={jobValueFilter}
                  onValueChange={(v) => setJobValueFilter(v as typeof jobValueFilter)}
                >
                  <SelectTrigger className="w-full" size="default">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {JOB_VALUE_FILTER_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[12rem] flex-[1.3] space-y-1.5">
                <Label className="text-xs text-muted-foreground">Search</Label>
                <Input
                  placeholder="Name, phone, vehicle, service, location…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-background/60"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {leads.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/15 bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                No leads yet. Submit the quote form or complete the chat assistant on
                the homepage.
              </p>
            ) : filteredLeads.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/15 bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                No leads match these filters or search. Clear the search box or widen
                filters.
              </p>
            ) : (
              <LeadsTable
                leads={filteredLeads}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-white/10 bg-card/40">
            <CardHeader>
              <CardTitle>Lead details</CardTitle>
              <CardDescription>
                Pipeline status updates save to localStorage immediately.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {selected ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-semibold",
                        leadStatusBadgeClass(selected.status),
                      )}
                    >
                      {selected.status}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-semibold",
                        jobValueBadgeClass(selected.jobValueLabel),
                      )}
                    >
                      {selected.jobValueLabel}
                    </Badge>
                    <Badge variant="outline" className="tabular-nums">
                      Total {selected.totalScore}/100
                    </Badge>
                    <Badge variant="outline" className="tabular-nums">
                      Intent {selected.intentScore}/70
                    </Badge>
                    <Badge variant="outline" className="tabular-nums">
                      Job value {selected.jobValueScore}/30
                    </Badge>
                    <Badge variant="secondary">{selected.source}</Badge>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-muted/15 px-3 py-2.5 text-sm leading-relaxed text-foreground">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Recommended action
                    </p>
                    <p className="mt-1">{selected.recommendedAction}</p>
                  </div>
                  <dl className="grid gap-3">
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Contact
                      </dt>
                      <dd className="mt-0.5 text-foreground">
                        {selected.name} · {selected.phone}
                        {selected.email ? ` · ${selected.email}` : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Vehicle & service
                      </dt>
                      <dd className="mt-0.5 text-foreground">
                        {selected.vehicle} — {selected.serviceType}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Condition & location
                      </dt>
                      <dd className="mt-0.5 text-foreground">
                        {selected.condition} · {selected.location}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Timing
                      </dt>
                      <dd className="mt-0.5 text-foreground">
                        {selected.timeline}
                        {selected.preferredDate
                          ? ` · Prefers ${selected.preferredDate}`
                          : ""}
                      </dd>
                    </div>
                    {selected.notes ? (
                      <div>
                        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Notes
                        </dt>
                        <dd className="mt-0.5 whitespace-pre-wrap text-foreground">
                          {selected.notes}
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                  <Separator />
                  <div className="space-y-2">
                    <Label>Pipeline status</Label>
                    <Select
                      value={selected.pipelineStatus}
                      onValueChange={(v) =>
                        onPipelineChange(v as Lead["pipelineStatus"])
                      }
                    >
                      <SelectTrigger className="w-full min-w-0" size="default">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {pipelineOptions.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground">
                  Select a lead from the list to inspect details.
                </p>
              )}
            </CardContent>
          </Card>

          {selected && scoringView ? (
            <Card className="border-white/10 bg-card/40">
              <CardHeader>
                <CardTitle>Scoring breakdown</CardTitle>
                <CardDescription>
                  Intent (max 70) plus job value (max 30) drives the{" "}
                  <span className="font-medium text-foreground">
                    {selected.totalScore}/100
                  </span>{" "}
                  total.
                  {scoringView.source === "recalculated" ? (
                    <span className="mt-1 block text-amber-200/90">
                      Recalculated with the current model (stored breakdown missing).
                    </span>
                  ) : null}
                  {selected.scoringBreakdown?.modelVersion != null ? (
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Stored scoring model v{selected.scoringBreakdown.modelVersion}
                    </span>
                  ) : null}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Intent score components
                  </p>
                  <div className="mt-2 overflow-hidden rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2 font-medium">Category</th>
                          <th className="px-3 py-2 text-right font-medium">Pts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {INTENT_ROWS.map((row) => {
                          const v = scoringView.breakdown.intent[row.key];
                          return (
                            <tr key={row.key} className="bg-background/30">
                              <td className="px-3 py-2.5 text-foreground">
                                {row.label}
                              </td>
                              <td className="px-3 py-2.5 text-right tabular-nums text-foreground">
                                {row.key === "negativeBuyingPenalty" ? (
                                  v > 0 ? (
                                    <span className="text-red-300">−{v}</span>
                                  ) : (
                                    <span className="text-muted-foreground">0</span>
                                  )
                                ) : (
                                  <span>+{v}</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Job value score components
                  </p>
                  <div className="mt-2 overflow-hidden rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2 font-medium">Category</th>
                          <th className="px-3 py-2 text-right font-medium">Pts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {JOB_VALUE_ROWS.map((row) => {
                          const v = scoringView.breakdown.jobValue[row.key];
                          return (
                            <tr key={row.key} className="bg-background/30">
                              <td className="px-3 py-2.5 text-foreground">
                                {row.label}
                              </td>
                              <td className="px-3 py-2.5 text-right tabular-nums text-foreground">
                                +{v}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Reasons
                  </p>
                  <ul className="mt-2 max-h-52 list-disc space-y-1.5 overflow-y-auto pl-5 text-xs leading-relaxed text-muted-foreground">
                    {scoringView.reasons.map((r: string, i: number) => (
                      <li key={`${i}-${r}`}>{r}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <Card className="border-white/10 bg-card/40">
            <CardHeader>
              <CardTitle>Owner alert & suggested replies</CardTitle>
              <CardDescription>
                Copy-ready messages using your saved business name. SMS and email
                integrations are placeholders in this MVP.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 text-sm">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Owner notification
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!selected}
                    onClick={() => void copyToClipboard("Owner notification", ownerSmsText)}
                  >
                    <CopyIcon className="size-3.5" />
                    Copy
                  </Button>
                </div>
                <Textarea
                  readOnly
                  rows={10}
                  value={ownerSmsText}
                  className="resize-none text-xs leading-relaxed"
                  placeholder="Select a lead to preview the owner SMS."
                />
              </div>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Suggested first reply
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!selected}
                    onClick={() => void copyToClipboard("First reply", firstReplyText)}
                  >
                    <CopyIcon className="size-3.5" />
                    Copy
                  </Button>
                </div>
                <Textarea
                  readOnly
                  rows={3}
                  value={firstReplyText}
                  className="resize-none text-sm leading-relaxed"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Quote follow-up
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!selected}
                    onClick={() =>
                      void copyToClipboard("Quote follow-up", quoteFollowUpText)
                    }
                  >
                    <CopyIcon className="size-3.5" />
                    Copy
                  </Button>
                </div>
                <Textarea
                  readOnly
                  rows={3}
                  value={quoteFollowUpText}
                  className="resize-none text-sm leading-relaxed"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Review request
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!selected}
                    onClick={() => void copyReview()}
                  >
                    <CopyIcon className="size-3.5" />
                    Copy
                  </Button>
                </div>
                <Textarea
                  readOnly
                  rows={5}
                  value={reviewText}
                  className="resize-none text-sm leading-relaxed"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  </div>
  );
}
