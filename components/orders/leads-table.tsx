import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { EmailStatus, Lead } from "@/lib/types";

function EmailBadge({ status }: { status: EmailStatus }) {
  if (status === "verified")
    return <Badge variant="success">verified</Badge>;
  if (status === "risky") return <Badge variant="warning">risky</Badge>;
  return <Badge variant="neutral">not found</Badge>;
}

export function LeadsTable({ leads }: { leads: Lead[] }) {
  if (leads.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No leads yet.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Company</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Personalization</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {leads.map((lead, i) => (
          <TableRow key={lead.id ?? i}>
            <TableCell className="font-medium">
              {[lead.first_name, lead.last_name].filter(Boolean).join(" ") || "—"}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {lead.title || "—"}
            </TableCell>
            <TableCell>{lead.company || "—"}</TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                {lead.email ? (
                  <span className="text-sm">{lead.email}</span>
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
                <EmailBadge status={lead.email_status} />
              </div>
            </TableCell>
            <TableCell className="max-w-xs">
              <span className="line-clamp-2 text-sm text-muted-foreground">
                {lead.personalization || "—"}
              </span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
