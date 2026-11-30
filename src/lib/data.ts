import { pool } from "@/lib/db";

// Table ya column abhi nahi bana to poori site na toote, khaali list mil jaye.
export async function rows(sql: string, params: any[] = []): Promise<any[]> {
  try {
    const [r] = await pool.query(sql, params);
    return r as any[];
  } catch (e) {
    console.error("DB:", sql.slice(0, 60), (e as Error).message);
    return [];
  }
}
