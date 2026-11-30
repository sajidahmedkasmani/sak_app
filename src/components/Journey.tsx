import Reveal from "./Reveal";

function Stepper({ items }: { items: any[] }) {
  return (
    <ol style={{ ["--n" as any]: items.length }} className="ml-1.5 md:ml-0 border-l md:border-l-0 md:border-t pf-line md:grid md:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]">
      {items.map((it, i) => (
        <li key={it.id} className="relative pl-7 md:pl-0 md:pr-8 pb-9 md:pb-0 md:pt-8 last:pb-0">
          <span aria-hidden="true" style={{ boxShadow: "0 0 0 5px var(--surface)" }}
            className={`absolute -left-[7px] top-1.5 md:left-0 md:-top-[7px] w-3.5 h-3.5 rounded-full ${i === items.length - 1 ? "pf-accent-bg" : "bg-[color:var(--ink)]"}`} />
          {it.period && <p className="text-sm font-semibold pf-accent">{it.period}</p>}
          <h4 className="pf-display font-bold text-xl md:text-2xl mt-1">{it.title}</h4>
          <p className="pf-muted mt-1">{it.detail}</p>
        </li>
      ))}
    </ol>
  );
}

export default function Journey({ education, skills }: { education: any[]; skills: any[] }) {
  const edu = education.filter((e) => e.type !== "course");
  const courses = education.filter((e) => e.type === "course");
  const groups = skills.reduce<Record<string, any[]>>((a, s) => { (a[s.category || "Tools"] ||= []).push(s); return a; }, {});

  return (
    <section id="journey" className="pf-surface px-6 py-24 md:py-36 border-y pf-line">
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <h2 className="pf-display font-extrabold text-5xl md:text-7xl leading-[0.98] max-w-3xl">How I learned, and what I use.</h2>
        </Reveal>

        <div className="mt-16 grid gap-16 md:gap-20">
          {edu.length > 0 && (
            <Reveal><h3 className="text-sm font-semibold uppercase tracking-widest pf-muted mb-8">Education</h3><Stepper items={edu} /></Reveal>
          )}
          {courses.length > 0 && (
            <Reveal><h3 className="text-sm font-semibold uppercase tracking-widest pf-muted mb-8">Courses &amp; training</h3><Stepper items={courses} /></Reveal>
          )}
        </div>

        {skills.length > 0 && (
          <div className="mt-24">
            <Reveal><h3 className="pf-display font-bold text-3xl md:text-4xl">Skills</h3></Reveal>
            <div className="mt-8 grid md:grid-cols-2 gap-4">
              {Object.entries(groups).map(([cat, items], i) => (
                <Reveal key={cat} delay={(i % 2) * 0.08}>
                  <div className="pf-paper rounded-3xl p-6 md:p-8 h-full">
                    <p className="font-semibold">{cat}</p>
                    <ul className="flex flex-wrap gap-2 mt-4">
                      {items.map((s) => (
                        <li key={s.id} className="pf-surface border pf-line rounded-full px-4 py-1.5 text-[15px] font-medium transition-colors hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]">{s.name}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
