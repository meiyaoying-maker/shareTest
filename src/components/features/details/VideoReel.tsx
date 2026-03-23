// Path: src/components/features/details/VideoReel.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Play, Pause, X, Volume2, Volume1, VolumeX } from "lucide-react";
import { VideoCard } from "./VideoCard";
import { theme } from "../../../lib/theme";
import { copy } from "../../../lib/copy";

interface VideoItem {
  id: string;
  thumbnail: string;
  title: string;
  duration: string;
  videoUrl?: string; // Optional URL for the actual video source
}

interface VideoReelProps {
  title?: string;
  videos?: VideoItem[];
  focusedField?: string | null;
}

// --- Video Player Component ---
interface VideoPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  videoSrc: string;
  title: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ isOpen, onClose, videoSrc, title }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isHovering, setIsHovering] = useState(true);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-play on open
  useEffect(() => {
    if (isOpen && videoRef.current && videoSrc) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      setIsPlaying(false);
    }
    return () => {};
  }, [isOpen, videoSrc]);

  // Handle auto-hide controls
  const handleMouseMove = () => {
    setIsHovering(true);
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setIsHovering(false);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  const togglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!videoRef.current || !videoSrc) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) setProgress(videoRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) setDuration(videoRef.current.duration);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (videoRef.current) videoRef.current.currentTime = time;
    setProgress(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = Number(e.target.value);
    setVolume(vol);
    setIsMuted(vol === 0);
    if (videoRef.current) videoRef.current.volume = vol;
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  if (!isOpen) return null;

  return createPortal(
    <div 
      className={`fixed inset-0 z-[100] bg-white/95 dark:bg-black/95 animate-in fade-in duration-300 flex items-center justify-center group/player`}
      onMouseMove={handleMouseMove}
    >
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/50 pointer-events-none" />

      {/* Top Controls (Title & Close) */}
      <div className={`absolute top-0 left-0 w-full p-8 flex justify-between items-start z-50 transition-opacity duration-500 ${isHovering ? 'opacity-100' : 'opacity-0'}`}>
         {/* Title Badge */}
         <div className={`px-4 py-2 bg-slate-900/10 dark:bg-black/40 backdrop-blur-md border border-slate-900/10 dark:border-white/10 rounded-lg`}>
            <h3 className="text-slate-900 dark:text-white font-bold text-sm tracking-wide">{title}</h3>
         </div>

         {/* Close Button - Top Right as requested */}
         <button 
          onClick={onClose}
          className="p-3 rounded-full bg-slate-900/10 dark:bg-white/10 hover:bg-slate-900/20 dark:hover:bg-white/20 text-slate-900 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-all hover:rotate-90 border border-slate-900/10 dark:border-white/10 backdrop-blur-md"
         >
           <X size={24} />
         </button>
      </div>

      {/* Video Element */}
      <div className="w-full h-full max-w-[95vw] max-h-[85vh] relative flex items-center justify-center" onClick={togglePlay}>
        <video 
          ref={videoRef}
          className="max-w-full max-h-full rounded-lg shadow-2xl cursor-pointer"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
        >
          <source src={videoSrc || undefined} onError={(e) => { e.currentTarget.onerror = null; }} />
        </video>
        
        {/* Centered Play Button (Show when paused) */}
        {!isPlaying && (
           <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-[0_0_40px_rgba(0,0,0,0.5)] animate-in zoom-in duration-300">
                 <Play size={40} className="fill-slate-900 dark:fill-white text-slate-900 dark:text-white translate-x-1" />
              </div>
           </div>
        )}
      </div>

      {/* Bottom Control Bar - Glassmorphism Style 50% Opacity */}
      <div 
        className={`absolute bottom-12 left-1/2 -translate-x-1/2 w-[90%] md:w-[700px] h-[80px] z-50 transition-all duration-500 ease-out 
        ${isHovering ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'}`}
      >
        <div className={`w-full h-full bg-slate-900/10 dark:bg-black/50 backdrop-blur-xl border border-slate-900/10 dark:border-white/10 rounded-2xl flex items-center px-6 gap-6 shadow-2xl`}>
           
           {/* Play/Pause Button */}
           <button 
              onClick={togglePlay}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-black hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] flex-shrink-0"
            >
              {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
           </button>

           {/* Time & Timeline */}
           <div className="flex-1 flex items-center gap-4">
              <span className="text-xs text-slate-300 w-10 text-right tabular-nums font-medium">{formatTime(progress)}</span>
              
              <div className="relative flex-1 h-1 bg-white/10 rounded-full group/slider cursor-pointer flex items-center">
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={progress}
                  onChange={handleSeek}
                  className="absolute w-full h-full opacity-0 z-20 cursor-pointer"
                />
                {/* Track Fill */}
                <div className="absolute inset-0 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#d1f366] relative shadow-[0_0_10px_rgba(209,243,102,0.5)]" 
                      style={{ width: `${(progress / (duration || 1)) * 100}%` }}
                    />
                </div>
                {/* Thumb */}
                <div 
                    className="absolute w-3 h-3 bg-white rounded-full shadow-md opacity-0 group-hover/slider:opacity-100 transition-opacity pointer-events-none z-10"
                    style={{ left: `${(progress / (duration || 1)) * 100}%` }} 
                />
              </div>

              <span className="text-xs text-slate-300 w-10 tabular-nums font-medium">{formatTime(duration)}</span>
           </div>

           {/* Volume */}
           <div className="flex items-center gap-3 w-32 pl-6 border-l border-white/10 hidden sm:flex">
             <button 
                onClick={() => {
                    const newVol = isMuted ? 0.8 : 0;
                    setVolume(newVol);
                    setIsMuted(!isMuted);
                    if (videoRef.current) videoRef.current.volume = newVol;
                }}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
                {isMuted || volume === 0 ? <VolumeX size={18} /> : volume < 0.5 ? <Volume1 size={18} /> : <Volume2 size={18} />}
            </button>
            <div className="relative flex-1 h-1 bg-white/10 rounded-full cursor-pointer group/vol">
               <div className="absolute h-full bg-slate-300 rounded-full" style={{ width: `${volume * 100}%` }} />
               <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={handleVolumeChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
               />
            </div>
           </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const VideoReel: React.FC<VideoReelProps> = ({ 
  title = "相关视频", 
  videos = [],
  focusedField = null
}) => {
  const isLoading = !videos || videos.length === 0;
  const itemsToRender = isLoading ? Array(6).fill(null) : videos;

  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusedField && focusedField.startsWith('video-') && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const element = container.querySelector(`[data-preview-id="${focusedField}"]`) as HTMLElement;
      if (element) {
        const elementRect = element.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        const scrollLeft = container.scrollLeft + elementRect.left - containerRect.left - (containerRect.width / 2) + (elementRect.width / 2);
        
        container.scrollTo({
          left: scrollLeft,
          behavior: 'smooth'
        });
      }
    }
    return () => {};
  }, [focusedField]);

  return (
    <div className="w-full py-8">
      <div className="flex items-center justify-between px-6 md:px-12 mb-6">
        <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{title}</h3>
      </div>

      <div 
        ref={scrollContainerRef}
        className="w-full overflow-x-auto pt-4 pb-8 px-6 md:px-12 snap-x scroll-smooth no-scrollbar"
      >
        <div className="flex gap-6 min-w-min">
          {itemsToRender.map((video, index) => (
            <React.Fragment key={video ? video.id : `skeleton-${index}`}>
              {isLoading ? (
                // --- SKELETON STATE ---
                <div className="snap-start flex-shrink-0 w-[280px] md:w-[320px] group cursor-pointer">
                  <div className="w-full aspect-video rounded-xl bg-slate-200 dark:bg-white/5 border border-slate-300 dark:border-white/5 flex items-center justify-center relative overflow-hidden animate-pulse">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-300 dark:via-white/5 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
                    <span className="text-slate-400 dark:text-white/20 font-bold text-lg tracking-widest">{copy.feedback.loadingTitle}</span>
                  </div>
                </div>
              ) : (
                // --- CONTENT STATE ---
                <div data-preview-id={`video-${video.id}`}>
                  <VideoCard
                    thumbnail={video.thumbnail}
                    title={video.title}
                    duration={video.duration}
                    onClick={() => setSelectedVideo(video)}
                    isFocused={focusedField === `video-${video.id}`}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
          {/* Padding Right */}
          <div className="w-6 shrink-0" />
        </div>
      </div>

      {/* Full Screen Player Portal */}
      {selectedVideo && (
        <VideoPlayer 
          isOpen={!!selectedVideo} 
          onClose={() => setSelectedVideo(null)} 
          // Defaulting to a reliable Google Storage demo video if url is missing or invalid
          videoSrc={
            (selectedVideo.videoUrl && (selectedVideo.videoUrl.startsWith('blob:') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(selectedVideo.videoUrl)))
              ? selectedVideo.videoUrl
              : "https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4"
          } 
          title={selectedVideo.title}
        />
      )}
    </div>
  );
};
