import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="container py-20 text-center sm:py-28">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4 text-lime-dark" />
          AI-personalized cold outreach, on autopilot
        </div>

        <h1 className="mx-auto max-w-4xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
          Find and enrich leads.{" "}
          <span className="text-lime-dark">Grow revenue.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-balance text-lg text-muted-foreground">
          Get verified business emails, qualified leads, and AI-personalized
          first lines at scale — exported as ready-to-send CSVs. Free to start.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/signup">
              Sign up — 50 free credits
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/login">See a live demo</Link>
          </Button>
        </div>

        <div className="relative mx-auto mt-16 max-w-5xl">
          <div className="rounded-2xl border border-border bg-card p-2 shadow-xl">
            <div className="rounded-xl bg-sidebar p-6 text-left">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  ["780", "Leads sourced"],
                  ["97%", "Email accuracy"],
                  ["163", "Personalized"],
                ].map(([n, label]) => (
                  <div
                    key={label}
                    className="rounded-xl bg-white/5 p-5 text-sidebar-foreground"
                  >
                    <div className="text-3xl font-semibold text-primary">{n}</div>
                    <div className="mt-1 text-sm text-sidebar-muted">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
