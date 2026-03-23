// Path: src/lib/theme.ts

/**
 * Global Theme Standard for Light/Dark Mode
 * 
 * This file defines the modularized style classes for consistent theming across the application.
 * By using these predefined constants, we ensure that both light and dark modes are perfectly
 * synchronized and maintain high contrast and readability.
 */

export const theme = {
  // Backgrounds
  bg: {
    primary: "bg-slate-50 dark:bg-[#09090b]", // Main app background
    secondary: "bg-white dark:bg-slate-900", // Cards, sidebars, modals
    tertiary: "bg-slate-100 dark:bg-slate-800", // Hover states, subtle backgrounds
    glass: "bg-white/80 dark:bg-black/50 backdrop-blur-xl", // Glassmorphism
    glassHover: "hover:bg-white/90 dark:hover:bg-black/70",
    overlay: "bg-slate-900/20 dark:bg-black/40", // Modal overlays
    accent: "bg-[#d1f366]", // Primary brand color (Lime Green)
    accentHover: "hover:bg-[#bce055]",
    accentSubtle: "bg-[#d1f366]/20 dark:bg-[#d1f366]/10",
  },
  
  // Text Colors
  text: {
    primary: "text-slate-800 dark:text-white", // Headings, primary content
    secondary: "text-slate-600 dark:text-slate-300", // Subtitles, descriptions
    tertiary: "text-slate-500 dark:text-slate-400", // Meta data, small text
    accent: "text-slate-900 dark:text-[#d1f366]", // Accent text
    inverse: "text-white dark:text-slate-900", // Text on accent backgrounds
  },
  
  // Borders
  border: {
    primary: "border-slate-200 dark:border-white/10", // Standard dividers
    secondary: "border-slate-300 dark:border-white/20", // Stronger borders
    focus: "focus:border-[#d1f366] focus:ring-1 focus:ring-[#d1f366]", // Input focus
    accent: "border-[#d1f366]/50 dark:border-[#d1f366]/30",
  },
  
  // Shadows
  shadow: {
    sm: "shadow-sm dark:shadow-none",
    md: "shadow-md dark:shadow-none",
    lg: "shadow-lg dark:shadow-2xl dark:shadow-black/50",
    xl: "shadow-xl dark:shadow-2xl dark:shadow-black/80",
    glow: "shadow-[0_0_15px_rgba(209,243,102,0.3)] dark:shadow-[0_0_15px_rgba(209,243,102,0.1)]",
  },
  
  // Interactive States
  interactive: {
    button: "transition-all duration-300 active:scale-95",
    hover: "hover:scale-105 transition-transform duration-300",
  }
};
