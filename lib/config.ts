import "server-only";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { decrypt, encrypt } from "@/lib/crypto";
import {
  DEFAULT_FIRST_LINE_PROMPT,
  type AiProvider,
  type ConfigFlags,
  type SequencerProvider,
  type UserConfig,
} from "@/lib/types";

const KEY_FIELDS = [
  "apollo_key",
  "instantly_key",
  "smartlead_key",
  "anthropic_key",
  "openai_key",
] as const;

type KeyField = (typeof KEY_FIELDS)[number];

function emptyConfig(userId: string): UserConfig {
  return {
    user_id: userId,
    apollo_key: null,
    instantly_key: null,
    smartlead_key: null,
    anthropic_key: null,
    openai_key: null,
    ai_provider: "anthropic",
    sequencer_provider: "instantly",
    first_line_prompt: DEFAULT_FIRST_LINE_PROMPT,
    use_web_context: false,
  };
}

function rowToConfig(data: Record<string, any>): UserConfig {
  return {
    user_id: data.user_id,
    apollo_key: decrypt(data.apollo_key) || null,
    instantly_key: decrypt(data.instantly_key) || null,
    smartlead_key: decrypt(data.smartlead_key) || null,
    anthropic_key: decrypt(data.anthropic_key) || null,
    openai_key: decrypt(data.openai_key) || null,
    ai_provider: (data.ai_provider as AiProvider) || "anthropic",
    sequencer_provider:
      (data.sequencer_provider as SequencerProvider) || "instantly",
    first_line_prompt: data.first_line_prompt || DEFAULT_FIRST_LINE_PROMPT,
    use_web_context: data.use_web_context ?? false,
    updated_at: data.updated_at,
  };
}

/**
 * Load and decrypt the current user's config. Returns null if not signed in.
 * Decrypted keys are only ever returned from server contexts.
 */
export async function loadUserConfig(): Promise<UserConfig | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("user_config")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  return data ? rowToConfig(data) : emptyConfig(user.id);
}

/**
 * Load and decrypt a user's config by id using the service-role client.
 * For trusted server contexts only (e.g. the background pipeline runner, which
 * has no auth cookie). Never expose decrypted keys to the client.
 */
export async function loadUserConfigById(
  userId: string
): Promise<UserConfig | null> {
  const db = createServiceClient();
  const { data } = await db
    .from("user_config")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  return data ? rowToConfig(data) : emptyConfig(userId);
}

/** Derive which integrations are usable (drives demo-mode fallbacks + UI). */
export function configFlags(cfg: UserConfig | null): ConfigFlags {
  return {
    hasApollo: !!cfg?.apollo_key,
    hasAi: !!(cfg?.anthropic_key || cfg?.openai_key),
    hasSequencer: !!(cfg?.instantly_key || cfg?.smartlead_key),
    aiProvider: cfg?.ai_provider ?? "anthropic",
    sequencerProvider: cfg?.sequencer_provider ?? "instantly",
  };
}

export interface SaveConfigInput {
  apollo_key?: string;
  instantly_key?: string;
  smartlead_key?: string;
  anthropic_key?: string;
  openai_key?: string;
  ai_provider?: AiProvider;
  sequencer_provider?: SequencerProvider;
  first_line_prompt?: string;
  use_web_context?: boolean;
}

/**
 * Upsert config for the current user. Key fields are encrypted before storage.
 * An empty string for a key field clears it; `undefined` leaves it unchanged.
 */
export async function saveUserConfig(
  input: SaveConfigInput
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const { data: existing } = await supabase
    .from("user_config")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const row: Record<string, unknown> = {
    user_id: user.id,
    updated_at: new Date().toISOString(),
  };

  for (const field of KEY_FIELDS) {
    const incoming = input[field as KeyField];
    if (incoming === undefined) {
      row[field] = existing?.[field] ?? null; // unchanged
    } else if (incoming === "") {
      row[field] = null; // cleared
    } else {
      row[field] = encrypt(incoming);
    }
  }

  row.ai_provider =
    input.ai_provider ?? existing?.ai_provider ?? "anthropic";
  row.sequencer_provider =
    input.sequencer_provider ?? existing?.sequencer_provider ?? "instantly";
  row.first_line_prompt =
    input.first_line_prompt ??
    existing?.first_line_prompt ??
    DEFAULT_FIRST_LINE_PROMPT;
  row.use_web_context =
    input.use_web_context ?? existing?.use_web_context ?? false;

  const { error } = await supabase.from("user_config").upsert(row);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
