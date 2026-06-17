// ---- Core domain types shared across the app ----

// Leads are sourced via Apollo.io (search + email enrichment in one call).
export type LeadSource = "apollo";

export type AiProvider = "anthropic" | "openai";
export type SequencerProvider = "instantly" | "smartlead";

export type JobStatus =
  | "pending"
  | "scraping"
  | "enriching"
  | "personalizing"
  | "completed"
  | "failed";

export type EmailStatus = "verified" | "risky" | "not_found";

export interface ScrapeInput {
  name: string; // friendly name for the order
  jobTitle?: string; // e.g. "Head of Sales"
  location?: string; // e.g. "United States"
  industry?: string; // e.g. "SaaS"
  keywords?: string; // free-text keywords
  companySize?: string; // e.g. "11-50"
  limit: number; // desired number of leads
}

export interface Lead {
  id?: string;
  job_id?: string;
  first_name: string;
  last_name: string;
  title: string;
  company: string;
  domain: string;
  linkedin_url: string | null;
  email: string | null;
  email_status: EmailStatus;
  personalization: string | null;
  raw?: Record<string, unknown>;
  created_at?: string;
}

export interface ScrapeJob {
  id: string;
  user_id: string;
  name: string;
  source: LeadSource;
  status: JobStatus;
  input_params: ScrapeInput;
  lead_count: number;
  error: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface UserConfig {
  user_id: string;
  apollo_key: string | null;
  instantly_key: string | null;
  smartlead_key: string | null;
  anthropic_key: string | null;
  openai_key: string | null;
  ai_provider: AiProvider;
  sequencer_provider: SequencerProvider;
  first_line_prompt: string;
  use_web_context: boolean;
  updated_at?: string;
}

// Whether a given integration is usable (drives demo-mode fallbacks + UI)
export interface ConfigFlags {
  hasApollo: boolean;
  hasAi: boolean;
  hasSequencer: boolean;
  aiProvider: AiProvider;
  sequencerProvider: SequencerProvider;
}

export const DEFAULT_FIRST_LINE_PROMPT =
  "You write hyper-personalized one-line openers for cold sales emails. " +
  "Given a prospect's name, title, company, and any context, write a single " +
  "warm, specific, non-salesy opening line (max 25 words) that references " +
  "something credible about them or their company. Return only the line.";
