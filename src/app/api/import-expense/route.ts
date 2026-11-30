import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    if (!data || data.length === 0) {
      return NextResponse.json({ error: "No data" }, { status: 400 });
    }

    // Ek sath bulk insert karne ki jagah, loop chala kar ek ek karke insert karenge
    // Isse Hostinger connection reset (ECONNRESET) ka error nahi dega
    for (const item of data) {
      await pool.query(
        "INSERT INTO app_Expenses (title, amount, category, type, date) VALUES (?, ?, 'Personal', ?, ?)",
        [item.title, item.amount, item.type, item.date]
      );
    }

    revalidatePath("/finance");
    return NextResponse.json({ success: true, count: data.length });
  } catch (error: any) {
    console.error("Import error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}