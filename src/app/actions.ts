"use server";

import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { todayStr } from "@/lib/dates";
import {
  EXPENSE_CATEGORIES, PRAYERS, TOPIC_STATUSES,
  type ExpenseCategory, type PrayerKey, type TopicStatus,
} from "@/lib/constants";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const text = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

/* ---------- Prayers ---------- */
export async function togglePrayer(prayer: PrayerKey) {
  // Column name is interpolated, so it MUST come from the whitelist.
  if (!PRAYERS.some((p) => p.key === prayer)) return;
  await pool.query(
    `INSERT INTO app_Prayers (date, ${prayer}) VALUES (?, 1)
     ON DUPLICATE KEY UPDATE ${prayer} = 1 - ${prayer}`,
    [todayStr()],
  );
  revalidatePath("/");
  revalidatePath("/deen");
}

/* ---------- Expenses ---------- */
export async function addExpense(formData: FormData) {
  const title = text(formData.get("title"), 255);
  const amount = Number(formData.get("amount"));
  const category = String(formData.get("category")) as ExpenseCategory;
  if (!title || !Number.isFinite(amount) || amount <= 0 || amount > 1e9) return;
  if (!EXPENSE_CATEGORIES.includes(category)) return;
  await pool.query("INSERT INTO app_Expenses (title, amount, category, date) VALUES (?, ?, ?, ?)",
    [title, amount.toFixed(2), category, todayStr()]);
  revalidatePath("/");
  revalidatePath("/finance");
}

export async function deleteExpense(id: number) {
  await pool.query("DELETE FROM app_Expenses WHERE id = ?", [Number(id)]);
  revalidatePath("/");
  revalidatePath("/finance");
}

/* ---------- Study ---------- */
export async function addTopic(formData: FormData) {
  const subject = text(formData.get("subject"), 150);
  const topic = text(formData.get("topic"), 255);
  const rawDate = text(formData.get("next_revision_date"), 10);
  if (!subject || !topic) return;
  await pool.query(
    "INSERT INTO app_StudyTopics (subject, topic, status, next_revision_date) VALUES (?, ?, 'Pending', ?)",
    [subject, topic, DATE_RE.test(rawDate) ? rawDate : null]);
  revalidatePath("/study");
}

export async function setTopicStatus(id: number, status: TopicStatus) {
  if (!TOPIC_STATUSES.includes(status)) return;
  await pool.query("UPDATE app_StudyTopics SET status = ? WHERE id = ?", [status, Number(id)]);
  revalidatePath("/study");
}

export async function deleteTopic(id: number) {
  await pool.query("DELETE FROM app_StudyTopics WHERE id = ?", [Number(id)]);
  revalidatePath("/study");
}
