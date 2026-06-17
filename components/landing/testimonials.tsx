const QUOTES = [
  {
    quote:
      "LeadFlow is the greatest tool a salesperson can have. I consistently send out emails to qualified leads and book more meetings.",
    name: "Marcus Rivera",
    role: "Account Executive",
  },
  {
    quote:
      "We replaced three tools with one. Sourcing, verification, and personalization in a single export saved my SDR team hours every week.",
    name: "Priya Patel",
    role: "Head of Growth",
  },
  {
    quote:
      "The personalized first lines are scary good. Our reply rates nearly doubled after switching our cold sequences to LeadFlow.",
    name: "Elena Novak",
    role: "Founder",
  },
];

export function Testimonials() {
  return (
    <section className="container py-20 sm:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Loved by sales teams
        </h2>
        <p className="mt-4 text-muted-foreground">
          4.7 average across 900+ reviews on G2, Capterra, and Chrome.
        </p>
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {QUOTES.map((t) => (
          <figure
            key={t.name}
            className="flex flex-col rounded-xl border border-border/70 bg-card p-6"
          >
            <blockquote className="flex-1 text-sm leading-relaxed">
              &ldquo;{t.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-5 border-t border-border/60 pt-4">
              <div className="font-medium">{t.name}</div>
              <div className="text-sm text-muted-foreground">{t.role}</div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
