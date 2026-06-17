import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { loadUserConfig, configFlags } from "@/lib/config";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { JobStatusBadge } from "@/components/orders/job-status-badge";
import { LeadsTable } from "@/components/orders/leads-table";
import { OrderActions } from "@/components/orders/order-actions";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { Lead, ScrapeJob } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const { data: job } = await supabase
    .from("scrape_jobs")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();

  if (!job) notFound();
  const order = job as ScrapeJob;

  const { data: leadsData } = await supabase
    .from("leads")
    .select("*")
    .eq("job_id", params.id)
    .order("created_at", { ascending: true });
  const leads = (leadsData ?? []) as Lead[];

  const flags = configFlags(await loadUserConfig());
  const verified = leads.filter((l) => l.email_status === "verified").length;
  const withEmail = leads.filter((l) => l.email).length;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/orders"
          className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Orders
        </Link>
        <PageHeader
          title={order.name}
          subtitle={`Apollo.io · created ${formatDate(order.created_at)}`}
        >
          <JobStatusBadge status={order.status} />
        </PageHeader>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Leads" value={order.lead_count} highlight />
        <StatCard label="With email" value={withEmail} />
        <StatCard label="Verified" value={verified} hint="deliverable emails" />
      </div>

      {order.status === "completed" && (
        <OrderActions
          jobId={order.id}
          hasSequencer={flags.hasSequencer}
          sequencerProvider={flags.sequencerProvider}
        />
      )}

      <Card>
        <CardContent className="pt-6">
          <LeadsTable leads={leads} />
        </CardContent>
      </Card>
    </div>
  );
}
