// Path: src/components/features/details/DetailsHero.tsx
"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Play, Mic, ArrowLeft } from "lucide-react";
import { PodcastPlayer } from "./PodcastPlayer";
import { HeroPoster } from "./HeroPoster";
import { theme } from "../../../lib/theme";
import { ACTION_IDS, recordAction } from "../../../lib/action-map";

// --- ADAPTIVE MORPHIC BLUR COMPONENT ---
const AdaptiveMorphicBlur = ({ imageUrl }: { imageUrl: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;

    let animationId: number;
    let orbs: {x: number, y: number, r: number, vx: number, vy: number, color: string}[] = [];

    img.onload = () => {
      // Sample colors from the image
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = 10;
      tempCanvas.height = 10;
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) return;
      tempCtx.drawImage(img, 0, 0, 10, 10);
      const data = tempCtx.getImageData(0, 0, 10, 10).data;
      
      const colors: string[] = [];
      for (let i = 0; i < data.length; i += 16) { // sample every 4th pixel
        colors.push(`rgba(${data[i]}, ${data[i+1]}, ${data[i+2]}, 0.8)`);
      }

      // Initialize orbs
      for (let i = 0; i < 6; i++) {
        orbs.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: Math.random() * 300 + 200,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }

      const draw = () => {
        const width = canvas.width = window.innerWidth;
        const height = canvas.height = window.innerHeight;

        ctx.clearRect(0, 0, width, height);
        
        // Draw base image heavily blurred
        ctx.globalAlpha = 0.2;
        ctx.drawImage(img, 0, 0, width, height);
        ctx.globalAlpha = 1.0;

        orbs.forEach(orb => {
          orb.x += orb.vx;
          orb.y += orb.vy;

          if (orb.x < -orb.r || orb.x > width + orb.r) orb.vx *= -1;
          if (orb.y < -orb.r || orb.y > height + orb.r) orb.vy *= -1;

          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
          ctx.fillStyle = orb.color;
          ctx.fill();
        });

        animationId = requestAnimationFrame(draw);
      };
      draw();
    };

    return () => cancelAnimationFrame(animationId);
  }, [imageUrl]);

  return (
    <>
      <svg className="hidden">
        <filter id="morphic-blur">
          <feGaussianBlur in="SourceGraphic" stdDeviation="60" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -15" result="goo" />
          <feBlend in="SourceGraphic" in2="goo" />
        </filter>
      </svg>
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full opacity-60 dark:opacity-40 mix-blend-multiply dark:mix-blend-screen transition-opacity duration-1000"
        style={{ filter: 'url(#morphic-blur)' }}
      />
    </>
  );
};

interface DetailsHeroProps {
  onBack?: () => void;
  title?: string;
  subtitle?: string;
  description?: string;
  backgroundImage?: string;
  posterImage?: string;
  releaseDate?: string;
  authorName?: string;
  authorAvatar?: string;
  watchNowUrl?: string;
  listenPodcastUrl?: string;
  listenPodcastTitle?: string;
  listenPodcastDescription?: string;
  focusedField?: string | null;
}

