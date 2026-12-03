/**
 * Analytics consent: Google Analytics stays off until the visitor opts in.
 * The same pattern as oncahq.com (onca-hq `src/lib/consent.ts`), minus the
 * cookie shared with an app: Rastro's site stands alone, so the choice cookie is
 * host-only.
 *
 * The cookie only records the choice, which makes it strictly necessary; it
 * needs no consent of its own.
 *
 * Consent gates the tag LOAD, not just the Consent Mode signal: GTM is not
 * injected at all until the choice is "granted" (`ConsentManager`), so
 * compliance never depends on how tags inside the container are configured.
 */

export type ConsentChoice = "granted" | "denied";

export const CONSENT_COOKIE = "rastro_consent";

/** Fired by the footer's "Cookie settings" button to reopen the banner. */
export const OPEN_CONSENT_EVENT = "rastro:open-consent";

// Twelve months, inside the 13-month ceiling EU regulators accept.
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/** Consent Mode v2 starting state: nothing stored until the visitor says so. */
export const DENIED_DEFAULTS = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
} as const;

export function parseConsent(cookies: string): ConsentChoice | null {
  for (const part of cookies.split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === CONSENT_COOKIE && (value === "granted" || value === "denied")) return value;
  }
  return null;
}

export function readConsent(): ConsentChoice | null {
  return parseConsent(document.cookie);
}

export function writeConsent(choice: ConsentChoice): void {
  document.cookie = [
    `${CONSENT_COOKIE}=${choice}`,
    "Path=/",
    `Max-Age=${MAX_AGE_SECONDS}`,
    "SameSite=Lax",
    ...(window.location.protocol === "https:" ? ["Secure"] : []),
  ].join("; ");
}

/**
 * Delete GA4's `_ga` / `_ga_<id>` cookies. Consent Mode stops new writes but
 * never removes what is already stored, so withdrawal has to. GA writes them on
 * the highest domain it can (tryrastro.com), so expire both scopes.
 */
export function clearAnalyticsCookies(): void {
  const scopes = ["", `; Domain=${window.location.hostname}`];
  const names = document.cookie
    .split(";")
    .map((part) => part.trim().split("=")[0])
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));
  for (const name of names) {
    for (const scope of scopes) {
      document.cookie = `${name}=; Path=/; Max-Age=0${scope}`;
    }
  }
}

type GtagWindow = Window & { dataLayer?: unknown[] };

/**
 * Send a Consent Mode command. It must reach the dataLayer as an `Arguments`
 * object, exactly as Google's `gtag()` snippet pushes it; GTM ignores a plain
 * array or object for `consent` commands.
 */
export function sendConsent(
  command: "default" | "update",
  state: Partial<Record<keyof typeof DENIED_DEFAULTS, ConsentChoice>>,
): void {
  const w = window as GtagWindow;
  const dataLayer = (w.dataLayer = w.dataLayer ?? []);
  function gtag(...args: unknown[]): void {
    void args;
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  }
  gtag("consent", command, state);
}
