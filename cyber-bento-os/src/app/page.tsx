"use client";

import { AppShell } from "@/core/shell/AppShell";
import { BootSequence } from "@/core/shell/BootSequence";
import { useAppStore } from "@/core/stores/appStore";

export default function HomePage() {
  const hasBooted = useAppStore((s) => s.hasBooted);

  if (!hasBooted) {
    return <BootSequence />;
  }

  return <AppShell />;
}
