import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

// GTM_ID is read at module-eval time, so each case stubs the env and
// re-imports the page.
async function renderPrivacy() {
  vi.resetModules();
  const { default: PrivacyPage } = await import("./page");
  render(<PrivacyPage />);
}

describe("PrivacyPage", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("states the app collects no data", async () => {
    await renderPrivacy();

    expect(screen.getByText(/rastro doesn't collect any data/i)).toBeInTheDocument();
  });

  // The app has no in-app purchases (rastro#71). If one returns, the policy must say what
  // buying it shares.
  test("says the app has no in-app purchases", async () => {
    await renderPrivacy();

    expect(screen.getByText(/rastro has no in-app purchases/i)).toBeInTheDocument();
  });

  // The policy must describe what the site actually loads, and the footer must offer a way to
  // change the answer whenever the site asks for one.
  test("mentions Google Analytics and cookie settings only when GTM is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_GTM_ID", "");
    await renderPrivacy();
    expect(screen.queryByText(/google analytics/i)).toBeNull();
    expect(screen.queryByRole("button", { name: "Cookie settings" })).toBeNull();
    cleanup();

    vi.stubEnv("NEXT_PUBLIC_GTM_ID", "GTM-TEST123");
    await renderPrivacy();
    expect(screen.getByText(/google analytics/i)).toHaveTextContent(/only if you allow it/i);
    expect(screen.getByRole("button", { name: "Cookie settings" })).toBeInTheDocument();
  });
});
