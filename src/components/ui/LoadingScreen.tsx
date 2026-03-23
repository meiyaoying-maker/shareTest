// Path: src/components/ui/LoadingScreen.tsx
"use client";

import React from "react";
import { theme } from "../../lib/theme";
import { copy } from "../../lib/copy";

interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  message = copy.app.loading.generic, 
  fullScreen = true 
}) => {
  return (
    <div className={`${fullScreen ? 'fixed inset-0 z-[9999]' : 'w-full h-full min-h-[400px]'} flex flex-col items-center justify-center ${theme.bg.primary} overflow-hidden`}>
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-[#d1f366]/5 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="relative flex flex-col items-center gap-8 z-10">
        {/* Modern Spinner */}
        <div className="relative w-16 h-16">
          {/* Outer Ring */}
          <div className="absolute inset-0 rounded-full border border-white/10" />
          
          {/* Spinning Gradient Ring */}
          <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-[#d1f366] animate-[spin_1.5s_cubic-bezier(0.68,-0.55,0.265,1.55)_infinite] shadow-[0_0_15px_rgba(209,243,102,0.5)]" />
          
          {/* Inner Pulse */}
          <div className="absolute inset-4 rounded-full bg-[#d1f366]/20 animate-pulse" />
          
          {/* Center Dot */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#d1f366] shadow-[0_0_10px_rgba(209,243,102,1)]" />
        </div>

        {/* Typography */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1">
            {message.split('').map((char, i) => (
              <span 
                key={i} 
                className="text-[10px] md:text-xs font-bold text-white tracking-[0.3em] uppercase animate-[pulse_2s_ease-in-out_infinite]"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {char}
              </span>
            ))}
          </div>
          
          {/* Progress Line */}
          <div className="w-32 h-[1px] bg-white/10 relative overflow-hidden mt-2">
            <div className="absolute top-0 left-0 h-full w-1/3 bg-gradient-to-r from-transparent via-[#d1f366] to-transparent animate-[shimmer_1.5s_infinite]" />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  );
};
