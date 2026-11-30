import { pool } from "@/lib/db";
import { Wallet, BookOpen, Moon, CheckCircle, Quote } from "lucide-react";
import Link from "next/link";

// Ek din ke liye random quote
const QUOTES = [
  { text: "Indeed, Allah will not change the condition of a people until they change what is in themselves.", author: "Quran 13:11" },
  { text: "So verily, with the hardship, there is relief.", author: "Quran 94:5" },
  { text: "The best among you are those who learn the Quran and teach it.", author: "Sahih Bukhari" },
  { text: "Consistency is the key to success. Small daily efforts lead to big results.", author: "Unknown" }
];

export default async function Dashboard() {
  // Database se data fetch kar rahe hain
  const [expenses] = await pool.query("SELECT SUM(amount) as total FROM app_Expenses");
  const [tasks] = await pool.query("SELECT COUNT(*) as pending FROM app_Tasks WHERE status=0");
  const [prayers] = await pool.query("SELECT * FROM app_Prayers WHERE date = CURRENT_DATE()");
  
  const todayQuote = QUOTES[new Date().getDay() % QUOTES.length]; // Har din naya quote
  const totalExpense = (expenses as any)[0]?.total || 0;
  const pendingTasks = (tasks as any)[0]?.pending || 0;
  const todayPrayer = (prayers as any)[0] || { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };

  return (
    <div className="pb-24 pt-6 px-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Assalam o Alaikum</h1>
        <p className="text-gray-400 text-sm">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Motivational Quote Card */}
      <div className="bg-gradient-to-r from-indigo-600/30 to-purple-600/30 border border-indigo-500/30 p-5 rounded-2xl mb-6 relative overflow-hidden">
        <Quote className="absolute top-2 right-2 text-indigo-500/20" size={60} />
        <p className="text-indigo-200 italic text-sm relative z-10">"{todayQuote.text}"</p>
        <p className="text-indigo-400 text-xs font-bold mt-2 relative z-10">— {todayQuote.author}</p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
          <Wallet className="text-green-400 mb-2" size={20} />
          <p className="text-xs text-gray-400">Total Kharcha</p>
          <p className="text-lg font-bold text-white">Rs. {totalExpense}</p>
        </div>
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
          <CheckCircle className="text-yellow-400 mb-2" size={20} />
          <p className="text-xs text-gray-400">Baqi Kaam</p>
          <p className="text-lg font-bold text-white">{pendingTasks}</p>
        </div>
      </div>

      {/* Namaz Tracker Quick View */}
      <div className="bg-white/5 border border-white/10 p-5 rounded-2xl mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2"><Moon size={16} className="text-emerald-400"/> Aaj ki Namaz</h2>
          <Link href="/prayers" className="text-xs text-emerald-400">View All</Link>
        </div>
        <div className="flex justify-between">
          {['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((prayer, index) => {
             const key = prayer.toLowerCase() as 'fajr'|'dhuhr'|'asr'|'maghrib'|'isha';
             const isDone = todayPrayer[key];
             return (
               <div key={prayer} className="flex flex-col items-center gap-1">
                 <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${isDone ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-white/5 border-white/10 text-gray-500'}`}>
                    {isDone ? '✓' : ''}
                 </div>
                 <span className="text-[10px] text-gray-400">{prayer}</span>
               </div>
             )
          })}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-4">
        <Link href="/expenses" className="bg-white/5 p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border border-white/10 active:scale-95 transition">
          <Wallet size={24} className="text-indigo-400" />
          <span className="font-semibold text-sm">Expenses</span>
        </Link>
        <Link href="/study" className="bg-white/5 p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border border-white/10 active:scale-95 transition">
          <BookOpen size={24} className="text-blue-400" />
          <span className="font-semibold text-sm">Study</span>
        </Link>
      </div>
    </div>
  );
}