"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, UploadCloud, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function ImportIncomePage() {
  const [textData, setTextData] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  const parseData = () => {
    if (!textData) return [];
    const lines = textData.split("\n");
    const parsed = [];
    
    for (let line of lines) {
      if (!line.trim()) continue;
      
      // Columns ko tab ya space se alag kar rahe hain
      const parts = line.split(/\t+|\s{2,}/); 
      if (parts.length < 3) continue;
      
      let dateStr = parts[0].trim();
      let title = parts[1].trim();
      let amountStr = parts[2].replace(/[^0-9.]/g, ""); 

      if (!amountStr) continue;

      // Date parse karna (e.g. 05 Jan)
      let parsedDate = new Date();
      const currentYear = new Date().getFullYear();
      if (dateStr.match(/\d{1,2}\s+[A-Za-z]{3}/)) {
        parsedDate = new Date(`${dateStr} ${currentYear}`);
      }
      
      // Agar full date hai (e.g. 05 Jan 2025)
      if (dateStr.match(/\d{1,2}\s+[A-Za-z]{3}\s+\d{4}/)) {
        parsedDate = new Date(dateStr);
      }

      if (isNaN(parsedDate.getTime())) {
        parsedDate = new Date(); 
      }

      parsed.push({
        title: title,
        amount: parseFloat(amountStr) || 0,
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
      const res = await fetch("/api/import-income", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(previewData),
      });

      const result = await res.json();

      if (res.ok) {
        alert(`${result.count} income entries import ho gayin!`);
        router.push("/income");
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (err) {
      alert("Network error.");
    }
    
    setIsUploading(false);
  };

  return (
    <div className="min-h-screen p-6 bg-slate-50 dark:bg-slate-950">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/income" className="p-2 bg-white dark:bg-slate-800 rounded-full shadow-sm hover:shadow-md transition">
          <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
        </Link>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Import Income</h1>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
        
        <h2 className="font-semibold mb-2 text-slate-800 dark:text-white">1. Data Paste Karein</h2>
        <p className="text-xs text-slate-500 mb-4">Sheet se Date, Title, aur Amount copy karke yahan paste karein.</p>
        
        <textarea
          value={textData}
          onChange={(e) => setTextData(e.target.value)}
          rows={10}
          placeholder="05 Jan	December Salary	Rs3,300&#10;03 Feb	January Salary	Rs3,300"
          className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white font-mono text-sm mb-4"
        />

        {/* Live Preview */}
        {previewData.length > 0 && (
          <div className="mb-6 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-4 rounded-xl">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 mb-3">
              <CheckCircle2 size={18} />
              <h3 className="font-bold text-sm">Preview ({previewData.length} entries)</h3>
            </div>
            <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
              {previewData.map((item, i) => (
                <div key={i} className="flex justify-between items-center text-sm bg-white dark:bg-slate-900 p-2 rounded-lg border border-emerald-100 dark:border-emerald-900/50">
                  <div className="flex gap-2 items-center">
                    <span className="text-xs font-bold text-slate-500 w-16">{item.date}</span>
                    <span className="text-slate-700 dark:text-slate-200 truncate max-w-[120px]">{item.title}</span>
                  </div>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">+ Rs. {item.amount}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button 
          onClick={handleImport} 
          disabled={isUploading || previewData.length === 0}
          className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-500 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          <UploadCloud size={20} /> {isUploading ? "Importing..." : `Import ${previewData.length} Entries`}
        </button>
      </div>
    </div>
  );
}