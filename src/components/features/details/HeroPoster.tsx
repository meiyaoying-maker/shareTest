// Path: src/components/features/details/HeroPoster.tsx
"use client";

import React, { useRef, useState, useCallback } from "react";
import { theme } from "../../../lib/theme";

interface HeroPosterProps {
  posterImage: string;
}

export const HeroPoster: React.FC<HeroPosterProps> = ({ posterImage }) => {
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

  return (
    <div className="perspective-[1200px] w-fit">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={handleMouseLeave}
        className={`relative w-[300px] md:w-[360px] aspect-[2/3] rounded-2xl ${
          isHovering ? "transition-none" : "transition-all duration-500 ease-out"
        }`}
        style={{
          transform: isHovering 
            ? `rotateX(${rX}deg) rotateY(${rY}deg) scale3d(1.02, 1.02, 1.02)` 
            : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Poster Image Container */}
        <div className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl shadow-slate-900/10 dark:shadow-black/80 z-0 border border-slate-400/50 dark:border-white/10">
          {/* Parallax Image */}
          <img 
            src={posterImage} 
            alt="Poster" 
            className={`w-full h-full object-cover ${
              isHovering ? "transition-none" : "transition-transform duration-500 ease-out"
            }`} 
            style={{
                transform: isHovering 
                    ? `scale(1.15) translateX(${bgX}px) translateY(${bgY}px)` 
                    : 'scale(1) translateX(0) translateY(0)'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent mix-blend-multiply pointer-events-none" />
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

        {/* Floating Badge (Parallax Element) */}
        <div 
          className={`absolute bottom-6 right-6 px-4 py-2 bg-white/60 dark:bg-black/60 backdrop-blur-xl border border-slate-300 dark:border-white/20 rounded-lg text-slate-900 dark:text-white text-xs font-bold tracking-widest shadow-2xl z-20 ${
            isHovering ? "transition-none" : "transition-transform duration-500 ease-out"
          }`}
          style={{ 
            transform: isHovering 
              ? `translateZ(40px) translateX(${mouseX * -5}px) translateY(${mouseY * -5}px)` 
              : 'translateZ(0px) translateX(0) translateY(0)' 
          }}
        >
          IMAX ENHANCED
        </div>
      </div>
    </div>
  );
};
