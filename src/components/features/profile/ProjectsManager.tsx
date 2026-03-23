import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutGrid, Plus, MoreVertical, Edit2, Trash2, ExternalLink, Search } from "lucide-react";
import { ProjectData } from "../../../types/project";
import { useHapticFeedback } from "../../../hooks/useHapticFeedback";
import { FeedbackState } from "../../ui/FeedbackState";
import { copy } from "../../../lib/copy";

interface ProjectsManagerProps {
  projects: ProjectData[];
  onProjectClick: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}

export const ProjectsManager: React.FC<ProjectsManagerProps> = ({ 
  projects, 
  onProjectClick, 
  onEdit, 
  onDelete,
  onCreate 
}) => {
  const { trigger } = useHapticFeedback();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const filteredProjects = projects.filter(p => 
    p.hero.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.hero.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder={copy.profile.projects.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-[#d1f366] transition-all"
          />
        </div>
        
        <button 
          onClick={() => {
            trigger('medium');
            onCreate();
          }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-[#d1f366] text-black font-bold rounded-2xl hover:bg-[#bce055] transition-all active:scale-95 shadow-lg shadow-[#d1f366]/20"
        >
          <Plus size={18} />
          <span>{copy.profile.projects.newProject}</span>
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project) => (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="group relative bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all"
            >
              {/* Thumbnail */}
              <div 
                className="aspect-video relative overflow-hidden cursor-pointer"
                onClick={() => onProjectClick(project.id)}
              >
                <img 
                  src={project.hero.backgroundImage} 
                  alt={project.hero.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <span className="text-white text-xs font-bold flex items-center gap-1">
                    <ExternalLink size={12} />
                    查看详情
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="p-4 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-800 dark:text-white truncate">
                    {project.hero.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {project.hero.subtitle}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-white/5 rounded-full text-slate-500">
                      {project.updatedAt}
                    </span>
                  </div>
                </div>

                {/* Actions Menu */}
                <div className="relative">
                  <button 
                    onClick={() => setActiveMenu(activeMenu === project.id ? null : project.id)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-colors"
                  >
                    <MoreVertical size={18} className="text-slate-400" />
                  </button>

                  <AnimatePresence>
                    {activeMenu === project.id && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setActiveMenu(null)}
                        />
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: 10 }}
                          className="absolute right-0 bottom-full mb-2 w-40 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl z-20 overflow-hidden"
                        >
                          <button 
                            onClick={() => {
                              onEdit(project.id);
                              setActiveMenu(null);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                          >
                            <Edit2 size={16} />
                            编辑
                          </button>
                          <button 
                            onClick={() => {
                              onDelete(project.id);
                              setActiveMenu(null);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 size={16} />
                            删除
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredProjects.length === 0 && (
        <FeedbackState
          variant="empty"
          title={copy.profile.projects.emptyTitle}
          description={copy.profile.projects.emptyDescription}
        />
      )}
    </div>
  );
};
