// Path: src/app/profile/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { SidebarNavigation } from "../../components/features/home/SidebarNavigation";
import { LoadingScreen } from "../../components/ui/LoadingScreen";
import { theme } from "../../lib/theme";
import { useUserProfile } from "../../hooks/useUserProfile";
import { useApi } from "../../hooks/useApi";
import { listProjects, toggleProjectLike } from "../../lib/mock-domain";
import { ProfileHero } from "../../components/features/profile/ProfileHero";
import { CreatorStats } from "../../components/features/profile/CreatorStats";
import { AccountSettings } from "../../components/features/profile/AccountSettings";
import { CollectionsManager } from "../../components/features/profile/CollectionsManager";
import { ViewingHistory } from "../../components/features/profile/ViewingHistory";
import { Preferences } from "../../components/features/profile/Preferences";
import { ProjectsManager } from "../../components/features/profile/ProjectsManager";
import { LikesManager } from "../../components/features/profile/LikesManager";
import { FollowersManager } from "../../components/features/profile/FollowersManager";
import { ProfileUtilityBar } from "../../components/features/profile/ProfileUtilityBar";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { copy } from "../../lib/copy";

interface ProfilePageProps {
  onNavigate: (view: string, params?: Record<string, string>) => void;
}

type TabType = "projects" | "collections" | "likes" | "followers" | "history" | "settings" | "preferences";

export const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate }) => {
  const { user, isLoading, updateProfile, clearUserHistory, refresh } = useUserProfile();
  const { data: projects, execute: fetchProjects } = useApi(listProjects);
  const [activeTab, setActiveTab] = useState<TabType>("projects");

  useEffect(() => {
    fetchProjects();
    
    // Check URL for tab
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab") as TabType;
    if (tab && ["projects", "collections", "likes", "followers", "history", "settings", "preferences"].includes(tab)) {
      setActiveTab(tab);
    }
  }, [fetchProjects]);

  if (isLoading || !user || !projects) {
    return (
      <div className={`w-screen h-screen flex items-center justify-center ${theme.bg.primary}`}>
        <LoadingScreen fullScreen={false} message={copy.app.loading.creatorHub} />
      </div>
    );
  }

  return (
    <div className={`flex h-screen w-screen ${theme.bg.primary} text-slate-900 dark:text-white overflow-hidden font-sans`}>
      <div className="hidden md:block z-50">
        <SidebarNavigation onNavigate={onNavigate} activeView="profile" />
      </div>

      <main className="flex-1 h-full overflow-y-auto no-scrollbar relative">
        {/* Mobile Back Button */}
        <div className="md:hidden p-4">
          <button 
            onClick={() => onNavigate('home')}
            className="p-2 bg-white/10 backdrop-blur-md rounded-full text-slate-900 dark:text-white"
          >
            <ChevronLeft size={24} />
          </button>
        </div>

        {/* Hero Section */}
        <ProfileHero 
          user={user} 
          onEditAvatar={() => setActiveTab("settings")}
          onEditBackground={() => setActiveTab("settings")}
        />

        {/* Stats Section (Primary Navigation) */}
        <CreatorStats 
          stats={user.stats} 
          onStatClick={(tab) => setActiveTab(tab as TabType)}
          activeTab={activeTab}
        />

        {/* Utility Section (Secondary Navigation) */}
        <div className="px-6 md:px-12 mt-12 flex items-center gap-2">
          <div className="h-px flex-1 bg-slate-200 dark:bg-white/5" />
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">系统与工具</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-white/5" />
        </div>
        <ProfileUtilityBar 
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
        />

        {/* Tab Content */}
        <div className="px-0 md:px-6 mt-6 mb-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {activeTab === "projects" && (
                <ProjectsManager 
                  projects={projects}
                  onProjectClick={(id) => onNavigate("details", { id })}
                  onEdit={(id) => onNavigate("studio-edit", { id })}
                  onDelete={(id) => {
                    if (confirm("确认要删除该项目吗？")) {
                      // Mock delete logic
                      console.log("Deleting project", id);
                    }
                  }}
                  onCreate={() => onNavigate('studio-new')}
                />
              )}
              {activeTab === "collections" && (
                <CollectionsManager 
                  collectionIds={user.collections} 
                  projects={projects}
                  onProjectClick={(id) => onNavigate("details", { id })}
                  onReorder={(newIds) => updateProfile({ collections: newIds })}
                />
              )}
              {activeTab === "likes" && (
                <LikesManager 
                  likedIds={user.likes || []}
                  projects={projects}
                  onProjectClick={(id) => onNavigate("details", { id })}
                  onRemoveLike={async (id) => {
                    const target = projects.find(project => project.id === id);
                    if (!target?.interaction.likedByCurrentUser) return;
                    await toggleProjectLike(id);
                    await Promise.all([refresh(), fetchProjects()]);
                  }}
                />
              )}
              {activeTab === "followers" && (
                <FollowersManager 
                  followers={user.followers || []}
                  onRemove={(id) => {
                    const newFollowers = (user.followers || []).filter(f => f.id !== id);
                    updateProfile({ followers: newFollowers });
                  }}
                />
              )}
              {activeTab === "history" && (
                <ViewingHistory 
                  history={user.history} 
                  projects={projects}
                  onProjectClick={(id, progress) => {
                    onNavigate("details", { id, resume: String(progress || 0) });
                  }}
                  onClear={clearUserHistory}
                />
              )}
              {activeTab === "settings" && (
                <AccountSettings 
                  user={user} 
                  onSave={updateProfile} 
                />
              )}
              {activeTab === "preferences" && (
                <Preferences />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
