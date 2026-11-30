"use client";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { name: "About", href: "#about" },
  { name: "Journey", href: "#journey" },
  { name: "Projects", href: "#projects" },
  { name: "Ventures", href: "#ventures" },
  { name: "Gallery", href: "#gallery" },
];

export default function Navbar({ name }: { name?: string }) {
  const [open, setOpen] = useState(false);
  // const first = (name || "Portfolio").split(" ")[0];
  const first = "Sajid Ahmed";

  return (
    <header className="fixed top-4 inset-x-0 z-50 px-4 flex justify-center">
      <nav aria-label="Main" className="w-full max-w-3xl rounded-full bg-[color:var(--ink)]/85 backdrop-blur-xl border border-white/10 text-white shadow-[0_10px_40px_-12px_rgba(0,0,0,0.5)]">
        <div className="flex items-center justify-between pl-6 pr-2 h-14">
          <a href="#top" className="pf-display font-bold text-lg">{first}<span className="pf-sand">.</span></a>

          <div className="hidden md:flex items-center gap-7">
            {links.map((l) => (
              <a key={l.name} href={l.href} className="text-sm font-medium text-white/70 hover:text-white transition-colors">{l.name}</a>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <a href="#contact" className="pf-btn bg-white text-[color:var(--ink)] text-sm font-semibold px-5 py-2.5 rounded-full">Let&apos;s talk</a>
            <button className="md:hidden p-2.5" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden px-6 pb-4 pt-1 flex flex-col border-t border-white/10">
            {links.map((l) => (
              <a key={l.name} href={l.href} onClick={() => setOpen(false)} className="py-3 text-lg font-medium text-white/80 border-b border-white/10 last:border-0">{l.name}</a>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}
