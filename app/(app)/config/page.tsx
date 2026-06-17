import { loadUserConfig } from "@/lib/config";
import { ConfigForm } from "@/components/config/config-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { DEFAULT_FIRST_LINE_PROMPT } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ConfigPage() {
  const config = (await loadUserConfig()) ?? {
    user_id: "",
    apollo_key: null,
    instantly_key: null,
    smartlead_key: null,
    anthropic_key: null,
    openai_key: null,
    ai_provider: "anthropic" as const,
    sequencer_provider: "instantly" as const,
    first_line_prompt: DEFAULT_FIRST_LINE_PROMPT,
    use_web_context: false,
  };

  const saved = {
    apollo_key: !!config.apollo_key,
    instantly_key: !!config.instantly_key,
    smartlead_key: !!config.smartlead_key,
    anthropic_key: !!config.anthropic_key,
    openai_key: !!config.openai_key,
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Configuration"
        subtitle="Connect your API keys and tune how leads get personalized."
      />
      <ConfigForm config={config} saved={saved} />
    </div>
  );
}
