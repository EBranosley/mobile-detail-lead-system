"use client";

import type { Lead } from "@/lib/types/lead";
import { Badge } from "@/components/ui/badge";
import { getBusinessSettings } from "@/lib/business-settings";
import { buildOwnerNotificationSmsBody } from "@/lib/owner-notification";

type OwnerNotificationPreviewProps = {
  lead: Lead;
  ownerPhone: string;
};

export function OwnerNotificationPreview({
  lead,
  ownerPhone,
}: OwnerNotificationPreviewProps) {
  const body = buildOwnerNotificationSmsBody(lead, getBusinessSettings());

  return (
    <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-inner sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">
          Owner notification preview
        </p>
        <Badge variant="secondary" className="font-normal">
          SMS placeholder → {ownerPhone}
        </Badge>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        When SMS is connected, this is the style of alert the owner receives.
      </p>
      <div className="mt-5 flex justify-center sm:justify-start">
        <div className="max-w-sm rounded-[1.35rem] rounded-tl-md bg-primary/20 px-4 py-3 text-sm leading-relaxed text-foreground ring-1 ring-white/10 whitespace-pre-wrap">
          {body}
        </div>
      </div>
    </div>
  );
}
