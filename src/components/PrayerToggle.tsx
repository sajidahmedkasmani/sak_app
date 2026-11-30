"use client";

import { useOptimistic, useTransition } from "react";
import { Check, Sunrise, Sun, CloudSun, Sunset, MoonStar } from "lucide-react";
import { motion } from "framer-motion";
import { togglePrayer } from "@/app/actions";
import { PRAYERS, type PrayerKey, type PrayerState } from "@/lib/constants";

const ICONS = { fajr: Sunrise, dhuhr: Sun, asr: CloudSun, maghrib: Sunset, isha: MoonStar } as const;

export default function PrayerToggle({
  initial, variant = "row",
}: { initial: PrayerState; variant?: "row" | "large" }) {
  const [state, flip] = useOptimistic(initial, (s, key: PrayerKey) => ({ ...s, [key]: !s[key] }));
  const [, startTransition] = useTransition();

  const toggle = (key: PrayerKey) =>
    startTransition(async () => {
      flip(key); // instant UI feedback, then persist via Server Action
      await togglePrayer(key);
    });

  if (variant === "row") {
    return (
      <div className="flex justify-between gap-1">
        {PRAYERS.map(({ key, label }) => {
          const done = state[key];
          return (
            <motion.button
              key={key}
              whileTap={{ scale: 0.88 }}
              onClick={() => toggle(key)}
              aria-pressed={done}
              className="flex flex-1 flex-col items-center gap-1.5"
            >
              <span
                className={`grid h-11 w-11 place-items-center rounded-full border transition-all ${
                  done
                    ? "border-emerald-400 bg-emerald-500 text-white shadow-[0_0_16px_rgba(16,185,129,0.55)]"
                    : "border-slate-300/60 bg-slate-300/30 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-500"
                }`}
              >
                <Check size={20} strokeWidth={3} />
              </span>
              <span className={`text-[11px] font-medium ${done ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"}`}>
                {label}
              </span>
            </motion.button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {PRAYERS.map(({ key, label, arabic }) => {
        const done = state[key];
        const Icon = ICONS[key];
        return (
          <motion.button
            key={key}
            whileTap={{ scale: 0.97 }}
            onClick={() => toggle(key)}
            aria-pressed={done}
            className={`glass flex w-full items-center gap-4 rounded-3xl p-4 text-left transition-all ${
              done ? "!border-emerald-400/70 shadow-[0_0_24px_rgba(16,185,129,0.25)]" : ""
            }`}
          >
            <span
              className={`grid h-12 w-12 place-items-center rounded-2xl ${
                done ? "bg-emerald-500 text-white" : "bg-violet-500/15 text-violet-600 dark:bg-cyan-400/10 dark:text-cyan-300"
              }`}
            >
              <Icon size={22} />
            </span>
            <span className="flex-1">
              <span className="block text-lg font-bold leading-tight">{label}</span>
              <span className="text-sm text-slate-500 dark:text-slate-400" dir="rtl">{arabic}</span>
            </span>
            <span
              className={`grid h-9 w-9 place-items-center rounded-full border-2 transition-all ${
                done ? "border-emerald-400 bg-emerald-500 text-white" : "border-slate-300 text-transparent dark:border-white/20"
              }`}
            >
              <Check size={18} strokeWidth={3} />
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
