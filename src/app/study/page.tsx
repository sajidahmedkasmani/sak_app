import { BookPlus, CalendarClock, Trash2, Layers } from "lucide-react";
import GlassCard, { SectionTitle } from "@/components/GlassCard";
import FadeIn from "@/components/FadeIn";
import ResettableForm from "@/components/ResettableForm";
import SubmitButton from "@/components/SubmitButton";
import { addTopic, deleteTopic, setTopicStatus } from "@/app/actions";
import { TOPIC_STATUSES, type TopicStatus } from "@/lib/constants";
import { addDaysStr, shortDate, todayStr } from "@/lib/dates";
import { getStudyTopics, type StudyTopic } from "@/lib/queries";

export const dynamic = "force-dynamic";

const ACTIVE: Record<TopicStatus, string> = {
  Pending: "bg-amber-500 text-white shadow-[0_0_14px_rgba(245,158,11,0.5)]",
  Revised: "bg-sky-500 text-white shadow-[0_0_14px_rgba(14,165,233,0.5)]",
  Mastered: "bg-emerald-500 text-white shadow-[0_0_14px_rgba(16,185,129,0.5)]",
};

export default async function StudyPage() {
  const topics = await getStudyTopics();
  const today = todayStr();

  const bySubject = new Map<string, StudyTopic[]>();
  for (const t of topics) bySubject.set(t.subject, [...(bySubject.get(t.subject) ?? []), t]);

  const mastered = topics.filter((t) => t.status === "Mastered").length;

  return (
    <>
      <FadeIn>
        <GlassCard>
          <SectionTitle icon={<Layers size={16} />}>Progress</SectionTitle>
          <div className="flex items-end justify-between">
            <p className="text-2xl font-extrabold">{mastered}<span className="text-base font-semibold text-slate-500 dark:text-slate-400"> / {topics.length} mastered</span></p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{bySubject.size} subject{bySubject.size === 1 ? "" : "s"}</p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-300/40 dark:bg-white/10">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${topics.length ? (mastered / topics.length) * 100 : 0}%` }} />
          </div>
        </GlassCard>
      </FadeIn>

      <FadeIn delay={0.08}>
        <GlassCard>
          <SectionTitle icon={<BookPlus size={16} />}>Add Topic</SectionTitle>
          <ResettableForm action={addTopic} className="space-y-3">
            <input name="subject" required maxLength={150} placeholder="Subject (e.g. Physics)" className="glass-input" />
            <input name="topic" required maxLength={255} placeholder="Topic (e.g. Electromagnetic induction)" className="glass-input" />
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Next revision date</span>
              <input name="next_revision_date" type="date" defaultValue={addDaysStr(today, 1)} className="glass-input" />
            </label>
            <SubmitButton className="btn-accent w-full py-3 text-sm disabled:opacity-60">Add Topic</SubmitButton>
          </ResettableForm>
        </GlassCard>
      </FadeIn>

      {topics.length === 0 && (
        <FadeIn delay={0.16}>
          <GlassCard><p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">No topics yet. Add your first one ↑</p></GlassCard>
        </FadeIn>
      )}

      {[...bySubject.entries()].map(([subject, list], i) => (
        <FadeIn key={subject} delay={0.16 + i * 0.05}>
          <GlassCard>
            <SectionTitle>{subject}</SectionTitle>
            <ul className="space-y-3">
              {list.map((t) => {
                const overdue = t.status !== "Mastered" && !!t.next_revision_date && t.next_revision_date <= today;
                return (
                  <li key={t.id} className="rounded-2xl bg-white/40 p-3 dark:bg-white/5">
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold leading-snug">{t.topic}</p>
                        {t.next_revision_date && (
                          <p className={`mt-1 flex items-center gap-1 text-xs ${overdue ? "font-semibold text-rose-500" : "text-slate-500 dark:text-slate-400"}`}>
                            <CalendarClock size={13} />
                            {overdue ? "Revision due " : "Revise "}{shortDate(t.next_revision_date)}
                          </p>
                        )}
                      </div>
                      <form action={deleteTopic.bind(null, t.id)}>
                        <SubmitButton label={`Delete ${t.topic}`} className="grid h-8 w-8 place-items-center rounded-lg text-rose-500 hover:bg-rose-500/15 disabled:opacity-40">
                          <Trash2 size={15} />
                        </SubmitButton>
                      </form>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-1.5">
                      {TOPIC_STATUSES.map((s) => (
                        <form key={s} action={setTopicStatus.bind(null, t.id, s)}>
                          <SubmitButton
                            className={`w-full rounded-xl py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                              t.status === s ? ACTIVE[s] : "bg-slate-300/30 text-slate-500 dark:bg-white/5 dark:text-slate-400"
                            }`}
                          >
                            {s}
                          </SubmitButton>
                        </form>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </GlassCard>
        </FadeIn>
      ))}
    </>
  );
}
