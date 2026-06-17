import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { loadUserConfig } from "@/lib/config";
import { pushToSequencer } from "@/lib/integrations/sequencer";
import type { Lead } from "@/lib/types";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: { campaignId?: string } = {};
  try {
    body = await request.json();
  } catch {
    /* campaignId optional in demo mode */
  }

  const { data: job } = await supabase
    .from("scrape_jobs")
    .select("id")
    .eq("id", params.id)
    .maybeSingle();
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .eq("job_id", params.id);

  const cfg = await loadUserConfig();
  const result = await pushToSequencer(
    (leads ?? []) as Lead[],
    body.campaignId || "",
    cfg
  );

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json(result);
}
