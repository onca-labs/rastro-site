"use client";

import { GoogleTagManager } from "@next/third-parties/google";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  clearAnalyticsCookies,
  DENIED_DEFAULTS,
  OPEN_CONSENT_EVENT,
  readConsent,
  sendConsent,
  writeConsent,
} from "@/lib/consent";
import styles from "./ConsentManager.module.css";

/**
 * Loads GTM only after an explicit "Allow", asks first-time visitors, and
 * reopens on `OPEN_CONSENT_EVENT` so the choice can be changed as easily as it
 * was made. See `src/lib/consent.ts` for the storage contract.
 */
export default function ConsentManager({ gtmId }: { gtmId: string }) {
  const [analytics, setAnalytics] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    sendConsent("default", DENIED_DEFAULTS);
    const stored = readConsent();
    if (stored === "granted") {
      sendConsent("update", { analytics_storage: "granted" });
      setAnalytics(true);
    } else if (stored === null) {
      setOpen(true);
    }
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  function allow() {
    writeConsent("granted");
    sendConsent("update", { analytics_storage: "granted" });
    setAnalytics(true);
    setOpen(false);
  }

  function decline() {
    writeConsent("denied");
    sendConsent("update", { analytics_storage: "denied" });
    clearAnalyticsCookies();
    // A loaded GTM container can't be unloaded; a reload starts the page
    // without it.
    if (analytics) window.location.reload();
    setOpen(false);
  }

  return (
    <>
      {analytics ? <GoogleTagManager gtmId={gtmId} /> : null}
      {open ? (
        <div className={styles.banner} role="region" aria-label="Cookie preferences">
          <p className={styles.body}>
            We use analytics cookies to see how people find this site. None are set unless you
            allow them. The Rastro app has no analytics either way.{" "}
            <Link className={styles.link} href="/privacy/#cookies">
              Privacy policy
            </Link>
          </p>
          <div className={styles.actions}>
            <button className={styles.choice} type="button" onClick={decline}>
              Decline
            </button>
            <button className={styles.choice} type="button" onClick={allow}>
              Allow analytics
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Footer entry point for changing or withdrawing consent. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button className={className} type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      Cookie settings
    </button>
  );
}
