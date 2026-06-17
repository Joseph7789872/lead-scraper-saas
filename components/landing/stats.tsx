const STATS = [
  ["200M+", "B2B leads"],
  ["97%", "Email verification accuracy"],
  ["40M+", "Company profiles"],
  ["3B+", "Searches processed"],
];

export function Stats() {
  return (
    <section id="proof" className="border-y border-border/60 bg-card">
      <div className="container py-12">
        <p className="text-center text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Trusted by sales professionals to build pipeline faster
        </p>
        <div className="mt-8 grid grid-cols-2 gap-8 sm:grid-cols-4">
          {STATS.map(([n, label]) => (
            <div key={label} className="text-center">
              <div className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {n}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
