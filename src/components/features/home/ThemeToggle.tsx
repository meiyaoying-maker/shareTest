// Path: src/components/features/home/ThemeToggle.tsx
"use client";

import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    // Initialize based on HTML class. Default to dark if no class present, matching the app's initial state.
    if (document.documentElement.classList.contains("dark")) {
      setIsDark(true);
    } else {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
    return () => {};
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    if (html.classList.contains("dark")) {
      html.classList.remove("dark");
      setIsDark(false);
    } else {
      html.classList.add("dark");
      setIsDark(true);
    }
  };

  return (
    <button
      onClick={toggleTheme}
      className="group relative w-10 h-10 rounded-full flex items-center justify-center mt-2 transition-all duration-300
        bg-white/80 hover:bg-white text-amber-500 shadow-md border border-slate-200
        dark:bg-white/5 dark:hover:bg-white/20 dark:text-blue-200 dark:border-white/10 dark:shadow-none"
      aria-label="Toggle Theme"
    >
      {/* Icon Container with Rotation Animation */}
      <div className={`relative flex items-center justify-center transition-transform duration-500 ${isDark ? "rotate-0" : "rotate-[360deg]"}`}>
        {isDark ? (
          <Moon size={18} strokeWidth={2} className="drop-shadow-[0_0_8px_rgba(191,219,254,0.5)]" />
        ) : (
          <Sun size={18} strokeWidth={2} className="drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
        )}
      </div>
      
      {/* Subtle Glow Effect on Hover */}
      <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-current blur-lg scale-75 -z-10" />
    </button>
  );
};
