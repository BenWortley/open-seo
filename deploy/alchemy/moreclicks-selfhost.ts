// More Clicks fork settings for the `selfhost` stage. Kept out of
// alchemy.run.ts so upstream merges touch as little of the stack as possible.
// See docs/maintainers/moreclicks-selfhost.md.

/** Custom domain for the stage, falling back to `seo.moreclicks.co.uk` on selfhost. */
export const resolveCustomDomain = (stage: string, configured: string) =>
  configured || (stage === "selfhost" ? "seo.moreclicks.co.uk" : "");

/**
 * Whether `resolveWorkerLimits` should probe the Cloudflare account plan.
 * The selfhost stage requires Workers Paid, so it skips the throwaway probe
 * Worker and gets `PAID_WORKER_LIMITS` directly.
 */
export const shouldProbeWorkerLimits = (stage: string, authMode: string) =>
  stage !== "selfhost" &&
  (authMode === "cloudflare_access" || authMode === "password");

/**
 * App Worker URL override. selfhost turns off workers.dev and preview URLs
 * (`url: false`) and serves only `seo.moreclicks.co.uk`.
 */
export const appWorkerUrlOptions = (stage: string) =>
  stage === "selfhost" ? ({ url: false } as const) : {};
