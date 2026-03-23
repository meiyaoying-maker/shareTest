"use client";

import React from "react";
import { ArrowLeft, Bookmark, Heart, Home } from "lucide-react";
import { SidebarNavigation } from "../../components/features/home/SidebarNavigation";
import { LoadingScreen } from "../../components/ui/LoadingScreen";
import { getCurrentUser } from "../../lib/mock-db";
import { listProjects, toggleProjectLike, toggleProjectSave } from "../../lib/mock-domain";
import { useApi } from "../../hooks/useApi";
import { theme } from "../../lib/theme";

interface FavoritesPageProps {
  onNavigate: (view: string, params?: Record<string, string>) => void;
  onBack: () => void;
}

type ActiveTab = "saved" | "liked";

export const FavoritesPage: React.FC<FavoritesPageProps> = ({ onNavigate, onBack }) => {
  const { data: user, execute: fetchUser, isPending: isUserPending } = useApi(getCurrentUser);
  const { data: projects, execute: fetchProjects, isPending: isProjectsPending } = useApi(listProjects);
  const [activeTab, setActiveTab] = React.useState<ActiveTab>("saved");

  const refreshAll = React.useCallback(async () => {
    await Promise.all([fetchUser(), fetchProjects()]);
  }, [fetchProjects, fetchUser]);

  React.useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const visibleProjects = React.useMemo(() => {
    if (!user || !projects) {
      return [];
    }
    const targetIds = activeTab === "saved" ? user.collections : user.likes;
    const idSet = new Set(targetIds);
    return projects.filter((project) => idSet.has(project.id));
  }, [activeTab, projects, user]);

  const loading = isUserPending || isProjectsPending || !user || !projects;

  return (
    <div className={`flex h-screen w-screen ${theme.bg.primary} text-slate-900 dark:text-white overflow-hidden font-sans`}>
      <div className="hidden md:block z-50">
        <SidebarNavigation onNavigate={onNavigate} activeView="favorites" />
      </div>
      <main className="flex-1 h-full overflow-y-auto no-scrollbar px-6 md:px-10 py-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full border border-slate-300 dark:border-white/15 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">收藏</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">收藏与点赞内容一站式浏览</p>
          </div>
        </div>

        <div className="mt-6 inline-flex rounded-xl border border-slate-300 dark:border-white/15 p-1 bg-white/70 dark:bg-white/5">
          <button
            onClick={() => setActiveTab("saved")}
            className={`px-4 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "saved" ? "bg-slate-900 text-white dark:bg-lime-300 dark:text-slate-900" : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <Bookmark size={14} className="inline-block mr-1.5" />
            收藏
          </button>
          <button
            onClick={() => setActiveTab("liked")}
            className={`px-4 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "liked" ? "bg-slate-900 text-white dark:bg-lime-300 dark:text-slate-900" : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <Heart size={14} className="inline-block mr-1.5" />
            点赞
          </button>
        </div>

        {loading && (
          <div className="mt-10">
            <LoadingScreen fullScreen={false} message="收藏内容加载中" />
          </div>
        )}

        {!loading && visibleProjects.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {visibleProjects.map((project) => (
              <article
                key={project.id}
                className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden bg-white/80 dark:bg-white/5"
              >
                <div
                  className="aspect-video overflow-hidden cursor-pointer"
                  onClick={() => onNavigate("details", { id: project.id })}
                >
                  <img src={project.hero.backgroundImage} alt={project.hero.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-4">
                  <h2 className="font-semibold line-clamp-1">{project.hero.title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-1 mt-1">{project.hero.subtitle}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      onClick={() => onNavigate("details", { id: project.id })}
                      className="flex-1 text-sm px-3 py-2 rounded-xl bg-slate-900 text-white dark:bg-lime-300 dark:text-slate-900 font-medium"
                    >
                      查看详情
                    </button>
                    <button
                      onClick={() => onNavigate("topic-preview", { id: project.id })}
                      className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/20 text-sm"
                    >
                      预览
                    </button>
                    {activeTab === "saved" ? (
                      <button
                        onClick={async () => {
                          await toggleProjectSave(project.id);
                          await refreshAll();
                        }}
                        className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/20 text-sm"
                      >
                        取消收藏
                      </button>
                    ) : (
                      <button
                        onClick={async () => {
                          await toggleProjectLike(project.id);
                          await refreshAll();
                        }}
                        className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/20 text-sm"
                      >
                        取消点赞
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && visibleProjects.length === 0 && (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-10 text-center">
            <h3 className="text-lg font-semibold">当前列表为空</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">去首页浏览内容并完成收藏/点赞后会在这里展示。</p>
            <button
              onClick={() => onNavigate("home")}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white dark:bg-lime-300 dark:text-slate-900 text-sm font-medium"
            >
              <Home size={14} />
              返回首页
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
