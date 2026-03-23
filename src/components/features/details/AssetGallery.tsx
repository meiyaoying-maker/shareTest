// Path: src/components/features/details/AssetGallery.tsx
"use client";

import React, { useRef, useState, useMemo, useEffect } from "react";
import { Box, Play, Pause, Volume2, Volume1, VolumeX, Download, X, Grid, Layers, Filter } from "lucide-react";
import { createPortal } from "react-dom";
import { Asset, AssetType, getAssetConfig } from "./types";
import { AssetCard } from "./AssetCard";
import { useSpatialAudio } from "../../../hooks/useSpatialAudio";
import { theme } from "../../../lib/theme";
import { ACTION_IDS, recordAction } from "../../../lib/action-map";

interface AssetGalleryProps {
  assets?: Asset[];
}

// Helper for demo media since mock data uses images for preview
const getDemoMedia = (type: AssetType, originalUrl: string) => {
    // Use reliable Google Storage samples instead of Mixkit to prevent "no supported sources" error
    if (type === 'video') {
        if (originalUrl && (originalUrl.startsWith('blob:') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(originalUrl))) return originalUrl;
        return "https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4";
    }
    if (type === 'audio') {
        if (originalUrl && (originalUrl.startsWith('blob:') || /\.(mp3|wav|ogg|m4a)(\?.*)?$/i.test(originalUrl))) return originalUrl;
        return "https://storage.googleapis.com/media-session/sintel/snow-fight.mp3";
    }
    return originalUrl;
};

// --- ANIMATION COMPONENT ---
const SnakeBorder = () => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible rounded-2xl">
    <rect
      x="1" y="1"
      width="calc(100% - 2px)"
      height="calc(100% - 2px)"
      rx="15" ry="15" // Matches rounded-2xl
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      pathLength="100"
      className="snake-border opacity-0 group-hover:opacity-100 text-lime-600 dark:text-[#d1f366] drop-shadow-[0_0_8px_rgba(101,163,13,0.4)] dark:drop-shadow-[0_0_8px_rgba(209,243,102,0.6)]"
    />
  </svg>
);

const downloadAssetFile = (url: string, fileName: string) => {
  if (typeof window === "undefined" || !url) {
    return;
  }

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
};

// --- ASSET PREVIEW OVERLAY ---
interface AssetPreviewOverlayProps {
  asset: Asset;
  onClose: () => void;
}

