"use client";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import SocialIcon from "@/lib/SocialIcon";

const TABS = [
  { id: "web", label: "Web & apps" },
  { id: "ml", label: "Data science & ML" },
];

export default function Projects({ projects }: { projects: any[] }) {
  const [tab, setTab] = useState("web");
  const list = projects.filter((p) => (p.category || "web") === tab);

  return (
    <section id="projects" className="pf-ink2-bg pf-grain relative px-6 py-24 md:py-36">
      <div className="relative max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <h2 className="pf-display font-extrabold text-5xl md:text-7xl leading-[0.98] max-w-2xl">Things I&apos;ve built.</h2>
          <div role="tablist" aria-label="Project type" className="inline-flex p-1.5 rounded-full border pf-line-dark bg-white/5 self-start md:self-auto">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${tab === t.id ? "bg-white text-[color:var(--ink)]" : "pf-dim hover:text-white"}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <ul key={tab} className="mt-14 grid md:grid-cols-2 gap-5">
          {list.length === 0 && <li className="pf-dim md:col-span-2">Projects in this category are coming soon.</li>}
          {list.map((p, i) => {
            const tech: string[] = (p.tech || "").split(",").map((t: string) => t.trim()).filter(Boolean);
            return (
              <li key={p.id} className="pf-rise pf-lift group rounded-3xl border pf-line-dark bg-white/[0.04] hover:border-white/30 hover:bg-white/[0.07] p-7 md:p-9 flex flex-col" style={{ ["--d" as any]: `${i * 0.07}s` }}>
                <div className="flex items-center justify-between">
                  <span className="pf-display font-bold text-lg pf-sand">{String(i + 1).padStart(2, "0")}</span>
                  {p.featured ? <span className="text-xs font-semibold rounded-full bg-[color:var(--sand)] text-[color:var(--ink)] px-3 py-1">Featured</span> : null}
                </div>
                <h3 className="pf-display font-bold text-2xl md:text-3xl mt-6">{p.title}</h3>
                <p className="pf-dim leading-relaxed mt-3">{p.description}</p>
                {tech.length > 0 && (
                  <ul className="flex flex-wrap gap-2 mt-6">
                    {tech.map((t) => <li key={t} className="text-xs font-medium rounded-full border pf-line-dark px-3 py-1 text-white/80">{t}</li>)}
                  </ul>
                )}
                {(p.live || p.github) && (
                  <div className="flex items-center gap-5 mt-8 pt-6 border-t pf-line-dark mt-auto">
                    {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="font-semibold inline-flex items-center gap-1.5 hover:text-[color:var(--sand)] transition-colors">View live <ArrowUpRight size={18} /></a>}
                    {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className="pf-dim hover:text-white inline-flex items-center gap-2 transition-colors"><SocialIcon name="github" size={16} /> Code</a>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
