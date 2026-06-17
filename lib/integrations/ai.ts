import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import * as cheerio from "cheerio";
import type { Lead, UserConfig } from "@/lib/types";
import { mockFirstLine } from "@/lib/mock";

// Default to the latest, most capable Claude model. Configurable later if needed.
const ANTHROPIC_MODEL = "claude-opus-4-8";
const OPENAI_MODEL = "gpt-4o";

function buildUserContent(lead: Lead, context?: string): string {
  const parts = [
    `First name: ${lead.first_name}`,
    lead.last_name && `Last name: ${lead.last_name}`,
    lead.title && `Title: ${lead.title}`,
    lead.company && `Company: ${lead.company}`,
    lead.domain && `Website: ${lead.domain}`,
    context && `Company context: ${context}`,
  ].filter(Boolean);
  return `Write the opening line for this prospect:\n${parts.join("\n")}`;
}

/** Optionally fetch a short snippet of the company's site for richer context. */
async function fetchWebContext(domain: string): Promise<string | undefined> {
  if (!domain) return undefined;
  try {
    const res = await fetch(`https://${domain}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return undefined;
    const $ = cheerio.load(await res.text());
    const meta =
      $('meta[name="description"]').attr("content") ||
      $('meta[property="og:description"]').attr("content") ||
      "";
    const h1 = $("h1").first().text().trim();
    const snippet = [meta, h1].filter(Boolean).join(" — ").slice(0, 400);
    return snippet || undefined;
  } catch {
    return undefined;
  }
}

async function withAnthropic(
  apiKey: string,
  systemPrompt: string,
  lead: Lead,
  context?: string
): Promise<string> {
  const client = new Anthropic({ apiKey });
  const message = await client.messages.create({
    model: ANTHROPIC_MODEL,
    max_tokens: 256,
    system: systemPrompt,
    messages: [{ role: "user", content: buildUserContent(lead, context) }],
  });
  const text = message.content.find((b) => b.type === "text");
  return text && "text" in text ? text.text.trim() : mockFirstLine(lead);
}

async function withOpenAI(
  apiKey: string,
  systemPrompt: string,
  lead: Lead,
  context?: string
): Promise<string> {
  const client = new OpenAI({ apiKey });
  const completion = await client.chat.completions.create({
    model: OPENAI_MODEL,
    max_tokens: 256,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: buildUserContent(lead, context) },
    ],
  });
  return completion.choices[0]?.message?.content?.trim() || mockFirstLine(lead);
}

/**
 * Generate a personalized first line for a lead, using the provider the user
 * selected (Anthropic or OpenAI). Falls back to the other provider if only its
 * key is set, then to a deterministic mock line when no key is configured or the
 * request fails (demo mode).
 */
export async function personalizeFirstLine(
  lead: Lead,
  cfg: UserConfig | null
): Promise<string> {
  const systemPrompt = cfg?.first_line_prompt?.trim() || "";
  if (!cfg || (!cfg.anthropic_key && !cfg.openai_key) || !systemPrompt) {
    return mockFirstLine(lead);
  }

  let context: string | undefined;
  if (cfg.use_web_context) {
    context = await fetchWebContext(lead.domain);
  }

  // Respect the user's selected provider; fall back to whichever key exists.
  const preferOpenAI = cfg.ai_provider === "openai";
  const useOpenAI = preferOpenAI ? !!cfg.openai_key : !cfg.anthropic_key;

  try {
    if (useOpenAI && cfg.openai_key) {
      return await withOpenAI(cfg.openai_key, systemPrompt, lead, context);
    }
    if (cfg.anthropic_key) {
      return await withAnthropic(cfg.anthropic_key, systemPrompt, lead, context);
    }
    return await withOpenAI(cfg.openai_key!, systemPrompt, lead, context);
  } catch (err) {
    console.error("[ai] falling back to mock first line:", err);
    return mockFirstLine(lead);
  }
}
