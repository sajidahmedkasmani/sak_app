"use client";
import { useActionState } from "react";
import { ArrowUp } from "lucide-react";
import { getSocials } from "@/lib/socials";
import SocialIcon from "@/lib/SocialIcon";
import { sendMessage, type ContactState } from "@/app/actions";
import Reveal from "./Reveal";

const field = "w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[color:var(--sand)] transition-colors";

export default function Footer({ profile }: { profile: any }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, null);
  const socials = getSocials(profile);

  return (
    <footer id="contact" className="pf-ink-bg pf-grain relative overflow-hidden pt-24 md:pt-36">
      <div aria-hidden="true" className="pf-drift absolute -bottom-40 -right-20 w-[30rem] h-[30rem] rounded-full bg-[color:var(--accent)] opacity-20 blur-[120px]" />
      <div className="relative max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-16 lg:gap-24">
        <Reveal>
          <h2 className="pf-display font-extrabold text-5xl md:text-7xl leading-[0.98]">Let&apos;s build something <span className="pf-sand">together.</span></h2>
          <p className="pf-dim text-lg mt-6 max-w-md">A project, a collab, a sponsorship or just a hello. Send a message and I&apos;ll get back to you.</p>
          {profile.email && <a href={`mailto:${profile.email}`} className="inline-block mt-8 pf-display font-semibold text-xl md:text-2xl underline underline-offset-8 decoration-white/25 hover:decoration-[color:var(--sand)] break-all">{profile.email}</a>}
          {profile.location && <p className="pf-dim mt-3">Based in {profile.location}</p>}

          <ul className="flex flex-wrap gap-3 mt-10">
            {socials.map((s) => (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label} className="pf-btn w-12 h-12 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-white hover:text-[color:var(--ink)]">
                  <SocialIcon name={s.key} size={20} />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1}>
          {state?.ok ? (
            <div role="status" className="rounded-3xl border border-white/15 bg-white/5 p-10 text-center">
              <p className="pf-display font-bold text-3xl">Thank you!</p>
              <p className="pf-dim mt-3">Your message is in. I&apos;ll reply soon.</p>
            </div>
          ) : (
            <form action={action} className="space-y-4">
              <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <label className="block"><span className="sr-only">Your name</span><input name="name" required maxLength={120} placeholder="Your name" className={field} /></label>
              <label className="block"><span className="sr-only">Your email</span><input name="email" type="email" required maxLength={160} placeholder="Your email" className={field} /></label>
              <label className="block"><span className="sr-only">Your message</span><textarea name="message" required rows={5} maxLength={3000} placeholder="What would you like to build or discuss?" className={`${field} resize-none`} /></label>
              {state?.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
              <button disabled={pending} className="pf-btn w-full bg-white text-[color:var(--ink)] font-semibold py-4 rounded-2xl disabled:opacity-60">{pending ? "Sending..." : "Send message"}</button>
            </form>
          )}
        </Reveal>
      </div>

      <div className="relative max-w-6xl mx-auto px-6 mt-24 py-8 border-t pf-line-dark flex items-center justify-between text-sm pf-dim">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <a href="#top" className="inline-flex items-center gap-2 hover:text-white transition-colors">Back to top <ArrowUp size={16} /></a>
      </div>
    </footer>
  );
}
