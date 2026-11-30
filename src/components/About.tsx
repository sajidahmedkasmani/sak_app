import Reveal from "./Reveal";
import CountUp from "./CountUp";

export default function About({ profile, projects, skills }: { profile: any; projects: number; skills: number }) {
  const stats = [
    { to: 2, suffix: "K+", label: "People following along across platforms" },
    { to: 2, suffix: "", label: "Businesses built and running" },
    { to: projects, suffix: "", label: "Projects in web, data and ML" },
    { to: skills, suffix: "", label: "Tools and technologies" },
  ];

  return (
    <section id="about" className="px-6 py-24 md:py-36">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.1fr_1fr] gap-14 lg:gap-24 items-center">
        <Reveal>
          <h2 className="pf-display font-extrabold text-5xl md:text-7xl leading-[0.98]">
            Who is <span className="pf-accent">{profile.name}</span>?
          </h2>
          <p className="pf-muted text-lg md:text-xl leading-relaxed mt-8 max-w-xl">
            {profile.bio || "Write your story in the admin panel (Profile > About). A few honest lines about where you started, what you build, and what drives you."}
          </p>
        </Reveal>

        <dl className="grid grid-cols-2 gap-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className={`pf-lift rounded-3xl p-6 md:p-7 h-full ${i === 0 ? "pf-ink-bg" : "pf-surface border pf-line"}`}>
                <dt className={`pf-display font-extrabold text-5xl md:text-6xl ${i === 0 ? "pf-sand" : "pf-accent"}`}><CountUp to={s.to} suffix={s.suffix} /></dt>
                <dd className={`mt-3 text-sm md:text-base ${i === 0 ? "pf-dim" : "pf-muted"}`}>{s.label}</dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
