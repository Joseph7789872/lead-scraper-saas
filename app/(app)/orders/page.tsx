import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { UsageChart, type UsagePoint } from "@/components/dashboard/usage-chart";
import { OrdersTable } from "@/components/orders/orders-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";
import type { ScrapeJob } from "@/lib/types";

export const dynamic = "force-dynamic";

function buildUsage(jobs: ScrapeJob[]): UsagePoint[] {
  const days: UsagePoint[] = [];
  const byDay = new Map<string, number>();
  for (const j of jobs) {
    const key = new Date(j.created_at).toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + j.lead_count);
  }
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      leads: byDay.get(key) ?? 0,
    });
  }
  return days;
}

export default async function OrdersPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("scrape_jobs")
    .select("*")
    .order("created_at", { ascending: false });

  const jobs = (data ?? []) as ScrapeJob[];
  const totalLeads = jobs.reduce((sum, j) => sum + j.lead_count, 0);
  const completed = jobs.filter((j) => j.status === "completed").length;
  const usage = buildUsage(jobs);

  return (
    <div className="space-y-8">
      <PageHeader title="Orders" subtitle="Every lead set you've scraped.">
        <Button asChild>
          <Link href="/scrape">
            <Plus className="h-4 w-4" /> New scrape
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total leads"
          value={formatNumber(totalLeads)}
          hint="across all orders"
          highlight
        />
        <StatCard label="Orders" value={jobs.length} hint="scrape jobs run" />
        <StatCard
          label="Completed"
          value={completed}
          hint="finished & exportable"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Leads sourced — last 7 days</CardTitle>
        </CardHeader>
        <CardContent>
          <UsageChart data={usage} />
        </CardContent>
      </Card>

      <OrdersTable jobs={jobs} />
    </div>
  );
}