export const DetailsHero: React.FC<DetailsHeroProps> = ({
  onBack,
  title = "沙丘：第二部",
  subtitle = "史诗再启",
  description = "保罗·厄崔迪与查妮和弗雷曼人并肩作战，向毁灭其家族的阴谋者展开复仇，厄拉科斯命运悬而未决。",
  backgroundImage = "https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&w=2000&q=80",
  posterImage = "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=800&q=80",
  releaseDate = "2024年3月",
  authorName = "丹尼斯·维伦纽瓦",
  authorAvatar = "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80",
  watchNowUrl = "https://www.spacex.com/",
  listenPodcastUrl = "https://storage.googleapis.com/media-session/sintel/snow-fight.mp3",
  listenPodcastTitle,
  listenPodcastDescription,
  focusedField = null
}) => {
  // Modal States
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isPodcastOpen, setIsPodcastOpen] = useState(false);
  
  // Mounted check for Portals
  const [mounted, setMounted] = useState(false);
  useLayoutEffect(() => {
    setMounted(true);
    return () => {};
  }, []);

  // Auto-open podcast player when editing podcast fields
  useEffect(() => {
    if (focusedField === 'listenPodcastUrl' || focusedField === 'listenPodcastTitle' || focusedField === 'listenPodcastDescription') {
      setIsPodcastOpen(true);
    }
    return () => {};
  }, [focusedField]);

  const renderTextWithCursor = (text: string, fieldName: string) => {
    return (
      <>
        {text}
        {focusedField === fieldName && (
          <span className="inline-block w-[2px] h-[0.9em] bg-[#d1f366] ml-1 align-middle animate-[pulse_1s_ease-in-out_infinite]" />
        )}
      </>
    );
  };

  return (
    <div className={`relative w-screen min-h-[85vh] flex items-center overflow-hidden ${theme.bg.primary} will-change-transform [transform:translateZ(0)]`}>
      
      {/* Background Layer */}
      <div className="absolute inset-0 z-0 aspect-video md:aspect-auto" data-preview-id="backgroundImage">
        <AdaptiveMorphicBlur imageUrl={posterImage} />
        <img src={backgroundImage} alt="背景图" className="w-full h-full object-cover opacity-30 dark:opacity-60 mix-blend-overlay" />
        {/* Cinematic Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-50 dark:from-[#09090b] via-slate-50/80 dark:via-[#09090b]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-50 dark:from-[#09090b] via-slate-50/50 dark:via-[#09090b]/50 to-transparent" />
      </div>

      {/* Back Button */}
      {onBack && (
        <button 
          onClick={() => {
            recordAction(ACTION_IDS.DETAILS_HERO_BACK);
            onBack();
          }}
          data-action-id={ACTION_IDS.DETAILS_HERO_BACK}
          className="absolute top-8 left-8 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/10 dark:bg-white/10 hover:bg-slate-900/20 dark:hover:bg-white/20 backdrop-blur-md text-slate-900 dark:text-white border border-slate-900/10 dark:border-white/10 transition-all group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">返回</span>
        </button>
      )}

      {/* Main Layout Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mt-12">
        
        {/* Left: Content (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6 lg:gap-8">
          
          {/* Release Date Badge */}
          <div className="inline-flex">
            <span 
              data-preview-id="releaseDate"
              className={`px-3 py-1 rounded-md bg-slate-900/5 dark:bg-white/5 border border-slate-900/10 dark:border-white/10 text-xs font-bold tracking-widest text-slate-600 dark:text-slate-300 uppercase backdrop-blur-sm transition-all ${focusedField === 'releaseDate' ? 'ring-2 ring-[#d1f366] shadow-[0_0_15px_rgba(209,243,102,0.3)]' : ''}`}
            >
              {renderTextWithCursor(releaseDate, 'releaseDate')}
            </span>
          </div>

          {/* Titles */}
          <div className="space-y-2">
            <h1 
              data-preview-id="title"
              className={`text-5xl md:text-7xl font-bold text-slate-900 dark:text-white tracking-tighter leading-[0.9] drop-shadow-2xl transition-all ${focusedField === 'title' ? 'text-[#d1f366] drop-shadow-[0_0_20px_rgba(209,243,102,0.5)]' : ''}`}
            >
              {renderTextWithCursor(title, 'title')}
            </h1>
            <h2 
              data-preview-id="subtitle"
              className={`text-2xl text-[#d1f366] font-medium tracking-wide transition-all ${focusedField === 'subtitle' ? 'drop-shadow-[0_0_15px_rgba(209,243,102,0.5)]' : ''}`}
            >
              {renderTextWithCursor(subtitle, 'subtitle')}
            </h2>
          </div>

          {/* Description */}
          <p 
            data-preview-id="description"
            className={`text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed transition-all ${focusedField === 'description' ? 'text-slate-900 dark:text-white' : ''}`}
          >
            {renderTextWithCursor(description, 'description')}
          </p>

          {/* Author/Director Info */}
          <div className="flex items-center gap-4 py-2">
            <div className="w-12 h-12 rounded-full border-2 border-slate-900/20 dark:border-white/20 overflow-hidden">
              <img src={authorAvatar} alt={authorName} className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">导演</span>
              <span 
                data-preview-id="authorName"
                className={`text-slate-900 dark:text-white font-medium text-lg transition-all ${focusedField === 'authorName' ? 'text-[#d1f366]' : ''}`}
              >
                {renderTextWithCursor(authorName, 'authorName')}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-4 mt-4">
            <button 
              onClick={() => {
                recordAction(ACTION_IDS.DETAILS_HERO_WATCH_NOW);
                setIsVideoOpen(true);
              }}
              data-action-id={ACTION_IDS.DETAILS_HERO_WATCH_NOW}
              className="flex items-center gap-3 px-8 py-4 bg-[#d1f366] hover:bg-[#bce055] text-slate-950 font-bold text-lg rounded-xl transition-all transform hover:scale-105 shadow-[0_0_20px_rgba(209,243,102,0.3)]"
            >
              <Play size={24} fill="currentColor" />
              <span>立即观看</span>
            </button>

            <button 
              onClick={() => {
                recordAction(ACTION_IDS.DETAILS_HERO_PODCAST);
                setIsPodcastOpen(true);
              }}
              data-action-id={ACTION_IDS.DETAILS_HERO_PODCAST}
              className="flex items-center gap-3 px-8 py-4 bg-slate-900/5 dark:bg-white/5 hover:bg-slate-900/10 dark:hover:bg-white/10 backdrop-blur-md border border-slate-900/10 dark:border-white/10 text-slate-900 dark:text-white font-medium text-lg rounded-xl transition-all"
            >
              <Mic size={24} />
              <span>收听播客</span>
            </button>
          </div>
        </div>

        {/* Right: 3D Poster (5 Cols) */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end" data-preview-id="posterImage">
          <HeroPoster posterImage={posterImage} />
        </div>
      </div>

      {/* Full Screen Iframe Portal */}
      {isVideoOpen && mounted && createPortal(
        <div className="fixed inset-0 z-[9999] bg-white dark:bg-[#09090b] animate-in fade-in zoom-in-95 duration-300">
           {/* Modal Back Button - Reusing unified style */}
           <button 
              onClick={() => setIsVideoOpen(false)}
              className="absolute top-8 left-8 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/10 dark:bg-black/50 hover:bg-slate-900/20 dark:hover:bg-black/70 backdrop-blur-md text-slate-900 dark:text-white border border-slate-900/10 dark:border-white/10 transition-all group shadow-lg"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium">返回</span>
            </button>
            
            <iframe 
              src={watchNowUrl || "https://www.spacex.com/"} 
              className={`w-full h-full border-0 ${theme.bg.primary}`}
              title="立即观看"
              allowFullScreen
            />
        </div>,
        document.body
      )}

      {/* Podcast Player Portal */}
      {/* We render this always when mounted so the component can handle its own entry/exit animations via props */}
      {mounted && createPortal(
        <PodcastPlayer 
          isOpen={isPodcastOpen}
          onClose={() => setIsPodcastOpen(false)}
          // Use a reliable Google Storage URL for audio sample if missing or invalid
          audioSrc={
            (listenPodcastUrl && (listenPodcastUrl.startsWith('blob:') || /\.(mp3|wav|ogg|m4a)(\?.*)?$/i.test(listenPodcastUrl)))
              ? listenPodcastUrl
              : "https://storage.googleapis.com/media-session/sintel/snow-fight.mp3"
          }
          title={listenPodcastTitle || title}
          artist={listenPodcastDescription || authorName}
          focusedField={focusedField}
        />,
        document.body
      )}
    </div>
  );
};
