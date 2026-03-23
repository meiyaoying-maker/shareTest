// Path: src/components/features/details/TeamCast.tsx
"use client";

import React from "react";
import { User } from "lucide-react";
import { CastMember } from "./CastMember";
import { copy } from "../../../lib/copy";

interface CastMemberData {
  id: string;
  name: string;
  role: string;
  avatar: string;
  tooltipText?: string;
}

interface TeamCastProps {
  cast?: CastMemberData[];
}

export const TeamCast: React.FC<TeamCastProps> = ({ cast = [] }) => {
  const isLoading = !cast || cast.length === 0;
  const itemsToRender = isLoading ? Array(6).fill(null) : cast;

  return (
    <div className="w-full py-8">
      <h3 className="px-6 md:px-12 mb-6 text-xl font-bold text-slate-900 dark:text-white tracking-tight">演员与主创</h3>
      
      <div className="w-full overflow-x-auto px-6 md:px-12 pb-12 no-scrollbar">
        <div className="flex gap-6 min-w-min">
          {itemsToRender.map((member, index) => (
            <React.Fragment key={member ? member.id : `skeleton-${index}`}>
              {isLoading ? (
                // --- SKELETON STATE ---
                <div className="relative group flex flex-col items-center gap-3 shrink-0 w-[100px]">
                  <div className="w-[80px] h-[80px] rounded-full bg-slate-200 dark:bg-white/5 border border-slate-300 dark:border-white/5 flex items-center justify-center animate-pulse">
                    <User size={24} className="text-slate-400 dark:text-white/10" />
                  </div>
                  <div className="h-3 w-16 bg-slate-300 dark:bg-white/10 rounded animate-pulse" />
                  <span className="text-[10px] text-slate-400 dark:text-white/20 font-bold scale-75">{copy.details.loadingLabel}</span>
                </div>
              ) : (
                // --- CONTENT STATE ---
                <div data-preview-id={`cast-${member.id}`}>
                  <CastMember
                    id={member.id}
                    name={member.name}
                    role={member.role}
                    avatar={member.avatar}
                    tooltipText={member.tooltipText}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
