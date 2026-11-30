import { Quote as QuoteIcon, Wallet, ListTodo, MoonStar } from "lucide-react";
import GlassCard, { SectionTitle } from "@/components/GlassCard";
import FadeIn from "@/components/FadeIn";
import PrayerToggle from "@/components/PrayerToggle";
import { CURRENCY } from "@/lib/constants";
import { getPendingTaskCount, getRandomQuote, getTodayExpenseTotal, getTodayPrayers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [quote, spent, pending, prayers] = await Promise.all([
    getRandomQuote(), getTodayExpenseTotal(), getPendingTaskCount(), getTodayPrayers(),
  ]);
  const done = Object.values(prayers).filter(Boolean).length;

  return (
    <>
      <FadeIn>
        <GlassCard className="relative overflow-hidden">
          <QuoteIcon size={64} className="absolute -right-2 -top-2 rotate-12 text-violet-400/20 dark:text-cyan-300/10" />
          <SectionTitle>Daily Motivation</SectionTitle>
          <p className="relative text-lg font-semibold leading-snug">“{quote.text}”</p>
          {quote.author && <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">— {quote.author}</p>}
        </GlassCard>
      </FadeIn>

      <FadeIn delay={0.08} className="grid grid-cols-2 gap-4">
        <GlassCard>
          <span className="mb-3 grid h-10 w-10 place-items-center rounded-2xl bg-pink-500/15 text-pink-500 dark:bg-pink-400/10 dark:text-pink-300">
            <Wallet size={20} />
          </span>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Today’s Expenses</p>
          <p className="mt-0.5 text-xl font-extrabold">
            <span className="text-sm font-semibold opacity-60">{CURRENCY} </span>
            {spent.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </p>
        </GlassCard>
        <GlassCard>
          <span className="mb-3 grid h-10 w-10 place-items-center rounded-2xl bg-sky-500/15 text-sky-500 dark:bg-sky-400/10 dark:text-sky-300">
            <ListTodo size={20} />
          </span>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pending Tasks</p>
          <p className="mt-0.5 text-xl font-extrabold">{pending}</p>
        </GlassCard>
      </FadeIn>

      <FadeIn delay={0.16}>
        <GlassCard>
          <div className="mb-3 flex items-center justify-between">
            <SectionTitle icon={<MoonStar size={16} />}>Namaz Today</SectionTitle>
            <span className="-mt-3 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {done}/5
            </span>
          </div>
          <PrayerToggle initial={prayers} variant="row" />
        </GlassCard>
      </FadeIn>
    </>
  );
}
