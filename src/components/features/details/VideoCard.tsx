// Path: src/components/features/details/VideoCard.tsx
"use client";

import React from "react";
import { Play } from "lucide-react";
import { theme } from "../../../lib/theme";

interface VideoCardProps {
  thumbnail: string;
  title: string;
  duration: string;
  onClick: () => void;
  isFocused?: boolean;
}

const DEFAULT_POSTER = "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80";

export const VideoCard: React.FC<VideoCardProps> = ({ thumbnail, title, duration, onClick, isFocused = false }) => {
  return (
    <div 
      className={`snap-start flex-shrink-0 w-[280px] md:w-[320px] group cursor-pointer flex flex-col gap-3 transition-all duration-300 ${isFocused ? 'scale-[1.02]' : ''}`}
      onClick={onClick}
    >
      {/* Thumbnail Container */}
      <div className={`relative w-full aspect-video rounded-xl overflow-hidden shadow-lg bg-slate-200 dark:bg-slate-900 ${isFocused ? 'ring-2 ring-[#d1f366] ring-offset-2 ring-offset-[#09090b] shadow-[0_0_20px_rgba(209,243,102,0.3)]' : ''}`}>
        <img 
          src={thumbnail || DEFAULT_POSTER} 
          alt={title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = DEFAULT_POSTER;
          }}
        />
        
        {/* Overlay */}
        <div className={`absolute inset-0 bg-slate-900/40 dark:bg-black/40 group-hover:bg-slate-900/20 dark:group-hover:bg-black/20 transition-colors flex items-center justify-center z-10`}>
          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 group-hover:scale-110 group-hover:bg-[#d1f366] group-hover:border-[#d1f366] transition-all duration-300">
            <Play size={20} className="fill-white text-white translate-x-0.5 group-hover:fill-black group-hover:text-black transition-colors" />
          </div>
        </div>
        
        {/* Duration Badge */}
        <div className={`absolute bottom-2 right-2 px-2 py-0.5 bg-slate-900/80 dark:bg-black/80 rounded text-[10px] font-mono text-white/90 z-20`}>
          {duration}
        </div>

        {/* Animated Border Overlay - Snake Effect */}
        <svg className={`absolute inset-0 w-full h-full pointer-events-none z-30 transition-opacity duration-300 ${isFocused ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
          <rect 
            x="1" 
            y="1" 
            width="calc(100% - 2px)" 
            height="calc(100% - 2px)" 
            rx="11" 
            fill="none" 
            stroke="#d1f366" 
            strokeWidth="2" 
            strokeLinecap="round"
            pathLength="100"
            className={`video-border-anim ${isFocused ? 'video-border-focused' : ''}`}
          />
        </svg>
      </div>
      
      {/* Title */}
      <h4 className={`font-medium text-sm line-clamp-2 transition-colors ${isFocused ? 'text-lime-600 dark:text-[#d1f366]' : 'text-slate-700 dark:text-slate-200 group-hover:text-lime-600 dark:group-hover:text-[#d1f366]'}`}>
        {title}
        {isFocused && (
          <span className="inline-block w-[2px] h-[0.9em] bg-lime-600 dark:bg-[#d1f366] ml-1 align-middle animate-[pulse_1s_ease-in-out_infinite]" />
        )}
      </h4>

      <style>{`
        .video-border-anim {
          stroke-dasharray: 100;
          stroke-dashoffset: 100;
          transition: stroke-dashoffset 0.8s ease-out;
        }
        .group:hover .video-border-anim {
          stroke-dashoffset: 0;
        }
        @keyframes snake-border {
          0% { stroke-dashoffset: 200; }
          100% { stroke-dashoffset: 0; }
        }
        .video-border-focused {
          stroke-dasharray: 40 60;
          animation: snake-border 2s linear infinite;
        }
      `}</style>
    </div>
  );
};
