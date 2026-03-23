"use client";

import React, { useState, useRef, useEffect } from "react";
import { Upload, X, Music, CheckCircle2, Loader2, AlertCircle, Info } from "lucide-react";

interface AudioUploaderProps {
  value?: string;
  onChange: (url: string, filename?: string) => void;
  label?: string;
  onFocus?: () => void;
  title?: string;
  onTitleChange?: (title: string) => void;
  description?: string;
  onDescriptionChange?: (desc: string) => void;
  onFieldFocus?: (field: string | null) => void;
}

export const AudioUploader: React.FC<AudioUploaderProps> = ({ 
  value, 
  onChange, 
  label = "上传音频",
  onFocus,
  title,
  onTitleChange,
  description,
  onDescriptionChange,
  onFieldFocus
}) => {
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [uploadedFilename, setUploadedFilename] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (value && value.startsWith('blob:')) {
        URL.revokeObjectURL(value);
      }
    };
  }, [value]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Validate file type
      if (!file.type.startsWith("audio/")) {
        setStatus("error");
        setErrorMessage("文件格式不正确，请上传音频文件（MP3、WAV 等）。");
        return;
      }

      startSimulatedUpload(file);
    }
  };

  const startSimulatedUpload = (file: File) => {
    setStatus("uploading");
    setProgress(0);
    setErrorMessage("");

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
        
        // Generate local object URL for the uploaded audio
        if (value && value.startsWith('blob:')) {
          URL.revokeObjectURL(value);
        }
        const localUrl = URL.createObjectURL(file);

        setUploadedFilename(file.name);
        onChange(localUrl, file.name);
        
        // Reset status after a moment to show preview
        setTimeout(() => setStatus("idle"), 1000);
      }, 2000);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setUploadedFilename(null);
    onChange("");
    setStatus("idle");
  };

  // --- Render Preview State ---
  if (value && status === "idle") {
    // Extract filename from URL or use a default
    const displayFilename = uploadedFilename || (value.startsWith('blob:') ? '本地音频文件' : value.split('/').pop() || '已上传音频');
    
    return (
      <div className="space-y-2">
        {label && <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>}
        <div className="w-full bg-slate-900/80 rounded-xl border border-white/10 overflow-hidden flex flex-col">
          {/* Audio File Info & Actions */}
          <div className="p-4 flex items-start justify-between bg-white/5 border-b border-white/5 gap-3">
            <div className="flex items-start gap-3 overflow-hidden flex-1 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#d1f366]/20 flex items-center justify-center shrink-0 mt-0.5">
                <Music size={20} className="text-[#d1f366]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white break-words leading-snug">{displayFilename}</p>
                <p className="text-xs text-slate-400 break-all whitespace-normal mt-1.5 leading-relaxed">{value}</p>
              </div>
            </div>
            <div className="flex flex-col xl:flex-row items-end xl:items-center gap-2 shrink-0 mt-1">
              <button 
                onClick={() => inputRef.current?.click()}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
                title="重新上传音频"
              >
                <Upload size={14} />
                <span>重新上传音频</span>
              </button>
              <button 
                onClick={handleRemove}
                className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
                title="删除音频"
              >
                <X size={14} />
                <span>删除音频</span>
              </button>
            </div>
          </div>

          {/* Hidden file input for re-upload */}
          <input 
            type="file" 
            ref={inputRef} 
            className="hidden" 
            accept="audio/*" 
            onChange={handleFileSelect}
          />

          {/* Metadata Form */}
          {(onTitleChange || onDescriptionChange) && (
            <div className="p-4 space-y-4">
              {onTitleChange && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    播客标题
                  </label>
                  <input
                    type="text"
                    value={title || ""}
                    onChange={(e) => onTitleChange(e.target.value)}
                    onFocus={() => onFieldFocus?.("listenPodcastTitle")}
                    onBlur={() => onFieldFocus?.(null)}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#d1f366] transition-colors"
                    placeholder="例如：导演解读"
                  />
                  <div className="flex items-start gap-1.5 mt-1.5">
                    <Info size={14} className="text-blue-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-400 leading-tight">
                      该标题会显示在播客播放器的主标题位置。
                    </p>
                  </div>
                </div>
              )}
              
              {onDescriptionChange && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>播客摘要</span>
                    <span className={`${(description?.length || 0) >= 80 ? 'text-red-400' : 'text-slate-500'} font-normal`}>
                      {description?.length || 0}/80
                    </span>
                  </label>
                  <textarea
                    value={description || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.length <= 80) {
                        onDescriptionChange(val);
                      }
                    }}
                    onFocus={() => onFieldFocus?.("listenPodcastDescription")}
                    onBlur={() => onFieldFocus?.(null)}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#d1f366] transition-colors resize-none h-20"
                    placeholder="简要描述本期播客内容..."
                    maxLength={80}
                  />
                  <div className="flex items-start gap-1.5 mt-1.5">
                    <Info size={14} className="text-blue-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-400 leading-tight">
                      最多 80 个字符。该摘要会作为播放器副标题展示。
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- Render Upload/Progress/Error State ---
  return (
    <div className="space-y-2">
      {label && <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>}
      <div 
        onClick={() => {
            if (status === 'idle' || status === 'error') {
              inputRef.current?.click();
            }
            onFocus?.();
        }}
        className={`relative w-full h-32 rounded-lg border-2 border-dashed transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center gap-3
        ${status === 'uploading' 
            ? 'bg-slate-900 border-transparent' 
            : status === 'error'
            ? 'bg-red-500/5 border-red-500/50 hover:bg-red-500/10'
            : 'bg-slate-900/30 border-white/10 hover:border-[#d1f366]/50 hover:bg-white/5'
        }`}
      >
        <input 
            type="file" 
            ref={inputRef} 
            className="hidden" 
            accept="audio/*" 
            onChange={handleFileSelect}
        />

        {(status === 'idle' || status === 'error') && (
            <>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${status === 'error' ? 'bg-red-500/10' : 'bg-white/5'}`}>
                    {status === 'error' ? (
                      <AlertCircle size={20} className="text-red-500" />
                    ) : (
                      <Upload size={20} className="text-slate-400" />
                    )}
                </div>
                <div className="text-center px-4">
                    {status === 'error' ? (
                      <p className="text-sm font-medium text-red-400">{errorMessage}</p>
                    ) : (
                      <>
                        <p className="text-sm font-bold text-slate-300">点击上传音频</p>
                        <p className="text-xs text-slate-500 mt-1">支持 MP3、WAV、OGG（最大 50MB）</p>
                      </>
                    )}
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