const AssetPreviewOverlay: React.FC<AssetPreviewOverlayProps> = ({ asset, onClose }) => {
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isHovering, setIsHovering] = useState(true);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const type = asset.type;
  const isPlayable = type === 'video' || type === 'audio';
  const mediaSrc = getDemoMedia(type, asset.previewUrl);
  const config = getAssetConfig(type);
  const Icon = config.icon;

  // Auto-play on open if playable
  useEffect(() => {
    if (isPlayable && mediaRef.current && mediaSrc) {
      mediaRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
    return () => {};
  }, [isPlayable, mediaSrc]);

  // Handle auto-hide controls
  const handleMouseMove = () => {
    setIsHovering(true);
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      if (isPlaying && type === 'video') setIsHovering(false);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, [isPlaying, type]);

  const togglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!mediaRef.current || !mediaSrc) return;
    if (isPlaying) {
      mediaRef.current.pause();
      setIsPlaying(false);
    } else {
      mediaRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const handleTimeUpdate = () => {
    if (mediaRef.current) setProgress(mediaRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (mediaRef.current) setDuration(mediaRef.current.duration);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (mediaRef.current) mediaRef.current.currentTime = time;
    setProgress(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = Number(e.target.value);
    setVolume(vol);
    setIsMuted(vol === 0);
    if (mediaRef.current) mediaRef.current.volume = vol;
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-[200] bg-white/95 dark:bg-[#09090b]/95 animate-in fade-in duration-300 flex items-center justify-center group/player select-none"
      onMouseMove={handleMouseMove}
      onClick={onClose}
    >
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/50 pointer-events-none" />

      {/* Top Controls (Title & Close) */}
      <div className={`absolute top-0 left-0 w-full p-8 flex justify-between items-start z-50 transition-opacity duration-500 ${isHovering ? 'opacity-100' : 'opacity-0'}`} onClick={(e) => e.stopPropagation()}>
         {/* Title Badge */}
         <div className="flex items-center gap-3 px-4 py-2 bg-slate-900/10 dark:bg-[#09090b]/40 backdrop-blur-md border border-slate-900/10 dark:border-white/10 rounded-lg">
            <div className={`p-1.5 rounded-md ${config.bg} ${config.color}`}>
                <Icon size={14} />
            </div>
            <h3 className="text-slate-900 dark:text-white font-bold text-sm tracking-wide">{asset.name}</h3>
         </div>

         {/* Close Button - Top Right */}
         <button 
          onClick={onClose}
          className="p-3 rounded-full bg-slate-900/10 dark:bg-white/10 hover:bg-slate-900/20 dark:hover:bg-white/20 text-slate-900 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-all hover:rotate-90 border border-slate-900/10 dark:border-white/10 backdrop-blur-md"
         >
           <X size={24} />
         </button>
      </div>

      {/* Center Content */}
      <div className="w-full h-full max-w-[95vw] max-h-[85vh] relative flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
        
        {type === 'video' && (
          <div className="relative w-full h-full flex items-center justify-center" onClick={togglePlay}>
            <video 
                ref={mediaRef as React.RefObject<HTMLVideoElement>}
                className="max-w-full max-h-full rounded-lg shadow-2xl cursor-pointer"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
            >
                <source src={mediaSrc || undefined} onError={(e) => { e.currentTarget.onerror = null; }} />
            </video>
            {!isPlaying && (
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-[0_0_40px_rgba(0,0,0,0.5)] animate-in zoom-in duration-300">
                     <Play size={40} className="fill-slate-900 dark:fill-white text-slate-900 dark:text-white translate-x-1" />
                  </div>
               </div>
            )}
          </div>
        )}

        {type === 'audio' && (
           <div className="flex flex-col items-center gap-8">
              <div className="relative w-64 h-64 md:w-96 md:h-96 rounded-2xl bg-slate-900 border border-white/10 shadow-2xl flex items-center justify-center overflow-hidden">
                 <img src={asset.previewUrl} alt={asset.name} className="absolute inset-0 w-full h-full object-cover opacity-30 blur-sm" />
                 <div className="absolute inset-0 bg-slate-900/10 dark:bg-[#09090b]/40" />
                 
                 {/* Visualizer Animation */}
                 <div className="flex items-end gap-1 h-24">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className={`w-3 bg-[#d1f366] rounded-t-sm transition-all duration-100 ${isPlaying ? 'animate-pulse' : 'h-2'}`} style={{ height: isPlaying ? `${Math.random() * 80 + 10}%` : '8px', animationDelay: `${i * 0.1}s` }} />
                    ))}
                 </div>

                 <audio 
                    ref={mediaRef as React.RefObject<HTMLAudioElement>}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={() => setIsPlaying(false)}
                 >
                    <source src={mediaSrc || undefined} onError={(e) => { e.currentTarget.onerror = null; }} />
                 </audio>
              </div>
           </div>
        )}

        {!isPlayable && (
           <div className="relative max-w-full max-h-full">
               {/* Just Image Preview for other types for now */}
               <img src={mediaSrc} alt={asset.name} className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" />
           </div>
        )}

      </div>

      {/* Bottom Control Bar */}
      <div 
        className={`absolute bottom-12 left-1/2 -translate-x-1/2 w-[90%] md:w-[700px] z-50 transition-all duration-500 ease-out 
        ${isHovering ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full h-[80px] bg-slate-900/10 dark:bg-[#09090b]/50 backdrop-blur-xl border border-slate-900/10 dark:border-white/10 rounded-2xl flex items-center px-6 gap-6 shadow-2xl">
           
           {isPlayable ? (
             <>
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
                        if (mediaRef.current) mediaRef.current.volume = newVol;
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
             </>
           ) : (
             <div className="w-full flex items-center justify-between">
                <div className="flex flex-col">
                    <span className="text-slate-900 dark:text-white font-medium text-sm">{asset.name}</span>
                    <span className="text-slate-400 text-xs uppercase">{asset.size}</span>
                </div>
                
                <button
                    onClick={() => {
                      recordAction(ACTION_IDS.DETAILS_ASSET_DOWNLOAD, asset.name);
                      downloadAssetFile(asset.previewUrl, asset.name);
                    }}
                    data-action-id={ACTION_IDS.DETAILS_ASSET_DOWNLOAD}
                    className="flex items-center gap-2 px-6 py-2 bg-white text-black rounded-full font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg"
                >
                    <Download size={16} />
                    <span>下载</span>
                </button>
             </div>
           )}
        </div>
      </div>
    </div>,
    document.body
  );
};


// --- VIEW ALL FOLDER CARD COMPONENT ---
const ViewAllCard = ({ hiddenAssets, totalCount, onClick }: { hiddenAssets: Asset[], totalCount: number, onClick: () => void }) => {
  // Take up to 9 items for the mini grid preview (3x3)
  const previewItems = hiddenAssets.slice(0, 9);
  
  return (
    <div 
      onClick={onClick}
      className="group relative w-full aspect-[4/3] rounded-2xl bg-slate-200/50 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:bg-slate-300/50 dark:hover:bg-white/10 hover:border-slate-400 dark:hover:border-white/20 backdrop-blur-sm cursor-pointer transition-all duration-300"
    >
      {/* Snake Border Animation */}
      <SnakeBorder />
      
      {/* Container simulating iOS Folder Padding */}
      <div className="absolute inset-0 p-1"> {/* p-1 is 0.25rem = 4px */}
        <div className="w-full h-full rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-950/50">
          <div className="w-full h-full grid grid-cols-3 grid-rows-3 gap-[2px] p-[2px]">
            {previewItems.map((asset, idx) => (
              <div key={idx} className="relative rounded-[4px] overflow-hidden bg-slate-300 dark:bg-slate-800">
                <img src={asset.previewUrl} alt="" className="w-full h-full object-cover opacity-80" />
              </div>
            ))}
            {/* Fill remaining slots to maintain grid structure if < 9 hidden items */}
            {Array.from({ length: Math.max(0, 9 - previewItems.length) }, (_, idx) => (
              <div key={`empty-${idx}`} className="bg-slate-300 dark:bg-white/5 rounded-[4px]" />
            ))}
          </div>
        </div>
      </div>

      {/* Overlay Label */}
      <div className="absolute inset-0 flex items-center justify-center z-20">
        <div className="px-4 py-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-300 dark:border-white/10 rounded-full flex items-center gap-2 shadow-2xl transform group-hover:scale-110 transition-transform">
          <Grid size={16} className="text-lime-600 dark:text-[#d1f366]" />
          <span className="text-xs font-bold text-slate-900 dark:text-white">查看全部（{totalCount}）</span>
        </div>
      </div>
    </div>
  );
};

// --- MODAL COMPONENT ---
const AssetModal = ({ isOpen, onClose, assets, onAssetClick }: { isOpen: boolean; onClose: () => void; assets: Asset[], onAssetClick: (asset: Asset) => void }) => {
  const [activeFilter, setActiveFilter] = useState<AssetType | 'all'>('all');
  
  const filterRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const { startDragSound, updateDragSound, stopDragSound } = useSpatialAudio();

  const availableTypes = useMemo(() => {
    const types = new Set(assets.map(a => a.type));
    return Array.from(types);
  }, [assets]);

  const groupedAssets = useMemo(() => {
    const groups: Record<string, Asset[]> = {};
    assets.forEach(asset => {
      if (!groups[asset.type]) groups[asset.type] = [];
      groups[asset.type].push(asset);
    });
    return groups;
  }, [assets]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!filterRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - filterRef.current.offsetLeft);
    setScrollLeft(filterRef.current.scrollLeft);
    startDragSound(e.clientX);
  };
  const handleMouseLeave = () => {
    setIsDragging(false);
    stopDragSound();
  };
  const handleMouseUp = () => {
    setIsDragging(false);
    stopDragSound();
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !filterRef.current) return;
    e.preventDefault();
    const x = e.pageX - filterRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    filterRef.current.scrollLeft = scrollLeft - walk;
    updateDragSound(e.clientX);
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
      <div 
        className="absolute inset-0 bg-slate-900/50 dark:bg-slate-950/90 backdrop-blur-sm transition-opacity animate-in fade-in duration-500"
        onClick={onClose}
      />
      <div className="relative w-full max-w-7xl h-[90vh] animate-in zoom-in-95 fade-in duration-300 flex items-center justify-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95%] h-[95%] bg-gradient-to-br from-[#d1f366] via-purple-600 to-blue-600 opacity-20 blur-[80px] rounded-full -z-10 pointer-events-none" />
        <div className="w-full h-full p-[12px] rounded-[32px] bg-slate-200/50 dark:bg-white/5 backdrop-blur-2xl border border-slate-300 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col">
          <div className="flex-1 flex flex-col w-full h-full bg-white/95 dark:bg-[#09090b]/95 rounded-[20px] overflow-hidden relative">
            <div className={`flex items-center justify-between px-8 py-6 border-b border-slate-200 dark:border-white/5 ${theme.bg.primary}`}>
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-full bg-[#d1f366]/20 dark:bg-[#d1f366]/10 flex items-center justify-center border border-[#d1f366]/30 dark:border-[#d1f366]/20">
                    <Box size={24} className="text-lime-600 dark:text-[#d1f366]" />
                 </div>
                 <div>
                   <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">制作资产</h2>
                   <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                      <Layers size={14} />
                      <span>{assets.length} items total</span>
                   </div>
                 </div>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors border border-slate-200 dark:border-white/5"
              >
                <X size={20} />
              </button>
            </div>
            <div 
                ref={filterRef}
                className="px-8 py-4 border-b border-slate-200 dark:border-white/5 bg-slate-100/50 dark:bg-[#09090b]/20 flex gap-2 overflow-x-auto no-scrollbar items-center cursor-grab active:cursor-grabbing select-none"
                onMouseDown={handleMouseDown}
                onMouseLeave={handleMouseLeave}
                onMouseUp={handleMouseUp}
                onMouseMove={handleMouseMove}
            >
              <div className="flex items-center gap-2 mr-4 text-slate-500 text-xs font-bold uppercase tracking-wider flex-shrink-0">
                <Filter size={14} />
                <span>筛选：</span>
              </div>
              <button onClick={() => setActiveFilter('all')} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap border flex-shrink-0 ${activeFilter === 'all' ? 'bg-slate-900 dark:bg-white text-white dark:text-black border-slate-900 dark:border-white' : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-white/5 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white'}`}>全部资产</button>
              {availableTypes.map(type => {
                const config = getAssetConfig(type as AssetType);
                const Icon = config.icon;
                const isActive = activeFilter === type;
                return (
                  <button key={type} onClick={() => setActiveFilter(type as AssetType)} className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap border flex-shrink-0 ${isActive ? `${config.bg.replace('/20', '/80')} ${config.color} border-transparent shadow-lg` : `bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-white/5 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white`}`}>
                    <Icon size={14} />
                    {config.label}
                  </button>
                );
              })}
            </div>
            <div className="flex-1 overflow-y-auto p-8 no-scrollbar bg-slate-50 dark:bg-gradient-to-b dark:from-[#09090b] dark:to-[#050507]">
               {activeFilter === 'all' ? (
                 <div key="all" className="flex flex-col gap-10 animate-in slide-in-from-bottom-8 fade-in duration-500">
                   {Object.entries(groupedAssets).map(([type, typeAssets]) => {
                     const assetsList = typeAssets as Asset[];
                     const config = getAssetConfig(type as AssetType);
                     const Icon = config.icon;
                     return (
                       <div key={type} className="">
                         <div className="flex items-center gap-3 mb-6">
                           <div className={`p-2 rounded-lg ${config.bg} ${config.color}`}><Icon size={18} /></div>
                           <h3 className="text-lg font-bold text-slate-900 dark:text-white">{config.label}</h3>
                           <div className="h-px flex-1 bg-gradient-to-r from-slate-200 dark:from-white/10 to-transparent ml-4" />
                           <div className="px-3 py-1 rounded-full bg-slate-200 dark:bg-white/10 backdrop-blur-md border border-slate-300 dark:border-white/5 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-sm whitespace-nowrap">数量：{assetsList.length}</div>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                           {assetsList.map(asset => (
                             <AssetCard
                               key={`modal-${asset.id}`}
                               asset={asset}
                               aspect="aspect-video"
                               onClick={() => onAssetClick(asset)}
                               onDownload={(target) => {
                                 recordAction(ACTION_IDS.DETAILS_ASSET_DOWNLOAD, target.name);
                                 downloadAssetFile(target.previewUrl, target.name);
                               }}
                             />
                           ))}
                         </div>
                       </div>
                     );
                   })}
                 </div>
               ) : (
                 <div key={activeFilter} className="animate-in slide-in-from-bottom-8 fade-in duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                       {assets.filter(a => a.type === activeFilter).map(asset => (
                         <AssetCard
                           key={`modal-filtered-${asset.id}`}
                           asset={asset}
                           aspect="aspect-video"
                           onClick={() => onAssetClick(asset)}
                           onDownload={(target) => {
                             recordAction(ACTION_IDS.DETAILS_ASSET_DOWNLOAD, target.name);
                             downloadAssetFile(target.previewUrl, target.name);
                           }}
                         />
                       ))}
                       <div className="aspect-video rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/10 flex flex-col items-center justify-center gap-3 group hover:border-slate-400 dark:hover:border-white/30 hover:bg-slate-100 dark:hover:bg-white/5 transition-all cursor-pointer">
                          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Box size={24} className="text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white" />
                          </div>
                          <span className="text-xs text-slate-500 font-medium group-hover:text-slate-900 dark:group-hover:text-white">新增 {activeFilter}</span>
                      </div>
                    </div>
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

// --- MAIN COMPONENT ---
export const AssetGallery: React.FC<AssetGalleryProps> = ({ assets = [] }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  
  const MAX_VISIBLE_ITEMS = 9;
  const hasOverflow = assets.length > MAX_VISIBLE_ITEMS;
  
  const visibleAssets = hasOverflow ? assets.slice(0, MAX_VISIBLE_ITEMS) : assets;
  const hiddenAssets = hasOverflow ? assets.slice(MAX_VISIBLE_ITEMS) : [];

  return (
    <div className="w-full px-6 md:px-12 py-12 mb-24">
      <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight mb-8 flex items-center gap-2">
        <Box size={20} className="text-lime-600 dark:text-[#d1f366]" />
        制作资产
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {visibleAssets.map((asset) => (
          <div key={asset.id} data-preview-id={`asset-${asset.id}`}>
            <AssetCard 
              asset={asset} 
              onClick={() => setSelectedAsset(asset)}
              onDownload={(target) => {
                recordAction(ACTION_IDS.DETAILS_ASSET_DOWNLOAD, target.name);
                downloadAssetFile(target.previewUrl, target.name);
              }}
            />
          </div>
        ))}

        {hasOverflow ? (
          <ViewAllCard 
            hiddenAssets={hiddenAssets} 
            totalCount={assets.length} 
            onClick={() => setIsModalOpen(true)} 
          />
        ) : (
          <div className="group relative aspect-[4/3] rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/10 flex flex-col items-center justify-center gap-3 hover:border-slate-400 dark:hover:border-white/30 hover:bg-slate-100 dark:hover:bg-white/5 transition-all cursor-pointer">
              <SnakeBorder />
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                  <Box size={24} className="text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white" />
              </div>
              <span className="text-xs text-slate-500 font-medium group-hover:text-slate-900 dark:group-hover:text-white">新增资产</span>
          </div>
        )}
      </div>
      
      {/* Full Grid Modal */}
      <AssetModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        assets={assets} 
        onAssetClick={(asset) => setSelectedAsset(asset)}
      />

      {/* Single Asset Preview Overlay */}
      {selectedAsset && (
        <AssetPreviewOverlay 
            asset={selectedAsset}
            onClose={() => setSelectedAsset(null)}
        />
      )}
      
      <style>{`
        .snake-border {
          stroke-dasharray: 100;
          stroke-dashoffset: 100; /* Start hidden */
          transition: stroke-dashoffset 0.8s cubic-bezier(0.25, 1, 0.5, 1);
        }
        .group:hover .snake-border {
          stroke-dashoffset: 0; /* Animate to full */
        }
      `}</style>
    </div>
  );
};
