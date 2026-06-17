import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { runJob } from "@/lib/pipeline/runner";
import type { ScrapeInput } from "@/lib/types";

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: Partial<ScrapeInput>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const limit = Math.max(1, Math.min(Number(body.limit) || 25, 250));
  const name =
    body.name?.trim() ||
    [body.jobTitle, body.industry, body.location].filter(Boolean).join(" · ") ||
    "Untitled scrape";

  const input: ScrapeInput = {
    name,
    jobTitle: body.jobTitle?.trim() || "",
    location: body.location?.trim() || "",
    industry: body.industry?.trim() || "",
    keywords: body.keywords?.trim() || "",
    companySize: body.companySize?.trim() || "",
    limit,
  };

  const { data: job, error } = await supabase
    .from("scrape_jobs")
    .insert({
      user_id: user.id,
      name,
      source: "apollo",
      status: "pending",
      input_params: input,
      lead_count: 0,
    })
    .select("id")
    .single();

  if (error || !job) {
    return NextResponse.json(
      { error: error?.message || "Could not create job" },
      { status: 500 }
    );
  }

  // Fire-and-forget the pipeline. See runner.ts for the serverless caveat.
  void runJob(job.id);

  return NextResponse.json({ jobId: job.id });
}
