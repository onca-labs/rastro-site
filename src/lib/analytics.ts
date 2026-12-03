/**
 * Analytics event helper for the GTM dataLayer. The container loads only
 * after the visitor allows analytics (`src/components/ConsentManager.tsx`).
 *
 * Until then, pushes just sit in the page's in-memory `dataLayer`: nothing is
 * sent and nothing is stored. If the visitor allows analytics later in the
 * same page view, GTM processes the queue then, after consent.
 *
 * Conversion/event tracking is keyed on these event names and on element
 * `id` attributes (GTM click triggers). Treat both as a tracking contract:
 * renaming or removing them can silently break a configured Key Event.
 */

type EventParams = Record<string, unknown>;

type DataLayerWindow = Window & { dataLayer?: EventParams[] };

/** Push a named event into the GTM dataLayer. No-ops during SSR. */
export function pushEvent(event: string, params: EventParams = {}): void {
  if (typeof window === "undefined") return;
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event, ...params });
}
