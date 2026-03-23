
"use client";

import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, X, Volume2, Volume1, VolumeX, Mic, RotateCcw, RotateCw } from "lucide-react";
import { theme } from "../../../lib/theme";

interface PodcastPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  audioSrc: string;
  title: string;
  artist?: string;
  focusedField?: string | null;
}

export const PodcastPlayer: React.FC<PodcastPlayerProps> = ({
  isOpen,
  onClose,
  audioSrc,
  title,
  artist = "Podcast Host",
  focusedField = null
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  // 监听音频事件
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => setProgress(audio.currentTime);
    const setAudioDuration = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("loadedmetadata", setAudioDuration);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("loadedmetadata", setAudioDuration);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  // 监听音频源变化 (核心修复：React <source> 不会自动重载)
  useEffect(() => {
    if (audioRef.current && audioSrc) {
      audioRef.current.load();
      if (isOpen) {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }
    return () => {};
  }, [audioSrc]);

  // 监听开关状态
  useEffect(() => {
    if (isOpen && audioRef.current && audioSrc) {
      // 打开时尝试自动播放
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else if (!isOpen && audioRef.current) {
      // 关闭时暂停
      audioRef.current.pause();
      setIsPlaying(false);
    }
    return () => {};
  }, [isOpen]);

  const togglePlay = () => {
    if (!audioRef.current || !audioSrc) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const skipBackward = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 5);
  };

  const skipForward = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.min(duration, audioRef.current.currentTime + 5);
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const time = Number(e.target.value);
    audioRef.current.currentTime = time;
    setProgress(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const vol = Number(e.target.value);
    audioRef.current.volume = vol;
    setVolume(vol);
    setIsMuted(vol === 0);
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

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
    <div
      className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] w-[95%] md:w-3/5 h-[220px] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] 
      ${isOpen ? "translate-y-0 opacity-100" : "translate-y-[120%] opacity-0 pointer-events-none"}`}
    >
      {/* 核心玻璃容器: 50% Opacity, Frosted Glass */}
      <div className={`relative w-full h-full bg-slate-200/90 dark:bg-black/50 backdrop-blur-xl border border-slate-300 dark:border-white/10 rounded-2xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] flex flex-col px-8 py-6 group ring-1 ring-slate-300/50 dark:ring-white/5 mt-6`}>
        
        {/* 背景氛围光 - 极光效果 */}
        <div className="absolute top-[-50%] left-0 w-full h-[200%] bg-gradient-to-b from-[#d1f366]/5 via-transparent to-transparent pointer-events-none blur-3xl opacity-20" />
        
        {/* Floating Icon - 1/2 outside, 1/2 inside */}
        <div className="absolute -top-6 left-8 w-12 h-12 rounded-xl bg-[#d1f366]/20 border border-[#d1f366]/30 flex items-center justify-center shadow-[0_10px_20px_rgba(0,0,0,0.5)] z-20 overflow-hidden backdrop-blur-md">
           <Mic size={24} className="text-[#d1f366] relative z-10" />
        </div>

        {/* Top Row: Info & Close */}
        <div className="flex-1 flex items-start justify-between relative z-10 pl-16">
          
          {/* Left: Track Info */}
          <div className="flex flex-col min-w-0 overflow-hidden">
            <h4 
              data-preview-id="listenPodcastTitle"
              className={`font-bold text-lg leading-tight tracking-tight drop-shadow-sm truncate pr-2 transition-colors ${focusedField === 'listenPodcastTitle' ? 'text-lime-600 dark:text-[#d1f366]' : 'text-slate-900 dark:text-white'}`}
            >
              {renderTextWithCursor(title, 'listenPodcastTitle')}
            </h4>
            <p 
              data-preview-id="listenPodcastDescription"
              className={`text-sm font-medium uppercase tracking-wider mt-1 truncate transition-colors ${focusedField === 'listenPodcastDescription' ? 'text-lime-600 dark:text-[#d1f366]' : 'text-slate-500 dark:text-slate-400'}`}
            >
              {renderTextWithCursor(artist, 'listenPodcastDescription')}
            </p>
          </div>

          {/* Right: Close Button */}
          <div className="flex-shrink-0 ml-4 -mt-2 -mr-2">
            <button 
              onClick={onClose}
              className="p-2 rounded-full bg-slate-300/50 dark:bg-white/5 hover:bg-slate-400/50 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all hover:rotate-90 border border-transparent hover:border-slate-400/50 dark:hover:border-white/10"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Middle Row: Playback Controls */}
        <div className="flex items-center justify-center gap-6 relative z-10 my-4">
          <button 
            onClick={skipBackward}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors p-2"
            title="Skip Backward 5s"
          >
            <RotateCcw size={24} />
          </button>
          
          <button 
              onClick={togglePlay}
              className="w-14 h-14 flex items-center justify-center rounded-full bg-slate-900 dark:bg-white text-white dark:text-black hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(0,0,0,0.1)] dark:shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(0,0,0,0.2)] dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] flex-shrink-0"
            >
              {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
          </button>

          <button 
            onClick={skipForward}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors p-2"
            title="Skip Forward 5s"
          >
            <RotateCw size={24} />
          </button>
        </div>

        {/* Bottom Row: Timeline & Volume */}
        <div className="h-10 flex items-center gap-4 relative z-10">
          
          <span className="text-xs text-slate-500 dark:text-slate-400 w-10 text-right tabular-nums font-medium">{formatTime(progress)}</span>
          
          {/* Progress Bar */}
          <div className="relative flex-1 h-1 bg-slate-300 dark:bg-white/10 rounded-full group/slider cursor-pointer">
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={progress}
              onChange={handleProgressChange}
              className="absolute w-full h-full opacity-0 z-20 cursor-pointer"
            />
            {/* Track Fill */}
            <div className="absolute inset-0 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#d1f366] relative shadow-[0_0_10px_rgba(209,243,102,0.5)] transition-[width] duration-100 ease-linear" 
                  style={{ width: `${(progress / (duration || 1)) * 100}%` }}
                />
            </div>
            {/* Hover Thumb */}
            <div 
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md opacity-0 group-hover/slider:opacity-100 transition-opacity pointer-events-none z-10"
                style={{ left: `${(progress / (duration || 1)) * 100}%` }} 
            />
          </div>

          <span className="text-xs text-slate-500 dark:text-slate-400 w-10 tabular-nums font-medium">{formatTime(duration)}</span>

          {/* Volume Control */}
          <div className="flex items-center gap-3 pl-6 border-l border-slate-300 dark:border-white/10 w-32 hidden sm:flex">
            <button 
                onClick={() => {
                    if(isMuted) { setVolume(0.8); setIsMuted(false); if(audioRef.current) audioRef.current.volume = 0.8; }
                    else { setVolume(0); setIsMuted(true); if(audioRef.current) audioRef.current.volume = 0; }
                }}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
                {isMuted || volume === 0 ? <VolumeX size={18} /> : volume < 0.5 ? <Volume1 size={18} /> : <Volume2 size={18} />}
            </button>
            <div className="relative flex-1 h-1 bg-slate-300 dark:bg-white/10 rounded-full cursor-pointer group/vol">
               <div className="absolute h-full bg-slate-500 dark:bg-slate-300 rounded-full" style={{ width: `${volume * 100}%` }} />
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

        <audio 
            ref={audioRef} 
        >
            <source src={audioSrc || undefined} onError={(e) => { e.currentTarget.onerror = null; }} />
        </audio>
      </div>
    </div>
  );
};
    