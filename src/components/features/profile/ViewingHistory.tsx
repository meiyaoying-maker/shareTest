import React from "react";
import { motion } from "framer-motion";
import { History, Trash2, Clock, PlayCircle } from "lucide-react";
import { ProjectData } from "../../../types/project";
import { UserData } from "../../../types/user";
import { useHapticFeedback } from "../../../hooks/useHapticFeedback";
import { FeedbackState } from "../../ui/FeedbackState";
import { copy } from "../../../lib/copy";

interface ViewingHistoryProps {
  history: UserData["history"];
  projects: ProjectData[];
  onProjectClick: (id: string, progress?: number) => void;
  onClear: () => void;
}

export const ViewingHistory: React.FC<ViewingHistoryProps> = ({ history, projects, onProjectClick, onClear }) => {
  const { trigger } = useHapticFeedback();
  const historyItems = history.map(h => {
    const project = projects.find(p => p.id === h.projectId);
    return { ...h, project };
  }).filter(h => h.project);

  if (historyItems.length === 0) {
    return (
      <FeedbackState
        variant="empty"
        title={copy.profile.history.emptyTitle}
        description={copy.profile.history.emptyDescription}
      />
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Clock size={20} className="text-[#d1f366]" />
          最近浏览
        </h2>
        <button 
          onClick={() => {
            trigger('medium');
            onClear();
          }}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"
        >
          <Trash2 size={14} />
          Clear All
        </button>
      </div>

      <div className="space-y-4">
        {historyItems.map((item, index) => (
          <motion.div
            key={`${item.projectId}-${index}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => {
              trigger('light');
              onProjectClick(item.projectId, item.progress);
            }}
            className="group flex items-center gap-4 p-3 bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl cursor-pointer hover:border-[#d1f366]/50 transition-all"
          >
            <div className="relative w-24 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-slate-200 dark:bg-slate-800">
              <img 
                src={item.project?.hero.backgroundImage} 
                alt={item.project?.hero.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80";
                }}
              />
              {/* Progress Bar Overlay */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/40">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${item.progress}%` }}
                  className="h-full bg-[#d1f366]"
                />
              </div>
              {/* Play Icon on Hover */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                <PlayCircle size={24} className="text-white" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-slate-800 dark:text-white truncate group-hover:text-[#d1f366] transition-colors">
                {item.project?.hero.title}
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {item.project?.hero.subtitle}
                </p>
                <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 dark:bg-white/5 rounded text-slate-400">
                  已观看 {item.progress}%
                </span>
              </div>
            </div>
            <div className="text-[10px] font-medium text-slate-400 dark:text-slate-500 whitespace-nowrap">
              {new Date(item.viewedAt).toLocaleDateString()}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
