import "server-only";
import { createServiceClient } from "@/lib/supabase/server";
import { loadUserConfigById } from "@/lib/config";
import { searchPeople } from "@/lib/integrations/apollo";
import { personalizeFirstLine } from "@/lib/integrations/ai";
import type { JobStatus, Lead, ScrapeInput } from "@/lib/types";

// Small delay so demo-mode runs show realistic staged progress in the UI.
const DEMO_STEP_MS = 1200;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function setStatus(
  db: ReturnType<typeof createServiceClient>,
  jobId: string,
  status: JobStatus,
  extra: Record<string, unknown> = {}
) {
  await db.from("scrape_jobs").update({ status, ...extra }).eq("id", jobId);
}

/**
 * Orchestrates a scrape job end-to-end: find leads (Apollo — search + email
 * enrichment in one call) → personalize first lines → persist, updating
 * scrape_jobs.status at each stage so the UI poller can reflect progress. Each
 * integration falls back to mock data when its key is absent (demo mode), so
 * this always completes.
 *
 * NOTE: invoked fire-and-forget from the API route. In a long-lived Node server
 * (next dev / a node host) this runs to completion. On serverless platforms with
 * short function timeouts, move long runs to a queue/webhook — the staged status
 * model here is already compatible with that.
 */
export async function runJob(jobId: string): Promise<void> {
  const db = createServiceClient();

  const { data: job } = await db
    .from("scrape_jobs")
    .select("*")
    .eq("id", jobId)
    .single();
  if (!job) return;

  const input = job.input_params as ScrapeInput;

  try {
    const cfg = await loadUserConfigById(job.user_id);
    const target = Math.max(1, Math.min(input.limit || 25, 250));

    // 1) Find leads — Apollo returns contacts with verified emails (scrape +
    //    enrich collapsed into one call).
    await setStatus(db, jobId, "scraping");
    if (!cfg?.apollo_key) await sleep(DEMO_STEP_MS);
    const leads: Lead[] = (await searchPeople(input, cfg, target)).slice(
      0,
      target
    );
    await setStatus(db, jobId, "scraping", { lead_count: leads.length });

    // 2) Personalize first lines
    await setStatus(db, jobId, "personalizing");
    if (!cfg?.anthropic_key && !cfg?.openai_key) await sleep(DEMO_STEP_MS);
    for (const lead of leads) {
      lead.personalization = await personalizeFirstLine(lead, cfg);
    }

    // 3) Persist leads
    const rows = leads.map((l) => ({
      job_id: jobId,
      first_name: l.first_name,
      last_name: l.last_name,
      title: l.title,
      company: l.company,
      domain: l.domain,
      linkedin_url: l.linkedin_url,
      email: l.email,
      email_status: l.email_status,
      personalization: l.personalization,
      raw: l.raw ?? {},
    }));
    if (rows.length) await db.from("leads").insert(rows);

    await setStatus(db, jobId, "completed", {
      lead_count: leads.length,
      completed_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[runner] job failed:", err);
    await setStatus(db, jobId, "failed", {
      error: err instanceof Error ? err.message : "Pipeline failed",
      completed_at: new Date().toISOString(),
    });
  }
}
