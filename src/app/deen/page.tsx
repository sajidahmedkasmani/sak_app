import { BookOpenText, MoonStar } from "lucide-react";
import GlassCard, { SectionTitle } from "@/components/GlassCard";
import FadeIn from "@/components/FadeIn";
import PrayerToggle from "@/components/PrayerToggle";
import { VERSES } from "@/lib/constants";
import { dayOfYear } from "@/lib/dates";
import { getTodayPrayers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DeenPage() {
  const prayers = await getTodayPrayers();
  const done = Object.values(prayers).filter(Boolean).length;
  const verse = VERSES[dayOfYear() % VERSES.length]; // one verse per day, rotating

  return (
    <>
      <FadeIn>
        <GlassCard>
          <div className="flex items-center justify-between">
            <div>
              <SectionTitle icon={<MoonStar size={16} />}>Namaz Tracker</SectionTitle>
              <p className="-mt-1 text-2xl font-extrabold">{done} of 5 <span className="text-base font-semibold text-slate-500 dark:text-slate-400">prayed</span></p>
            </div>
            <div className="relative h-16 w-16">
              <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.5" className="stroke-slate-300/60 dark:stroke-white/10" />
                <circle
                  cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.5" strokeLinecap="round"
                  className="stroke-emerald-500 transition-all duration-500"
                  strokeDasharray={`${(done / 5) * 97.4} 97.4`}
                />
              </svg>
              <span className="absolute inset-0 grid place-items-center text-sm font-bold">{Math.round((done / 5) * 100)}%</span>
            </div>
          </div>
        </GlassCard>
      </FadeIn>

      <FadeIn delay={0.08}>
        <PrayerToggle initial={prayers} variant="large" />
      </FadeIn>

      <FadeIn delay={0.16}>
        <GlassCard className="text-center">
          <SectionTitle icon={<BookOpenText size={16} />}>Verse of the Day</SectionTitle>
          <p dir="rtl" lang="ar" className="text-gradient py-2 text-3xl font-bold leading-[1.9]">{verse.ar}</p>
          <p className="mt-1 text-base font-medium">{verse.en}</p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{verse.ref}</p>
        </GlassCard>
      </FadeIn>
    </>
  );
}
