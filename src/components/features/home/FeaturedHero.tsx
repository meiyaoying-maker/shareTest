// Path: src/components/features/home/FeaturedHero.tsx
"use client";

import React, { useState, useEffect } from "react";
import { TrendingUp, Play, Plus } from "lucide-react";

// Define the data structure for hero items
interface HeroItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  backgroundImage: string;
}

// Default demo data for the carousel
const HERO_ITEMS: HeroItem[] = [
  {
    id: "1",
    title: "人生切割术",
    subtitle: "第 2 季 第 10 集 · 冷港",
    description: "马克在孤注一掷的计划中建立脆弱联盟，团队也迎来危险决战，工作与生活的边界开始彻底崩解。",
    backgroundImage: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=2000&q=80",
  },
  {
    id: "2",
    title: "最后生还者",
    subtitle: "第一季全收录",
    description: "全球灾难摧毁文明后，一名幸存者护送一位可能拯救人类的少女前行，每一步都在生死边缘。",
    backgroundImage: "https://images.unsplash.com/photo-1634152962476-4b8a00e1915c?auto=format&fit=crop&w=2000&q=80",
  },
  {
    id: "3",
    title: "沙丘：第二部",
    subtitle: "正在热播",
    description: "保罗与查妮及弗雷曼人结盟，向毁灭家族的阴谋者复仇，厄拉科斯的命运悬而未决。",
    backgroundImage: "https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&w=2000&q=80",
  }
];

interface FeaturedHeroProps {
  children?: React.ReactNode;
  onDetailsClick?: (heroId: string) => void;
  onPlayNowClick?: (heroId: string) => void;
}

export const FeaturedHero: React.FC<FeaturedHeroProps> = ({ children, onDetailsClick, onPlayNowClick }) => {
  // Set default to index 2 (Dune) to match the screenshot
  const [activeIndex, setActiveIndex] = useState(2);
  const [isAnimating, setIsAnimating] = useState(false);

  // Handle slide change with smooth transition logic
  const handleSlideChange = (index: number) => {
    if (index === activeIndex) return;
    setIsAnimating(true);
    setActiveIndex(index);
    // Reset animation state after transition completes
    setTimeout(() => setIsAnimating(false), 800);
  };

  return (
    <div className="relative w-full min-h-screen flex flex-col justify-end overflow-hidden group">
      {/* Background Layer - Crossfade Transition */}
      {HERO_ITEMS.map((item, index) => (
        <div 
          key={item.id}
          className={`absolute inset-0 z-0 transition-opacity duration-1000 ease-in-out ${
            index === activeIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <img
            src={item.backgroundImage}
            alt={item.title}
            className="w-full h-full object-cover transform scale-105 transition-transform duration-[20s] ease-linear"
          />
          {/* Dynamic Gradients based on theme */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-50/90 via-slate-50/60 to-transparent dark:from-slate-950 dark:via-slate-950/60 dark:to-transparent transition-colors duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-50/40 to-transparent dark:from-slate-950 dark:via-slate-950/40 dark:to-transparent transition-colors duration-500" />
        </div>
      ))}

      {/* Main Content Wrapper */}
      {/* Removed max-w-4xl from here to allow children (Rail) to be full width */}
      <div className="relative z-10 w-full pb-12 md:pb-24 flex flex-col gap-6">
        
        {/* Constrained Text Content Area */}
        <div className="w-full px-12 max-w-4xl flex flex-col gap-6">
            {/* TOP: Carousel Indicators (Capsule Buttons) */}
            <div className="flex items-center gap-4 mb-4">
              {HERO_ITEMS.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleSlideChange(index)}
                  className={`
                    h-[8px] rounded-full transition-all duration-700 ease-[cubic-bezier(0.25,0.1,0.25,1.0)]
                    ${index === activeIndex 
                      ? 'w-[60px] bg-[#d1f366] shadow-[0_0_15px_rgba(209,243,102,0.4)]' 
                      : 'w-[30px] bg-slate-400/30 dark:bg-white/20 hover:bg-slate-400/50 dark:hover:bg-white/40 hover:w-[40px] hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]'
                    }
                  `}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            {/* Animated Text Area */}
            {/* Staggered animation for each element */}
            <div className="relative min-h-[320px] flex flex-col justify-end">
                {HERO_ITEMS.map((item, index) => (
                  index === activeIndex && (
                    <div key={item.id} className="flex flex-col gap-6">
                        {/* Layer 1: Popular Tag */}
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium text-sm md:text-base animate-staggered-slide-up opacity-0" style={{ animationDelay: '0ms' }}>
                          <span className="text-green-600 dark:text-green-400">热门推荐</span>
                          <TrendingUp size={16} className="text-green-600 dark:text-green-400" />
                        </div>

                        {/* Layer 2: Title */}
                        <h1 className="text-5xl md:text-7xl font-bold text-slate-900 dark:text-white tracking-tight leading-none drop-shadow-sm animate-staggered-slide-up opacity-0" style={{ animationDelay: '100ms' }}>
                          {item.title}
                        </h1>

                        {/* Layer 3: Metadata */}
                        <div className="text-slate-700 dark:text-slate-300 font-semibold text-lg animate-staggered-slide-up opacity-0" style={{ animationDelay: '200ms' }}>
                          {item.subtitle}
                        </div>

                        {/* Layer 4: Description */}
                        <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg max-w-2xl leading-relaxed line-clamp-3 animate-staggered-slide-up opacity-0" style={{ animationDelay: '300ms' }}>
                          {item.description}
                        </p>

                        {/* Layer 5: Action Buttons */}
                        <div className="flex flex-wrap items-center gap-4 mt-2 animate-staggered-slide-up opacity-0" style={{ animationDelay: '400ms' }}>
                          <button
                            onClick={() => onPlayNowClick?.(item.id)}
                            data-action-id="home.hero.play-now"
                            className="flex items-center gap-2 px-8 py-3 bg-[#d1f366] hover:bg-[#bce055] text-slate-950 font-bold rounded-full transition-all transform hover:scale-105 shadow-lg shadow-[#d1f366]/20"
                          >
                            <Play size={20} fill="currentColor" />
                            <span>立即播放</span>
                          </button>

                          <button 
                            onClick={() => onDetailsClick?.(item.id)}
                            data-action-id="home.hero.details"
                            className="flex items-center gap-2 px-8 py-3 bg-white/40 dark:bg-white/10 hover:bg-white/60 dark:hover:bg-white/20 backdrop-blur-md border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-medium rounded-full transition-all"
                          >
                            <Plus size={20} />
                            <span>查看详情</span>
                          </button>
                        </div>
                    </div>
                  )
                ))}
            </div>
        </div>

        {/* Optional Children (ContentRail) */}
        {/* Rendered outside the max-w-4xl wrapper to allow full width, but nested inside the main container */}
        {children && (
          <div className="mt-8 w-full px-12 animate-staggered-slide-up opacity-0" style={{ animationDelay: '500ms' }}>
            {children}
          </div>
        )}
      </div>

      {/* Internal Styles for Apple-like 'Silky' Staggered Animations */}
      <style>{`
        @keyframes staggered-slide-up {
          0% { 
            opacity: 0; 
            transform: translateY(20px); 
            filter: blur(5px);
          }
          100% { 
            opacity: 1; 
            transform: translateY(0); 
            filter: blur(0);
          }
        }
        .animate-staggered-slide-up {
          animation-name: staggered-slide-up;
          animation-duration: 0.8s;
          animation-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
          animation-fill-mode: forwards;
        }
      `}</style>
    </div>
  );
};
