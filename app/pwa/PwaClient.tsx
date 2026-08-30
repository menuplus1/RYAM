"use client";

/* eslint-disable @next/next/no-img-element -- PWA chrome uses precached static icons without an image API dependency. */

import { useEffect, useRef, useState } from "react";
import { Workbox } from "workbox-window";
import styles from "./PwaClient.module.css";

type Locale = "ar" | "en";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }

  interface Navigator {
    standalone?: boolean;
  }
}

const blockedPath = /^\/(?:admin|auth|api)(?:\/|$)/i;

const labels = {
  ar: {
    install: "ثبّت تطبيق الريام",
    installHint: "وصول أسرع وتجربة مستقلة على جهازك.",
    close: "إخفاء",
    iosTitle: "أضف الريام إلى الشاشة الرئيسية",
    iosBody: "من شريط Safari اضغط زر المشاركة، ثم اختر «إضافة إلى الشاشة الرئيسية».",
    understood: "حسنًا",
    updateTitle: "نسخة جديدة جاهزة",
    updateBody: "حدّث التطبيق للحصول على أحدث تحسينات الريام.",
    update: "حدّث الآن",
    later: "لاحقًا",
    offline: "أنت غير متصل. ستبقى الصفحات العامة المحفوظة متاحة.",
  },
  en: {
    install: "Install Al Riam",
    installHint: "Faster access and a standalone experience.",
    close: "Dismiss",
    iosTitle: "Add Al Riam to your Home Screen",
    iosBody: "In Safari, tap Share, then choose “Add to Home Screen”.",
    understood: "Got it",
    updateTitle: "A new version is ready",
    updateBody: "Update the app to receive the latest Al Riam improvements.",
    update: "Update now",
    later: "Later",
    offline: "You are offline. Saved public pages remain available.",
  },
} as const;

export default function PwaClient({ locale }: { locale: Locale }) {
  const copy = labels[locale];
  const workboxRef = useRef<Workbox | null>(null);
  const updateRequestedRef = useRef(false);
  const installTriggerRef = useRef<HTMLButtonElement>(null);
  const instructionsButtonRef = useRef<HTMLButtonElement>(null);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos] = useState(() =>
    typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent),
  );
  const [isStandalone, setIsStandalone] = useState(() =>
    typeof window !== "undefined" &&
      (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true),
  );
  const [isEngaged, setIsEngaged] = useState(false);
  const [installDismissed, setInstallDismissed] = useState(() =>
    typeof window === "undefined" || window.sessionStorage.getItem("alriam-install-dismissed") === "1",
  );
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  // The notices below read browser state (standalone, session storage, online),
  // which the server cannot know. Hold them back until mount so the markup matches.
  const [mounted, setMounted] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== "undefined" && !navigator.onLine,
  );

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (blockedPath.test(window.location.pathname)) return;

    const displayMode = window.matchMedia("(display-mode: standalone)");

    const markEngaged = () => setIsEngaged(true);
    const engagementTimer = window.setTimeout(markEngaged, 15_000);
    const onScroll = () => {
      if (window.scrollY >= Math.max(360, window.innerHeight * 0.45)) markEngaged();
    };
    const onBeforeInstall = (event: BeforeInstallPromptEvent) => {
      event.preventDefault();
      setInstallEvent(event);
    };
    const onInstalled = () => {
      setInstallEvent(null);
      setIsStandalone(true);
    };
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const onDisplayModeChange = (event: MediaQueryListEvent) => setIsStandalone(event.matches);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    displayMode.addEventListener("change", onDisplayModeChange);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      const workbox = new Workbox("/sw.js", { scope: "/" });
      workboxRef.current = workbox;
      workbox.addEventListener("waiting", () => setUpdateReady(true));
      // Only reload when the visitor actually asked for the update. The worker
      // is built with clientsClaim, so a fresh deploy takes control on its own —
      // reloading on every "controlling" event yanked readers back to the top of
      // the page mid-scroll.
      workbox.addEventListener("controlling", () => {
        if (updateRequestedRef.current) window.location.reload();
      });
      const register = () => void workbox.register().catch(() => undefined);
      if (document.readyState === "complete") register();
      else window.addEventListener("load", register, { once: true });
    }

    return () => {
      window.clearTimeout(engagementTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      displayMode.removeEventListener("change", onDisplayModeChange);
    };
  }, []);

  useEffect(() => {
    if (!showIosInstructions) return;
    instructionsButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        event.preventDefault();
        instructionsButtonRef.current?.focus();
      }
      if (event.key === "Escape") {
        setShowIosInstructions(false);
        window.requestAnimationFrame(() => installTriggerRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showIosInstructions]);

  const dismissInstall = () => {
    window.sessionStorage.setItem("alriam-install-dismissed", "1");
    setInstallDismissed(true);
  };

  const install = async () => {
    if (installEvent) {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === "accepted") setInstallEvent(null);
      else dismissInstall();
      return;
    }
    if (isIos) setShowIosInstructions(true);
  };

  const applyUpdate = () => {
    updateRequestedRef.current = true;
    workboxRef.current?.messageSkipWaiting();
  };

  const canInstall = !isStandalone && !installDismissed && isEngaged && Boolean(installEvent || isIos);

  const closeIosInstructions = () => {
    setShowIosInstructions(false);
    window.requestAnimationFrame(() => installTriggerRef.current?.focus());
  };

  if (!mounted) return null;

  return (
    <>
      <div className={styles.liveRegion} aria-live="polite" aria-atomic="true">
        {isOffline ? <div className={styles.networkNotice}>{copy.offline}</div> : null}

        {updateReady ? (
          <aside className={styles.notice} role="status" dir={locale === "ar" ? "rtl" : "ltr"}>
            <img src="/brand/app-icon-192.png?v=2" alt="" width="42" height="42" />
            <div className={styles.noticeCopy}>
              <strong>{copy.updateTitle}</strong>
              <span>{copy.updateBody}</span>
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.primaryAction} onClick={applyUpdate}>{copy.update}</button>
              <button type="button" className={styles.secondaryAction} onClick={() => setUpdateReady(false)}>{copy.later}</button>
            </div>
          </aside>
        ) : canInstall ? (
          <aside className={styles.notice} role="status" dir={locale === "ar" ? "rtl" : "ltr"}>
            <img src="/brand/app-icon-192.png?v=2" alt="" width="42" height="42" />
            <div className={styles.noticeCopy}>
              <strong>{copy.install}</strong>
              <span>{copy.installHint}</span>
            </div>
            <div className={styles.actions}>
              <button ref={installTriggerRef} type="button" className={styles.primaryAction} onClick={install}>{copy.install}</button>
              <button type="button" className={styles.secondaryAction} onClick={dismissInstall}>{copy.close}</button>
            </div>
          </aside>
        ) : null}
      </div>

      {showIosInstructions ? (
        <div className={styles.sheetBackdrop}>
          <section
            className={styles.sheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-ios-title"
            dir={locale === "ar" ? "rtl" : "ltr"}
          >
            <span className={styles.sheetHandle} aria-hidden="true" />
            <img src="/brand/app-icon-192.png?v=2" alt="" width="58" height="58" />
            <h2 id="pwa-ios-title">{copy.iosTitle}</h2>
            <p>{copy.iosBody}</p>
            <button ref={instructionsButtonRef} type="button" onClick={closeIosInstructions}>
              {copy.understood}
            </button>
          </section>
        </div>
      ) : null}
    </>
  );
}
