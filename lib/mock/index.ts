import type { EmailStatus, Lead, ScrapeInput } from "@/lib/types";

const FIRST = [
  "Sarah", "James", "Priya", "Marcus", "Elena", "David", "Aisha", "Tom",
  "Nina", "Carlos", "Maya", "Liam", "Sofia", "Noah", "Hannah", "Diego",
  "Olivia", "Ethan", "Grace", "Leo", "Chloe", "Adam", "Zoe", "Ryan",
];
const LAST = [
  "Chen", "Patel", "Okoro", "Rivera", "Novak", "Kim", "Hassan", "Walsh",
  "Schmidt", "Lopez", "Andersson", "Murphy", "Costa", "Bauer", "Singh",
  "Dubois", "Rossi", "Nakamura", "Ferguson", "Mendoza", "Larsen", "Cohen",
];
const COMPANIES = [
  ["Brightloop", "brightloop.io"],
  ["NorthPeak", "northpeak.co"],
  ["Cadence Labs", "cadencelabs.com"],
  ["Verdant", "verdant.app"],
  ["Helmsman", "helmsman.io"],
  ["Tidewater", "tidewater.co"],
  ["Atlas Forge", "atlasforge.com"],
  ["Quanta", "quanta.dev"],
  ["Beacon AI", "beaconai.io"],
  ["Fernweh", "fernweh.travel"],
  ["Copperline", "copperline.co"],
  ["Stratus", "stratus.cloud"],
  ["Mosaic", "mosaichq.com"],
  ["Pinewood", "pinewood.io"],
  ["Lumen Health", "lumenhealth.co"],
  ["Juniper", "junipergrowth.com"],
];
const TITLE_POOL = [
  "Founder & CEO", "Head of Sales", "VP of Marketing", "Growth Lead",
  "Director of Operations", "Account Executive", "Demand Gen Manager",
  "Chief Revenue Officer", "Partnerships Lead", "Head of Product",
];

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}
function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

/** Deterministic-ish realistic leads for demo mode (no email yet). */
export function mockLeads(input: ScrapeInput, count: number): Lead[] {
  const leads: Lead[] = [];
  const titleHint = input.jobTitle?.trim();
  for (let i = 0; i < count; i++) {
    const seed = hash(`${input.name}|${i}`);
    const first = pick(FIRST, seed);
    const last = pick(LAST, seed >> 2);
    const [company, domain] = pick(COMPANIES, seed >> 4);
    const title = titleHint || pick(TITLE_POOL, seed >> 6);
    leads.push({
      first_name: first,
      last_name: last,
      title,
      company,
      domain,
      linkedin_url: `https://www.linkedin.com/in/${first.toLowerCase()}-${last.toLowerCase()}-${(seed % 900) + 100}`,
      email: null,
      email_status: "not_found",
      personalization: null,
      raw: { source: "demo", industry: input.industry, location: input.location },
    });
  }
  return leads;
}

/** Mock email enrichment: most resolve, some are risky / not found. */
export function mockEnrich(lead: Lead): { email: string | null; status: EmailStatus } {
  const seed = hash(`${lead.first_name}${lead.last_name}${lead.domain}`);
  const roll = seed % 10;
  if (roll < 7) {
    const email = `${lead.first_name.toLowerCase()}.${lead.last_name.toLowerCase()}@${lead.domain}`;
    return { email, status: "verified" };
  }
  if (roll < 9) {
    const email = `${lead.first_name[0].toLowerCase()}${lead.last_name.toLowerCase()}@${lead.domain}`;
    return { email, status: "risky" };
  }
  return { email: null, status: "not_found" };
}

/** Mock first-line personalization (used when no AI key is configured). */
export function mockFirstLine(lead: Lead): string {
  const templates = [
    `Loved what ${lead.company} is building in the space — your work as ${lead.title} caught my eye.`,
    `Saw ${lead.company} is scaling fast, ${lead.first_name} — curious how you're handling growth as ${lead.title}.`,
    `${lead.first_name}, your background leading ${lead.title.toLowerCase()} work at ${lead.company} stood out to me.`,
    `Quick note, ${lead.first_name} — ${lead.company}'s momentum lately is hard to miss.`,
  ];
  const seed = hash(`${lead.first_name}${lead.company}`);
  return templates[seed % templates.length];
}
