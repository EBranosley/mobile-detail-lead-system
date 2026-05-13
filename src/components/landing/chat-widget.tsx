"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircleIcon, SendIcon, SparklesIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLandingSettings } from "@/components/landing/landing-settings-provider";
import { createLeadFromInput } from "@/lib/create-lead";
import { getBusinessSettings } from "@/lib/business-settings";
import { appendLead } from "@/lib/leads-storage";
import type { Lead, LeadInput } from "@/lib/types/lead";

type Role = "assistant" | "user";

type ChatMessage = {
  id: string;
  role: Role;
  content: string;
};

const OPENING_BASE =
  "Hey, welcome to {business}. What kind of vehicle are you looking to get detailed today?";

function id(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `m_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function mapService(text: string): Lead["serviceType"] {
  const t = text.toLowerCase();
  if (t.includes("full")) return "Full Detail";
  if (t.includes("interior")) return "Interior Reset";
  if (t.includes("express")) return "Express Detail";
  if (t.includes("exterior")) return "Exterior Detail";
  return "Not Sure";
}

function mapTimeline(text: string): Lead["timeline"] {
  const t = text.toLowerCase();
  if (/\btoday\b|right now|asap|as soon/.test(t)) return "Today";
  if (/\btomorrow\b/.test(t)) return "Tomorrow";
  if (/next week/.test(t)) return "Next Week";
  if (/\bflexible\b|whenever|any time|open week|no rush/.test(t)) return "Flexible";
  if (/this week|this wk|soon|couple|few days/.test(t)) return "This Week";
  return "Just Checking";
}

function userTranscriptSuggestsPhotos(texts: string[]): boolean {
  const blob = texts.join(" ").toLowerCase();
  return (
    /\b(photos?|pictures?|images?)\b/.test(blob) ||
    /\b(attach|upload|sent you|sending)\b/.test(blob)
  );
}

const assistantQuestions = [
  "Thanks. Are you looking for an interior detail, exterior detail, or a full detail?",
  "What city or ZIP code are you located in?",
  "How soon are you looking to have it done?",
  "What is the best phone number to send your quote or booking options?",
] as const;

export function ChatWidget() {
  const settings = useLandingSettings();
  const openingMessage = OPENING_BASE.replace(
    "{business}",
    settings.businessName,
  );
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [step, setStep] = useState(0);
  const [input, setInput] = useState("");
  const [done, setDone] = useState(false);
  const [draft, setDraft] = useState<{
    vehicle: string;
    service: Lead["serviceType"];
    location: string;
    timeline: Lead["timeline"];
    phone: string;
  } | null>(null);
  const [willSharePhotos, setWillSharePhotos] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function pushMessage(m: ChatMessage) {
    setMessages((prev) => [...prev, m]);
  }

  function handleSend(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || done) return;
    setInput("");
    pushMessage({ id: id(), role: "user", content: text });

    if (step === 0) {
      const vehicle = text;
      pushMessage({
        id: id(),
        role: "assistant",
        content: assistantQuestions[0],
      });
      setDraft({
        vehicle,
        service: "Not Sure",
        location: "",
        timeline: "This Week",
        phone: "",
      });
      setStep(1);
      return;
    }

    if (step === 1 && draft) {
      const service = mapService(text);
      pushMessage({
        id: id(),
        role: "assistant",
        content: assistantQuestions[1],
      });
      setDraft((d) => (d ? { ...d, service } : d));
      setStep(2);
      return;
    }

    if (step === 2 && draft) {
      const location = text;
      pushMessage({
        id: id(),
        role: "assistant",
        content: assistantQuestions[2],
      });
      setDraft((d) => (d ? { ...d, location } : d));
      setStep(3);
      return;
    }

    if (step === 3 && draft) {
      const timeline = mapTimeline(text);
      pushMessage({
        id: id(),
        role: "assistant",
        content: assistantQuestions[3],
      });
      setDraft((d) => (d ? { ...d, timeline } : d));
      setStep(4);
      return;
    }

    if (step === 4 && draft) {
      const phone = text;
      const nextDraft = { ...draft, phone };
      const userLines = [...messages, { id: "", role: "user" as const, content: text }]
        .filter((m) => m.role === "user")
        .map((m) => m.content);
      const hasPhotos =
        willSharePhotos || userTranscriptSuggestsPhotos(userLines);
      const notes = [
        `Chat intake summary: ${nextDraft.vehicle}; ${nextDraft.service}; ${nextDraft.location}; ${nextDraft.timeline}.`,
        hasPhotos ? "Customer indicated photos or attachments." : "",
      ]
        .filter(Boolean)
        .join(" ");

      const inputLead: LeadInput = {
        name: "Chat visitor",
        phone,
        vehicle: nextDraft.vehicle,
        serviceType: nextDraft.service,
        condition: "Light",
        location: nextDraft.location,
        timeline: nextDraft.timeline,
        notes,
        source: "Chat Agent",
        pipelineStatus: "New",
        hasPhotos,
      };

      const lead = createLeadFromInput(inputLead, getBusinessSettings());
      appendLead(lead);

      pushMessage({
        id: id(),
        role: "assistant",
        content:
          "Thanks. Your quote request was sent. We’ll follow up soon with availability.",
      });
      setDone(true);
      setStep(5);
    }
  }

  return (
    <div className="fixed bottom-5 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-8 sm:right-8">
      {open ? (
        <div className="flex w-[min(100vw-2rem,22rem)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-popover shadow-2xl ring-1 ring-white/10">
          <div className="flex items-center justify-between border-b border-white/10 bg-background/80 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-primary">
                <SparklesIcon className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Quote assistant
                </p>
                <p className="text-xs text-muted-foreground">Simulated intake</p>
              </div>
            </div>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              <XIcon className="size-4" />
              <span className="sr-only">Close chat</span>
            </Button>
          </div>
          <ScrollArea className="h-80 px-3">
            <div className="space-y-3 py-3 pr-2">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={
                    m.role === "assistant"
                      ? "mr-6 rounded-2xl rounded-tl-md bg-muted/60 px-3 py-2 text-sm leading-relaxed text-foreground"
                      : "ml-6 rounded-2xl rounded-tr-md bg-primary/20 px-3 py-2 text-sm leading-relaxed text-foreground"
                  }
                >
                  {m.content}
                </div>
              ))}
              <div ref={endRef} />
            </div>
          </ScrollArea>
          {step === 4 && !done ? (
            <label className="flex cursor-pointer items-start gap-2 border-t border-white/10 bg-background/80 px-3 py-2.5 text-xs leading-snug text-muted-foreground">
              <input
                type="checkbox"
                checked={willSharePhotos}
                onChange={(e) => setWillSharePhotos(e.target.checked)}
                className="mt-0.5 size-3.5 shrink-0 rounded border-white/20 accent-primary"
              />
              <span>
                I have photos to share (text/email after) — improves your quote score.
              </span>
            </label>
          ) : null}
          <form
            onSubmit={handleSend}
            className="flex gap-2 border-t border-white/10 bg-background/90 p-3"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={done ? "Chat complete" : "Type your answer…"}
              disabled={done}
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={done || !input.trim()}>
              <SendIcon className="size-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </div>
      ) : null}

      <Button
        type="button"
        size="icon-lg"
        className="size-14 rounded-full shadow-lg"
        onClick={() => {
          setOpen((prev) => {
            if (prev) return false;
            setMessages([{ id: id(), role: "assistant", content: openingMessage }]);
            setStep(0);
            setDone(false);
            setDraft(null);
            setWillSharePhotos(false);
            setInput("");
            return true;
          });
        }}
      >
        <MessageCircleIcon className="size-6" />
        <span className="sr-only">Open chat</span>
      </Button>
    </div>
  );
}
