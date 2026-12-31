"use client";

import { usePathname } from "next/navigation";
import { useEffect, useTransition } from "react";
import { refreshAction } from "@/app/actions";
import { STALE_MS } from "@/lib/players";
import { useI18n } from "./i18n-provider";

export function SyncStatus({ running, lastSync, label }: { running: boolean; lastSync: number | null; label: string }) {
  const { t } = useI18n();
  const path = usePathname();
  const [pending, start] = useTransition();

  // The layout isn't re-rendered on navigation, so also check there and when the tab is reopened.
  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== "visible") return;
      if (running || Date.now() - (lastSync ?? 0) >= STALE_MS) start(() => refreshAction(false));
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [path, running, lastSync]);

  const busy = running || pending;
  return (
    <span className="status">
      <span className="dot" />
      {busy ? t.updating : label}
      <button className="refresh" disabled={busy} onClick={() => start(() => refreshAction(true))}>{t.refresh}</button>
    </span>
  );
}
