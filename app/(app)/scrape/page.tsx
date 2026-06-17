import { loadUserConfig, configFlags } from "@/lib/config";
import { ScrapeWizard } from "@/components/scrape/wizard";
import { PageHeader } from "@/components/dashboard/page-header";

export const dynamic = "force-dynamic";

export default async function ScrapePage() {
  const config = await loadUserConfig();
  const flags = configFlags(config);

  return (
    <div className="space-y-8">
      <PageHeader
        title="New scrape"
        subtitle="Source leads, verify emails, and generate personalized first lines — then export."
      />
      <ScrapeWizard flags={flags} />
    </div>
  );
}
