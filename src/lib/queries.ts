import type { RowDataPacket } from "mysql2";
import { pool } from "./db";
import { monthStr, todayStr } from "./dates";
import type { ExpenseCategory, PrayerState, TopicStatus } from "./constants";

// Never let a DB hiccup crash a page: log and fall back.
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error("[db]", err);
    return fallback;
  }
}

export const EMPTY_PRAYERS: PrayerState = { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false };

export async function getTodayPrayers(): Promise<PrayerState> {
  return safe(async () => {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM app_Prayers WHERE date = ? LIMIT 1", [todayStr()]);
    const r = rows[0];
    if (!r) return EMPTY_PRAYERS;
    return { fajr: !!r.fajr, dhuhr: !!r.dhuhr, asr: !!r.asr, maghrib: !!r.maghrib, isha: !!r.isha };
  }, EMPTY_PRAYERS);
}

export type Quote = { text: string; author: string | null };
const FALLBACK_QUOTE: Quote = { text: "Small steps every day beat big plans someday.", author: "Life OS" };

export async function getRandomQuote(): Promise<Quote> {
  return safe(async () => {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT text, author FROM app_Quotes ORDER BY RAND() LIMIT 1");
    return rows[0] ? { text: rows[0].text, author: rows[0].author } : FALLBACK_QUOTE;
  }, FALLBACK_QUOTE);
}

export async function getTodayExpenseTotal(): Promise<number> {
  return safe(async () => {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT COALESCE(SUM(amount),0) AS total FROM app_Expenses WHERE date = ?", [todayStr()]);
    return Number(rows[0]?.total ?? 0);
  }, 0);
}

export async function getPendingTaskCount(): Promise<number> {
  return safe(async () => {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS c FROM app_Tasks WHERE status = 0");
    return Number(rows[0]?.c ?? 0);
  }, 0);
}

export type Expense = { id: number; title: string; amount: number; category: ExpenseCategory; date: string };

export async function getRecentExpenses(limit = 30): Promise<Expense[]> {
  return safe(async () => {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, title, amount, category, date FROM app_Expenses ORDER BY date DESC, id DESC LIMIT ?", [limit]);
    return rows.map((r) => ({ id: r.id, title: r.title, amount: Number(r.amount), category: r.category, date: r.date }));
  }, []);
}

export type MonthTotals = Record<ExpenseCategory | "total", number>;

export async function getMonthTotals(): Promise<MonthTotals> {
  const empty: MonthTotals = { Business: 0, Personal: 0, Studies: 0, total: 0 };
  return safe(async () => {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT category, SUM(amount) AS total FROM app_Expenses WHERE DATE_FORMAT(date, '%Y-%m') = ? GROUP BY category",
      [monthStr()]);
    const out = { ...empty };
    for (const r of rows) {
      out[r.category as ExpenseCategory] = Number(r.total);
      out.total += Number(r.total);
    }
    return out;
  }, empty);
}

export type StudyTopic = { id: number; subject: string; topic: string; status: TopicStatus; next_revision_date: string | null };

export async function getStudyTopics(): Promise<StudyTopic[]> {
  return safe(async () => {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, subject, topic, status, next_revision_date FROM app_StudyTopics
       ORDER BY subject ASC, (next_revision_date IS NULL), next_revision_date ASC, id ASC`);
    return rows as unknown as StudyTopic[];
  }, []);
}
