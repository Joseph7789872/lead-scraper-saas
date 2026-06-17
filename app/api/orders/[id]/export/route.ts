import { createClient } from "@/lib/supabase/server";
import { leadsToCsv } from "@/lib/csv";
import type { Lead } from "@/lib/types";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new Response("Not authenticated", { status: 401 });
  }

  const { data: job } = await supabase
    .from("scrape_jobs")
    .select("id, name")
    .eq("id", params.id)
    .maybeSingle();
  if (!job) return new Response("Not found", { status: 404 });

  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .eq("job_id", params.id)
    .order("created_at", { ascending: true });

  const csv = leadsToCsv((leads ?? []) as Lead[]);
  const safeName = job.name.replace(/[^a-z0-9-_]+/gi, "_").slice(0, 40) || "leads";

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeName}.csv"`,
    },
  });
}
