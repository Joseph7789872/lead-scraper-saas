import { NextResponse } from "next/server";
import { createReadOnlyClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  // Read-only client: never writes/rotates the session cookie, so the wizard's
  // frequent polling can't corrupt the auth session.
  const supabase = createReadOnlyClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: job } = await supabase
    .from("scrape_jobs")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();

  if (!job) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .eq("job_id", params.id)
    .order("created_at", { ascending: true });

  return NextResponse.json({ job, leads: leads ?? [] });
}
