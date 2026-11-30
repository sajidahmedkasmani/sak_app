"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, UploadCloud, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function ImportPage() {
  const [textData, setTextData] = useState("");
  const [type, setType] = useState<"Daily" | "Monthly">("Daily");
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  // Data parsing function jo type ke hisaab se format change karega
  const parseData = () => {
    if (!textData) return [];
    const lines = textData.split("\n");
    const parsed = [];
    
    for (let line of lines) {
      if (!line.trim()) continue;
      
      // Tab ya multiple spaces se columns alag kar rahe hain
      const parts = line.split(/\t+|\s{2,}/); 
      if (parts.length < 3) continue;
      
      let dateStr = "", amountStr = "", title = "";

      if (type === "Daily") {
        // Daily Format: Date | Rs Amount | Item
        dateStr = parts[0].trim();
        amountStr = parts[1].replace(/[^0-9.]/g, ""); 
        title = parts[2].trim();
      } else {
        // Monthly Format (Aapki sheet ke hisaab se): Item | Rs Amount | Date
        title = parts[0].trim();
        amountStr = parts[1].replace(/[^0-9.]/g, ""); 
        dateStr = parts[2].trim();
      }

      if (!amountStr) continue;

      // Date ko format karna (YYYY-MM-DD)
      let parsedDate = new Date();
      const currentYear = new Date().getFullYear();
      
      if (type === "Daily" && dateStr.match(/\d{1,2}\s+[A-Za-z]{3}/)) {
        // e.g., 02 Nov
        parsedDate = new Date(`${dateStr} ${currentYear}`);
      } else if (type === "Monthly" && dateStr.includes(".")) {
        // e.g., 03.11.26
        const [d, m, y] = dateStr.split(".");
        parsedDate = new Date(`20${y}-${m}-${d}`);
      }

      // Agar date invalid hai toh skip karein
      if (isNaN(parsedDate.getTime())) {
        parsedDate = new Date(); 
      }

      parsed.push({
        title: title,
        amount: parseFloat(amountStr) || 0,
        type: type,
        date: parsedDate.toISOString().split('T')[0]
      });
    }
    return parsed;
  };

  const previewData = parseData();

  const handleImport = async () => {
    if (previewData.length === 0) {
      alert("Data sahi format mein nahi hai.");
      return;
    }

    setIsUploading(true);

    try {
      const res = await fetch("/api/import-expense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(previewData),
      });

      const result = await res.json();

      if (res.ok) {
        alert(`${result.count} entries successfully import ho gayin!`);
        router.push("/finance");
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (err) {
      alert("Network error. Server se connect nahi ho pa raha.");
    }
    
    setIsUploading(false);
  };

  return (
    <div className="min-h-screen p-6 bg-slate-50 dark:bg-slate-950">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/finance" className="p-2 bg-white dark:bg-slate-800 rounded-full shadow-sm hover:shadow-md transition">
          <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
        </Link>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Smart Import</h1>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
        
        <h2 className="font-semibold mb-2 text-slate-800 dark:text-white">1. Type Select Karein</h2>
        <div className="flex gap-4 mb-6">
          <button 
            onClick={() => setType("Daily")} 
            className={`flex-1 py-3 rounded-xl font-bold transition flex flex-col items-center justify-center ${type === "Daily" ? "bg-indigo-600 text-white shadow-md" : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200"}`}
          >
            <span className="text-lg">Daily</span>
            <span className="text-[10px] font-normal opacity-80 mt-1">Date | Amount | Item</span>
          </button>
          
          <button 
            onClick={() => setType("Monthly")} 
            className={`flex-1 py-3 rounded-xl font-bold transition flex flex-col items-center justify-center ${type === "Monthly" ? "bg-purple-600 text-white shadow-md" : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200"}`}
          >
            <span className="text-lg">Monthly</span>
            <span className="text-[10px] font-normal opacity-80 mt-1">Item | Amount | Date</span>
          </button>
        </div>

        <h2 className="font-semibold mb-2 text-slate-800 dark:text-white">2. Data Paste Karein</h2>
        <textarea
          value={textData}
          onChange={(e) => setTextData(e.target.value)}
          rows={10}
          placeholder={type === "Daily" ? "01 Nov\tRs250\tYango, roti" : "My PD\tRs3,000\t03.11.26"}
          className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white font-mono text-sm mb-4"
        />

        {/* Live Preview Section */}
        {previewData.length > 0 && (
          <div className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 rounded-xl">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400 mb-3">
              <CheckCircle2 size={18} />
              <h3 className="font-bold text-sm">Preview ({previewData.length} valid entries mili hain)</h3>
            </div>
            <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
              {previewData.map((item, i) => (
                <div key={i} className="flex justify-between items-center text-sm bg-white dark:bg-slate-900 p-2 rounded-lg border border-green-100 dark:border-green-900/50">
                  <div className="flex gap-3 items-center w-full">
                    <span className="text-xs font-bold text-indigo-500 w-20 shrink-0">{item.date}</span>
                    <span className="text-slate-700 dark:text-slate-200 truncate flex-1">{item.title}</span>
                    <span className="font-bold text-slate-800 dark:text-white shrink-0">Rs. {item.amount}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button 
          onClick={handleImport} 
          disabled={isUploading || previewData.length === 0}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-500 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          <UploadCloud size={20} /> {isUploading ? "Importing..." : `Import ${previewData.length} Entries`}
        </button>
      </div>
    </div>
  );
}