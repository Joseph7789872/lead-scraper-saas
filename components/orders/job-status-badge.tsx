import { Badge } from "@/components/ui/badge";
import type { JobStatus } from "@/lib/types";

const MAP: Record<JobStatus, { label: string; variant: "default" | "neutral" | "success" | "warning" | "danger" }> = {
  pending: { label: "Pending", variant: "neutral" },
  scraping: { label: "Scraping", variant: "warning" },
  enriching: { label: "Enriching", variant: "warning" },
  personalizing: { label: "Personalizing", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  failed: { label: "Failed", variant: "danger" },
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const { label, variant } = MAP[status] ?? MAP.pending;
  return <Badge variant={variant}>{label}</Badge>;
}
