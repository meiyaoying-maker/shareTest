import React, { useState } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { Bookmark, Play, GripVertical } from "lucide-react";
import { ProjectData } from "../../../types/project";
import { useHapticFeedback } from "../../../hooks/useHapticFeedback";
import { FeedbackState } from "../../ui/FeedbackState";
import { copy } from "../../../lib/copy";

interface CollectionsManagerProps {
  collectionIds: string[];
  projects: ProjectData[];
  onProjectClick: (id: string) => void;
  onReorder?: (newIds: string[]) => void;
}

export const CollectionsManager: React.FC<CollectionsManagerProps> = ({ 
  collectionIds, 
  projects, 
  onProjectClick,
  onReorder 
}) => {
  const { trigger } = useHapticFeedback();
  const [items, setItems] = useState(collectionIds);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const collectionProjects = items.map(id => projects.find(p => p.id === id)).filter(Boolean) as ProjectData[];

  const handleReorder = (newItems: string[]) => {
    setItems(newItems);
    if (onReorder) onReorder(newItems);
    trigger('light');
  };

  if (collectionProjects.length === 0) {
    return (
      <FeedbackState
        variant="empty"
        title={copy.profile.collections.emptyTitle}
        description={copy.profile.collections.emptyDescription}
      />
    );
  }

  return (
    <div className="relative p-6">
      {/* Background Hover Preview */}
      <AnimatePresence>
        {hoveredId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-0 pointer-events-none"
          >
            <img 
              src={projects.find(p => p.id === hoveredId)?.hero.posterImage} 
              alt="Preview" 
              className="w-full h-full object-cover blur-3xl scale-110"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Reorder.Group 
        axis="y" 
        values={items} 
        onReorder={handleReorder}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10"
      >
        {collectionProjects.map((project) => (
          <Reorder.Item
            key={project.id}
            value={project.id}
            onDragStart={() => trigger('medium')}
            onMouseEnter={() => setHoveredId(project.id)}
            onMouseLeave={() => setHoveredId(null)}
            className="group relative aspect-video rounded-3xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all border border-slate-200 dark:border-white/20 bg-white/10 backdrop-blur-2xl"
          >
            <div onClick={() => onProjectClick(project.id)} className="w-full h-full">
              {/* Background Image */}
              <img 
                src={project.hero.backgroundImage} 
                alt={project.hero.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80";
                }}
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
              
              {/* Content */}
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 bg-white/20 backdrop-blur-md rounded text-[10px] font-bold text-white uppercase tracking-wider">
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

              {/* Action Button */}
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <div className="w-10 h-10 bg-[#d1f366] rounded-full flex items-center justify-center text-black shadow-lg">
                  <Play size={20} className="fill-current" />
                </div>
              </div>

              {/* Drag Handle */}
              <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="p-2 bg-white/20 backdrop-blur-md rounded-xl text-white cursor-grab active:cursor-grabbing">
                  <GripVertical size={16} />
                </div>
              </div>
            </div>
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
};
