import { ArrowDown } from "lucide-react";
import { getSocials } from "@/lib/socials";
import SocialIcon from "@/lib/SocialIcon";
import RoleRotator from "./RoleRotator";

export default function Hero({ profile, skills }: { profile: any; skills: any[] }) {
  const name: string = profile.name || "";
  const socials = getSocials(profile, ["instagram", "youtube", "linkedin", "github"]);
  const tech = skills.length ? skills.map((s) => s.name) : ["Next.js", "Python", "Machine Learning", "Agentic AI", "MySQL", "Marketing"];
  const loop = [...tech, ...tech];

  return (
    <section id="top" className="pf-ink-bg pf-grain relative overflow-hidden pt-32 md:pt-40">
      {/* soft background light */}
      <div aria-hidden="true" className="pf-drift absolute -top-32 -right-24 w-[34rem] h-[34rem] rounded-full bg-[color:var(--accent)] opacity-25 blur-[120px]" />
      <div aria-hidden="true" className="pf-drift absolute bottom-10 -left-40 w-[26rem] h-[26rem] rounded-full bg-[color:var(--sand)] opacity-10 blur-[110px]" style={{ animationDelay: "-9s" }} />

      <div className="relative max-w-6xl mx-auto px-6 grid lg:grid-cols-[1.25fr_1fr] gap-10 lg:gap-16 items-end">
        <div className="pb-10 lg:pb-24">
          <p className="pf-rise text-lg md:text-xl pf-dim" style={{ ["--d" as any]: "0s" }}>Hi, I&apos;m</p>
          <h1 className="pf-display pf-rise font-extrabold text-6xl sm:text-7xl xl:text-[6.5rem] leading-[0.92] mt-2" style={{ ["--d" as any]: ".08s" }}>
            {name}
          </h1>
          <p className="pf-display pf-rise font-semibold text-2xl md:text-4xl mt-6" style={{ ["--d" as any]: ".2s" }}>
            <RoleRotator />
          </p>
          <p className="pf-rise pf-dim text-lg md:text-xl leading-relaxed mt-6 max-w-xl" style={{ ["--d" as any]: ".3s" }}>
            {profile.tagline || "I build web products, train ML models, create AI agents, and run two businesses while sharing the journey online."}
          </p>

          <div className="pf-rise flex flex-wrap items-center gap-3 mt-10" style={{ ["--d" as any]: ".4s" }}>
            <a href="#projects" className="pf-btn pf-accent-bg text-white font-semibold px-7 py-3.5 rounded-full inline-flex items-center gap-2 hover:shadow-[0_10px_30px_-8px_var(--accent)]">
              See my work <ArrowDown size={18} />
            </a>
            <a href="#contact" className="pf-btn font-semibold px-7 py-3.5 rounded-full border border-white/25 hover:bg-white/10">Get in touch</a>
            <ul className="flex items-center gap-2 ml-1">
              {socials.map((s) => (
                <li key={s.key}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="pf-btn w-11 h-11 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10">
                    <SocialIcon name={s.key} size={18} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Portrait in an arch */}
        <div className="pf-rise relative mx-auto w-full max-w-sm lg:max-w-none" style={{ ["--d" as any]: ".15s" }}>
          <div aria-hidden="true" className="absolute inset-x-6 top-6 bottom-0 rounded-t-[999px] border border-white/15" />
          <div className="relative aspect-[4/5] rounded-t-[999px] overflow-hidden bg-gradient-to-b from-[#2a44c9] via-[#2037a8] to-[#16256f]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.image || "/profile.webp"} alt={name} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover object-bottom" />
          </div>
          <div className="pf-float absolute left-0 sm:-left-6 top-[38%] rounded-2xl bg-white text-[color:var(--ink)] px-4 py-3 shadow-xl" style={{ ["--d" as any]: "0s" }}>
            <p className="pf-display font-extrabold text-2xl leading-none">2K+</p>
            <p className="text-xs pf-muted mt-1">community online</p>
          </div>
          <div className="pf-float absolute right-0 sm:-right-4 top-[62%] rounded-2xl bg-white text-[color:var(--ink)] px-4 py-3 shadow-xl" style={{ ["--d" as any]: "-3s" }}>
            <p className="pf-display font-extrabold text-2xl leading-none">2</p>
            <p className="text-xs pf-muted mt-1">businesses running</p>
          </div>
        </div>
      </div>

      {/* Tech marquee */}
      <div className="pf-marquee-wrap relative border-t pf-line-dark overflow-hidden py-5" aria-hidden="true">
        <ul className="pf-marquee flex gap-10 whitespace-nowrap">
          {loop.map((t, i) => (
            <li key={i} className="pf-display font-semibold text-xl pf-dim flex items-center gap-10">{t}<span className="pf-sand">✦</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
