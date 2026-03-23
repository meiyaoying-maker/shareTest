import React, { useMemo } from "react";
import { UserData } from "../../../types/user";
import { LayoutGrid, Heart, Users, Bookmark } from "lucide-react";

interface CreatorStatsProps {
  stats: UserData["stats"];
  onStatClick?: (tab: string) => void;
  activeTab?: string;
}

export const CreatorStats: React.FC<CreatorStatsProps> = React.memo(({ stats, onStatClick, activeTab }) => {
  const statItems = useMemo(() => [
    { id: "projects", label: "项目", value: stats.projects, icon: LayoutGrid, color: "text-blue-500" },
    { id: "collections", label: "收藏", value: stats.collections, icon: Bookmark, color: "text-purple-500" },
    { id: "likes", label: "点赞", value: stats.likes, icon: Heart, color: "text-red-500" },
    { id: "followers", label: "关注者", value: stats.followers, icon: Users, color: "text-emerald-500" },
  ], [stats.projects, stats.collections, stats.likes, stats.followers]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-6 md:px-12 mt-8">
      {statItems.map((item) => (
        <button 
          key={item.id}
          onClick={() => onStatClick?.(item.id)}
          className={`bg-white dark:bg-slate-900/50 backdrop-blur-md border rounded-2xl p-4 flex flex-col items-center justify-center shadow-sm hover:shadow-md transition-all hover:-translate-y-1 ${
            activeTab === item.id 
              ? "border-[#d1f366] ring-1 ring-[#d1f366]/50" 
              : "border-slate-200 dark:border-white/10"
          }`}
        >
          <item.icon className={`${item.color} mb-2`} size={20} />
          <span className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white">
            {item.value.toLocaleString()}
          </span>
          <span className="text-[10px] md:text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {item.label}
          </span>
          {activeTab === item.id && (
            <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#d1f366] shadow-[0_0_8px_#d1f366]" />
          )}
        </button>
      ))}
    </div>
  );
});

CreatorStats.displayName = "CreatorStats";
