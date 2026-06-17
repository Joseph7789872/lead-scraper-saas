"use client";

import { useState } from "react";
import { Download, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function OrderActions({
  jobId,
  hasSequencer,
  sequencerProvider,
}: {
  jobId: string;
  hasSequencer: boolean;
  sequencerProvider: "instantly" | "smartlead";
}) {
  const [pushing, setPushing] = useState(false);
  const [campaignId, setCampaignId] = useState("");
  const [showCampaign, setShowCampaign] = useState(false);

  const providerLabel =
    sequencerProvider === "smartlead" ? "Smartlead" : "Instantly";

  async function pushSequence() {
    setPushing(true);
    try {
      const res = await fetch(`/api/orders/${jobId}/push`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Push failed");
      const target =
        data.provider === "smartlead" ? "Smartlead" : "Instantly";
      toast.success(
        data.demo
          ? `Demo: ${data.pushed} leads would be pushed to ${target}`
          : `Pushed ${data.pushed} leads to ${target}`
      );
      setShowCampaign(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Push failed");
    } finally {
      setPushing(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild variant="outline">
        <a href={`/api/orders/${jobId}/export`}>
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </Button>

      {showCampaign && hasSequencer && (
        <Input
          value={campaignId}
          onChange={(e) => setCampaignId(e.target.value)}
          placeholder={`${providerLabel} campaign ID`}
          className="h-10 w-56"
        />
      )}

      <Button
        onClick={() =>
          hasSequencer && !showCampaign ? setShowCampaign(true) : pushSequence()
        }
        disabled={pushing}
      >
        {pushing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        Push to {providerLabel}
      </Button>
    </div>
  );
}
