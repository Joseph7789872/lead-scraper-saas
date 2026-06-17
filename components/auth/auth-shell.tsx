import Link from "next/link";
import { Zap } from "lucide-react";

const STATS = [
  ["200M+", "B2B leads"],
  ["97%", "Email accuracy"],
  ["3B+", "Searches processed"],
];

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: form */}
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" className="inline-flex items-center gap-2 font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Zap className="h-5 w-5" />
          </span>
          LeadFlow
        </Link>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>

      {/* Right: dark brand panel */}
      <div className="relative hidden bg-sidebar p-12 text-sidebar-foreground lg:flex lg:flex-col lg:justify-between">
        <div />
        <div>
          <p className="text-3xl font-semibold leading-tight">
            Find and enrich leads.
            <br />
            <span className="text-primary">Grow revenue.</span>
          </p>
          <p className="mt-4 max-w-md text-sidebar-muted">
            Get verified business emails, qualified leads, and AI-personalized
            outreach at scale — exported as ready-to-send CSVs.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {STATS.map(([n, label]) => (
              <div key={label}>
                <div className="text-2xl font-semibold text-primary">{n}</div>
                <div className="text-xs text-sidebar-muted">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-sidebar-muted">
          Trusted by sales teams to build pipeline faster.
        </p>
      </div>
    </div>
  );
}
