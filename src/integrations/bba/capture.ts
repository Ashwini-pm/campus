// Additive, fire-and-forget mirror of BBA leads into the NSAT CSAT project's
// `bba` table (via its capture-bba-lead edge function).
//
// This runs IN ADDITION to the primary flow (save-lead / update-lead / Sunstone
// CRM push). It must never block, throw, or otherwise affect the caller — every
// failure is swallowed. If the env vars are absent, it silently no-ops, so the
// existing lead flow is guaranteed untouched.

const BBA_URL = import.meta.env.VITE_BBA_SUPABASE_URL as string | undefined;
const BBA_KEY = import.meta.env.VITE_BBA_PUBLISHABLE_KEY as string | undefined;

export type BbaLeadSource = "registration" | "brochure" | "prepkit";

export function captureBbaLead(payload: Record<string, unknown>): void {
  if (!BBA_URL || !BBA_KEY) return; // not configured → skip, never break the flow
  try {
    const url = `${BBA_URL.replace(/\/$/, "")}/functions/v1/capture-bba-lead`;
    void fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: BBA_KEY,
        Authorization: `Bearer ${BBA_KEY}`,
      },
      body: JSON.stringify(payload),
      keepalive: true, // survive page unload after submit
    }).catch(() => {});
  } catch {
    /* never surface to the caller */
  }
}
