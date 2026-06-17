"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Sparkles,
  Download,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { LeadsTable } from "@/components/orders/leads-table";
import { cn } from "@/lib/utils";
import type { ConfigFlags, JobStatus, Lead, ScrapeJob } from "@/lib/types";

const STAGES: { key: JobStatus; label: string; icon: typeof Search }[] = [
  { key: "scraping", label: "Finding leads", icon: Search },
  { key: "personalizing", label: "Personalizing", icon: Sparkles },
  { key: "completed", label: "Ready to export", icon: Download },
];

function stageIndex(status: JobStatus): number {
  switch (status) {
    case "pending":
    case "scraping":
      return 0;
    case "enriching":
    case "personalizing":
      return 1;
    case "completed":
      return 2;
    default:
      return 0;
  }
}

export function ScrapeWizard({ flags }: { flags: ConfigFlags }) {
  const router = useRouter();
  const [phase, setPhase] = useState<"form" | "running" | "done">("form");
  const [jobId, setJobId] = useState<string | null>(null);
  const [job, setJob] = useState<ScrapeJob | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inFlightRef = useRef(false);

  const demoMode = !flags.hasApollo;

  const stopPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = null;
  }, []);

  useEffect(() => () => stopPolling(), [stopPolling]);

  const poll = useCallback(
    async (id: string) => {
      // Skip if a previous poll is still in flight — concurrent requests can
      // race the auth session refresh.
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      try {
        const res = await fetch(`/api/scrape/${id}`);
        if (!res.ok) return;
        const data = (await res.json()) as { job: ScrapeJob; leads: Lead[] };
        setJob(data.job);
        setLeads(data.leads);
        if (data.job.status === "completed") {
          stopPolling();
          setPhase("done");
        } else if (data.job.status === "failed") {
          stopPolling();
          setPhase("done");
          toast.error(data.job.error || "Scrape failed");
        }
      } finally {
        inFlightRef.current = false;
      }
    },
    [stopPolling]
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") || ""),
      jobTitle: String(fd.get("jobTitle") || ""),
      location: String(fd.get("location") || ""),
      industry: String(fd.get("industry") || ""),
      keywords: String(fd.get("keywords") || ""),
      companySize: String(fd.get("companySize") || ""),
      limit: Number(fd.get("limit") || 25),
    };

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start");
      setJobId(data.jobId);
      setPhase("running");
      poll(data.jobId);
      pollRef.current = setInterval(() => poll(data.jobId), 1500);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to start");
    } finally {
      setSubmitting(false);
    }
  }

  if (phase === "form") {
    return (
      <Card>
        <CardContent className="pt-6">
          {demoMode && (
            <div className="mb-5 flex items-start gap-2 rounded-lg bg-primary/15 px-4 py-3 text-sm">
              <Sparkles className="mt-0.5 h-4 w-4" />
              <span>
                <strong>Demo mode.</strong> No Apollo.io key configured — this run
                returns realistic sample leads so you can see the full flow.{" "}
                Add your key in{" "}
                <a href="/config" className="underline">
                  Config
                </a>{" "}
                to find live leads.
              </span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Order name" name="name" placeholder="Q3 SaaS founders" />
              <Field
                label="Job title / role"
                name="jobTitle"
                placeholder="Head of Sales"
              />
              <Field
                label="Location"
                name="location"
                placeholder="United States"
              />
              <Field label="Industry" name="industry" placeholder="SaaS" />
              <Field
                label="Keywords / business type"
                name="keywords"
                placeholder="B2B software"
              />
              <Field
                label="Company size"
                name="companySize"
                placeholder="11-50"
              />
              <div className="space-y-1.5">
                <Label htmlFor="limit">Number of leads</Label>
                <Input
                  id="limit"
                  name="limit"
                  type="number"
                  min={1}
                  max={250}
                  defaultValue={25}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Find leads
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  const current = job ? stageIndex(job.status) : 0;
  const failed = job?.status === "failed";

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {STAGES.map((stage, i) => {
              const done = !failed && (current > i || job?.status === "completed");
              const active = !failed && current === i && job?.status !== "completed";
              const Icon = stage.icon;
              return (
                <div key={stage.key} className="flex flex-1 items-center gap-3">
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border",
                      done && "border-primary bg-primary text-primary-foreground",
                      active && "border-primary bg-primary/15",
                      !done && !active && "border-border bg-secondary text-muted-foreground"
                    )}
                  >
                    {failed && i === current ? (
                      <AlertCircle className="h-5 w-5 text-destructive" />
                    ) : done ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : active ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{stage.label}</p>
                    {active && (
                      <p className="text-xs text-muted-foreground">In progress…</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {leads.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {leads.length} leads
                {job?.status === "completed" ? " · ready" : " · processing…"}
              </p>
              {phase === "done" && jobId && (
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm">
                    <a href={`/api/orders/${jobId}/export`}>
                      <Download className="h-4 w-4" /> Export CSV
                    </a>
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => router.push(`/orders/${jobId}`)}
                  >
                    View order
                  </Button>
                </div>
              )}
            </div>
            <LeadsTable leads={leads} />
          </CardContent>
        </Card>
      )}

      {phase === "done" && !failed && (
        <div className="flex justify-center">
          <Button
            variant="ghost"
            onClick={() => {
              setPhase("form");
              setJob(null);
              setLeads([]);
              setJobId(null);
            }}
          >
            Start another scrape
          </Button>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  name,
  placeholder,
}: {
  label: string;
  name: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} placeholder={placeholder} />
    </div>
  );
}
