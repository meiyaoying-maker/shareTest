'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Bookmark, Heart, FileEdit,
         Pencil, Upload, ArchiveIcon, Trash2, RotateCcw, Plus,
         CheckCircle, AlertTriangle } from 'lucide-react';
import {
  archiveProject,
  listProjects,
  publishProject,
  restoreProjectToDraft,
  unpublishProject
} from '../../lib/mock-domain';
import { ProjectData } from '../../types/project';
import { SidebarNavigation } from '../../components/features/home/SidebarNavigation';
import { DashboardHeader } from '../../components/features/home/DashboardHeader';
import { theme } from '../../lib/theme';
import { PermissionDeniedError, resolveProjectAccess } from '../../lib/project-access';
import { copy } from '../../lib/copy';

// Extend ProjectData locally for dashboard state
type DashboardProject = ProjectData & {
  views: number;
  saves: number;
  likes: number;
};

interface DashboardPageProps {
  onNavigate: (view: string) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onEdit, onCreate }) => {
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [filterTab, setFilterTab] = useState<'ALL' | 'PUBLISHED' | 'DRAFT' | 'ARCHIVED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toDashboardProject = (project: ProjectData): DashboardProject => ({
    ...project,
    views: project.analytics.views,
    saves: project.analytics.saves,
    likes: project.analytics.likes
  });

  const replaceProject = (updated: ProjectData) => {
    setProjects(prev => prev.map(project => (
      project.id === updated.id ? toDashboardProject(updated) : project
    )));
  };

  useEffect(() => {
    listProjects().then((raw) => {
      setProjects(raw.map(toDashboardProject));
    });
  }, []);

  const totalViews = projects.reduce((s, p) => s + (p.views ?? 0), 0);
  const totalLikes = projects.reduce((s, p) => s + (p.likes ?? 0), 0);
  const totalSaves = projects.reduce((s, p) => s + (p.saves ?? 0), 0);
  const publishedCount = projects.filter(p => p.status === 'PUBLISHED').length;
  const draftCount = projects.filter(p => p.status === 'DRAFT').length;

  const filteredProjects = projects.filter(p => {
    const matchesTab = filterTab === 'ALL' || p.status === filterTab;
    const matchesSearch = !searchQuery || 
      p.hero.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.hero.subtitle ?? '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handlePublish = async (id: string) => {
    try {
      const updated = await publishProject(id);
      replaceProject(updated);
      showToast(copy.dashboard.toast.published);
    } catch (error) {
      if (error instanceof PermissionDeniedError) {
        showToast(copy.dashboard.toast.publishDenied);
        return;
      }
      showToast(copy.dashboard.toast.publishFailed);
    }
  };

  const handleUnpublish = async (id: string) => {
    try {
      const updated = await unpublishProject(id);
      replaceProject(updated);
      showToast(copy.dashboard.toast.movedToDraft);
    } catch (error) {
      if (error instanceof PermissionDeniedError) {
        showToast(copy.dashboard.toast.publishDenied);
        return;
      }
      showToast(copy.dashboard.toast.operationFailed);
    }
  };

  const handleArchive = async (id: string) => {
    try {
      const updated = await archiveProject(id);
      replaceProject(updated);
      showToast(copy.dashboard.toast.archived);
    } catch (error) {
      if (error instanceof PermissionDeniedError) {
        showToast(copy.dashboard.toast.archiveDenied);
        return;
      }
      showToast(copy.dashboard.toast.archiveFailed);
    }
  };

  const handleRestore = async (id: string) => {
    try {
      const updated = await restoreProjectToDraft(id);
      replaceProject(updated);
      showToast(copy.dashboard.toast.restoredToDraft);
    } catch (error) {
      if (error instanceof PermissionDeniedError) {
        showToast(copy.dashboard.toast.archiveDenied);
        return;
      }
      showToast(copy.dashboard.toast.restoreFailed);
    }
  };

  const handleDeleteConfirm = (id: string) => {
    const target = projects.find((project) => project.id === id);
    if (!target || !resolveProjectAccess(target).canDelete) {
      setDeleteConfirmId(null);
      showToast(copy.dashboard.toast.deleteDenied);
      return;
    }
    setProjects(prev => prev.filter(p => p.id !== id));
    setDeleteConfirmId(null);
    showToast(copy.dashboard.toast.deleted);
  };

  return (
    <div className={`flex h-screen w-screen ${theme.bg.primary} text-white overflow-hidden`}>
      {/* Sidebar */}
      <div className="hidden md:block z-50">
        <SidebarNavigation 
          onNavigate={onNavigate} 
          activeView="dashboard" 
        />
      </div>

      {/* Main content area */}
      <main className="flex-1 h-full overflow-y-auto p-6 md:p-8 space-y-8">
        
        {/* ZONE 1: DashboardHeader (Stats + Search) */}
        <DashboardHeader
          totalViews={totalViews}
          totalLikes={totalLikes}
          totalSaves={totalSaves}
          publishedCount={publishedCount}
          draftCount={draftCount}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={setSearchQuery}
        />

        {/* ZONE 2: Creator Management */}
        <section>
          
          {/* Section header row */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-white">最近项目</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/60">
                {filteredProjects.length}
              </span>
            </div>
            {/* Status filter tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
              {(['ALL','PUBLISHED','DRAFT','ARCHIVED'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilterTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200
                    ${filterTab === tab 
                      ? 'bg-white/15 text-white shadow-sm' 
                      : 'text-white/40 hover:text-white/70'
                    }`}
                >
                  {tab === 'ALL' ? '全部' : tab === 'PUBLISHED' ? '已发布' : tab === 'DRAFT' ? '草稿' : '已归档'}
                </button>
              ))}
            </div>
          </div>

          {/* Project cards grid */}
          <motion.div 
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            <AnimatePresence>
              {filteredProjects.map(project => {
                const access = resolveProjectAccess(project);

                return (
                  <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  key={project.id}
                  className="group relative bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 transition-all"
                >
                  {/* Card Image */}
                  <div 
                    className="aspect-video w-full relative bg-black/50 cursor-pointer"
                    onClick={() => onEdit(project.id)}
                  >
                    <img 
                      src={project.hero.backgroundImage} 
                      alt={project.hero.title}
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                    
                    {/* Status Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold uppercase tracking-wider">
                      {project.status === 'PUBLISHED' && <><CheckCircle size={12} className="text-[#a3e635]" /><span className="text-[#a3e635]">已发布</span></>}
                      {project.status === 'DRAFT' && <><FileEdit size={12} className="text-[#fbbf24]" /><span className="text-[#fbbf24]">草稿</span></>}
                      {project.status === 'ARCHIVED' && <><ArchiveIcon size={12} className="text-white/50" /><span className="text-white/50">已归档</span></>}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div 
                      className="cursor-pointer mb-4"
                      onClick={() => onEdit(project.id)}
                    >
                      <h3 className="text-lg font-bold text-white mb-1 group-hover:text-[#a3e635] transition-colors line-clamp-1">
                        {project.hero.title || '未命名项目'}
                      </h3>
                      <p className="text-sm text-white/50 line-clamp-1">
                        {project.hero.subtitle || '暂无副标题'}
                      </p>
                    </div>

                    {/* Stats Row */}
                    <div className="flex items-center gap-4 mb-4 text-xs text-white/40">
                      <div className="flex items-center gap-1.5" title="浏览量">
                        <Eye size={14} />
                        <span>{project.views?.toLocaleString() || 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5" title="点赞数">
                        <Heart size={14} />
                        <span>{project.likes?.toLocaleString() || 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5" title="收藏数">
                        <Bookmark size={14} />
                        <span>{project.saves?.toLocaleString() || 0}</span>
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <button 
                        onClick={() => onEdit(project.id)}
                        className="flex items-center gap-2 text-xs font-medium text-white/70 hover:text-white transition-colors"
                        title={access.canEdit ? "编辑" : "只读查看"}
                      >
                        {access.canEdit ? <Pencil size={14} /> : <Eye size={14} />}
                        {access.canEdit ? '编辑' : '查看'}
                      </button>

                      <div className="flex items-center gap-2">
                        {project.status === 'DRAFT' && access.canPublish && (
                          <button 
                            onClick={() => void handlePublish(project.id)}
                            className="p-1.5 rounded-lg text-white/50 hover:text-[#a3e635] hover:bg-white/5 transition-colors"
                            title="发布"
                          >
                            <Upload size={16} />
                          </button>
                        )}
                        {project.status === 'PUBLISHED' && access.canPublish && (
                          <button 
                            onClick={() => void handleUnpublish(project.id)}
                            className="p-1.5 rounded-lg text-white/50 hover:text-[#fbbf24] hover:bg-white/5 transition-colors"
                            title="取消发布（移至草稿）"
                          >
                            <RotateCcw size={16} />
                          </button>
                        )}
                        {project.status !== 'ARCHIVED' && access.canArchive && (
                          <button 
                            onClick={() => void handleArchive(project.id)}
                            className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors"
                            title="归档"
                          >
                            <ArchiveIcon size={16} />
                          </button>
                        )}
                        {project.status === 'ARCHIVED' && access.canArchive && (
                          <button 
                            onClick={() => void handleRestore(project.id)}
                            className="p-1.5 rounded-lg text-white/50 hover:text-[#fbbf24] hover:bg-white/5 transition-colors"
                            title="恢复到草稿"
                          >
                            <RotateCcw size={16} />
                          </button>
                        )}
                        {access.canDelete && (
                          <button 
                            onClick={() => setDeleteConfirmId(project.id)}
                            className="p-1.5 rounded-lg text-white/50 hover:text-red-400 hover:bg-white/5 transition-colors"
                            title="删除"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                        {!access.canPublish && !access.canArchive && !access.canDelete && (
                          <span className="text-[10px] px-2 py-1 rounded-full bg-white/10 text-white/60">
                            只读
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Delete Confirmation Overlay */}
                  <AnimatePresence>
                    {deleteConfirmId === project.id && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-slate-900/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20"
                      >
                        <AlertTriangle size={32} className="text-red-400 mb-3" />
                        <h4 className="text-white font-bold mb-1">确认删除项目？</h4>
                        <p className="text-xs text-white/60 mb-6">该操作不可撤销。</p>
                        <div className="flex items-center gap-3 w-full">
                          <button 
                            onClick={() => setDeleteConfirmId(null)}
                            className="flex-1 py-2 rounded-xl bg-white/10 text-white text-sm font-medium hover:bg-white/20 transition-colors"
                          >
                            取消
                          </button>
                          <button 
                            onClick={() => handleDeleteConfirm(project.id)}
                            className="flex-1 py-2 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 text-sm font-medium hover:bg-red-500/30 transition-colors"
                          >
                            删除
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
                );
              })}

              {/* Empty State / Create New Card */}
              {filterTab === 'ALL' && !searchQuery && (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="group relative flex flex-col items-center justify-center min-h-[320px] rounded-2xl border-2 border-dashed border-white/10 hover:border-[#a3e635]/50 hover:bg-white/5 transition-all cursor-pointer gap-4"
                  onClick={onCreate}
                >
                  <div className="w-16 h-16 rounded-full bg-white/5 group-hover:bg-[#a3e635] flex items-center justify-center transition-colors shadow-lg">
                    <Plus size={32} className="text-white/50 group-hover:text-black" />
                  </div>
                  <span className="font-bold text-white/50 group-hover:text-white transition-colors">开始新建项目</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Global Toast */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full bg-slate-800 border border-white/10 shadow-2xl flex items-center gap-3 z-50"
              >
                <CheckCircle size={18} className="text-[#a3e635]" />
                <span className="text-sm font-medium text-white">{toastMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

        </section>
      </main>
    </div>
  );
};
