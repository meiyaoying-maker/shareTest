// Path: src/components/features/studio/sections/VideoManager.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { ProjectVideo } from "../../../../types/project";
import { Trash2, Plus, GripVertical, Upload, Link as LinkIcon, Film, Image as ImageIcon, Loader2 } from "lucide-react";
import { SortableList, DragHandle } from "../components/SortableList";

interface VideoManagerProps {
  data: ProjectVideo[];
  onChange: (data: ProjectVideo[]) => void;
  onFocus?: (field: string) => void;
}

const DEFAULT_POSTER = "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80";

// Sub-component for individual video item logic
const VideoItem = ({ 
    video, 
    onUpdate, 
    onRemove,
    onFocus
}: { 
    video: ProjectVideo; 
    onUpdate: (id: string, field: keyof ProjectVideo, value: string) => void;
    onRemove: (id: string) => void;
    onFocus?: (field: string | null) => void;
}) => {
    const [isCapturing, setIsCapturing] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    // Cleanup blob URLs
    useEffect(() => {
        return () => {
            if (video.thumbnail && video.thumbnail.startsWith('blob:')) {
                URL.revokeObjectURL(video.thumbnail);
            }
        };
    }, [video.thumbnail]);

    // Auto-extract duration when metadata loads
    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            const duration = videoRef.current.duration;
            const minutes = Math.floor(duration / 60);
            const seconds = Math.floor(duration % 60);
            const formatted = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            onUpdate(video.id, "duration", formatted);
        }
    };

    // Capture Frame to Poster
    const handleCaptureFrame = () => {
        if (!videoRef.current) return;
        setIsCapturing(true);
        try {
            const canvas = document.createElement("canvas");
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext("2d");
            if (ctx) {
                ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
                onUpdate(video.id, "thumbnail", dataUrl);
            }
        } catch (e) {
            console.error("Capture failed", e);
        }
        setTimeout(() => setIsCapturing(false), 500);
    };

    return (
        <div className="group bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-xl p-4 flex gap-4 items-start shadow-sm hover:shadow-md transition-all select-none">
            {/* Drag Handle */}
            <DragHandle className="mt-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-grab active:cursor-grabbing">
                <GripVertical size={20} />
            </DragHandle>
            
            {/* Thumbnail Preview / Capture Area */}
            <div className="w-32 flex flex-col gap-2">
                <div className="aspect-video bg-slate-100 dark:bg-black rounded-lg overflow-hidden border border-slate-200 dark:border-white/10 relative group/thumb">
                    <img 
                        src={video.thumbnail || DEFAULT_POSTER} 
                        alt="" 
                        className="w-full h-full object-cover" 
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = DEFAULT_POSTER;
                        }}
                    />
                    {/* Hover Upload Overlay */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                        <label className="cursor-pointer flex flex-col items-center gap-1 text-white hover:text-[#d1f366] transition-colors">
                            <Upload size={16} />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-center leading-tight">更换<br/>封面</span>
                            <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        const file = e.target.files[0];
                                        const objectUrl = URL.createObjectURL(file);
                                        onUpdate(video.id, "thumbnail", objectUrl);
                                    }
                                }} 
                            />
                        </label>
                    </div>
                    {/* Hidden Video for Logic */}
                    {video.videoUrl && (video.videoUrl.startsWith('blob:') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(video.videoUrl)) && (
                        <video 
                            ref={videoRef}
                            className="hidden" 
                            onLoadedMetadata={handleLoadedMetadata} 
                        >
                            <source src={video.videoUrl} onError={(e) => { e.currentTarget.onerror = null; }} />
                        </video>
                    )}
                </div>
                {/* Capture Button */}
                {video.videoUrl && (
                     <button 
                        onClick={handleCaptureFrame}
                        disabled={isCapturing}
                        className="w-full py-1 text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-white/10 hover:bg-[#d1f366] hover:text-black dark:hover:text-black text-slate-500 dark:text-slate-400 rounded flex items-center justify-center gap-1 transition-colors"
                     >
                        {isCapturing ? <Loader2 size={10} className="animate-spin" /> : <ImageIcon size={10} />}
                        设为封面
                     </button>
                )}
            </div>

            {/* Inputs */}
            <div className="flex-1 space-y-4">
                <input
                    type="text"
                    value={video.title}
                    onChange={(e) => onUpdate(video.id, "title", e.target.value)}
                    onFocus={() => onFocus?.(`video-${video.id}`)}
                    onBlur={() => onFocus?.(null)}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-white/10 px-0 py-1 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#d1f366] transition-colors"
                    placeholder="视频标题"
                />

                {/* External URL Input */}
                <div className="flex items-center gap-3">
                    <div className="flex-1 relative min-w-0">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <LinkIcon size={12} className="text-slate-400" />
                        </div>
                        <input
                            type="text"
                            value={video.videoUrl || ""}
                            onChange={(e) => onUpdate(video.id, "videoUrl", e.target.value)}
                            onFocus={() => onFocus?.(`video-${video.id}`)}
                            onBlur={() => onFocus?.(null)}
                            className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-600 dark:text-slate-300 focus:outline-none focus:border-[#d1f366] focus:ring-1 focus:ring-[#d1f366] transition-all truncate"
                            placeholder="外部视频链接（例如 https://...）"
                        />
                    </div>
                    <div className="w-24 relative">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                            <span className="text-[9px] font-bold text-slate-400 uppercase">时长</span>
                        </div>
                        <input
                            type="text"
                            value={video.duration}
                            onChange={(e) => onUpdate(video.id, "duration", e.target.value)}
                            onFocus={() => onFocus?.(`video-${video.id}`)}
                            onBlur={() => onFocus?.(null)}
                            className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-lg pl-9 pr-2 py-2 text-xs text-slate-600 dark:text-slate-300 focus:outline-none focus:border-[#d1f366] focus:ring-1 focus:ring-[#d1f366] transition-all text-center font-mono"
                            placeholder="00:00"
                        />
                    </div>
                </div>
            </div>

            {/* Remove Action */}
            <button onClick={() => onRemove(video.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                <Trash2 size={16} />
            </button>
        </div>
    );
};

export const VideoManager: React.FC<VideoManagerProps> = ({ data, onChange, onFocus }) => {
  const addVideo = () => {
    const newVideo: ProjectVideo = {
      id: Math.random().toString(36).substr(2, 9),
      title: "新视频片段",
      thumbnail: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80",
      duration: "00:00",
      videoUrl: ""
    };
    onChange([...data, newVideo]);
  };

  const updateVideo = (id: string, field: keyof ProjectVideo, value: string) => {
    onChange(data.map(v => v.id === id ? { ...v, [field]: value } : v));
  };

  const removeVideo = (id: string) => {
    onChange(data.filter(v => v.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-white/10">
        <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">视频列表</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">管理视频章节与片段。</p>
        </div>
        <button 
            onClick={addVideo} 
            className="flex items-center gap-2 px-3 py-1.5 bg-[#d1f366] hover:bg-[#bce055] text-slate-900 text-xs font-bold rounded-lg transition-colors shadow-sm"
        >
          <Plus size={14} /> 添加视频
        </button>
      </div>

      <div className="space-y-4">
        {data.length > 0 ? (
          <SortableList
            items={data}
            onReorder={onChange}
            renderItem={(video: ProjectVideo) => (
              <VideoItem 
                 video={video}
                 onUpdate={updateVideo}
                 onRemove={removeVideo}
                 onFocus={onFocus}
              />
            )}
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20">
             <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-white/5 flex items-center justify-center mb-3">
                <Film size={24} className="text-slate-400" />
             </div>
             <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">暂无已添加视频。</span>
             <button onClick={addVideo} className="mt-4 text-[#d1f366] text-xs font-bold hover:underline">开始添加视频</button>
          </div>
        )}
      </div>
    </div>
  );
};
