// Path: src/components/features/studio/ProjectForm.tsx
"use client";

import React, { useState } from "react";
import { ProjectData } from "../../../types/project";
import { StudioLayout } from "./StudioLayout";

// Editors
import { HeroEditor } from "./sections/HeroEditor";
import { InfoEditor } from "./sections/InfoEditor";
import { VideoManager } from "./sections/VideoManager";
import { TeamManager } from "./sections/TeamManager";
import { AssetManager } from "./sections/AssetManager";

// Preview Components
import { DetailsHero } from "../details/DetailsHero";
import { InfoSection } from "../details/InfoSection";
import { VideoReel } from "../details/VideoReel";
import { TeamCast } from "../details/TeamCast";
import { AssetGallery } from "../details/AssetGallery";
import { useHapticFeedback } from "../../../hooks/useHapticFeedback";
import { ProjectSchema } from "../../../types/ProjectSchema";
import { AlertCircle, ChevronUp } from "lucide-react";
import { Drawer } from "vaul";
import { theme } from "../../../lib/theme";
import { resolveProjectAccess } from "../../../lib/project-access";

interface ProjectFormProps {
  initialData: ProjectData;
  onSave: (data: ProjectData) => Promise<void>;
  onBack: () => void;
}

export const ProjectForm: React.FC<ProjectFormProps> = ({ initialData, onSave, onBack }) => {
  const [data, setData] = useState<ProjectData>(initialData);
  const [activeSection, setActiveSection] = useState("hero");
  const [isSaving, setIsSaving] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const previewRef = React.useRef<HTMLDivElement>(null);
  const { trigger } = useHapticFeedback();
  const currentAccess = resolveProjectAccess(data);

  const handleSave = async () => {
    if (!currentAccess.canEdit) {
      setValidationErrors({
        permission: "当前角色为只读，无法发布或保存该项目。",
      });
      trigger("error");
      return;
    }

    setIsSaving(true);
    setValidationErrors({});
    
    try {
      // Validate data using Zod
      ProjectSchema.parse(data);
      
      await onSave(data);
      trigger('success');
    } catch (e: any) {
      const issues = e?.issues ?? e?.errors;
      if (Array.isArray(issues)) {
        // Zod validation error (v4 uses issues, older adapters may expose errors)
        const errors: Record<string, string> = {};
        issues.forEach((err: any) => {
          const path = err.path.join('.');
          errors[path] = err.message;
        });
        setValidationErrors(errors);
        trigger('error');
        
        // Focus the first error field if possible
        if (issues.length > 0) {
          const firstErrorPath = issues[0].path;
          if (firstErrorPath.length > 0) {
            // Map zod path to section
            const section = firstErrorPath[0];
            setActiveSection(section);
            
            // Map to field if possible
            if (firstErrorPath.length > 1) {
              setFocusedField(firstErrorPath[1]);
            }
          }
        }
      } else {
        console.error("Save failed", e);
        trigger('error');
      }
    }
    setIsSaving(false);
  };

  // Scroll to focused element in preview
  React.useEffect(() => {
    if (focusedField && previewRef.current) {
      // Remove previous highlights
      const prevHighlighted = previewRef.current.querySelectorAll('.animate-ring-pulse-glimmer');
      prevHighlighted.forEach(el => el.classList.remove('animate-ring-pulse-glimmer', 'ring-2', 'ring-[#d1f366]'));

      const element = previewRef.current.querySelector(`[data-preview-id="${focusedField}"]`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.classList.add('animate-ring-pulse-glimmer', 'ring-2', 'ring-[#d1f366]', 'rounded-lg');
      }
    } else if (previewRef.current) {
      // Remove all highlights if no field is focused
      const prevHighlighted = previewRef.current.querySelectorAll('.animate-ring-pulse-glimmer');
      prevHighlighted.forEach(el => el.classList.remove('animate-ring-pulse-glimmer', 'ring-2', 'ring-[#d1f366]', 'rounded-lg'));
    }
    return () => {};
  }, [focusedField]);

  // Scroll to active section when navigation changes
  React.useEffect(() => {
    if (activeSection && previewRef.current) {
      const element = previewRef.current.querySelector(`[data-section-id="${activeSection}"]`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    return () => {};
  }, [activeSection]);

  // Render the specific editor based on active selection
  const renderEditor = () => {
    switch (activeSection) {
      case "hero":
        return <HeroEditor 
          data={data.hero} 
          onChange={(h) => setData({ ...data, hero: h })} 
          onFocus={setFocusedField}
        />;
      case "info":
        return <InfoEditor 
          data={data.info} 
          onChange={(i) => setData({ ...data, info: i })} 
          onFocus={setFocusedField}
        />;
      case "videos":
        return <VideoManager 
          data={data.videos} 
          onChange={(v) => setData({ ...data, videos: v })} 
          onFocus={setFocusedField}
        />;
      case "cast":
        return <TeamManager 
          data={data.cast} 
          onChange={(c) => setData({ ...data, cast: c })} 
          onFocus={setFocusedField}
        />;
      case "assets":
        return <AssetManager 
          data={data.assets} 
          onChange={(a) => setData({ ...data, assets: a })} 
          onFocus={setFocusedField}
        />;
      default:
        return <div>请选择一个编辑分区</div>;
    }
  };

  return (
    <>
      {Object.keys(validationErrors).length > 0 && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] bg-red-500/90 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 fade-in duration-300">
          <AlertCircle size={20} />
          <span className="font-medium text-sm">
            校验失败：{Object.values(validationErrors)[0]}
          </span>
          <button 
            onClick={() => setValidationErrors({})}
            className="ml-4 text-white/80 hover:text-white"
          >
            关闭
          </button>
        </div>
      )}
      <StudioLayout 
      title={data.hero.title || "未命名项目"} 
      onBack={onBack} 
      onSave={handleSave} 
      isSaving={isSaving}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
      userRole={currentAccess.role}
    >
      <div className="flex h-full flex-col md:flex-row relative">
        {/* LEFT: Editor Panel (Scrollable) - Desktop Only */}
        <div className={`hidden md:flex w-[400px] lg:w-[450px] md:max-w-[400px] lg:max-w-[450px] bg-white dark:bg-white border-r border-slate-200 dark:border-white/10 overflow-y-auto overflow-x-hidden no-scrollbar flex-shrink-0 z-10 shadow-xl flex-col`}>
          <div className="p-6 pb-3 flex-1 flex flex-col min-h-0 min-w-0">
             <div className="mb-6 shrink-0">
               <h2 className="text-xl font-bold text-slate-900 dark:text-white capitalize">{activeSection} 编辑</h2>
               <p className="text-slate-500 text-sm mt-1">在此修改项目内容</p>
             </div>
             <div className="min-w-0 flex-1 flex flex-col min-h-0">
               {renderEditor()}
             </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        <div className="md:hidden absolute bottom-4 left-1/2 -translate-x-1/2 z-50">
          <Drawer.Root open={isDrawerOpen} onOpenChange={setIsDrawerOpen} snapPoints={[0.5, 1]}>
            <Drawer.Trigger asChild>
              <button className="flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold rounded-full shadow-2xl">
                <ChevronUp size={20} />
                <span>打开编辑器</span>
              </button>
            </Drawer.Trigger>
            <Drawer.Portal>
              <Drawer.Overlay className="fixed inset-0 bg-black/40" />
              <Drawer.Content className={`bg-white/95 dark:bg-white/95 backdrop-blur-xl flex flex-col rounded-t-[20px] h-[90vh] mt-24 fixed bottom-0 left-0 right-0 z-[100] border-t border-slate-200 dark:border-white/10`}>
                <div className="p-4 bg-transparent rounded-t-[20px] flex-1 flex flex-col">
                  <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-slate-300 dark:bg-slate-600 mb-8" />
                  <div className="max-w-md w-full mx-auto flex-1 overflow-y-auto no-scrollbar">
                    <div className="mb-6 shrink-0">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white capitalize">{activeSection} 编辑</h2>
                      <p className="text-slate-500 text-sm mt-1">在此修改项目内容</p>
                    </div>
                    
                    {/* Mobile Section Navigation */}
                    <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar pb-2">
                      {["hero", "videos", "info", "cast", "assets"].map((section) => (
                        <button
                          key={section}
                          onClick={() => setActiveSection(section)}
                          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                            activeSection === section 
                              ? "bg-[#d1f366] text-black" 
                              : "bg-white/10 text-white hover:bg-white/20"
                          }`}
                        >
                          {section.charAt(0).toUpperCase() + section.slice(1)}
                        </button>
                      ))}
                    </div>

                    {renderEditor()}
                  </div>
                </div>
              </Drawer.Content>
            </Drawer.Portal>
          </Drawer.Root>
        </div>

        {/* RIGHT: Live Preview (Full Page Scroll) */}
        <div className="flex-1 bg-slate-100 dark:bg-black relative overflow-hidden">
           {/* Preview Container */}
           <div ref={previewRef} className={`w-full h-full overflow-y-auto no-scrollbar ${theme.bg.primary} relative`}>
              <div className="absolute top-4 right-6 z-50 px-3 py-1 bg-emerald-600 dark:bg-[#d1f366] text-white dark:text-black text-xs font-bold rounded shadow-lg uppercase tracking-wide pointer-events-none opacity-80">
                实时预览
              </div>
              
              <div className="origin-top transition-transform duration-300">
                {/* 
                  We render the FULL details page here so the user can scroll and see context.
                  We pass the LIVE data to these components.
                */}
                <div data-section-id="hero">
                  <DetailsHero 
                    title={data.hero.title}
                    subtitle={data.hero.subtitle}
                    description={data.hero.description}
                    backgroundImage={data.hero.backgroundImage}
                    posterImage={data.hero.posterImage}
                    releaseDate={data.hero.releaseDate}
                    authorName={data.hero.authorName}
                    authorAvatar={data.hero.authorAvatar}
                    watchNowUrl={data.hero.watchNowUrl}
                    listenPodcastUrl={data.hero.listenPodcastUrl}
                    listenPodcastTitle={data.hero.listenPodcastTitle}
                    listenPodcastDescription={data.hero.listenPodcastDescription}
                    focusedField={focusedField}
                  />
                </div>
                
                <div className={`${theme.bg.primary} relative z-10`}>
                   <div data-section-id="videos">
                     <VideoReel title="视频" videos={data.videos} focusedField={focusedField} />
                   </div>
                   <div data-section-id="info">
                     <InfoSection description={data.info.description} tags={data.info.tags} focusedField={focusedField} />
                   </div>
                   <div data-section-id="cast">
                     <TeamCast cast={data.cast} />
                   </div>
                   <div data-section-id="assets">
                     <AssetGallery assets={data.assets} />
                   </div>
                   <div className="h-24"></div>
                </div>
              </div>
           </div>
        </div>
      </div>
    </StudioLayout>
    </>
  );
};
