// Path: src/components/features/details/AssetCard.tsx
"use client";

import React, { useRef, useState, useCallback } from "react";
import { Download } from "lucide-react";
import { Asset, getAssetConfig } from "./types";

interface AssetCardProps {
  asset: Asset;
  onClick?: () => void;
  onDownload?: (asset: Asset) => void;
  aspect?: string; // Allow overriding aspect ratio (e.g. "aspect-video")
}

// --- ANIMATION COMPONENT ---
const SnakeBorder = () => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible rounded-2xl">
    <rect
      x="1" y="1"
      width="calc(100% - 2px)"
      height="calc(100% - 2px)"
      rx="15" ry="15" // Matches rounded-2xl
      fill="none"
      stroke="#d1f366"
      strokeWidth="2"
      strokeLinecap="round"
      pathLength="100"
      className="snake-border opacity-0 group-hover:opacity-100"
    />
  </svg>
);

export const AssetCard: React.FC<AssetCardProps> = ({ asset, onClick, onDownload, aspect = "aspect-[4/3]" }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    
    // Normalize mouse coordinates to range [-1, 1] relative to the center
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    
    setMouseX(x);
    setMouseY(y);
  }, []);

  const handleMouseLeave = () => {
    setIsHovering(false);
    setMouseX(0);
    setMouseY(0);
  };

  // Max rotation in degrees
  const maxRotation = 12;
  
  // Calculate rotations:
  // Mouse at top (y = -1) -> tilts up (positive rotateX)
  // Mouse at right (x = 1) -> tilts right (positive rotateY)
  const rX = -mouseY * maxRotation;
  const rY = mouseX * maxRotation;

  // Image Parallax: Move opposite to mouse for depth effect
  const bgX = -mouseX * 15;
  const bgY = -mouseY * 15;

  // Gloss effect position (0% to 100%)
  const glossX = mouseX * 50 + 50;
  const glossY = mouseY * 50 + 50;

  const config = getAssetConfig(asset.type);
  const Icon = config.icon;

  return (
    <div 
      className={`group perspective-[1200px] w-full ${aspect} cursor-pointer`}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      <div 
        ref={cardRef}
        className={`relative w-full h-full rounded-2xl bg-slate-200 dark:bg-slate-800 ${
          isHovering ? "transition-none" : "transition-all duration-500 ease-out"
        }`}
        style={{
          transform: isHovering 
            ? `rotateX(${rX}deg) rotateY(${rY}deg) scale3d(1.05, 1.05, 1.05)` 
            : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Snake Border Animation */}
        <SnakeBorder />

        {/* Background Layer with Parallax Image */}
        <div className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-white/5 z-0">
           <img 
             src={asset.previewUrl} 
             alt={asset.name} 
             className={`w-full h-full object-cover opacity-80 dark:opacity-60 group-hover:opacity-60 dark:group-hover:opacity-40 ${
               isHovering ? "transition-none" : "transition-transform duration-500 ease-out"
             }`} 
             style={{
               transform: isHovering 
                 ? `scale(1.2) translateX(${bgX}px) translateY(${bgY}px)` 
                 : 'scale(1) translateX(0) translateY(0)'
             }}
           />
           <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 dark:from-slate-950 via-slate-900/20 to-transparent pointer-events-none" />
        </div>

        {/* Dynamic Gloss Effect */}
        <div 
          className={`absolute inset-0 rounded-2xl pointer-events-none z-10 ${
            isHovering ? "transition-none" : "transition-opacity duration-500"
          }`}
          style={{ 
            opacity: isHovering ? 1 : 0,
            background: `radial-gradient(circle at ${glossX}% ${glossY}%, rgba(255,255,255,0.15) 0%, transparent 60%)`
          }}
        />

        {/* Floating Badge (Type Icon) */}
        <div 
          className={`absolute top-4 left-4 w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-md border shadow-lg z-20 ${config.bg} ${config.border} ${
            isHovering ? "transition-none" : "transition-transform duration-500 ease-out"
          }`}
          style={{ 
            transform: isHovering 
              ? `translateZ(30px) translateX(${mouseX * -3}px) translateY(${mouseY * -3}px)` 
              : 'translateZ(0px) translateX(0) translateY(0)' 
          }}
        >
          <Icon size={20} className={config.color} />
        </div>

        {/* Content Reveal on Hover */}
        <div 
          className={`absolute bottom-4 left-4 right-4 flex flex-col gap-1 z-20 ${
            isHovering ? "transition-none" : "transition-transform duration-500 ease-out"
          }`}
          style={{ 
            transform: isHovering 
              ? `translateZ(40px) translateX(${mouseX * -5}px) translateY(${mouseY * -5}px)` 
              : 'translateZ(0px) translateX(0) translateY(0)' 
          }}
        >
          <h4 className="text-slate-900 dark:text-white font-bold text-sm line-clamp-1 drop-shadow-md translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
            {asset.name}
          </h4>
          <div className="flex items-center justify-between opacity-80 group-hover:opacity-100 transition-opacity duration-300">
             <span className="text-[10px] text-slate-300 dark:text-slate-400 font-mono uppercase">{asset.type} • {asset.size || 'N/A'}</span>
             <button
                onClick={(event) => {
                  event.stopPropagation();
                  onDownload?.(asset);
                }}
                data-action-id="details.asset.download"
                className="w-6 h-6 rounded-full bg-slate-300/50 dark:bg-white/10 flex items-center justify-center hover:bg-lime-600 dark:hover:bg-[#d1f366] hover:text-white dark:hover:text-black text-slate-700 dark:text-white transition-colors opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 duration-200"
             >
                <Download size={12} />
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
