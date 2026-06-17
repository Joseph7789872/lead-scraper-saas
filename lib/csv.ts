import type { Lead } from "@/lib/types";

function escapeCell(value: unknown): string {
  const s = value == null ? "" : String(value);
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Build an export CSV ready for cold-email tools. Columns lead with the
 * [personalization] line and first name, then the rest of the contact fields.
 */
export function leadsToCsv(leads: Lead[]): string {
  const headers = [
    "personalization",
    "first_name",
    "last_name",
    "title",
    "company",
    "email",
    "email_status",
    "linkedin_url",
    "domain",
  ];

  const rows = leads.map((l) =>
    [
      l.personalization ?? "",
      l.first_name,
      l.last_name,
      l.title,
      l.company,
      l.email ?? "",
      l.email_status,
      l.linkedin_url ?? "",
      l.domain,
    ]
      .map(escapeCell)
      .join(",")
  );

  return [headers.join(","), ...rows].join("\r\n");
}
