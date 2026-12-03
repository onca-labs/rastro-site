import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

// GTM is the boundary under test: what matters is whether it is mounted at all.
const { gtmMock } = vi.hoisted(() => ({ gtmMock: vi.fn() }));
vi.mock("@next/third-parties/google", () => ({
  GoogleTagManager: (props: { gtmId: string }) => {
    gtmMock(props);
    return null;
  },
}));

import ConsentManager, { CookieSettingsButton } from "./ConsentManager";

type DataLayerWindow = Window & { dataLayer?: unknown[] };

const consentCommands = () =>
  ((window as DataLayerWindow).dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>));

afterEach(() => {
  document.cookie = "rastro_consent=; Path=/; Max-Age=0";
  delete (window as DataLayerWindow).dataLayer;
  gtmMock.mockClear();
});

describe("ConsentManager", () => {
  test("asks first-time visitors and loads nothing until they choose", () => {
    render(<ConsentManager gtmId="GTM-TEST" />);

    // The copy must say cookies wait for "allow", not for any choice: Decline sets none.
    expect(screen.getByRole("region", { name: "Cookie preferences" })).toHaveTextContent(/unless you allow them/);
    expect(gtmMock).not.toHaveBeenCalled();
    expect(consentCommands()[0]).toEqual([
      "consent",
      "default",
      { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" },
    ]);
  });

  test("allowing stores the choice, signals consent, and loads GTM", () => {
    render(<ConsentManager gtmId="GTM-TEST" />);

    fireEvent.click(screen.getByRole("button", { name: "Allow analytics" }));

    expect(document.cookie).toContain("rastro_consent=granted");
    expect(consentCommands()).toContainEqual(["consent", "update", { analytics_storage: "granted" }]);
    expect(gtmMock).toHaveBeenCalledWith({ gtmId: "GTM-TEST" });
    expect(screen.queryByRole("region", { name: "Cookie preferences" })).not.toBeInTheDocument();
  });

  test("declining stores the choice and never loads GTM", () => {
    render(<ConsentManager gtmId="GTM-TEST" />);

    fireEvent.click(screen.getByRole("button", { name: "Decline" }));

    expect(document.cookie).toContain("rastro_consent=denied");
    expect(gtmMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("region", { name: "Cookie preferences" })).not.toBeInTheDocument();
  });

  test("a returning visitor's stored choice is honoured without asking", () => {
    for (const [choice, loads] of [
      ["granted", true],
      ["denied", false],
    ] as const) {
      document.cookie = `rastro_consent=${choice}; Path=/`;

      const { unmount } = render(<ConsentManager gtmId="GTM-TEST" />);

      expect(screen.queryByRole("region", { name: "Cookie preferences" })).not.toBeInTheDocument();
      expect(gtmMock.mock.calls.length > 0).toBe(loads);
      unmount();
      gtmMock.mockClear();
    }
  });

  test("withdrawing after allowing reloads the page without GTM", () => {
    document.cookie = "rastro_consent=granted; Path=/";
    const reload = vi.fn();
    const original = window.location;
    Object.defineProperty(window, "location", { configurable: true, value: { ...original, reload } });
    render(
      <>
        <ConsentManager gtmId="GTM-TEST" />
        <CookieSettingsButton />
      </>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));

    expect(document.cookie).toContain("rastro_consent=denied");
    expect(consentCommands()).toContainEqual(["consent", "update", { analytics_storage: "denied" }]);
    expect(reload).toHaveBeenCalledTimes(1);
    Object.defineProperty(window, "location", { configurable: true, value: original });
  });

  test("the footer button reopens the banner", () => {
    document.cookie = "rastro_consent=denied; Path=/";
    render(
      <>
        <ConsentManager gtmId="GTM-TEST" />
        <CookieSettingsButton />
      </>,
    );
    expect(screen.queryByRole("region", { name: "Cookie preferences" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cookie settings" }));

    expect(screen.getByRole("region", { name: "Cookie preferences" })).toBeInTheDocument();
  });
});
