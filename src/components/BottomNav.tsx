"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MoonStar, Wallet, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";

const ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/deen", label: "Deen", icon: MoonStar },
  { href: "/finance", label: "Finance", icon: Wallet },
  { href: "/study", label: "Study", icon: GraduationCap },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="glass relative flex items-center justify-around rounded-3xl p-1.5">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-medium transition-colors ${
                active ? "text-white" : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="btn-accent absolute inset-0 rounded-2xl"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <Icon size={20} className="relative" />
              <span className="relative">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
