// Path: src/components/features/studio/StudioLayout.tsx
"use client";

import React from "react";
import { ArrowLeft, Save, Loader2, Layout, Video, Users, FileBox, FileText } from "lucide-react";

import { UserRole } from "../../../types/project";
import { theme } from "../../../lib/theme";

interface StudioLayoutProps {
  children: React.ReactNode;
  title: string;
  onBack: () => void;
  onSave?: () => void;
  isSaving?: boolean;
  activeSection?: string;
  onSectionChange?: (section: string) => void;
  userRole?: UserRole;
}

const NAV_ITEMS = [
  { id: "hero", label: "主视觉", icon: Layout },
  { id: "videos", label: "视频", icon: Video },
  { id: "info", label: "图文与标签", icon: FileText },
  { id: "cast", label: "主创成员", icon: Users },
  { id: "assets", label: "资产", icon: FileBox },
];

export const StudioLayout: React.FC<StudioLayoutProps> = ({
  children,
  title,
  onBack,
  onSave,
  isSaving,
  activeSection = "hero",
  onSectionChange,
  userRole = "VIEWER"
}) => {
  const canEdit = userRole === 'OWNER' || userRole === 'EDITOR';

  return (
    <div className={`flex flex-col h-screen ${theme.bg.primary} text-slate-900 dark:text-white overflow-hidden`}>
      {/* Header */}
      <header className="h-16 border-b border-slate-200 dark:border-white/10 flex items-center justify-between px-6 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md z-50">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <span className="text-xs font-bold text-emerald-600 dark:text-[#d1f366] uppercase tracking-wider">内容工作台</span>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 hidden md:inline-block">自动保存已关闭（演示）</span>
          {!canEdit && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-white/70">
              只读
            </span>
          )}
          {canEdit && (
            <button 
              onClick={onSave}
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2 bg-[#d1f366] hover:bg-[#bce055] text-slate-950 font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              <span>{isSaving ? '保存中...' : '发布'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Nav */}
        <aside className="hidden md:flex w-64 border-r border-slate-200 dark:border-white/10 bg-slate-100/50 dark:bg-slate-900/30 flex-col gap-2 p-4">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => onSectionChange?.(item.id)}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                activeSection === item.id 
                  ? "bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm dark:shadow-lg border border-slate-200 dark:border-white/5" 
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/5"
              }`}
            >
              <item.icon size={20} className={activeSection === item.id ? "text-emerald-600 dark:text-[#d1f366]" : ""} />
              <span className="font-medium text-sm">{item.label}</span>
              {activeSection === item.id && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-[#d1f366]" />
              )}
            </button>
          ))}
        </aside>

        {/* Content Area */}
        <main className={`flex-1 relative ${theme.bg.primary} overflow-hidden`}>
            {children}
        </main>
      </div>
    </div>
  );
};
