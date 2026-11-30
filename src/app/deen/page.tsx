"use client";
import { useState, useEffect } from "react";
import { ArrowLeft, Clock, MapPin, Loader2 } from "lucide-react";
import Link from "next/link";

type Timings = {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
};

export default function DeenPage() {
  const [timings, setTimings] = useState<Timings | null>(null);
  const [cityName, setCityName] = useState<string>("Aapki Location");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // 1. Browser se current location maangna
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          try {
            // 2. Coordinates se Namaz timings fetch karna (AlAdhan API)
            const res = await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=1&school=1`);
            const data = await res.json();
            
            if (data.code === 200) {
              setTimings(data.data.timings);
              // API se shehar ka naam nikalna (agar available ho)
              const city = data.data.meta.timezone.split("/")[1]?.replace("_", " ");
              if (city) setCityName(city);
            } else {
              setError("Timings fetch nahi ho sakin.");
            }
          } catch (err) {
            setError("Internet connection check karein.");
          }
          setLoading(false);
        },
        (err) => {
          // Agar user ne location allow nahi ki
          setError("Location permission deny kar di gayi hai. Baraye meharbani allow karein.");
          setLoading(false);
        }
      );
    } else {
      setError("Aapka browser location support nahi karta.");
      setLoading(false);
    }
  }, []);

  // Time ko 12-hour format mein badalna
  const formatTime = (time24: string) => {
    if (!time24) return "";
    const [hour, minute] = time24.split(":");
    let h = parseInt(hour);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12;
    return `${h}:${minute} ${ampm}`;
  };

  return (
    <div className="min-h-screen p-6 pb-24 bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/" className="p-2 bg-white dark:bg-slate-800 rounded-full shadow-sm hover:shadow-md transition">
          <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
        </Link>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Namaz Timings</h1>
      </div>

      {/* Main Card */}
      <div className="bg-gradient-to-br from-emerald-500 to-teal-700 p-6 rounded-3xl shadow-xl text-white mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10">
          <Clock size={150} />
        </div>

        <div className="relative z-10">
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Aaj ki Timings</p>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <MapPin size={20} /> {loading ? "Dhoond rahe hain..." : cityName}
              </h2>
            </div>
            <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">
              {new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-10">
              <Loader2 className="animate-spin mb-2" size={32} />
              <p className="text-sm">Aapki location se timings nikali ja rahi hain...</p>
            </div>
          ) : error ? (
            <div className="bg-red-500/20 p-4 rounded-xl text-center border border-red-500/30">
              <p className="text-sm">{error}</p>
              <p className="text-xs mt-2 opacity-80">Note: Location allow karne ke baad page refresh karein.</p>
            </div>
          ) : timings ? (
            <div className="space-y-3">
              {[
                { name: "Fajr", time: timings.Fajr },
                { name: "Sunrise", time: timings.Sunrise },
                { name: "Dhuhr", time: timings.Dhuhr },
                { name: "Asr", time: timings.Asr },
                { name: "Maghrib", time: timings.Maghrib },
                { name: "Isha", time: timings.Isha }
              ].map((prayer) => (
                <div key={prayer.name} className="flex justify-between items-center bg-white/10 p-3 rounded-xl backdrop-blur-md border border-white/10">
                  <span className="font-semibold">{prayer.name}</span>
                  <span className="font-bold text-lg">{formatTime(prayer.time)}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      
      {/* Next Prayer Countdown (Bonus) */}
      {!loading && !error && timings && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Next Namaz</p>
          <h3 className="font-bold text-lg text-emerald-600 dark:text-emerald-400">
            {/* Yahan hum ek simple logic laga sakte hain next prayer find karne ka, filhal text rakha hai */}
            Timings check karein
          </h3>
        </div>
      )}
    </div>
  );
}