import { CalendarDays } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { englishDate, hijriDate } from "@/lib/dates";

export default function Header() {
  return (
    <header className="flex items-start justify-between gap-3 px-5 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <div className="min-w-0">
        <p className="text-gradient text-sm font-semibold tracking-wide">Assalam o Alaikum ✨</p>
        <h1 className="mt-0.5 flex items-center gap-1.5 text-[17px] font-bold leading-tight">
          <CalendarDays size={16} className="shrink-0 text-violet-500 dark:text-cyan-300" />
          <span className="truncate">{englishDate()}</span>
        </h1>
        <span className="glass mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          🌙 {hijriDate()}
        </span>
      </div>
      <ThemeToggle />
    </header>
  );
}
