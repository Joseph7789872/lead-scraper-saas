import type { Lead, SequencerProvider, UserConfig } from "@/lib/types";

export interface SequencerResult {
  ok: boolean;
  pushed: number;
  demo: boolean;
  provider: SequencerProvider;
  error?: string;
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

/** Instantly v2 — one lead per request. Docs: https://developer.instantly.ai */
async function pushInstantly(
  leads: Lead[],
  campaignId: string,
  key: string
): Promise<number> {
  let pushed = 0;
  for (const lead of leads) {
    const res = await fetch("https://api.instantly.ai/api/v2/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        campaign: campaignId,
        email: lead.email,
        first_name: lead.first_name,
        last_name: lead.last_name,
        company_name: lead.company,
        personalization: lead.personalization ?? "",
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) pushed++;
  }
  return pushed;
}

/** Smartlead — batch add to a campaign (max 100/request). Docs: https://api.smartlead.ai */
async function pushSmartlead(
  leads: Lead[],
  campaignId: string,
  key: string
): Promise<number> {
  let pushed = 0;
  for (const batch of chunk(leads, 100)) {
    const res = await fetch(
      `https://server.smartlead.ai/api/v1/campaigns/${campaignId}/leads?api_key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_list: batch.map((lead) => ({
            email: lead.email,
            first_name: lead.first_name,
            last_name: lead.last_name,
            company_name: lead.company,
            custom_fields: { personalization: lead.personalization ?? "" },
          })),
        }),
        signal: AbortSignal.timeout(15000),
      }
    );
    if (res.ok) pushed += batch.length;
  }
  return pushed;
}

/**
 * Push leads into the user's selected email sequencer (Instantly or Smartlead).
 * In demo mode (no key for the selected provider) it returns a simulated success
 * so the flow is fully demoable.
 */
export async function pushToSequencer(
  leads: Lead[],
  campaignId: string,
  cfg: UserConfig | null
): Promise<SequencerResult> {
  const provider: SequencerProvider = cfg?.sequencer_provider ?? "instantly";
  const key =
    provider === "smartlead" ? cfg?.smartlead_key : cfg?.instantly_key;
  const withEmail = leads.filter((l) => l.email);

  if (!key) {
    return { ok: true, pushed: withEmail.length, demo: true, provider };
  }
  if (!campaignId) {
    return {
      ok: false,
      pushed: 0,
      demo: false,
      provider,
      error: "Campaign ID required",
    };
  }

  try {
    const pushed =
      provider === "smartlead"
        ? await pushSmartlead(withEmail, campaignId, key)
        : await pushInstantly(withEmail, campaignId, key);
    return { ok: true, pushed, demo: false, provider };
  } catch (err) {
    return {
      ok: false,
      pushed: 0,
      demo: false,
      provider,
      error: err instanceof Error ? err.message : "Push failed",
    };
  }
}
