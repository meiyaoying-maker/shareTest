import React from "react";
import { motion } from "framer-motion";
import { useTheme } from "../../../contexts/ThemeContext";
import { useHapticFeedback } from "../../../hooks/useHapticFeedback";
import { Moon, Sun, Monitor, Smartphone, Bell, Eye, PlayCircle } from "lucide-react";
import { theme as appTheme } from "../../../lib/theme";

export const Preferences: React.FC = () => {
  const { 
    theme, setTheme, 
    autoplay, setAutoplay, 
    soundEffects, setSoundEffects 
  } = useTheme();
  const { trigger } = useHapticFeedback();

  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    trigger('medium');
    setTheme(newTheme);
  };

  const themeOptions = [
    { id: "light", label: "浅色", icon: Sun },
    { id: "dark", label: "深色", icon: Moon },
    { id: "system", label: "跟随系统", icon: Monitor },
  ] as const;

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      {/* Theme Selection */}
      <section className="bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-xl">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
          <Eye size={20} className="text-[#d1f366]" />
          外观
        </h2>

        <div className="grid grid-cols-3 gap-4">
          {themeOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => handleThemeChange(option.id)}
              className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all active:scale-95 ${
                theme === option.id
                  ? "border-[#d1f366] bg-[#d1f366]/10 text-[#d1f366]"
                  : "border-slate-100 dark:border-white/5 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5"
              }`}
            >
              <option.icon size={24} />
              <span className="text-xs font-bold uppercase tracking-wider">{option.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* System Settings */}
      <section className="bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-xl">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
          <Smartphone size={20} className="text-[#d1f366]" />
          系统与反馈
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-black/20 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                <PlayCircle size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">自动播放视频</p>
                <p className="text-[10px] text-slate-500">自动播放项目预览内容</p>
              </div>
            </div>
            <Switch checked={autoplay} onChange={() => {
              trigger('light');
              setAutoplay(!autoplay);
            }} />
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-black/20 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl">
                <Smartphone size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">触感反馈</p>
                <p className="text-[10px] text-slate-500">交互时触发震动反馈</p>
              </div>
            </div>
            <Switch checked={soundEffects} onChange={() => {
              trigger('light');
              setSoundEffects(!soundEffects);
            }} />
          </div>
        </div>
      </section>
    </div>
  );
};

const Switch: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => {
  return (
    <button 
      onClick={onChange}
      className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
        checked ? "bg-[#d1f366]" : "bg-slate-300 dark:bg-slate-700"
      }`}
    >
      <motion.div 
        animate={{ x: checked ? 26 : 2 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-sm"
      />
    </button>
  );
};
