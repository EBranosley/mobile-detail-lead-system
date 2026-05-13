"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, ImageIcon, Loader2Icon, LockIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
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
import { createLeadFromInput } from "@/lib/create-lead";
import {
  DEFAULT_BUSINESS_SETTINGS,
  getBusinessSettings,
} from "@/lib/business-settings";
import { appendLead } from "@/lib/leads-storage";
import { buildOwnerNotificationSmsBody } from "@/lib/owner-notification";
import { sendSmsNotification } from "@/lib/integrations";
import { cn } from "@/lib/utils";
import type { Lead, LeadInput } from "@/lib/types/lead";

import { OwnerNotificationPreview } from "./owner-notification-preview";
import { useLandingSettings } from "@/components/landing/landing-settings-provider";

const CONDITIONS = [
  "Light",
  "Moderate",
  "Heavy",
  "Pet Hair",
  "Stains/Odor",
] as const;

const fieldClass =
  "h-11 min-h-[2.75rem] text-[15px] shadow-sm sm:text-[15px]";

function validateEmail(email: string): boolean {
  if (!email.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function QuoteRequestForm() {
  const landingSettings = useLandingSettings();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [serviceType, setServiceType] = useState<Lead["serviceType"]>("Not Sure");
  const [selectedConditions, setSelectedConditions] = useState<string[]>([
    "Light",
  ]);
  const [location, setLocation] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [timeline, setTimeline] = useState<Lead["timeline"]>("This Week");
  const [notes, setNotes] = useState("");
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [willSharePhotosLater, setWillSharePhotosLater] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [submittedLead, setSubmittedLead] = useState<Lead | null>(null);
  const [ownerPhone, setOwnerPhone] = useState(DEFAULT_BUSINESS_SETTINGS.phone);
  const submitSnapshotRef = useRef<{ businessName: string } | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setOwnerPhone(landingSettings.phone);
    });
  }, [landingSettings.phone]);

  const conditionSummary = useMemo(
    () => selectedConditions.join(", "),
    [selectedConditions]
  );

  function resetForm() {
    setName("");
    setPhone("");
    setEmail("");
    setVehicle("");
    setServiceType("Not Sure");
    setSelectedConditions(["Light"]);
    setLocation("");
    setPreferredDate("");
    setTimeline("This Week");
    setNotes("");
    setPhotoFiles([]);
    setWillSharePhotosLater(false);
    if (photoInputRef.current) photoInputRef.current.value = "";
    setSubmittedLead(null);
    submitSnapshotRef.current = null;
  }

  function toggleCondition(c: string) {
    setSelectedConditions((prev) => {
      if (prev.includes(c)) {
        const next = prev.filter((x) => x !== c);
        return next.length === 0 ? prev : next;
      }
      return [...prev, c];
    });
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    if (!name.trim()) errs.push("Add your name so we know who to greet.");
    if (!phone.trim()) errs.push("Add a mobile number—we usually confirm by text.");
    if (!vehicle.trim()) {
      errs.push("Add your vehicle (year, make, model) so we can quote accurately.");
    }
    if (!location.trim()) errs.push("Add your city or ZIP so we can route you.");
    if (selectedConditions.length === 0) {
      errs.push("Select how your interior looks today (you can pick more than one).");
    }
    if (!validateEmail(email)) errs.push("That email does not look quite right—try again or leave it blank.");
    if (errs.length) {
      toast.error(errs[0]);
      return;
    }

    setSubmitting(true);
    try {
      const settings = getBusinessSettings();
      submitSnapshotRef.current = { businessName: settings.businessName };
      setOwnerPhone(settings.phone);

      const input: LeadInput = {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        vehicle: vehicle.trim(),
        serviceType,
        condition: conditionSummary,
        location: location.trim(),
        preferredDate: preferredDate.trim() || undefined,
        timeline,
        notes: notes.trim() || undefined,
        source: "Quote Form",
        pipelineStatus: "New",
        hasPhotos: photoFiles.length > 0 || willSharePhotosLater,
      };

      const lead = createLeadFromInput(input, settings);
      appendLead(lead);

      const smsBody = buildOwnerNotificationSmsBody(lead, settings);
      const digits = settings.phone.replace(/\D/g, "");
      void sendSmsNotification({
        to: digits ? `+${digits.length === 10 ? "1" + digits : digits}` : settings.phone,
        body: smsBody,
      });

      setSubmittedLead(lead);
      toast.success("You are in. We will follow up shortly with next steps.");
      setPhotoFiles([]);
      setWillSharePhotosLater(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    } catch {
      toast.error("Something went wrong saving your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {!submittedLead ? (
      <form
        onSubmit={onSubmit}
        className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-xl ring-1 ring-slate-200/50 sm:p-9 lg:p-10"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 sm:text-xl">
              Quick quote request
            </h3>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-slate-600">
              Most fields are one line. Everything saves locally in this demo—on a live
              site this would route straight to the owner dashboard.
            </p>
          </div>
          <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <LockIcon className="size-3.5 text-primary" aria-hidden />
            Private to your browser in MVP mode
          </p>
        </div>

        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <div className="space-y-5 sm:col-span-2">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Contact</h4>
              <p className="mt-0.5 text-xs text-slate-500">
                We reach out by text first—it is the fastest way to confirm details.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-800">
                  Name <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-slate-800">
                  Mobile phone <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(555) 555-0199"
                  className={fieldClass}
                />
              </div>
            </div>
            <div className="space-y-2 sm:max-w-md">
              <Label htmlFor="email" className="text-slate-800">
                Email <span className="font-normal text-slate-500">(optional)</span>
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={fieldClass}
              />
              <p className="text-xs text-slate-500">
                Optional—share only if you want a written recap or invoice later.
              </p>
            </div>
          </div>

          <Separator className="bg-slate-200 sm:col-span-2" />

          <div className="space-y-5 sm:col-span-2">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Vehicle</h4>
              <p className="mt-0.5 text-xs text-slate-500">
                The more specific you are, the tighter your quote—no guesswork on our side.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="vehicle" className="text-slate-800">
                Year, make & model <span className="text-red-600">*</span>
              </Label>
              <Input
                id="vehicle"
                name="vehicle"
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                placeholder="2019 Honda CR-V Touring"
                className={fieldClass}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-800">Service interest</Label>
              <Select
                value={serviceType}
                onValueChange={(v) => setServiceType(v as Lead["serviceType"])}
              >
                <SelectTrigger className={cn("w-full min-w-0", fieldClass)} size="default">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Express Detail">Express Detail</SelectItem>
                  <SelectItem value="Interior Reset">Interior Reset</SelectItem>
                  <SelectItem value="Exterior Detail">Exterior Detail</SelectItem>
                  <SelectItem value="Full Detail">Full Detail</SelectItem>
                  <SelectItem value="Not Sure">Not sure yet — advise me</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-500">
                Not sure? Choose &quot;advise me&quot; and we will recommend based on photos
                and condition.
              </p>
            </div>
            <div className="space-y-3">
              <Label className="text-slate-800">
                Interior condition <span className="text-red-600">*</span>
              </Label>
              <p className="text-xs text-slate-500">
                Select all that apply. We default to &quot;Light&quot;—adjust if the cabin needs
                more love.
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {CONDITIONS.map((c) => (
                  <label
                    key={c}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-3 text-sm text-slate-800 transition hover:border-slate-300 has-[:checked]:border-primary/50 has-[:checked]:bg-primary/[0.06] has-[:checked]:shadow-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selectedConditions.includes(c)}
                      onChange={() => toggleCondition(c)}
                      className="size-4 rounded border-slate-300 accent-primary"
                    />
                    {c}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <Separator className="bg-slate-200 sm:col-span-2" />

          <div className="space-y-5 sm:col-span-2">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Timing & location</h4>
              <p className="mt-0.5 text-xs text-slate-500">
                We route by ZIP—exact address comes later when you book.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="location" className="text-slate-800">
                  City or ZIP <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="location"
                  name="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Riverview, FL or 33578"
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="preferredDate" className="text-slate-800">
                  Preferred day{" "}
                  <span className="font-normal text-slate-500">(optional)</span>
                </Label>
                <Input
                  id="preferredDate"
                  name="preferredDate"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>
            <div className="space-y-2 sm:max-w-md">
              <Label className="text-slate-800">How soon do you need us?</Label>
              <Select
                value={timeline}
                onValueChange={(v) => setTimeline(v as Lead["timeline"])}
              >
                <SelectTrigger className={cn("w-full min-w-0", fieldClass)} size="default">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Today">Today — urgent</SelectItem>
                  <SelectItem value="Tomorrow">Tomorrow</SelectItem>
                  <SelectItem value="This Week">This week</SelectItem>
                  <SelectItem value="Next Week">Next week</SelectItem>
                  <SelectItem value="Flexible">Flexible — route me in</SelectItem>
                  <SelectItem value="Just Checking">Just checking availability</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator className="bg-slate-200 sm:col-span-2" />

          <div className="space-y-3 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Anything else?</h4>
                <p className="text-xs text-slate-500">
                  Garages, gate codes, fleet POs—optional but helpful.
                </p>
              </div>
            </div>
            <Textarea
              id="notes"
              name="notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. ceramic-coated hood, heavy dog hair in the cargo area, work from home—quiet arrival…"
              className="min-h-[6.5rem] resize-y text-[15px] shadow-sm"
            />
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-4">
              <div className="flex flex-wrap items-start gap-3 text-sm text-slate-600">
                <ImageIcon className="mt-0.5 size-5 shrink-0 text-slate-400" aria-hidden />
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <p className="font-medium text-slate-800">Photos (optional)</p>
                    <p className="text-xs text-slate-500">
                      Files stay in this browser for the demo — we only use them to flag
                      that angles exist for quoting.
                    </p>
                  </div>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="block w-full max-w-md text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary"
                    onChange={(e) => {
                      const list = e.target.files ? Array.from(e.target.files) : [];
                      setPhotoFiles(list);
                    }}
                  />
                  {photoFiles.length > 0 ? (
                    <p className="text-xs text-slate-600">
                      {photoFiles.length} file{photoFiles.length === 1 ? "" : "s"}{" "}
                      selected — we will treat this as photos available for the quote.
                    </p>
                  ) : null}
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-800">
                    <input
                      type="checkbox"
                      checked={willSharePhotosLater}
                      onChange={(e) => setWillSharePhotosLater(e.target.checked)}
                      className="mt-0.5 size-4 rounded border-slate-300 accent-primary"
                    />
                    <span>
                      I will text or email photos after you reply (counts toward scoring).
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-100 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="h-12 w-full px-8 text-base shadow-md sm:w-auto sm:min-w-[220px]"
          >
            {submitting ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Sending…
              </>
            ) : (
              "Get my quote"
            )}
          </Button>
          <p className="max-w-sm text-xs leading-relaxed text-slate-500 sm:text-right">
            By submitting, you agree we may contact you about this request. No mailing
            lists, no resale—just your detail.
          </p>
        </div>
      </form>
      ) : (
        <div className="mt-2 space-y-6 rounded-3xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/90 to-white p-8 shadow-xl ring-1 ring-emerald-100 sm:p-10">
          <div className="flex flex-wrap items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700">
              <CheckCircle2 className="size-7" aria-hidden />
            </span>
            <div>
              <h3 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                Quote received — you are on the list.
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                The team at{" "}
                <span className="font-semibold text-slate-800">
                  {submitSnapshotRef.current?.businessName ??
                    landingSettings.businessName}
                </span>{" "}
                would text you next with availability and next steps.
              </p>
              <dl className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Priority
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {submittedLead.status} · {submittedLead.jobValueLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Scores
                  </dt>
                  <dd className="font-medium text-slate-900">
                    Total {submittedLead.totalScore}/100 · Intent {submittedLead.intentScore}/70 · Job value{" "}
                    {submittedLead.jobValueScore}/30
                  </dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button type="button" size="lg" onClick={resetForm} variant="secondary">
                  Submit another quote
                </Button>
                <Link
                  href="/dashboard"
                  className={cn(buttonVariants({ variant: "default", size: "lg" }))}
                >
                  Open lead dashboard
                </Link>
              </div>
            </div>
          </div>
          <OwnerNotificationPreview lead={submittedLead} ownerPhone={ownerPhone} />
        </div>
      )}
    </div>
  );
}
