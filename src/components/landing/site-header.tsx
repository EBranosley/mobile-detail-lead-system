"use client";

import Link from "next/link";
import { useState } from "react";
import { MenuIcon, PhoneIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatTelHref } from "@/lib/business-settings";
import { useLandingSettings } from "@/components/landing/landing-settings-provider";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "#services", label: "Services" },
  { href: "#gallery", label: "Gallery" },
  { href: "#areas", label: "Areas" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#faq", label: "FAQ" },
  { href: "#quote", label: "Get Quote" },
] as const;

export function SiteHeader() {
  const settings = useLandingSettings();
  const [menuOpen, setMenuOpen] = useState(false);

  const callHref = formatTelHref(settings.phone);
  const title = settings.shortName.trim() || settings.businessName;
  const subtitle = settings.shortName.trim()
    ? settings.businessName
    : settings.tagline;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[4.25rem] sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 flex-col leading-tight transition-opacity hover:opacity-90"
        >
          <span className="max-w-[14rem] truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {title}
          </span>
          <span className="hidden text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:block">
            {subtitle}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={callHref}
            className={cn(
              buttonVariants({ size: "sm" }),
              "hidden border-0 text-white shadow-sm sm:inline-flex",
            )}
            style={{
              backgroundColor: "var(--site-brand-accent, #38bdf8)",
            }}
          >
            <PhoneIcon className="size-4" />
            Call Now
          </a>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "md:hidden",
              )}
            >
              <MenuIcon className="size-4" />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent side="right" className="gap-6">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1">
                {navItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href={callHref}
                  className={cn(
                    buttonVariants(),
                    "mt-4 w-full justify-center",
                  )}
                  onClick={() => setMenuOpen(false)}
                >
                  <PhoneIcon className="size-4" />
                  Call Now
                </a>
              </nav>
            </SheetContent>
          </Sheet>

          <a
            href={callHref}
            className={cn(buttonVariants({ size: "icon" }), "sm:hidden")}
          >
            <PhoneIcon className="size-4" />
            <span className="sr-only">Call Now</span>
          </a>
        </div>
      </div>
    </header>
  );
}
