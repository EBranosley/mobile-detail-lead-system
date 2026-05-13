"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { JobValueLabel, Lead } from "@/lib/types/lead";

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

function formatCreated(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

type LeadsTableProps = {
  leads: Lead[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function LeadsTable({ leads, selectedId, onSelect }: LeadsTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full min-w-[1180px] text-left text-xs sm:text-sm">
        <thead className="border-b border-white/10 bg-muted/30 text-[0.65rem] uppercase tracking-wide text-muted-foreground sm:text-xs">
          <tr>
            <th className="px-2 py-2 font-medium">Name</th>
            <th className="px-2 py-2 font-medium">Phone</th>
            <th className="px-2 py-2 font-medium">Vehicle</th>
            <th className="px-2 py-2 font-medium">Service</th>
            <th className="px-2 py-2 font-medium">Location</th>
            <th className="px-2 py-2 font-medium">Timeline</th>
            <th className="px-2 py-2 text-right font-medium">Total</th>
            <th className="px-2 py-2 text-right font-medium">Intent</th>
            <th className="px-2 py-2 text-right font-medium">Job val.</th>
            <th className="px-2 py-2 font-medium">Status</th>
            <th className="px-2 py-2 font-medium">Value</th>
            <th className="px-2 py-2 font-medium">Pipeline</th>
            <th className="px-2 py-2 font-medium">Source</th>
            <th className="px-2 py-2 font-medium">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {leads.map((lead) => (
            <tr
              key={lead.id}
              className={cn(
                "cursor-pointer bg-background/20 transition hover:bg-muted/25",
                selectedId === lead.id && "bg-primary/10",
              )}
              onClick={() => onSelect(lead.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(lead.id);
                }
              }}
              tabIndex={0}
              role="button"
            >
              <td className="max-w-[8rem] truncate px-2 py-2 font-medium text-foreground">
                {lead.name}
              </td>
              <td className="max-w-[6.5rem] truncate px-2 py-2 text-muted-foreground">
                {lead.phone}
              </td>
              <td className="max-w-[10rem] truncate px-2 py-2 text-muted-foreground">
                {lead.vehicle}
              </td>
              <td className="max-w-[7rem] truncate px-2 py-2 text-muted-foreground">
                {lead.serviceType}
              </td>
              <td className="max-w-[7rem] truncate px-2 py-2 text-muted-foreground">
                {lead.location}
              </td>
              <td className="whitespace-nowrap px-2 py-2 text-muted-foreground">
                {lead.timeline}
              </td>
              <td className="px-2 py-2 text-right tabular-nums text-foreground">
                {lead.totalScore}
              </td>
              <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">
                {lead.intentScore}
              </td>
              <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">
                {lead.jobValueScore}
              </td>
              <td className="px-2 py-2">
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[0.65rem] font-semibold sm:text-xs",
                    leadStatusBadgeClass(lead.status),
                  )}
                >
                  {lead.status}
                </Badge>
              </td>
              <td className="px-2 py-2">
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[0.65rem] font-semibold sm:text-xs",
                    jobValueBadgeClass(lead.jobValueLabel),
                  )}
                >
                  {lead.jobValueLabel}
                </Badge>
              </td>
              <td className="whitespace-nowrap px-2 py-2 text-muted-foreground">
                {lead.pipelineStatus}
              </td>
              <td className="whitespace-nowrap px-2 py-2 text-muted-foreground">
                {lead.source}
              </td>
              <td className="whitespace-nowrap px-2 py-2 text-muted-foreground">
                {formatCreated(lead.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
