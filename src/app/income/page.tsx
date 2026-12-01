import { pool } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { ArrowLeft, Trash2, UploadCloud, Wallet } from "lucide-react";
import Link from "next/link";

export default async function IncomePage() {
  const [incomes] = await pool.query("SELECT * FROM app_Income ORDER BY date DESC");
  const incomesArray = incomes as any[]; // FIX: TypeScript error se bachne ke liye
  
  // Total Income Calculate
  const [summary] = await pool.query("SELECT SUM(amount) as total FROM app_Income");
  const totalIncome = (summary as any)[0]?.total || 0;

  async function addIncome(formData: FormData) {
    "use server";
    const title = formData.get("title") as string;
    const amount = formData.get("amount") as string;
    const date = formData.get("date") as string || new Date().toISOString().split('T')[0];

    if (title && amount) {
      await pool.query(
        "INSERT INTO app_Income (title, amount, date) VALUES (?, ?, ?)",
        [title, amount, date]
      );
      revalidatePath("/income");
      revalidatePath("/"); // Dashboard update ke liye
    }
  }

  async function deleteIncome(formData: FormData) {
    "use server";
    const id = formData.get("id");
    await pool.query("DELETE FROM app_Income WHERE id = ?", [id]);
    revalidatePath("/income");
    revalidatePath("/");
  }

  return (
    <div className="min-h-screen p-6 pb-24 bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 bg-white dark:bg-slate-800 rounded-full shadow-sm hover:shadow-md transition">
            <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Income</h1>
        </div>
        <Link href="/income/import" className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full shadow-sm flex items-center gap-2 text-sm font-semibold px-4">
          <UploadCloud size={16} /> Import
        </Link>
      </div>

      {/* Total Income Card */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 rounded-2xl shadow-lg mb-6 text-white text-center">
        <p className="text-sm font-medium text-emerald-100 mb-1">Total Earned</p>
        <h2 className="text-4xl font-extrabold">Rs. {totalIncome.toLocaleString()}</h2>
      </div>

      {/* Add Income Form */}
      <form action={addIncome} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm mb-6 space-y-4">
        <h2 className="font-semibold text-slate-700 dark:text-slate-200">Add Income</h2>
        <input type="text" name="title" placeholder="Source (e.g. Salary, Bonus)" required className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500" />
        <div className="flex gap-3">
          <input type="number" name="amount" placeholder="Amount (Rs)" required className="w-1/2 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500" />
          <input type="date" name="date" required defaultValue={new Date().toISOString().split('T')[0]} className="w-1/2 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500" />
        </div>
        <button type="submit" className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-md hover:bg-emerald-500 transition">Add Income</button>
      </form>

      {/* Income List */}
      <div className="space-y-3">
        <h2 className="font-semibold text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wider">History</h2>
        
        {incomesArray.map((inc) => (
          <div key={inc.id} className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div>
              <p className="font-bold text-slate-800 dark:text-white">{inc.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(inc.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
            </div>
            <div className="flex items-center gap-4">
              <p className="font-bold text-emerald-600 dark:text-emerald-400">+ Rs. {inc.amount}</p>
              <form action={deleteIncome}>
                <input type="hidden" name="id" value={inc.id} />
                <button className="text-slate-400 hover:text-red-500 transition"><Trash2 size={18} /></button>
              </form>
            </div>
          </div>
        ))}
        
        {/* FIX: incomesArray use kiya hai yahan */}
        {incomesArray.length === 0 && <p className="text-slate-500 text-center py-6">Abhi koi income record nahi hai.</p>}
      </div>
    </div>
  );
}