"use server";

import { pool } from "@/lib/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { PLATFORMS } from "@/lib/socials";
import { checkPassword, startSession, endSession, requireAuth } from "@/lib/auth";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => Number.parseInt(String(f.get(k) ?? "0"), 10) || 0;
const link = (v: string) => (!v ? null : /^https?:\/\//i.test(v) ? v : `https://${v}`);

function done(tab: string): never {
  revalidatePath("/");
  revalidatePath("/admin");
  redirect(`/admin?tab=${tab}&saved=1`);
}

/* ---------- AUTH ---------- */
export async function login(formData: FormData) {
  if (checkPassword(str(formData, "password"))) {
    await startSession();
    redirect("/admin");
  }
  await new Promise((r) => setTimeout(r, 800));
  redirect("/admin/login?error=1");
}
export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/* ---------- PROFILE + SOCIALS ---------- */
export async function updateProfile(f: FormData) {
  await requireAuth();
  await pool.query(
    "UPDATE Profile SET name=?, role=?, tagline=?, bio=?, email=?, location=?, image=? WHERE id=1",
    [str(f, "name"), str(f, "role"), str(f, "tagline"), str(f, "bio"), str(f, "email"), str(f, "location"), str(f, "image") || null]
  );
  done("profile");
}
export async function updateSocials(f: FormData) {
  await requireAuth();
  const cols = PLATFORMS.map((p) => `\`${p.key}\`=?`).join(", "); // keys constant list se
  await pool.query(`UPDATE Profile SET ${cols} WHERE id=1`, PLATFORMS.map((p) => link(str(f, p.key))));
  done("social");
}

/* ---------- BUSINESS ---------- */
export async function updateBusiness(f: FormData) {
  await requireAuth();
  await pool.query("UPDATE Business SET name=?, tagline=?, url=?, feed_url=? WHERE id=?", [str(f, "name"), str(f, "tagline"), link(str(f, "url")), link(str(f, "feed_url")), num(f, "id")]);
  done("businesses");
}

/* ---------- GENERIC ADD / EDIT / DELETE (whitelisted tables) ---------- */
type Cfg = { tab: string; cols: string[]; ints?: string[]; urls?: string[]; bools?: string[] };
const TABLES: Record<string, Cfg> = {
  Education: { tab: "education", cols: ["type", "title", "detail", "period", "order"], ints: ["order"] },
  Skill: { tab: "skills", cols: ["category", "name", "order"], ints: ["order"] },
  Project: { tab: "projects", cols: ["title", "category", "tech", "live", "github", "description", "featured", "order"], ints: ["order"], urls: ["live", "github"], bools: ["featured"] },
  Product: { tab: "businesses", cols: ["business_id", "name", "price", "image", "url", "order"], ints: ["order", "business_id"], urls: ["url"] },
  Gallery: { tab: "gallery", cols: ["type", "src", "caption", "order"], ints: ["order"] },
};
const cfgFor = (t: string) => { if (!Object.prototype.hasOwnProperty.call(TABLES, t)) throw new Error("Unknown table"); return TABLES[t]; };

export async function saveItem(f: FormData) {
  await requireAuth();
  const table = str(f, "_table");
  const c = cfgFor(table);
  const vals = c.cols.map((k) => c.ints?.includes(k) ? num(f, k) : c.bools?.includes(k) ? (f.get(k) ? 1 : 0) : c.urls?.includes(k) ? link(str(f, k)) : str(f, k));
  const id = num(f, "id");
  if (id) {
    await pool.query(`UPDATE \`${table}\` SET ${c.cols.map((k) => `\`${k}\`=?`).join(", ")} WHERE id=?`, [...vals, id]);
  } else {
    await pool.query(`INSERT INTO \`${table}\` (${c.cols.map((k) => `\`${k}\``).join(", ")}) VALUES (${c.cols.map(() => "?").join(", ")})`, vals);
  }
  done(c.tab);
}

export async function deleteItem(f: FormData) {
  await requireAuth();
  const table = str(f, "_table");
  if (table === "Message") {
    await pool.query("DELETE FROM Message WHERE id=?", [num(f, "id")]);
    done("messages");
  }
  const c = cfgFor(table);
  await pool.query(`DELETE FROM \`${table}\` WHERE id=?`, [num(f, "id")]);
  done(c.tab);
}


/* ---------- CONTACT FORM (FOR FOOTER) ---------- */
export type ContactState = {
  success: boolean;
  message: string;
} | null;

export async function sendMessage(prevState: ContactState, formData: FormData): Promise<ContactState> {
  const name = str(formData, "name");
  const email = str(formData, "email");
  const message = str(formData, "message");

  if (!name || !email || !message) {
    return { success: false, message: "Please fill all fields." };
  }

  try {
    await pool.query(
      "INSERT INTO Message (name, email, message) VALUES (?, ?, ?)",
      [name, email, message]
    );
    revalidatePath("/admin?tab=messages");
    return { success: true, message: "Message sent successfully!" };
  } catch (error) {
    console.error("Contact error:", error);
    return { success: false, message: "Failed to send message. Try again." };
  }
}
