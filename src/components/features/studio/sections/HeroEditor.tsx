
// Path: src/components/features/studio/sections/HeroEditor.tsx
"use client";

import React from "react";
import { ProjectHero } from "../../../../types/project";
import { Calendar, User } from "lucide-react";
import { ImageUploader } from "../components/ImageUploader";
import { AudioUploader } from "../components/AudioUploader";

interface HeroEditorProps {
  data: ProjectHero;
  onChange: (data: ProjectHero) => void;
  onFocus?: (field: string | null) => void;
}

export const HeroEditor: React.FC<HeroEditorProps> = ({ data, onChange, onFocus }) => {
  const handleChange = (field: keyof ProjectHero, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const handleMultiChange = (updates: Partial<ProjectHero>) => {
    onChange({ ...data, ...updates });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 min-w-0">
      <div className="grid gap-6 min-w-0">
        {/* Title */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">标题</label>
          <input
            type="text"
            value={data.title}
            onChange={(e) => handleChange("title", e.target.value)}
            onFocus={() => onFocus?.("title")}
            onBlur={() => onFocus?.(null)}
            className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#d1f366] transition-colors truncate"
            placeholder="例如：沙丘：第二部"
          />
        </div>

        {/* Subtitle */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">副标题</label>
          <input
            type="text"
            value={data.subtitle}
            onChange={(e) => handleChange("subtitle", e.target.value)}
            onFocus={() => onFocus?.("subtitle")}
            onBlur={() => onFocus?.(null)}
            className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#d1f366] transition-colors truncate"
            placeholder="例如：史诗再启"
          />
        </div>

        {/* Short Description */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">主视觉简介</label>
          <textarea
            value={data.description}
            onChange={(e) => handleChange("description", e.target.value)}
            onFocus={() => onFocus?.("description")}
            onBlur={() => onFocus?.(null)}
            rows={3}
            className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#d1f366] transition-colors resize-none"
            placeholder="请输入主视觉区域的简要说明..."
          />
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Calendar size={12} /> 发布日期
            </label>
            <input
              type="text"
              value={data.releaseDate}
              onChange={(e) => handleChange("releaseDate", e.target.value)}
              onFocus={() => onFocus?.("releaseDate")}
              onBlur={() => onFocus?.(null)}
              className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#d1f366] transition-colors truncate"
              placeholder="例如：2024 年 3 月"
            />
          </div>
           <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <User size={12} /> 作者/导演
            </label>
            <input
              type="text"
              value={data.authorName}
              onChange={(e) => handleChange("authorName", e.target.value)}
              onFocus={() => onFocus?.("authorName")}
              onBlur={() => onFocus?.(null)}
              className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#d1f366] transition-colors truncate"
              placeholder="例如：丹尼斯·维伦纽瓦"
            />
          </div>
        </div>

        {/* Watch Now URL */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            观看链接
          </label>
          <input
            type="text"
            value={data.watchNowUrl || ""}
            onChange={(e) => handleChange("watchNowUrl", e.target.value)}
            onFocus={() => onFocus?.("watchNowUrl")}
            onBlur={() => onFocus?.(null)}
            className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#d1f366] transition-colors truncate"
            placeholder="例如：https://www.youtube.com/embed/..."
          />
        </div>

        {/* Listen to Podcast URL */}
        <div className="space-y-4">
          <AudioUploader
            label="播客音频链接"
            value={data.listenPodcastUrl || ""}
            onChange={(url, filename) => {
              const updates: Partial<ProjectHero> = { listenPodcastUrl: url };
              if (filename) {
                // Remove extension from filename for the title
                updates.listenPodcastTitle = filename.replace(/\.[^/.]+$/, "");
              }
              handleMultiChange(updates);
            }}
            onFocus={() => onFocus?.("listenPodcastUrl")}
            title={data.listenPodcastTitle || ""}
            onTitleChange={(val) => handleChange("listenPodcastTitle", val)}
            description={data.listenPodcastDescription || ""}
            onDescriptionChange={(val) => handleChange("listenPodcastDescription", val)}
            onFieldFocus={onFocus}
          />
        </div>

        {/* Image Uploaders */}
        <div className="pt-4 border-t border-white/5 space-y-6">
            <ImageUploader 
                label="背景图（16:9）" 
                value={data.backgroundImage} 
                onChange={(url) => handleChange("backgroundImage", url)}
                aspectRatio="video"
                onFocus={() => onFocus?.("backgroundImage")}
            />

            <ImageUploader 
                label="海报图（竖版）" 
                value={data.posterImage} 
                onChange={(url) => handleChange("posterImage", url)}
                aspectRatio="poster"
                onFocus={() => onFocus?.("posterImage")}
            />
        </div>
      </div>
    </div>
  );
};
