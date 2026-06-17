import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="container pb-24">
      <div className="overflow-hidden rounded-3xl bg-sidebar px-8 py-16 text-center text-sidebar-foreground sm:px-16">
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Start building pipeline today
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sidebar-muted">
          Get verified leads and AI-personalized outreach in minutes. Free to
          start — no credit card required.
        </p>
        <div className="mt-8 flex justify-center">
          <Button asChild size="lg">
            <Link href="/signup">
              Sign up — 50 free credits
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
