
// Path: src/components/features/studio/components/ImageUploader.tsx
"use client";

import React, { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon, CheckCircle2, Loader2 } from "lucide-react";

interface ImageUploaderProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  aspectRatio?: "video" | "poster" | "square";
  onFocus?: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  value, 
  onChange, 
  label = "上传图片",
  aspectRatio = "video",
  onFocus
}) => {
  const [status, setStatus] = useState<"idle" | "uploading" | "success">("idle");
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const aspectClass = {
    video: "aspect-video",
    poster: "aspect-[2/3]",
    square: "aspect-square"
  }[aspectRatio];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      startSimulatedUpload(e.target.files[0]);
    }
  };

  const startSimulatedUpload = (file: File) => {
    setStatus("uploading");
    setProgress(0);

    // Simulation Loop
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 15;
      if (currentProgress > 90) {
        currentProgress = 90; // Hold at 90 until complete
      }
      setProgress(currentProgress);
    }, 200);

    // Complete after 2 seconds
    setTimeout(() => {
      clearInterval(interval);
      setProgress(100);
      setStatus("success");
      
      // Generate realistic mock URL based on type
      let mockUrl = "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=1200&q=80";
      if (aspectRatio === "poster") {
        mockUrl = "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=800&q=80";
      } else if (aspectRatio === "square") {
         mockUrl = "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80";
      }

      onChange(mockUrl);
      
      // Reset status after a moment to show preview
      setTimeout(() => setStatus("idle"), 500);
    }, 2000);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  // --- Render Preview State ---
  if (value && status === "idle") {
    return (
      <div className="space-y-2">
        {label && <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>}
        <div className={`relative w-full ${aspectClass} bg-slate-900 rounded-lg overflow-hidden border border-white/10 group`}>
          <img src={value} alt="预览图" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button 
              onClick={handleRemove}
              className="px-4 py-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg flex items-center gap-2 text-sm font-bold backdrop-blur-sm transition-all transform hover:scale-105"
            >
              <X size={16} /> 移除图片
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Render Upload/Progress State ---
  return (
    <div className="space-y-2">
      {label && <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>}
      <div 
        onClick={() => {
            status === 'idle' && inputRef.current?.click();
            onFocus?.();
        }}
        className={`relative w-full ${aspectClass} rounded-lg border-2 border-dashed transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center gap-3
        ${status === 'uploading' 
            ? 'bg-slate-900 border-transparent' 
            : 'bg-slate-900/30 border-white/10 hover:border-[#d1f366]/50 hover:bg-white/5'
        }`}
      >
        <input 
            type="file" 
            ref={inputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileSelect}
        />

        {status === 'idle' && (
            <>
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                    <Upload size={20} className="text-slate-400" />
                </div>
                <div className="text-center p-4">
                    <p className="text-sm font-bold text-slate-300">点击上传</p>
                    <p className="text-xs text-slate-500 mt-1">支持 SVG、PNG、JPG、GIF（最大 5MB）</p>
                </div>
            </>
        )}

        {status === 'uploading' && (
            <div className="w-full px-8 flex flex-col items-center gap-3">
                <Loader2 size={32} className="text-[#d1f366] animate-spin" />
                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-[#d1f366] transition-all duration-300 ease-out" 
                        style={{ width: `${progress}%` }} 
                    />
                </div>
                <p className="text-xs text-[#d1f366] font-mono">上传中... {Math.round(progress)}%</p>
            </div>
        )}

        {status === 'success' && (
            <div className="flex flex-col items-center gap-2 animate-in zoom-in duration-300">
                <CheckCircle2 size={40} className="text-[#d1f366]" />
                <span className="text-sm font-bold text-white">上传完成！</span>
            </div>
        )}
      </div>
    </div>
  );
};
