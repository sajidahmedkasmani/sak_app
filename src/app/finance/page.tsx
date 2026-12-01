import { pool } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { ArrowLeft, Trash2, Filter, UploadCloud } from "lucide-react";
import Link from "next/link";

export default async function FinancePage({ searchParams }: { searchParams: Promise<{ month?: string; year?: string; type?: string }> }) {
  const sp = await searchParams;
  const currentDate = new Date();
  const selectedMonth = sp.month || (currentDate.getMonth() + 1).toString();
  const selectedYear = sp.year || currentDate.getFullYear().toString();
  const selectedType = sp.type === "Monthly" ? "Monthly" : "Daily"; 

  // Data Filter
  let query = "SELECT * FROM app_Expenses WHERE type = ?";
  const params: any[] = [selectedType];

  if (selectedMonth && selectedMonth !== "all") {
    query += " AND MONTH(date) = ?";
    params.push(selectedMonth);
  }
  if (selectedYear && selectedYear !== "all") {
    query += " AND YEAR(date) = ?";
    params.push(selectedYear);
  }
  query += " ORDER BY date DESC";

  // FIX: TypeScript ko bataya ke yeh Array return karega
  const [expenses] = await pool.query(query, params);
  const expensesArray = expenses as any[];

  // Totals Calculation
  const [dailyTotalQuery] = await pool.query(
    `SELECT SUM(amount) as total FROM app_Expenses WHERE type = 'Daily' ${selectedMonth !== 'all' ? 'AND MONTH(date) = ?' : ''} ${selectedYear !== 'all' ? 'AND YEAR(date) = ?' : ''}`,
    params.slice(1)
  );
  const [monthlyTotalQuery] = await pool.query(
    `SELECT SUM(amount) as total FROM app_Expenses WHERE type = 'Monthly' ${selectedMonth !== 'all' ? 'AND MONTH(date) = ?' : ''} ${selectedYear !== 'all' ? 'AND YEAR(date) = ?' : ''}`,
    params.slice(1)
  );

  const dailyTotal = (dailyTotalQuery as any)[0]?.total || 0;
  const monthlyTotal = (monthlyTotalQuery as any)[0]?.total || 0;

  async function addExpense(formData: FormData) {
    "use server";
    const title = formData.get("title") as string;
    const amount = formData.get("amount") as string;
    const type = formData.get("type") as string;
    const date = formData.get("date") as string || new Date().toISOString().split('T')[0];

    if (title && amount) {
      await pool.query(
        "INSERT INTO app_Expenses (title, amount, category, type, date) VALUES (?, ?, 'Personal', ?, ?)",
        [title, amount, type, date]
      );
      revalidatePath("/finance");
    }
  }

  async function deleteExpense(formData: FormData) {
    "use server";
    const id = formData.get("id");
    await pool.query("DELETE FROM app_Expenses WHERE id = ?", [id]);
    revalidatePath("/finance");
  }

  return (
    <div className="min-h-screen p-6 pb-24 bg-slate-50 dark:bg-slate-950">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 bg-white dark:bg-slate-800 rounded-full shadow-sm hover:shadow-md transition">
            <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Finance</h1>
        </div>
        <Link href="/finance/import" className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full shadow-sm flex items-center gap-2 text-sm font-semibold px-4">
          <UploadCloud size={16} /> Import
        </Link>
      </div>

      {/* Totals (Sheet Style) */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-indigo-500 to-blue-600 p-4 rounded-2xl shadow-md text-white">
          <p className="text-xs font-medium text-blue-100 mb-1">Daily Total</p>
          <h2 className="text-2xl font-extrabold">Rs. {dailyTotal}</h2>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-4 rounded-2xl shadow-md text-white">
          <p className="text-xs font-medium text-purple-100 mb-1">Monthly Total</p>
          <h2 className="text-2xl font-extrabold">Rs. {monthlyTotal}</h2>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-xl mb-6">
        <Link href={`/finance?type=Daily&month=${selectedMonth}&year=${selectedYear}`} className={`flex-1 text-center py-2 rounded-lg text-sm font-semibold transition ${selectedType === 'Daily' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500'}`}>Daily Sheet</Link>
        <Link href={`/finance?type=Monthly&month=${selectedMonth}&year=${selectedYear}`} className={`flex-1 text-center py-2 rounded-lg text-sm font-semibold transition ${selectedType === 'Monthly' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500'}`}>Monthly Sheet</Link>
      </div>

      {/* Filters */}
      <form className="flex gap-2 mb-6">
        <input type="hidden" name="type" value={selectedType} />
        <select name="month" defaultValue={selectedMonth} className="flex-1 p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-white shadow-sm outline-none">
          <option value="all">All Months</option>
          {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m, i) => (
            <option key={m} value={i + 1}>{m}</option>
          ))}
        </select>
        <select name="year" defaultValue={selectedYear} className="flex-1 p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-white shadow-sm outline-none">
          <option value="2026">2026</option>
          <option value="2025">2025</option>
        </select>
        <button type="submit" className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-sm hover:bg-indigo-500">
          <Filter size={18} />
        </button>
      </form>

      {/* Add Expense Form */}
      <form action={addExpense} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm mb-6 space-y-3">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Add {selectedType} Entry</h2>
        <input type="hidden" name="type" value={selectedType} />
        
        <input type="text" name="title" placeholder="Item name (e.g. Yango, roti)" required className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white outline-none" />
        
        <div className="flex gap-2">
          <input type="number" name="amount" placeholder="Amount" required className="w-1/2 p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white outline-none" />
          <input type="date" name="date" required defaultValue={new Date().toISOString().split('T')[0]} className="w-1/2 p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white outline-none" />
        </div>
        
        <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-md hover:bg-indigo-500 transition text-sm">Add Entry</button>
      </form>

      {/* Organized List */}
      <div className="space-y-2">
        <h2 className="font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider mb-2">{selectedType} Transactions</h2>
        
        {expensesArray.map((exp) => (
          <div key={exp.id} className="flex justify-between items-center bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex flex-col">
              {/* Date format: 02 Nov 2026 */}
              <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase">
                {new Date(exp.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
              </span>
              <p className="font-semibold text-slate-800 dark:text-white text-sm">{exp.title}</p>
            </div>
            <div className="flex items-center gap-4">
              <p className="font-bold text-slate-800 dark:text-white">Rs. {exp.amount}</p>
              <form action={deleteExpense}>
                <input type="hidden" name="id" value={exp.id} />
                <button className="text-slate-400 hover:text-red-500 transition"><Trash2 size={16} /></button>
              </form>
            </div>
          </div>
        ))}
        
        {/* FIX: expensesArray use kiya hai yahan */}
        {expensesArray.length === 0 && <p className="text-slate-500 text-center py-4 text-sm">No data found.</p>}
      </div>
    </div>
  );
}