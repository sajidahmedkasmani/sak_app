import { Plus, Trash2, Receipt, TrendingUp } from "lucide-react";
import GlassCard, { SectionTitle } from "@/components/GlassCard";
import FadeIn from "@/components/FadeIn";
import ResettableForm from "@/components/ResettableForm";
import SubmitButton from "@/components/SubmitButton";
import { addExpense, deleteExpense } from "@/app/actions";
import { CURRENCY, EXPENSE_CATEGORIES, type ExpenseCategory } from "@/lib/constants";
import { shortDate } from "@/lib/dates";
import { getMonthTotals, getRecentExpenses } from "@/lib/queries";

export const dynamic = "force-dynamic";

const money = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

const CAT_STYLE: Record<ExpenseCategory, { chip: string; bar: string }> = {
  Business: { chip: "bg-violet-500/15 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300", bar: "bg-violet-500" },
  Personal: { chip: "bg-pink-500/15 text-pink-600 dark:bg-pink-400/15 dark:text-pink-300", bar: "bg-pink-500" },
  Studies: { chip: "bg-sky-500/15 text-sky-600 dark:bg-sky-400/15 dark:text-sky-300", bar: "bg-sky-500" },
};

export default async function FinancePage() {
  const [totals, expenses] = await Promise.all([getMonthTotals(), getRecentExpenses()]);

  return (
    <>
      <FadeIn>
        <GlassCard>
          <SectionTitle icon={<TrendingUp size={16} />}>This Month</SectionTitle>
          <p className="text-3xl font-extrabold">
            <span className="text-base font-semibold opacity-60">{CURRENCY} </span>{money(totals.total)}
          </p>
          <div className="mt-4 space-y-3">
            {EXPENSE_CATEGORIES.map((c) => {
              const pct = totals.total ? (totals[c] / totals.total) * 100 : 0;
              return (
                <div key={c}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{c}</span>
                    <span className="text-slate-500 dark:text-slate-400">{CURRENCY} {money(totals[c])}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-300/40 dark:bg-white/10">
                    <div className={`h-full rounded-full ${CAT_STYLE[c].bar}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </FadeIn>

      <FadeIn delay={0.08}>
        <GlassCard>
          <SectionTitle icon={<Plus size={16} />}>Add Expense</SectionTitle>
          <ResettableForm action={addExpense} className="space-y-3">
            <input name="title" required maxLength={255} placeholder="What did you spend on?" className="glass-input" />
            <input name="amount" type="number" required min="0.01" step="0.01" inputMode="decimal" placeholder={`Amount (${CURRENCY})`} className="glass-input" />
            <div className="flex gap-2">
              {EXPENSE_CATEGORIES.map((c, i) => (
                <label key={c} className="flex-1 cursor-pointer">
                  <input type="radio" name="category" value={c} defaultChecked={i === 1} className="peer sr-only" />
                  <span className="glass block rounded-xl py-2 text-center text-sm font-medium text-slate-600 transition-all peer-checked:!border-transparent peer-checked:bg-violet-500 peer-checked:text-white peer-checked:shadow-[0_0_16px_rgba(139,92,246,0.5)] dark:text-slate-300">
                    {c}
                  </span>
                </label>
              ))}
            </div>
            <SubmitButton className="btn-accent w-full py-3 text-sm disabled:opacity-60">Add Expense</SubmitButton>
          </ResettableForm>
        </GlassCard>
      </FadeIn>

      <FadeIn delay={0.16}>
        <GlassCard>
          <SectionTitle icon={<Receipt size={16} />}>Recent</SectionTitle>
          {expenses.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">No expenses yet. Add your first one ↑</p>
          ) : (
            <ul className="scroll-hide max-h-96 space-y-2 overflow-y-auto">
              {expenses.map((e) => (
                <li key={e.id} className="flex items-center gap-3 rounded-2xl bg-white/40 p-3 dark:bg-white/5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{e.title}</p>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className={`rounded-full px-2 py-0.5 font-medium ${CAT_STYLE[e.category].chip}`}>{e.category}</span>
                      {shortDate(e.date)}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold">{CURRENCY} {money(e.amount)}</span>
                  <form action={deleteExpense.bind(null, e.id)}>
                    <SubmitButton label={`Delete ${e.title}`} className="grid h-9 w-9 place-items-center rounded-xl text-rose-500 transition-colors hover:bg-rose-500/15 active:scale-90 disabled:opacity-40">
                      <Trash2 size={17} />
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </FadeIn>
    </>
  );
}
