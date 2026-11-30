// All "today" logic runs in one configurable timezone so the server (often UTC)
// agrees with your wall clock. Set APP_TIMEZONE in .env (default: Asia/Karachi).
const TZ = process.env.APP_TIMEZONE || "Asia/Karachi";
// Hijri dates differ by region/moon sighting. Set HIJRI_OFFSET=-1, 0 or 1 to adjust.
const HIJRI_OFFSET = Number(process.env.HIJRI_OFFSET ?? 0) || 0;

export function todayStr(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date()); // YYYY-MM-DD
}

export function addDaysStr(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function monthStr(): string {
  return todayStr().slice(0, 7); // YYYY-MM
}

export function englishDate(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, weekday: "long", day: "numeric", month: "short", year: "numeric",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("weekday")}, ${get("day")} ${get("month")} ${get("year")}`;
}

export function hijriDate(): string {
  const shifted = new Date(Date.now() + HIJRI_OFFSET * 86_400_000);
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    timeZone: TZ, day: "numeric", month: "long", year: "numeric",
  }).formatToParts(shifted);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")} ${get("month")} ${get("year").replace(/\s*AH$/i, "")} AH`;
}

export function shortDate(ymd: string | null): string {
  if (!ymd) return "";
  const [y, m, d] = ymd.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, d)));
}

export function dayOfYear(): number {
  const [y, m, d] = todayStr().split("-").map(Number);
  return Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86_400_000);
}
