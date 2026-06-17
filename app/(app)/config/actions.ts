"use server";

import { revalidatePath } from "next/cache";
import { saveUserConfig, type SaveConfigInput } from "@/lib/config";
import type { AiProvider, SequencerProvider } from "@/lib/types";

export interface ConfigActionResult {
  ok: boolean;
  error?: string;
}

const KEY_FIELDS = [
  "apollo_key",
  "instantly_key",
  "smartlead_key",
  "anthropic_key",
  "openai_key",
] as const;

export async function saveConfigAction(
  _prev: ConfigActionResult,
  formData: FormData
): Promise<ConfigActionResult> {
  const input: SaveConfigInput = {};

  // Empty key field => leave existing value unchanged (these are secret inputs).
  for (const field of KEY_FIELDS) {
    const v = String(formData.get(field) || "").trim();
    if (v) (input as Record<string, unknown>)[field] = v;
  }

  input.ai_provider =
    formData.get("ai_provider") === "openai"
      ? "openai"
      : ("anthropic" as AiProvider);
  input.sequencer_provider =
    formData.get("sequencer_provider") === "smartlead"
      ? "smartlead"
      : ("instantly" as SequencerProvider);
  input.first_line_prompt = String(formData.get("first_line_prompt") || "");
  input.use_web_context = formData.get("use_web_context") === "on";

  const res = await saveUserConfig(input);
  if (!res.ok) return { ok: false, error: res.error };

  revalidatePath("/config");
  revalidatePath("/scrape");
  return { ok: true };
}
