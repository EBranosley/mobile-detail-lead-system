"use client";

import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { SettingsForm } from "@/components/admin/SettingsForm";
import { buttonVariants } from "@/components/ui/button";
import { SETTINGS_STORAGE_KEY } from "@/lib/business-settings";
import { cn } from "@/lib/utils";

export default function AdminSettingsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              <ArrowLeftIcon className="size-4" />
              Dashboard
            </Link>
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              View site
            </Link>
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Business settings
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Single source of truth for the public site, chat, quotes, and dashboard
              copy—stored under{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-xs">
                {SETTINGS_STORAGE_KEY}
              </code>{" "}
              in this browser only.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <SettingsForm />
      </div>
    </div>
  );
}
