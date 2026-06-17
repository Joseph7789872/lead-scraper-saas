import { Search, MailCheck, Sparkles, ShieldCheck, Database, Send } from "lucide-react";

const FEATURES = [
  {
    icon: Search,
    title: "Lead Finder",
    desc: "Find qualified leads and email addresses all in one place — by role, industry, and location.",
  },
  {
    icon: MailCheck,
    title: "Email Finder",
    desc: "Find valid business email addresses for anyone using their name and company.",
  },
  {
    icon: Sparkles,
    title: "AI Personalization",
    desc: "Generate a warm, specific first line for every prospect — ready to drop into your sequence.",
  },
  {
    icon: ShieldCheck,
    title: "Email Verifier",
    desc: "Boost deliverability by verifying every email before you send. 97% accuracy.",
  },
  {
    icon: Database,
    title: "Data Enrichment",
    desc: "Turn cold sheets into verified, enriched lists with titles, companies, and domains.",
  },
  {
    icon: Send,
    title: "One-click export",
    desc: "Download a ready-to-send CSV or push leads straight into your Instantly campaign.",
  },
];

export function Features() {
  return (
    <section id="features" className="container py-20 sm:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Everything you need to fill your pipeline
        </h2>
        <p className="mt-4 text-muted-foreground">
          From sourcing to send — one workflow that finds, verifies, and
          personalizes leads for cold outreach.
        </p>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-xl border border-border/70 bg-card p-6 transition-shadow hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/20">
              <Icon className="h-5 w-5 text-lime-dark" />
            </div>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
