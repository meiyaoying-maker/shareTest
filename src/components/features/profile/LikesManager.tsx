import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Play, Trash2, Clock } from "lucide-react";
import { ProjectData } from "../../../types/project";
import { useHapticFeedback } from "../../../hooks/useHapticFeedback";
import { FeedbackState } from "../../ui/FeedbackState";
import { copy } from "../../../lib/copy";

interface LikesManagerProps {
  likedIds: string[];
  projects: ProjectData[];
  onProjectClick: (id: string) => void;
  onRemoveLike: (id: string) => void;
}

export const LikesManager: React.FC<LikesManagerProps> = ({ 
  likedIds, 
  projects, 
  onProjectClick,
  onRemoveLike 
}) => {
  const { trigger } = useHapticFeedback();
  const likedProjects = likedIds.map(id => projects.find(p => p.id === id)).filter(Boolean) as ProjectData[];

  if (likedProjects.length === 0) {
    return (
      <FeedbackState
        variant="empty"
        title={copy.profile.likes.emptyTitle}
        description={copy.profile.likes.emptyDescription}
      />
    );
  }

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {likedProjects.map((project) => (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="group relative aspect-[4/3] rounded-3xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all border border-slate-200 dark:border-white/10"
            >
              {/* Background Image */}
              <img 
                src={project.hero.backgroundImage} 
                alt={project.hero.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
              
              {/* Content */}
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 bg-[#d1f366] rounded text-[10px] font-bold text-black uppercase tracking-wider">
                    {project.hero.releaseDate}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-1 group-hover:text-[#d1f366] transition-colors">
                  {project.hero.title}
                </h3>
                <p className="text-white/60 text-xs line-clamp-1">
                  {project.hero.subtitle}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    trigger('medium');
                    onRemoveLike(project.id);
                  }}
                  className="w-10 h-10 bg-white/10 backdrop-blur-md hover:bg-red-500/20 border border-white/20 rounded-full flex items-center justify-center text-white hover:text-red-500 transition-all"
                >
                  <Trash2 size={18} />
                </button>
                <button 
                  onClick={() => onProjectClick(project.id)}
                  className="w-10 h-10 bg-[#d1f366] rounded-full flex items-center justify-center text-black shadow-lg"
                >
                  <Play size={20} className="fill-current" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
