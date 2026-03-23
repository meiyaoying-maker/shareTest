import React, { Suspense, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { SidebarNavigation } from "./src/components/features/home/SidebarNavigation";
import { FeaturedHero } from "./src/components/features/home/FeaturedHero";
import { ContentRail } from "./src/components/features/home/ContentRail";
import { HomeEntryUnits } from "./src/components/features/home/HomeEntryUnits";
import { HomeBusinessExpansion } from "./src/components/features/home/HomeBusinessExpansion";
import type { HomeExploreSectionId } from "./src/components/features/home/HomeBusinessExpansion";
import { getProjectById } from "./src/lib/mock-db";
import { LoadingScreen } from "./src/components/ui/LoadingScreen";
import { useApi } from "./src/hooks/useApi";
import { Edit, Compass } from "lucide-react";
import { ThemeProvider } from "./src/contexts/ThemeContext";
import { theme } from "./src/lib/theme";
import { copy } from "./src/lib/copy";
import {
  AppView,
  NavigationParams,
  RouteState,
  buildRoute,
  parseRoute,
  resolveNavigationIntent,
} from "./src/lib/route-map";
import { ACTION_IDS, recordAction } from "./src/lib/action-map";
import { backOrFallback, ensureAppHistoryRoot, pushAppHistoryState } from "./src/lib/back-navigation";

const LazyEditProjectPage = React.lazy(() =>
  import("./src/app/studio/edit/page").then((mod) => ({ default: mod.EditProjectPage }))
);
const LazyNewProjectPage = React.lazy(() =>
  import("./src/app/studio/new/page").then((mod) => ({ default: mod.NewProjectPage }))
);
const LazyDashboardPage = React.lazy(() =>
  import("./src/app/dashboard/page").then((mod) => ({ default: mod.DashboardPage }))
);
const LazyProfilePage = React.lazy(() =>
  import("./src/app/profile/page").then((mod) => ({ default: mod.ProfilePage }))
);
const LazySettingsPage = React.lazy(() =>
  import("./src/app/settings/page").then((mod) => ({ default: mod.SettingsPage }))
);
const LazyTopicPage = React.lazy(() => import("./src/app/topic/page"));
const LazyTopicPreviewPage = React.lazy(() => import("./src/app/topic/[id]/preview/page"));
const LazySearchPage = React.lazy(() =>
  import("./src/app/search/page").then((mod) => ({ default: mod.SearchPage }))
);
const LazyFavoritesPage = React.lazy(() =>
  import("./src/app/favorites/page").then((mod) => ({ default: mod.FavoritesPage }))
);

const loadDetailsModule = () => import("./src/components/features/details");
const LazyDetailsHero = React.lazy(() => loadDetailsModule().then((mod) => ({ default: mod.DetailsHero })));
const LazyVideoReel = React.lazy(() => loadDetailsModule().then((mod) => ({ default: mod.VideoReel })));
const LazyInfoSection = React.lazy(() => loadDetailsModule().then((mod) => ({ default: mod.InfoSection })));
const LazyTeamCast = React.lazy(() => loadDetailsModule().then((mod) => ({ default: mod.TeamCast })));
const LazyAssetGallery = React.lazy(() => loadDetailsModule().then((mod) => ({ default: mod.AssetGallery })));

const DYNAMIC_VIEWS = new Set<AppView>(["details", "studio-edit", "topic", "topic-preview"]);

const FullScreenFallback = ({ message = copy.app.loading.generic }: { message?: string }) => (
  <LoadingScreen fullScreen={true} message={message} />
);

const UtilityPlaceholder = ({
  title,
  description,
  activeView,
  onNavigate,
}: {
  title: string;
  description: string;
  activeView: AppView;
  onNavigate: (view: string, params?: NavigationParams) => void;
}) => (
  <div className={`flex h-screen w-screen ${theme.bg.primary} text-slate-900 dark:text-white overflow-hidden font-sans`}>
    <div className="hidden md:block z-50">
      <SidebarNavigation onNavigate={onNavigate} activeView={activeView} />
    </div>
    <main className="flex-1 h-full overflow-y-auto no-scrollbar flex items-center justify-center px-8">
      <div className="max-w-xl w-full rounded-3xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-slate-900/40 backdrop-blur-xl p-10 text-center shadow-2xl">
        <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-[#d1f366] text-slate-900 flex items-center justify-center">
          <Compass size={26} />
        </div>
        <h1 className="text-3xl font-bold mb-3">{title}</h1>
        <p className="text-slate-600 dark:text-slate-300 mb-6">{description}</p>
        <button
          onClick={() => onNavigate("home")}
          className="px-5 py-2.5 rounded-full bg-slate-900 text-white dark:bg-[#d1f366] dark:text-slate-900 font-bold"
        >
          {copy.app.utility.backHome}
        </button>
      </div>
    </main>
  </div>
);

const TvDashboard = () => {
  const initialRoute = React.useMemo<RouteState>(
    () => parseRoute(window.location.pathname, window.location.search),
    []
  );

  const [currentView, setCurrentView] = useState<AppView>(initialRoute.view);
  const [activeProjectId, setActiveProjectId] = useState<string>(initialRoute.id || "1");
  const { data: detailsData, execute: fetchProject } = useApi(getProjectById);
  const [isTransitioning, setIsTransitioning] = useState(false);

  React.useEffect(() => {
    ensureAppHistoryRoot();
  }, []);

  const applyRouteState = React.useCallback((state: RouteState) => {
    setCurrentView(state.view);
    if (state.id) {
      setActiveProjectId(state.id);
    }
  }, []);

  React.useEffect(() => {
    const onPopState = () => {
      const route = parseRoute(window.location.pathname, window.location.search);
      applyRouteState(route);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [applyRouteState]);

  React.useEffect(() => {
    if (currentView === "details" && activeProjectId) {
      fetchProject(activeProjectId);
    }
  }, [currentView, activeProjectId, fetchProject]);

  const handleTransition = (callback: () => void) => {
    setIsTransitioning(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        callback();
        setIsTransitioning(false);
      });
    });
  };

  const navigateToRoute = React.useCallback(
    (target: RouteState) => {
      const normalized: RouteState = {
        ...target,
        id: DYNAMIC_VIEWS.has(target.view) ? target.id || activeProjectId || "1" : target.id,
      };

      handleTransition(() => {
        applyRouteState(normalized);

        const targetUrl = buildRoute(normalized);
        const currentUrl = `${window.location.pathname}${window.location.search}`;
        if (targetUrl !== currentUrl) {
          pushAppHistoryState(targetUrl);
        }
      });
    },
    [activeProjectId, applyRouteState]
  );

  const handleBackWithFallback = React.useCallback(
    (fallback: RouteState) => {
      backOrFallback(() => navigateToRoute(fallback));
    },
    [navigateToRoute]
  );

  const handleCreateNew = () => {
    navigateToRoute({ view: "studio-new" });
  };

  const handleEditProject = (id: string) => {
    navigateToRoute({ view: "studio-edit", id });
  };

  const handleViewDetails = (id: string) => {
    navigateToRoute({ view: "details", id });
  };

  const handleNavigate = (view: string, params?: NavigationParams) => {
    const route = resolveNavigationIntent(view, params, activeProjectId);
    navigateToRoute(route);
  };

  if (isTransitioning) {
    return <LoadingScreen fullScreen={true} message={copy.app.loading.transition} />;
  }

  if (currentView === "dashboard") {
    return (
      <Suspense fallback={<FullScreenFallback />}>
        <LazyDashboardPage onNavigate={handleNavigate} onEdit={handleEditProject} onCreate={handleCreateNew} />
      </Suspense>
    );
  }

  if (currentView === "studio-new") {
    return (
      <Suspense fallback={<FullScreenFallback message={copy.app.loading.studio} />}>
        <LazyNewProjectPage onBack={() => handleNavigate("dashboard")} onCreated={(id) => handleViewDetails(id)} />
      </Suspense>
    );
  }

  if (currentView === "studio-edit") {
    return (
      <Suspense fallback={<FullScreenFallback message={copy.app.loading.studio} />}>
        <LazyEditProjectPage id={activeProjectId} onBack={() => handleViewDetails(activeProjectId)} />
      </Suspense>
    );
  }

  if (currentView === "profile") {
    return (
      <Suspense fallback={<FullScreenFallback message={copy.app.loading.creatorHub} />}>
        <LazyProfilePage onNavigate={handleNavigate} />
      </Suspense>
    );
  }

  if (currentView === "settings") {
    return (
      <Suspense fallback={<FullScreenFallback />}>
        <LazySettingsPage onNavigate={handleNavigate} />
      </Suspense>
    );
  }

  if (currentView === "topic") {
    return (
      <Suspense fallback={<FullScreenFallback message={copy.app.loading.topic} />}>
        <LazyTopicPage
          id={activeProjectId}
          onNavigate={handleNavigate}
          onBack={() => handleBackWithFallback({ view: "home" })}
        />
      </Suspense>
    );
  }

  if (currentView === "topic-preview") {
    return (
      <Suspense fallback={<FullScreenFallback message={copy.app.loading.topic} />}>
        <LazyTopicPreviewPage onBack={() => handleBackWithFallback({ view: "topic", id: activeProjectId })} />
      </Suspense>
    );
  }

  if (currentView === "search") {
    return (
      <Suspense fallback={<FullScreenFallback />}>
        <LazySearchPage onNavigate={handleNavigate} onBack={() => handleBackWithFallback({ view: "home" })} />
      </Suspense>
    );
  }

  if (currentView === "favorites") {
    return (
      <Suspense fallback={<FullScreenFallback />}>
        <LazyFavoritesPage onNavigate={handleNavigate} onBack={() => handleBackWithFallback({ view: "home" })} />
      </Suspense>
    );
  }

  if (currentView === "not-found") {
    return (
      <UtilityPlaceholder
        title={copy.app.utility.notFoundTitle}
        description={copy.app.utility.notFoundDescription}
        activeView="home"
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentView === "details") {
    return (
      <div
        className={`flex h-screen w-screen ${theme.bg.primary} text-slate-900 dark:text-white overflow-hidden selection:bg-[#d1f366] selection:text-black font-sans transition-colors duration-500`}
      >
        <div className="hidden md:block z-50">
          <SidebarNavigation onNavigate={handleNavigate} activeView={currentView} />
        </div>

        <main className="flex-1 relative h-full overflow-y-auto no-scrollbar scroll-smooth">
          {detailsData ? (
            <Suspense fallback={<LoadingScreen fullScreen={false} message={copy.app.loading.details} />}>
              <div className="animate-fade-in-up relative">
                <div className="absolute top-8 right-8 z-50">
                  <button
                    onClick={() => handleEditProject(activeProjectId)}
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-full text-white font-bold transition-all hover:scale-105"
                  >
                    <Edit size={16} />
                    <span>编辑页面</span>
                  </button>
                </div>

                <LazyDetailsHero
                  onBack={() => handleBackWithFallback({ view: "home" })}
                  title={detailsData.hero.title}
                  subtitle={detailsData.hero.subtitle}
                  description={detailsData.hero.description}
                  backgroundImage={detailsData.hero.backgroundImage}
                  posterImage={detailsData.hero.posterImage}
                  releaseDate={detailsData.hero.releaseDate}
                  authorName={detailsData.hero.authorName}
                  authorAvatar={detailsData.hero.authorAvatar}
                  watchNowUrl={detailsData.hero.watchNowUrl}
                  listenPodcastUrl={detailsData.hero.listenPodcastUrl}
                  listenPodcastTitle={detailsData.hero.listenPodcastTitle}
                  listenPodcastDescription={detailsData.hero.listenPodcastDescription}
                />

                <div className={theme.bg.primary}>
                  <LazyVideoReel videos={detailsData.videos} />
                  <LazyInfoSection description={detailsData.info.description} tags={detailsData.info.tags} />
                  <LazyTeamCast cast={detailsData.cast} />
                  <LazyAssetGallery assets={detailsData.assets} />
                  <div className="h-24"></div>
                </div>
              </div>
            </Suspense>
          ) : (
            <div className={`w-full h-full flex items-center justify-center ${theme.bg.primary}`}>
              <LoadingScreen fullScreen={false} message={copy.app.loading.details} />
            </div>
          )}
        </main>

        <style>{`
          .no-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up {
            animation: fade-in-up 0.8s ease-out forwards;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div
      className={`flex h-screen w-screen ${theme.bg.primary} text-slate-900 dark:text-white overflow-hidden selection:bg-[#d1f366] selection:text-black font-sans transition-colors duration-500`}
    >
      <div className="hidden md:block z-50">
        <SidebarNavigation onNavigate={handleNavigate} activeView={currentView} />
      </div>

      <main className="flex-1 relative h-full overflow-y-auto no-scrollbar scroll-smooth">
        <FeaturedHero
          onPlayNowClick={(id) => {
            recordAction(ACTION_IDS.HOME_HERO_PLAY_NOW, id);
            handleNavigate("topic", { id });
          }}
          onDetailsClick={(id) => {
            recordAction(ACTION_IDS.HOME_HERO_DETAILS, id);
            handleViewDetails(id);
          }}
        >
          <div className="mt-8 md:mt-12 animate-fade-in-up">
            <ContentRail
              onPreview={(id) => {
                recordAction(ACTION_IDS.HOME_CARD_PREVIEW, id);
                handleNavigate("topic-preview", { id });
              }}
              onOpenDetails={(id) => handleViewDetails(id)}
            />
          </div>
        </FeaturedHero>
        <HomeEntryUnits
          onContinueWatching={(projectId, progress) => {
            recordAction(ACTION_IDS.HOME_CONTINUE_WATCHING, `${projectId}:${progress}`);
            handleNavigate("details", { id: projectId, resume: String(progress) });
          }}
          onBrowseHistory={() => {
            recordAction(ACTION_IDS.HOME_CONTINUE_HISTORY);
            handleNavigate("profile", { tab: "history" });
          }}
          onHotTopic={(projectId) => {
            recordAction(ACTION_IDS.HOME_HOT_TOPIC, projectId);
            handleNavigate("topic", { id: projectId });
          }}
          onQuickEntry={(target) => {
            if (target === "search") {
              recordAction(ACTION_IDS.HOME_QUICK_SEARCH);
              handleNavigate("search");
              return;
            }
            if (target === "favorites") {
              recordAction(ACTION_IDS.HOME_QUICK_FAVORITES);
              handleNavigate("favorites");
              return;
            }
            recordAction(ACTION_IDS.HOME_QUICK_DASHBOARD);
            handleNavigate("dashboard");
          }}
        />
        <HomeBusinessExpansion
          onOpenBestOf={(projectId) => {
            recordAction(ACTION_IDS.HOME_EXP_BESTOF, projectId);
            handleNavigate("topic", { id: projectId });
          }}
          onOpenStaffPick={(projectId) => {
            recordAction(ACTION_IDS.HOME_EXP_STAFF, projectId);
            handleNavigate("details", { id: projectId });
          }}
          onOpenContestRemix={(projectId) => {
            recordAction(ACTION_IDS.HOME_EXP_CONTEST_REMIX, projectId);
            handleNavigate("topic", { id: projectId });
          }}
          onOpenContestPage={() => {
            recordAction(ACTION_IDS.HOME_EXP_CONTEST_PAGE);
            handleNavigate("dashboard");
          }}
          onOpenStudio={(projectId) => {
            recordAction(ACTION_IDS.HOME_EXP_STUDIO, projectId);
            handleNavigate("topic-preview", { id: projectId });
          }}
          onOpenNewSong={(projectId) => {
            recordAction(ACTION_IDS.HOME_EXP_NEW_SONG, projectId);
            handleNavigate("topic", { id: projectId });
          }}
          onOpenCreator={(projectId) => {
            recordAction(ACTION_IDS.HOME_EXP_CREATORS, projectId);
            handleNavigate("details", { id: projectId });
          }}
          onOpenHook={(projectId) => {
            recordAction(ACTION_IDS.HOME_EXP_HOOKS, projectId);
            handleNavigate("topic-preview", { id: projectId });
          }}
          onSeeAll={(section: HomeExploreSectionId) => {
            const sectionActionMap: Record<HomeExploreSectionId, typeof ACTION_IDS[keyof typeof ACTION_IDS]> = {
              "best-of": ACTION_IDS.HOME_EXP_SEE_ALL_BESTOF,
              "staff-picks": ACTION_IDS.HOME_EXP_SEE_ALL_STAFF,
              contests: ACTION_IDS.HOME_EXP_SEE_ALL_CONTESTS,
              "made-with-studio": ACTION_IDS.HOME_EXP_SEE_ALL_STUDIO,
              "new-songs": ACTION_IDS.HOME_EXP_SEE_ALL_NEW_SONGS,
              creators: ACTION_IDS.HOME_EXP_SEE_ALL_CREATORS,
              hooks: ACTION_IDS.HOME_EXP_SEE_ALL_HOOKS,
            };
            recordAction(sectionActionMap[section] ?? ACTION_IDS.HOME_EXP_SEE_ALL);
            handleNavigate("search");
          }}
          onOpenDashboardCta={() => {
            recordAction(ACTION_IDS.HOME_EXP_CTA_DASHBOARD);
            handleNavigate("dashboard");
          }}
          onOpenCommunityCta={() => {
            recordAction(ACTION_IDS.HOME_EXP_CTA_COMMUNITY);
            handleNavigate("favorites");
          }}
        />
        <div className="h-24"></div>
      </main>

      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

const container = document.getElementById("root");
if (container) {
  let root = (window as Window & { _reactRoot?: ReturnType<typeof createRoot> })._reactRoot;
  if (!root) {
    root = createRoot(container);
    (window as Window & { _reactRoot?: ReturnType<typeof createRoot> })._reactRoot = root;
  }

  root.render(
    <ThemeProvider>
      <TvDashboard />
    </ThemeProvider>
  );
}
