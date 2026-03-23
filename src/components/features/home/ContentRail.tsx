// Path: src/components/features/home/ContentRail.tsx
"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { PlayCircle, Heart, Play } from "lucide-react";
import { useAnticipatoryLoading } from "../../../hooks/useAnticipatoryLoading";
import { motion, useMotionValue, useTransform, useSpring, useReducedMotion } from "framer-motion";

export interface ContentItem {
  id: string;
  title: string;
  image: string;
  category: string;
  avatar: string;
  userName: string;
  initialLikes: number;
}

interface ContentRailProps {
  title?: string;
  items?: ContentItem[];
  onPreview?: (itemId: string) => void;
  onOpenDetails?: (itemId: string) => void;
}

const DEFAULT_ITEMS: ContentItem[] = [
  {
    id: "1",
    title: "白莲花度假村",
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80",
    category: "HBO 原创",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&q=80",
    userName: "莎拉",
    initialLikes: 1240,
  },
  {
    id: "2",
    title: "史密斯夫妇",
    image: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80",
    category: "亚马逊",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=64&q=80",
    userName: "迈克",
    initialLikes: 856,
  },
  {
    id: "3",
    title: "将军",
    image: "https://images.unsplash.com/photo-1615840287214-7ff58936c4cf?auto=format&fit=crop&w=800&q=80",
    category: "FX",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=64&q=80",
    userName: "埃琳娜",
    initialLikes: 2301,
  },
  {
    id: "4",
    title: "辐射",
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80",
    category: "亚马逊",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=64&q=80",
    userName: "大卫",
    initialLikes: 1567,
  },
  {
    id: "5",
    title: "真探",
    image: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80",
    category: "HBO",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=64&q=80",
    userName: "珍妮",
    initialLikes: 943,
  },
  {
    id: "6",
    title: "继承之战",
    image: "https://images.unsplash.com/photo-1615840287214-7ff58936c4cf?auto=format&fit=crop&w=800&q=80",
    category: "HBO",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=64&q=80",
    userName: "汤姆",
    initialLikes: 3102,
  },
];

