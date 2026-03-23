"use client";

import React from "react";
import { ArrowLeft, Compass, Search as SearchIcon, Sparkles } from "lucide-react";
import { SidebarNavigation } from "../../components/features/home/SidebarNavigation";
import { LoadingScreen } from "../../components/ui/LoadingScreen";
import { listProjects } from "../../lib/mock-domain";
import { useApi } from "../../hooks/useApi";
import { theme } from "../../lib/theme";

interface SearchPageProps {
  onNavigate: (view: string, params?: Record<string, string>) => void;
  onBack: () => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({ onNavigate, onBack }) => {
  const { data: projects, execute: fetchProjects, isPending } = useApi(listProjects);
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const filteredProjects = React.useMemo(() => {
    if (!projects) {
      return [];
    }
    const keyword = query.trim().toLowerCase();
    if (!keyword) {
      return projects.slice(0, 8);
    }
    return projects
      .filter((project) => {
        return (
          project.hero.title.toLowerCase().includes(keyword) ||
          project.hero.subtitle.toLowerCase().includes(keyword) ||
          project.info.tags.some((tag) => tag.toLowerCase().includes(keyword))
        );
      })
      .slice(0, 12);
  }, [projects, query]);

  return (
    <div className={`flex h-screen w-screen ${theme.bg.primary} text-slate-900 dark:text-white overflow-hidden font-sans`}>
      <div className="hidden md:block z-50">
        <SidebarNavigation onNavigate={onNavigate} activeView="search" />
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
            <h1 className="text-2xl md:text-3xl font-bold">搜索</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">检索专题并直达详情 / 专题页 / 预览页</p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-xl p-4 md:p-5 flex items-center gap-3">
          <SearchIcon size={18} className="text-slate-500" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="输入标题、副标题或标签关键词..."
            className="w-full bg-transparent outline-none text-sm md:text-base placeholder:text-slate-400"
          />
        </div>

        {isPending && (
          <div className="mt-10">
            <LoadingScreen fullScreen={false} message="搜索数据加载中" />
          </div>
        )}

        {!isPending && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden bg-white/80 dark:bg-white/5 hover:border-lime-400 dark:hover:border-lime-300 transition-colors"
              >
                <div
                  className="aspect-video overflow-hidden cursor-pointer"
                  onClick={() => onNavigate("details", { id: project.id })}
                >
                  <img
                    src={project.hero.backgroundImage}
                    alt={project.hero.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4">
                  <h2 className="font-semibold line-clamp-1">{project.hero.title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-1 mt-1">{project.hero.subtitle}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {project.info.tags.slice(0, 3).map((tag) => (
                      <span
                        key={`${project.id}-${tag}`}
                        className="text-xs px-2 py-1 rounded-full bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      onClick={() => onNavigate("details", { id: project.id })}
                      className="flex-1 text-sm px-3 py-2 rounded-xl bg-slate-900 text-white dark:bg-lime-300 dark:text-slate-900 font-medium"
                    >
                      查看详情
                    </button>
                    <button
                      onClick={() => onNavigate("topic", { id: project.id })}
                      className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/20 text-sm"
                    >
                      专题页
                    </button>
                    <button
                      onClick={() => onNavigate("topic-preview", { id: project.id })}
                      className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/20 text-sm"
                    >
                      预览
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {!isPending && filteredProjects.length === 0 && (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-10 text-center">
            <div className="inline-flex w-12 h-12 rounded-full bg-slate-200 dark:bg-white/10 items-center justify-center mb-3">
              <Compass size={20} />
            </div>
            <h3 className="text-lg font-semibold">没有匹配结果</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">换一个关键词，或从快捷入口浏览热门专题。</p>
            <button
              onClick={() => onNavigate("home")}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white dark:bg-lime-300 dark:text-slate-900 text-sm font-medium"
            >
              <Sparkles size={14} />
              返回首页
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
