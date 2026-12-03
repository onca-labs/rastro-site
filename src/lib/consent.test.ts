import { afterEach, describe, expect, test } from "vitest";
import { clearAnalyticsCookies, parseConsent, readConsent, sendConsent, writeConsent } from "./consent";

type DataLayerWindow = Window & { dataLayer?: unknown[] };

afterEach(() => {
  for (const name of document.cookie.split(";").map((part) => part.trim().split("=")[0])) {
    if (name) document.cookie = `${name}=; Path=/; Max-Age=0`;
  }
  delete (window as DataLayerWindow).dataLayer;
});

describe("consent storage", () => {
  test("reads only a recognised choice", () => {
    expect(parseConsent("a=1; rastro_consent=granted; b=2")).toBe("granted");
    expect(parseConsent("rastro_consent=denied")).toBe("denied");
    expect(parseConsent("rastro_consent=maybe")).toBeNull();
    expect(parseConsent("")).toBeNull();
  });

  test("round-trips a written choice", () => {
    writeConsent("denied");

    expect(readConsent()).toBe("denied");
  });

  test("withdrawal deletes GA cookies and keeps unrelated ones", () => {
    document.cookie = "_ga=GA1.1.123; Path=/";
    document.cookie = "_ga_ABC123=GS1.1.456; Path=/";
    document.cookie = "keep=1; Path=/";

    clearAnalyticsCookies();

    expect(document.cookie).not.toMatch(/_ga/);
    expect(document.cookie).toContain("keep=1");
  });

  test("pushes Consent Mode commands as Arguments objects, as gtag does", () => {
    sendConsent("update", { analytics_storage: "granted" });

    const [entry] = (window as DataLayerWindow).dataLayer ?? [];
    expect(Object.prototype.toString.call(entry)).toBe("[object Arguments]");
    expect(Array.from(entry as ArrayLike<unknown>)).toEqual(["consent", "update", { analytics_storage: "granted" }]);
  });
});
