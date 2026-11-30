import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "admin_session";
const TTL_SECONDS = 60 * 60 * 24 * 7;

// .env mein ADMIN_PASSWORD zaroori hai. ADMIN_SECRET optional hai (session sign karne ke liye lamba random string).
const secret = () => {
  const s = process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("ADMIN_PASSWORD .env mein set karein");
  return s;
};
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");
const safeEqual = (a: string, b: string) => {
  const A = Buffer.from(a), B = Buffer.from(b);
  return A.length === B.length && timingSafeEqual(A, B);
};

export function checkPassword(input: string) {
  const real = process.env.ADMIN_PASSWORD;
  return !!real && safeEqual(sign(input), sign(real));
}

export async function startSession() {
  const exp = String(Date.now() + TTL_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: TTL_SECONDS,
    path: "/",
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAuthed() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sign(exp), sig);
}

export async function requireAuth() {
  if (!(await isAuthed())) redirect("/admin/login");
}
