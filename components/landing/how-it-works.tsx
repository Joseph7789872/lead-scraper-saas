const STEPS = [
  {
    n: "01",
    title: "Describe your ideal lead",
    desc: "Enter a role, industry, location, and how many leads you want. Pick people or local businesses.",
  },
  {
    n: "02",
    title: "We scrape & verify",
    desc: "We source leads via Apify, then find and verify each email — falling back to blog mining if needed.",
  },
  {
    n: "03",
    title: "AI writes the first line",
    desc: "Every lead gets a personalized opener generated from your prompt and their company context.",
  },
  {
    n: "04",
    title: "Export & send",
    desc: "Download a ready-to-send CSV with personalizations, or push straight into Instantly.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="border-y border-border/60 bg-card">
      <div className="container py-20 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            How it works
          </h2>
          <p className="mt-4 text-muted-foreground">
            From search to send-ready in four steps.
          </p>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n}>
              <div className="text-3xl font-semibold text-lime-dark">{s.n}</div>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
