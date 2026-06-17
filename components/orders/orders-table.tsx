import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { JobStatusBadge } from "@/components/orders/job-status-badge";
import { relativeTime } from "@/lib/utils";
import type { ScrapeJob } from "@/lib/types";

export function OrdersTable({ jobs }: { jobs: ScrapeJob[] }) {
  if (jobs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted-foreground">
          No scrapes yet.{" "}
          <Link href="/scrape" className="font-medium text-foreground underline">
            Start your first one
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/70 bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Leads</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {jobs.map((job) => (
            <TableRow key={job.id}>
              <TableCell className="font-medium">
                <Link href={`/orders/${job.id}`} className="hover:underline">
                  {job.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">Apollo.io</TableCell>
              <TableCell>{job.lead_count}</TableCell>
              <TableCell>
                <JobStatusBadge status={job.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {relativeTime(job.created_at)}
              </TableCell>
              <TableCell>
                <Link
                  href={`/orders/${job.id}`}
                  className="inline-flex items-center text-muted-foreground hover:text-foreground"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
