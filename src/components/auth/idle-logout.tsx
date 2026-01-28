"use client";

import { useEffect } from "react";

type Props = {
  timeoutMinutes?: number;
  redirectTo?: string;
};

const KEY_LAST_ACTIVITY = "amcc_last_activity_ts";
const KEY_FORCE_LOGOUT = "amcc_force_logout_ts";

export function IdleLogout({ timeoutMinutes = 2, redirectTo = "/login" }: Props) {
  useEffect(() => {
    const timeoutMs = timeoutMinutes * 60 * 1000;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const logoutNow = async () => {
      try {
        await fetch("/api/auth/logout", { method: "POST" });
      } catch {
        // ignore
      }

      // penting: bersihkan last activity supaya tidak langsung logout lagi setelah login ulang
      localStorage.removeItem(KEY_LAST_ACTIVITY);

      // broadcast logout ke tab lain
      localStorage.setItem(KEY_FORCE_LOGOUT, String(Date.now()));

      // hard nav
      window.location.replace(redirectTo);
    };

    const schedule = () => {
      if (timer) clearTimeout(timer);

      const lastRaw = localStorage.getItem(KEY_LAST_ACTIVITY);
      const last = lastRaw ? Number(lastRaw) : Date.now();
      const elapsed = Date.now() - last;
      const remaining = Math.max(0, timeoutMs - elapsed);

      timer = setTimeout(() => {
        void logoutNow();
      }, remaining);
    };

    const markActivity = () => {
      localStorage.setItem(KEY_LAST_ACTIVITY, String(Date.now()));
      schedule();
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY_LAST_ACTIVITY) schedule();
      if (e.key === KEY_FORCE_LOGOUT) window.location.replace(redirectTo);
    };

    // ✅ FIX UTAMA: setiap kali masuk area /app, reset timer idle
    localStorage.setItem(KEY_LAST_ACTIVITY, String(Date.now()));
    localStorage.removeItem(KEY_FORCE_LOGOUT);

    const events: (keyof WindowEventMap)[] = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "pointerdown",
    ];

    events.forEach((ev) => window.addEventListener(ev, markActivity, { passive: true }));
    window.addEventListener("storage", onStorage);

    const onVisibility = () => {
      if (document.visibilityState === "visible") markActivity();
    };
    document.addEventListener("visibilitychange", onVisibility);

    schedule();

    return () => {
      if (timer) clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, markActivity as any));
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [timeoutMinutes, redirectTo]);

  return null;
}
