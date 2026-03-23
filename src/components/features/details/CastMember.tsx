// Path: src/components/features/details/CastMember.tsx
"use client";

import React from "react";

interface CastMemberProps {
  id: string;
  name: string;
  role: string;
  avatar: string;
  tooltipText?: string;
}

export const CastMember: React.FC<CastMemberProps> = ({ name, role, avatar, tooltipText }) => {
  return (
    <div className="relative group flex flex-col items-center gap-3 shrink-0 w-[100px]">
      {/* Tooltip Bubble (Above) */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:-translate-y-2 pointer-events-none z-20 w-max max-w-[150px]">
        <div className="relative bg-[#d1f366] text-slate-900 text-xs font-bold py-1.5 px-3 rounded-lg shadow-xl text-center">
          {tooltipText || `My Role: ${role}`}
          {/* Arrow Down */}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#d1f366] rotate-45" />
        </div>
      </div>

      {/* Avatar Container with SVG Animation */}
      <div className="relative w-[80px] h-[80px] flex items-center justify-center">
        
        {/* Animated SVG Ring */}
        {/* Rotated -90deg so animation starts from top center */}
        <svg className="absolute inset-[-4px] w-[88px] h-[88px] rotate-[-90deg] pointer-events-none z-10 overflow-visible">
            <circle
                cx="44"
                cy="44"
                r="42" 
                fill="none"
                stroke="#d1f366"
                strokeWidth="2.5"
                strokeLinecap="round"
                pathLength="100"
                className="cast-border-anim opacity-0 group-hover:opacity-100"
            />
        </svg>

        {/* Image Container */}
        <div className="w-full h-full rounded-full overflow-hidden border-2 border-slate-300 dark:border-white/10 group-hover:border-transparent transition-colors duration-300 bg-slate-200 dark:bg-slate-800 z-0">
          <img 
            src={avatar} 
            alt={name} 
            className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-500 scale-100 group-hover:scale-105" 
          />
        </div>
      </div>

      {/* Text Info */}
      <div className="text-center">
        <div className="text-slate-900 dark:text-white font-medium text-sm leading-tight group-hover:text-lime-600 dark:group-hover:text-[#d1f366] transition-colors">
          {name}
        </div>
        <div className="text-slate-500 dark:text-slate-400 text-xs mt-1">
          {role}
        </div>
      </div>

      <style>{`
        .cast-border-anim {
          stroke-dasharray: 100;
          stroke-dashoffset: 100; /* Start hidden (drawn back) */
          transition: stroke-dashoffset 0.8s cubic-bezier(0.25, 1, 0.5, 1);
        }
        .group:hover .cast-border-anim {
          stroke-dashoffset: 0; /* Draw full path */
        }
      `}</style>
    </div>
  );
};
