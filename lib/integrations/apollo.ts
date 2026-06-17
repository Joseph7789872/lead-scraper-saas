import type { EmailStatus, Lead, ScrapeInput, UserConfig } from "@/lib/types";
import { mockEnrich, mockLeads } from "@/lib/mock";

const SEARCH_URL = "https://api.apollo.io/v1/mixed_people/search";
const PER_PAGE_MAX = 100;

/** Realistic, already-enriched demo leads (search + email in one shot). */
function demoLeads(input: ScrapeInput, count: number): Lead[] {
  const leads = mockLeads(input, count);
  for (const lead of leads) {
    const { email, status } = mockEnrich(lead);
    lead.email = email;
    lead.email_status = status;
    lead.raw = { ...(lead.raw ?? {}), source: "apollo-demo" };
  }
  return leads;
}

/** Map "11-50" / "11 - 50" → Apollo's "11,50" employee-range format. */
function toEmployeeRange(size?: string): string | undefined {
  if (!size) return undefined;
  const m = size.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (m) return `${m[1]},${m[2]}`;
  const single = size.match(/(\d+)\+?/);
  if (single) return `${single[1]},${single[1]}`;
  return undefined;
}

function apolloEmailStatus(raw?: string, email?: string | null): EmailStatus {
  if (!email || /not_unlocked|email_not_unlocked/i.test(email)) return "not_found";
  if (raw === "verified") return "verified";
  if (raw === "guessed" || raw === "likely_to_engage") return "risky";
  return email ? "risky" : "not_found";
}

function personToLead(p: Record<string, any>, input: ScrapeInput): Lead | null {
  const first = p.first_name || "";
  const last = p.last_name || "";
  const org = p.organization || p.account || {};
  const company = org.name || p.organization_name || "";
  if (!first && !company) return null;

  const rawEmail: string | null = p.email || null;
  const domain =
    org.primary_domain ||
    (typeof org.website_url === "string"
      ? org.website_url.replace(/^https?:\/\//, "").split("/")[0]
      : "") ||
    "";
  const email =
    rawEmail && !/not_unlocked/i.test(rawEmail) ? rawEmail : null;

  return {
    first_name: first,
    last_name: last,
    title: p.title || input.jobTitle || "",
    company,
    domain,
    linkedin_url: p.linkedin_url || null,
    email,
    email_status: apolloEmailStatus(p.email_status, rawEmail),
    personalization: null,
    raw: p,
  };
}

/**
 * Source leads via Apollo.io People Search — returns contacts WITH emails, so
 * this single call covers both the old scrape and enrich steps. Falls back to
 * realistic, pre-enriched mock data when no key is set or the request errors
 * (demo mode).
 */
export async function searchPeople(
  input: ScrapeInput,
  cfg: UserConfig | null,
  count: number
): Promise<Lead[]> {
  if (!cfg?.apollo_key) return demoLeads(input, count);

  const employeeRange = toEmployeeRange(input.companySize);
  const leads: Lead[] = [];

  try {
    let page = 1;
    while (leads.length < count && page <= 10) {
      const perPage = Math.min(PER_PAGE_MAX, count - leads.length);
      const res = await fetch(SEARCH_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-cache",
          "X-Api-Key": cfg.apollo_key,
        },
        body: JSON.stringify({
          page,
          per_page: perPage,
          person_titles: input.jobTitle ? [input.jobTitle] : undefined,
          person_locations: input.location ? [input.location] : undefined,
          q_organization_keyword_tags: input.industry
            ? [input.industry]
            : undefined,
          q_keywords: input.keywords || undefined,
          organization_num_employees_ranges: employeeRange
            ? [employeeRange]
            : undefined,
          reveal_personal_emails: true,
        }),
        signal: AbortSignal.timeout(20000),
      });

      if (!res.ok) throw new Error(`Apollo ${res.status}`);
      const data = (await res.json()) as {
        people?: Record<string, any>[];
        pagination?: { total_pages?: number };
      };
      const people = data.people ?? [];
      if (people.length === 0) break;

      for (const p of people) {
        const lead = personToLead(p, input);
        if (lead) leads.push(lead);
        if (leads.length >= count) break;
      }

      const totalPages = data.pagination?.total_pages ?? page;
      if (page >= totalPages) break;
      page++;
    }

    return leads.length > 0 ? leads : demoLeads(input, count);
  } catch (err) {
    console.error("[apollo] falling back to demo leads:", err);
    return demoLeads(input, count);
  }
}
