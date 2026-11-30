"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <motion.button
      whileTap={{ scale: 0.88, rotate: 15 }}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle theme"
      className="glass grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-violet-600 dark:text-cyan-300"
    >
      {mounted ? (isDark ? <Sun size={20} /> : <Moon size={20} />) : <span className="h-5 w-5" />}
    </motion.button>
  );
}