const ContentCard = ({
  item,
  onPreview,
  onOpenDetails,
}: {
  item: ContentItem;
  onPreview?: (itemId: string) => void;
  onOpenDetails?: (itemId: string) => void;
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [likes, setLikes] = useState(item.initialLikes);
  const [isLiked, setIsLiked] = useState(false);
  
  // 3D Parallax State
  const cardRef = useRef<HTMLDivElement>(null);
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const { handleMouseMove: handleAnticipatoryMove, handleMouseEnter: handleAnticipatoryEnter } = useAnticipatoryLoading(() => {
    console.log(`[Anticipatory Loading] Pre-fetching data for item: ${item.id} (${item.title})`);
    // In a real app, we would call getProjectById(item.id) here
  });

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLiked) {
      setLikes(prev => prev - 1);
      setIsLiked(false);
    } else {
      setLikes(prev => prev + 1);
      setIsLiked(true);
    }
  };

  const formatLikes = (num: number) => {
    return num >= 1000 ? (num / 1000).toFixed(1) + 'k' : num;
  };

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // Calculate mouse position relative to center of card
    const x = e.clientX - rect.left - width / 2;
    const y = e.clientY - rect.top - height / 2;
    
    setMouseX(x);
    setMouseY(y);
    handleAnticipatoryMove(e);
  }, [handleAnticipatoryMove]);

  const handleMouseEnter = () => {
    setIsHovering(true);
    handleAnticipatoryEnter();
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setTimeout(() => {
      setMouseX(0);
      setMouseY(0);
    }, 100);
  };

  // Computed styles for transformations
  const rX = (mouseX / (cardRef.current?.offsetWidth || 1)) * 20; // Reduced rotation for cleaner border look
  const rY = (mouseY / (cardRef.current?.offsetHeight || 1)) * -20;
  
  const tX = (mouseX / (cardRef.current?.offsetWidth || 1)) * -30; 
  const tY = (mouseY / (cardRef.current?.offsetHeight || 1)) * -30;

  const cardStyle: React.CSSProperties = isHovering && !prefersReducedMotion ? {
    transform: `rotateY(${rX}deg) rotateX(${rY}deg) scale(1.05)`, // Added scale on hover
  } : {
    transform: 'rotateY(0deg) rotateX(0deg) scale(1)'
  };

  const cardBgTransform: React.CSSProperties = isHovering && !prefersReducedMotion ? {
    transform: `translateX(${tX}px) translateY(${tY}px) scale(1.1)`,
  } : {
    transform: 'translateX(0px) translateY(0px) scale(1)'
  };

  return (
    <div 
      className="card-wrap relative flex-shrink-0 w-[70vw] md:w-[300px] lg:w-[340px] aspect-video snap-start perspective-800"
      ref={cardRef}
      data-hovered={isHovering ? "true" : "false"}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onOpenDetails?.(item.id)}
    >
      <div 
        className="card-3d relative w-full h-full bg-slate-200 dark:bg-slate-800 rounded-xl preserve-3d transition-all duration-300 ease-out"
        style={cardStyle}
      >
        {/* === LAYER 1: Background Image === */}
        <div className="absolute inset-0 rounded-xl overflow-hidden">
             <div 
              className="card-bg absolute -top-5 -left-5 w-[calc(100%+40px)] h-[calc(100%+40px)] bg-cover bg-center pointer-events-none"
              style={{ 
                backgroundImage: `url(${item.image})`,
                ...cardBgTransform 
              }}
            />
            {/* Dark Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-100/90 via-slate-100/20 to-transparent dark:from-black/90 dark:via-black/20 dark:to-transparent pointer-events-none" />
        </div>

        {/* === LAYER 2: Focus Ring (Outer Glow Border) === */}
        {/* Uses translateZ to float slightly above image. Opacity transitions on hover. */}
        <div 
            className={`absolute inset-0 rounded-xl border-[3px] transition-all duration-300 z-10 pointer-events-none ${
              isHovering 
                ? 'border-white shadow-[0_0_20px_rgba(255,255,255,0.5),0_0_40px_rgba(255,255,255,0.3),inset_0_0_20px_rgba(255,255,255,0.1)]' 
                : 'border-white/0'
            }`}
            style={{ transform: 'translateZ(20px)' }}
        />

        {/* === LAYER 3: Inner Wireframe (Subtle Inner Border) === */}
        {/* Inset slightly and semi-transparent. */}
        <div 
            className={`absolute inset-3 rounded-lg border transition-all duration-500 z-10 pointer-events-none ${isHovering ? 'border-white/30' : 'border-white/0'}`}
            style={{ transform: 'translateZ(25px)' }}
        />
        
        {/* === LAYER 4: Gloss/Sheen Effect & Refraction === */}
        <div 
          className={`absolute inset-0 transition-all duration-500 pointer-events-none z-10 ${isHovering && !prefersReducedMotion ? 'opacity-100' : 'opacity-0'}`}
        >
          {/* Light mode refraction - Apple style glassmorphism */}
          <div className="absolute inset-0 bg-white/20 dark:bg-transparent backdrop-blur-md dark:backdrop-blur-none mix-blend-overlay shadow-[inset_0_0_20px_rgba(255,255,255,0.5)]" />
          {/* Dynamic Gloss */}
          <div 
            className="absolute inset-0 mix-blend-overlay"
            style={{
              background: `radial-gradient(circle at ${mouseX + (cardRef.current?.offsetWidth || 0)/2}px ${mouseY + (cardRef.current?.offsetHeight || 0)/2}px, rgba(255,255,255,0.9) 0%, transparent 60%)`
            }}
          />
        </div>

        {/* === LAYER 5: Content UI === */}
        {/* Category Badge */}
        <div 
            className="card-content absolute top-3 left-3 px-2.5 py-1 bg-white/60 dark:bg-black/60 backdrop-blur-md border border-slate-300/50 dark:border-white/10 rounded-md text-[10px] text-slate-900 dark:text-white/90 font-bold uppercase tracking-wider shadow-sm z-20"
            style={{ transform: 'translateZ(40px)' }}
        >
          {item.category}
        </div>

        {/* Preview Button */}
        <div 
          className="absolute top-4 right-4 z-30" 
          style={{ transform: 'translateZ(50px)' }}
        >
          <div className={`opacity-0 translate-y-2 transition-all duration-300 ease-out ${isHovering ? 'opacity-100 translate-y-0' : ''}`}>
            <div className="relative overflow-hidden rounded-xl p-[1px] bg-gradient-to-br from-white/40 via-white/10 to-transparent shadow-lg">
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  onPreview?.(item.id);
                }}
                data-action-id="home.card.preview"
                className="relative flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-black/40 hover:bg-black/60 backdrop-blur-xl transition-all duration-300 group/btn"
              >
                <Play size={12} className="fill-white text-white drop-shadow-md" />
                <span className="text-xs font-bold text-white tracking-wide drop-shadow-md pr-1">预览</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Content Info */}
        <div 
            className="card-content absolute bottom-0 left-0 w-full p-5 flex flex-col justify-end z-20"
            style={{ transform: 'translateZ(30px)' }}
        >
          <h4 className={`text-slate-900 dark:text-white font-bold text-xl leading-tight drop-shadow-md mb-3 transition-colors duration-300 ${isHovering ? 'text-lime-600 dark:text-[#d1f366] translate-y-0' : 'translate-y-2'}`}>
            {item.title}
          </h4>

          <div className={`flex items-center justify-between transition-all duration-300 ${isHovering ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
              <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full border border-slate-300 dark:border-white/30 overflow-hidden shadow-sm">
                      <img src={item.avatar} alt={item.userName} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-medium opacity-80 hidden sm:block">推荐</span>
              </div>

              <button 
                  onClick={handleLike}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-300/50 dark:bg-white/10 hover:bg-slate-400/50 dark:hover:bg-white/20 transition-colors backdrop-blur-sm group/btn border border-slate-400/30 dark:border-white/5 shadow-sm pointer-events-auto"
              >
                  <Heart 
                      size={14} 
                      className={`transition-colors duration-300 ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-600 dark:text-slate-300 group-hover/btn:text-slate-900 dark:group-hover/btn:text-white'}`} 
                  />
                  <span className={`text-xs font-medium tabular-nums ${isLiked ? 'text-rose-500 dark:text-rose-400' : 'text-slate-600 dark:text-slate-300 group-hover/btn:text-slate-900 dark:group-hover/btn:text-white'}`}>
                      {formatLikes(likes)}
                  </span>
              </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ContentRail: React.FC<ContentRailProps> = ({
  title = "为你推荐",
  items = DEFAULT_ITEMS,
  onPreview,
  onOpenDetails,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);

  useEffect(() => {
    if (containerRef.current && contentRef.current) {
      setContainerWidth(containerRef.current.offsetWidth);
      setContentWidth(contentRef.current.scrollWidth);
    }
    return () => {};
  }, [items]);

  return (
    <div className="w-full flex flex-col gap-4 overflow-hidden" ref={containerRef}>
      <h3 className="text-slate-900 dark:text-white font-semibold text-lg md:text-xl flex items-center gap-2 select-none px-[10px] md:px-[12px]">
        {title}
      </h3>
      
      <motion.div 
        ref={contentRef}
        className="flex gap-[10px] pb-8 px-[10px] md:px-[12px] pt-4 cursor-grab active:cursor-grabbing select-none"
        drag="x"
        dragConstraints={{
          right: 0,
          left: -(contentWidth - containerWidth) > 0 ? 0 : -(contentWidth - containerWidth)
        }}
        dragElastic={0.2}
        dragTransition={{ bounceStiffness: 100, bounceDamping: 20 }}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={() => setIsDragging(false)}
      >
        {items.map((item) => (
          <div key={item.id} className={`${isDragging ? 'pointer-events-none' : ''}`}>
            <ContentCard item={item} onPreview={onPreview} onOpenDetails={onOpenDetails} />
          </div>
        ))}
        <div className="w-12 flex-shrink-0" />
      </motion.div>

      <style>{`
        .perspective-800 { perspective: 800px; }
        .preserve-3d { transform-style: preserve-3d; }
        
        .card-wrap[data-hovered="true"] { z-index: 50; }

        /* Enhanced Shadow for "Lifted" feel */
        .card-wrap[data-hovered="true"] .card-3d {
          box-shadow: 
            0 25px 50px -12px rgba(0, 0, 0, 0.9),
            0 0 0 1px rgba(255, 255, 255, 0.1); 
        }

        .custom-scrollbar::-webkit-scrollbar { height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.3); }
      `}</style>
    </div>
  );
};
