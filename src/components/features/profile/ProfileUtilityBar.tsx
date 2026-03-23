import React from "react";
import { motion } from "framer-motion";
import { History, User, Settings, Sparkles } from "lucide-react";
import { useHapticFeedback } from "../../../hooks/useHapticFeedback";

interface ProfileUtilityBarProps {
  activeTab: string;
  onTabChange: (tab: any) => void;
}

export const ProfileUtilityBar: React.FC<ProfileUtilityBarProps> = ({ activeTab, onTabChange }) => {
  const { trigger } = useHapticFeedback();

  const utilities = [
    { id: "history", label: "历史", icon: History, color: "text-amber-500", bg: "bg-amber-500/10" },
    { id: "settings", label: "账号", icon: User, color: "text-blue-500", bg: "bg-blue-500/10" },
    { id: "preferences", label: "偏好", icon: Settings, color: "text-slate-500", bg: "bg-slate-500/10" },
  ] as const;

  return (
    <div className="px-6 md:px-12 mt-8">
      <div className="flex flex-wrap items-center gap-3">
        {utilities.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              trigger('light');
              onTabChange(item.id);
            }}
            className={`group relative flex items-center gap-3 px-6 py-3 rounded-2xl transition-all duration-300 active:scale-95 ${
              activeTab === item.id
                ? "bg-white dark:bg-slate-800 shadow-lg shadow-black/5 border border-[#d1f366]/30"
                : "bg-slate-100/50 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 border border-transparent"
            }`}
          >
            <div className={`p-2 rounded-xl transition-colors ${
              activeTab === item.id ? item.bg : "bg-slate-200/50 dark:bg-white/5"
            }`}>
              <item.icon size={18} className={activeTab === item.id ? item.color : "text-slate-400"} />
            </div>
            
            <div className="flex flex-col items-start">
              <span className={`text-sm font-bold ${
                activeTab === item.id ? "text-slate-800 dark:text-white" : "text-slate-500"
              }`}>
                {item.label}
              </span>
              {activeTab === item.id && (
                <motion.span 
                  layoutId="utility-active"
                  className="text-[10px] text-[#d1f366] font-bold uppercase tracking-tighter"
                >
                  当前
                </motion.span>
              )}
            </div>

            {/* Decorative Sparkle for active */}
            {activeTab === item.id && (
              <motion.div 
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute -top-1 -right-1"
              >
                <Sparkles size={12} className="text-[#d1f366]" />
              </motion.div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
