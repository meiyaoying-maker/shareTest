
// Path: src/components/features/home/SidebarNavigation.tsx
"use client";

import React from "react";
import { Home, Search, Heart, Plus, LayoutDashboard, Settings } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

interface SidebarNavigationProps {
  className?: string;
  onNavigate?: (view: string) => void;
  activeView?: string;
}

export const SidebarNavigation: React.FC<SidebarNavigationProps> = ({ 
  className = "", 
  onNavigate,
  activeView = "home"
}) => {
  const NavItem = ({ view, icon: Icon, tooltip }: { view: string; icon: any; tooltip: string }) => {
    const isActive = activeView === view;
    return (
      <button 
        onClick={() => onNavigate?.(view)}
        className={`relative group w-[52px] h-[52px] flex items-center justify-center rounded-[20px] 
        transition-all hover:scale-105 border
        ${isActive 
          ? 'bg-slate-900/5 dark:bg-white/10 border-slate-900/10 dark:border-white/20 text-slate-900 dark:text-white shadow-lg' 
          : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
        
        {/* Tooltip */}
        <div className="absolute left-14 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-xl">
          {tooltip}
        </div>
      </button>
    );
  };

  return (
    <nav
      className={`flex flex-col items-center py-6 w-[72px] 
      bg-white/80 dark:bg-slate-950/80 
      backdrop-blur-xl border 
      border-slate-200 dark:border-white/10 
      rounded-[30px] my-[20px] ml-[10px] h-[calc(100vh-40px)] 
      shadow-2xl shadow-slate-200/50 dark:shadow-black/50 
      transition-colors duration-300
      ${className}`}
    >
      {/* Top: User / Dashboard */}
      <div className="mb-8 group relative">
        <div 
          onClick={() => onNavigate?.('profile')}
          className="w-[42px] h-[42px] rounded-full overflow-hidden border-2 border-white dark:border-slate-800 ring-2 ring-transparent hover:ring-[#d1f366] transition-all cursor-pointer shadow-md"
        >
          <img
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80"
            alt="用户头像"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute left-14 top-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-xl">
           创作者中心
        </div>
      </div>

      {/* Viewer Navigation */}
      <div className="flex flex-col gap-4 w-full items-center">
        <NavItem view="home" icon={Home} tooltip="首页" />
        <NavItem view="search" icon={Search} tooltip="搜索" />
        <NavItem view="favorites" icon={Heart} tooltip="收藏" />
      </div>

      {/* Visual Divider */}
      <div className="w-8 h-px bg-slate-200 dark:bg-white/10 my-6" />

      {/* Creator Studio Navigation */}
      <div className="flex flex-col gap-4 w-full items-center">
        {/* Create New */}
        <button 
          onClick={() => onNavigate?.('studio-new')}
          className="w-[48px] h-[48px] rounded-2xl bg-[#d1f366] hover:bg-[#bce055] text-slate-900 flex items-center justify-center transition-all hover:scale-105 shadow-[0_4px_12px_rgba(209,243,102,0.3)] group relative"
        >
          <Plus size={24} strokeWidth={2.5} />
           <div className="absolute left-14 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-xl">
            新建项目
          </div>
        </button>

        <NavItem view="dashboard" icon={LayoutDashboard} tooltip="创作者工作台" />
        <button 
          onClick={() => {
            onNavigate?.('profile-settings');
          }}
          className={`relative group w-[52px] h-[52px] flex items-center justify-center rounded-[20px] 
          transition-all hover:scale-105 border
          ${activeView === 'settings' 
            ? 'bg-slate-900/5 dark:bg-white/10 border-slate-900/10 dark:border-white/20 text-slate-900 dark:text-white shadow-lg' 
            : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Settings size={20} strokeWidth={activeView === 'settings' ? 2 : 1.5} />
          <div className="absolute left-14 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-xl">
            设置
          </div>
        </button>
      </div>

      {/* Bottom: Theme Toggle */}
      <div className="mt-auto pb-6">
          <ThemeToggle />
      </div>
    </nav>
  );
};
