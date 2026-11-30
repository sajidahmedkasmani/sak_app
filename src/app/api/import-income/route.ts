import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    if (!data || data.length === 0) {
      return NextResponse.json({ error: "No data" }, { status: 400 });
    }

    for (const item of data) {
      await pool.query(
        "INSERT INTO app_Income (title, amount, date) VALUES (?, ?, ?)",
        [item.title, item.amount, item.date]
      );
    }

    revalidatePath("/income");
    revalidatePath("/");
    return NextResponse.json({ success: true, count: data.length });
  } catch (error: any) {
    console.error("Import error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}