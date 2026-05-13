"use client";

import { ThemeProvider } from "next-themes";

import { Toaster } from "@/components/ui/sonner";

import { SiteBrandVariables } from "./site-brand-variables";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <SiteBrandVariables />
      {children}
      <Toaster richColors position="top-center" />
    </ThemeProvider>
  );
}
