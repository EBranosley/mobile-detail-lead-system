"use client";

import { Flame, Phone, Sparkles, TrendingUp, Users } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  averagePackageTicket,
  estimateLeadTicketDollars,
  formatPriceUsd,
  type BusinessSettings,
} from "@/lib/business-settings";
import type { Lead } from "@/lib/types/lead";

type DashboardMetricsProps = {
  leads: Lead[];
  settings: BusinessSettings;
};

export function DashboardMetrics({ leads, settings }: DashboardMetricsProps) {
  const total = leads.length;
  const hot = leads.filter((l) => l.status === "Hot").length;
  const fresh = leads.filter((l) => l.pipelineStatus === "New").length;
  const booked = leads.filter((l) =>
    ["Booked", "Completed"].includes(l.pipelineStatus),
  ).length;
  const avg = averagePackageTicket(settings);
  const estimatedRevenue = leads
    .filter((l) => ["Booked", "Completed"].includes(l.pipelineStatus))
    .reduce((sum, l) => sum + estimateLeadTicketDollars(l, settings), 0);

  const cards = [
    {
      title: "Total leads",
      value: String(total),
      hint: "All captured requests",
      icon: Users,
    },
    {
      title: "Hot leads",
      value: String(hot),
      hint: "Priority follow-up",
      icon: Flame,
    },
    {
      title: "New leads",
      value: String(fresh),
      hint: "Pipeline: New",
      icon: Sparkles,
    },
    {
      title: "Booked jobs",
      value: String(booked),
      hint: "Booked + completed",
      icon: Phone,
    },
    {
      title: "Est. revenue",
      value: formatPriceUsd(estimatedRevenue),
      hint: `~${formatPriceUsd(Math.round(avg))} avg ticket × booked jobs`,
      icon: TrendingUp,
    },
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((c) => (
        <Card
          key={c.title}
          className="border-white/10 bg-card/50 shadow-sm ring-1 ring-white/[0.04]"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {c.title}
            </CardTitle>
            <c.icon className="size-4 text-primary" aria-hidden />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums text-foreground">
              {c.value}
            </p>
            <CardDescription className="mt-1 text-xs">{c.hint}</CardDescription>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
