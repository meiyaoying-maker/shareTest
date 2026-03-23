// Path: src/app/settings/page.tsx
"use client";

import React from "react";
import { SidebarNavigation } from "../../components/features/home/SidebarNavigation";
import { useTheme } from "../../contexts/ThemeContext";
import { Moon, Sun, Monitor } from "lucide-react";
import { theme as appTheme } from "../../lib/theme";

interface SettingsPageProps {
  onNavigate: (view: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const { theme, setTheme } = useTheme();

  return (
    <div className={`flex h-screen w-screen ${appTheme.bg.primary} text-slate-900 dark:text-white overflow-hidden font-sans`}>
      <div className="hidden md:block z-50">
        <SidebarNavigation onNavigate={onNavigate} activeView="settings" />
      </div>

      <main className="flex-1 h-full overflow-y-auto p-8 md:p-12 relative">
        <div className="mb-12">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">设置</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">管理你的偏好与账号配置。</p>
        </div>

        <div className="max-w-3xl space-y-12">
          {/* Appearance Section */}
          <section>
            <h2 className="text-xl font-bold mb-6 border-b border-slate-200 dark:border-white/10 pb-2">外观</h2>
            
            <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-medium mb-4">主题偏好</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Light Theme Option */}
                <button 
                  onClick={() => setTheme('light')}
                  className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                    theme === 'light' 
                      ? 'border-[#d1f366] bg-[#d1f366]/10' 
                      : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-900">
                    <Sun size={24} />
                  </div>
                  <span className="font-medium">浅色</span>
                </button>

                {/* Dark Theme Option */}
                <button 
                  onClick={() => setTheme('dark')}
                  className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                    theme === 'dark' 
                      ? 'border-[#d1f366] bg-[#d1f366]/10' 
                      : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-white">
                    <Moon size={24} />
                  </div>
                  <span className="font-medium">深色</span>
                </button>

                {/* System Theme Option */}
                <button 
                  onClick={() => setTheme('system')}
                  className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                    theme === 'system' 
                      ? 'border-[#d1f366] bg-[#d1f366]/10' 
                      : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                    <Monitor size={24} />
                  </div>
                  <span className="font-medium">跟随系统</span>
                </button>

              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
