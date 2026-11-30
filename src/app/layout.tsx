import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Home, Moon, Wallet, BookOpen } from "lucide-react";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "My Life OS",
  description: "Islamic, Study & Business Tracker",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#0f172a] text-white`}>
        <div className="max-w-md mx-auto min-h-screen shadow-2xl relative bg-[#0f172a] pb-16">
          {children}
          
          {/* Bottom Navigation Bar */}
          <div className="fixed bottom-0 w-full max-w-md bg-[#0f172a]/90 backdrop-blur-md border-t border-white/10 flex justify-around p-3 z-50">
            <Link href="/" className="text-gray-400 hover:text-white flex flex-col items-center gap-1">
              <Home size={20}/><span className="text-[10px]">Home</span>
            </Link>
            <Link href="/prayers" className="text-gray-400 hover:text-white flex flex-col items-center gap-1">
              <Moon size={20}/><span className="text-[10px]">Deen</span>
            </Link>
            <Link href="/expenses" className="text-gray-400 hover:text-white flex flex-col items-center gap-1">
              <Wallet size={20}/><span className="text-[10px]">Finance</span>
            </Link>
            <Link href="/study" className="text-gray-400 hover:text-white flex flex-col items-center gap-1">
              <BookOpen size={20}/><span className="text-[10px]">Study</span>
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}