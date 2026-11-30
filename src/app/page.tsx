import { pool } from "@/lib/db";
import { Wallet, TrendingUp, DollarSign, ShieldCheck, Gem, Banknote, Landmark } from "lucide-react";
import Link from "next/link";

// Live Rates fetch karne ka function (External API se)
async function getLiveRates() {
  try {
    // SAR to PKR aur USD to PKR ke live rates
    const res = await fetch("https://open.er-api.com/v6/latest/PKR", { next: { revalidate: 3600 } }); // 1 hour cache
    const data = await res.json();
    
    // API base PKR hai, toh SAR aur USD nikalne ke liye divide karenge
    const sarRate = 1 / (data.rates.SAR || 0.013); // Fallback
    const usdRate = 1 / (data.rates.USD || 0.0036); // Fallback
    
    // Copper ka rate (approx $4.5 per kg)
    const copperRateUSD = 4.50; 

    return { sarRate, usdRate, copperRateUSD };
  } catch (error) {
    return { sarRate: 75.50, usdRate: 278.50, copperRateUSD: 4.50 }; // Fallback
  }
}

export default async function Dashboard() {
  const { sarRate, usdRate, copperRateUSD } = await getLiveRates();

  // 1. Assets fetch karein
  const [assetsRows] = await pool.query("SELECT * FROM app_Assets");
  const assets = assetsRows as any[];

  // Helper function assets ki value nikalne ke liye
  const getAmount = (name: string) => assets.find(a => a.name === name)?.amount || 0;

  const pkr = getAmount("PKR");
  const sar = getAmount("SAR");
  const usd = getAmount("USD");
  const eidi = getAmount("EIDI");
  const personal = getAmount("PERSONAL");
  const copper = getAmount("COPPER");

  // 2. Income/Expense fetch karein
  const [expenses] = await pool.query("SELECT SUM(amount) as total FROM app_Expenses");
  const spent = (expenses as any)[0]?.total || 0;
  
  // Nayi line:
  const [incomeSummary] = await pool.query("SELECT SUM(amount) as total FROM app_Income");
  const earned = (incomeSummary as any)[0]?.total || 0;
  const saved = earned - spent;

  // 3. Google Sheet Wala Formula Calculate Karein
  // Formula: SUM( AVERAGE(PKR, SAVED), (SAR * rate), (USD * rate), EIDI, PERSONAL, (COPPER * copperRateUSD * USD_Rate * 0.23) )
  const avgPkrSaved = (pkr + saved) / 2;
  const sarInPkr = sar * sarRate;
  const usdInPkr = usd * usdRate;
  const copperInPkr = copper * copperRateUSD * usdRate * 0.23;

  const totalNetWorth = avgPkrSaved + sarInPkr + usdInPkr + eidi + personal + copperInPkr;

  return (
    <div className="min-h-screen p-6 pb-24 bg-slate-50 dark:bg-slate-950">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">My Wealth Dashboard</h1>
        <p className="text-slate-500 text-sm">Live Market Rates</p>
      </div>

      {/* Main Gray Box (Total Net Worth) */}
      <div className="bg-slate-800 dark:bg-slate-900 rounded-3xl p-8 text-center shadow-xl mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <TrendingUp size={100} />
        </div>
        <p className="text-slate-300 text-sm mb-2">Total Estimated Net Worth</p>
        <h2 className="text-5xl font-extrabold text-white">
          Rs. {Math.round(totalNetWorth).toLocaleString()}
        </h2>
      </div>

      {/* Earned, Spent, Saved (Mini Cards) */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-xs text-slate-500 mb-1">Earned</p>
          <p className="font-bold text-green-600 dark:text-green-400">Rs. {earned}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-xs text-slate-500 mb-1">Spent</p>
          <p className="font-bold text-red-600 dark:text-red-400">Rs. {spent}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-xs text-slate-500 mb-1">Saved</p>
          <p className="font-bold text-indigo-600 dark:text-indigo-400">Rs. {saved}</p>
        </div>
      </div>

      {/* Assets Grid (6 Boxes) */}
      <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-4">My Assets</h3>
      <div className="grid grid-cols-2 gap-4">
        
        {/* PKR */}
        <Link href="/finance/assets" className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm active:scale-95 transition">
          <Banknote className="text-emerald-500 mb-2" size={24} />
          <p className="text-xs text-slate-500">Pakistani Rupee</p>
          <p className="font-bold text-lg text-slate-800 dark:text-white">Rs. {pkr}</p>
        </Link>

        {/* SAR */}
        <Link href="/finance/assets" className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm active:scale-95 transition">
          <Landmark className="text-green-600 mb-2" size={24} />
          <p className="text-xs text-slate-500">Saudi Riyal</p>
          <p className="font-bold text-lg text-slate-800 dark:text-white">SAR {sar}</p>
          <p className="text-[10px] text-slate-400">≈ Rs. {Math.round(sarInPkr)}</p>
        </Link>

        {/* USD */}
        <Link href="/finance/assets" className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm active:scale-95 transition">
          <DollarSign className="text-blue-500 mb-2" size={24} />
          <p className="text-xs text-slate-500">US Dollar</p>
          <p className="font-bold text-lg text-slate-800 dark:text-white">${usd}</p>
          <p className="text-[10px] text-slate-400">≈ Rs. {Math.round(usdInPkr)}</p>
        </Link>

        {/* COPPER */}
        <Link href="/finance/assets" className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm active:scale-95 transition">
          <Gem className="text-orange-500 mb-2" size={24} />
          <p className="text-xs text-slate-500">Copper</p>
          <p className="font-bold text-lg text-slate-800 dark:text-white">{copper} Kg</p>
          <p className="text-[10px] text-slate-400">≈ Rs. {Math.round(copperInPkr)}</p>
        </Link>

        {/* EIDI */}
        <Link href="/finance/assets" className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm active:scale-95 transition">
          <ShieldCheck className="text-purple-500 mb-2" size={24} />
          <p className="text-xs text-slate-500">Eidi Savings</p>
          <p className="font-bold text-lg text-slate-800 dark:text-white">Rs. {eidi}</p>
        </Link>

        {/* PERSONAL */}
        <Link href="/finance/assets" className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm active:scale-95 transition">
          <Wallet className="text-pink-500 mb-2" size={24} />
          <p className="text-xs text-slate-500">Personal Cash</p>
          <p className="font-bold text-lg text-slate-800 dark:text-white">Rs. {personal}</p>
        </Link>

      </div>
    </div>
  );
}