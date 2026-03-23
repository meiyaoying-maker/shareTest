export const ACTION_IDS = {
  HOME_HERO_PLAY_NOW: "home.hero.play-now",
  HOME_HERO_DETAILS: "home.hero.details",
  HOME_CARD_PREVIEW: "home.card.preview",
  HOME_CONTINUE_WATCHING: "home.unit.continue-watching",
  HOME_CONTINUE_HISTORY: "home.unit.continue-history",
  HOME_HOT_TOPIC: "home.unit.hot-topic",
  HOME_QUICK_SEARCH: "home.quick-entry.search",
  HOME_QUICK_FAVORITES: "home.quick-entry.favorites",
  HOME_QUICK_DASHBOARD: "home.quick-entry.dashboard",
  HOME_EXP_BESTOF: "home.expansion.bestof.open",
  HOME_EXP_STAFF: "home.expansion.staff.open",
  HOME_EXP_CONTEST_REMIX: "home.expansion.contest.remix",
  HOME_EXP_CONTEST_PAGE: "home.expansion.contest.page",
  HOME_EXP_STUDIO: "home.expansion.studio.open",
  HOME_EXP_NEW_SONG: "home.expansion.newsongs.open",
  HOME_EXP_CREATORS: "home.expansion.creators.open",
  HOME_EXP_HOOKS: "home.expansion.hooks.open",
  HOME_EXP_SEE_ALL: "home.expansion.see-all",
  HOME_EXP_SEE_ALL_BESTOF: "home.expansion.bestof.see-all",
  HOME_EXP_SEE_ALL_STAFF: "home.expansion.staff.see-all",
  HOME_EXP_SEE_ALL_CONTESTS: "home.expansion.contests.see-all",
  HOME_EXP_SEE_ALL_STUDIO: "home.expansion.studio.see-all",
  HOME_EXP_SEE_ALL_NEW_SONGS: "home.expansion.newsongs.see-all",
  HOME_EXP_SEE_ALL_CREATORS: "home.expansion.creators.see-all",
  HOME_EXP_SEE_ALL_HOOKS: "home.expansion.hooks.see-all",
  HOME_EXP_CTA_DASHBOARD: "home.expansion.cta.dashboard",
  HOME_EXP_CTA_COMMUNITY: "home.expansion.cta.favorites",
  DETAILS_HERO_BACK: "details.hero.back",
  DETAILS_HERO_WATCH_NOW: "details.hero.watch-now",
  DETAILS_HERO_PODCAST: "details.hero.podcast",
  DETAILS_ASSET_DOWNLOAD: "details.asset.download",
  PREVIEW_NAV_BACK: "preview.nav.back",
  PREVIEW_NAV_FAVORITE: "preview.nav.favorite",
  PREVIEW_NAV_SHARE: "preview.nav.share",
  PREVIEW_CTA_VIDEO: "preview.cta.video",
  PREVIEW_CTA_PODCAST: "preview.cta.podcast",
  PREVIEW_CTA_DOCUMENT: "preview.cta.document",
} as const;

export type ActionId = (typeof ACTION_IDS)[keyof typeof ACTION_IDS];

export type ActionSurface = "home" | "details" | "preview";

export type ActionMeta = {
  id: ActionId;
  surface: ActionSurface;
  kind: "route" | "modal" | "domain" | "clipboard" | "back";
  description: string;
};

export const ACTION_MAP: Record<ActionId, ActionMeta> = {
  [ACTION_IDS.HOME_HERO_PLAY_NOW]: {
    id: ACTION_IDS.HOME_HERO_PLAY_NOW,
    surface: "home",
    kind: "route",
    description: "首页 Hero 立即播放",
  },
  [ACTION_IDS.HOME_HERO_DETAILS]: {
    id: ACTION_IDS.HOME_HERO_DETAILS,
    surface: "home",
    kind: "route",
    description: "首页 Hero 详情",
  },
  [ACTION_IDS.HOME_CARD_PREVIEW]: {
    id: ACTION_IDS.HOME_CARD_PREVIEW,
    surface: "home",
    kind: "route",
    description: "首页内容卡片预览",
  },
  [ACTION_IDS.HOME_CONTINUE_WATCHING]: {
    id: ACTION_IDS.HOME_CONTINUE_WATCHING,
    surface: "home",
    kind: "route",
    description: "首页继续观看",
  },
  [ACTION_IDS.HOME_CONTINUE_HISTORY]: {
    id: ACTION_IDS.HOME_CONTINUE_HISTORY,
    surface: "home",
    kind: "route",
    description: "首页继续观看-浏览历史",
  },
  [ACTION_IDS.HOME_HOT_TOPIC]: {
    id: ACTION_IDS.HOME_HOT_TOPIC,
    surface: "home",
    kind: "route",
    description: "首页热门专题",
  },
  [ACTION_IDS.HOME_QUICK_SEARCH]: {
    id: ACTION_IDS.HOME_QUICK_SEARCH,
    surface: "home",
    kind: "route",
    description: "首页快捷入口-搜索",
  },
  [ACTION_IDS.HOME_QUICK_FAVORITES]: {
    id: ACTION_IDS.HOME_QUICK_FAVORITES,
    surface: "home",
    kind: "route",
    description: "首页快捷入口-收藏",
  },
  [ACTION_IDS.HOME_QUICK_DASHBOARD]: {
    id: ACTION_IDS.HOME_QUICK_DASHBOARD,
    surface: "home",
    kind: "route",
    description: "首页快捷入口-工作台",
  },
  [ACTION_IDS.HOME_EXP_BESTOF]: {
    id: ACTION_IDS.HOME_EXP_BESTOF,
    surface: "home",
    kind: "route",
    description: "首页扩展-BestOf",
  },
  [ACTION_IDS.HOME_EXP_STAFF]: {
    id: ACTION_IDS.HOME_EXP_STAFF,
    surface: "home",
    kind: "route",
    description: "首页扩展-Staff Picks",
  },
  [ACTION_IDS.HOME_EXP_CONTEST_REMIX]: {
    id: ACTION_IDS.HOME_EXP_CONTEST_REMIX,
    surface: "home",
    kind: "route",
    description: "首页扩展-Contest Remixes",
  },
  [ACTION_IDS.HOME_EXP_CONTEST_PAGE]: {
    id: ACTION_IDS.HOME_EXP_CONTEST_PAGE,
    surface: "home",
    kind: "route",
    description: "首页扩展-Contest Page",
  },
  [ACTION_IDS.HOME_EXP_STUDIO]: {
    id: ACTION_IDS.HOME_EXP_STUDIO,
    surface: "home",
    kind: "route",
    description: "首页扩展-Made with Studio",
  },
  [ACTION_IDS.HOME_EXP_NEW_SONG]: {
    id: ACTION_IDS.HOME_EXP_NEW_SONG,
    surface: "home",
    kind: "route",
    description: "首页扩展-New Songs",
  },
  [ACTION_IDS.HOME_EXP_CREATORS]: {
    id: ACTION_IDS.HOME_EXP_CREATORS,
    surface: "home",
    kind: "route",
    description: "首页扩展-Creators",
  },
  [ACTION_IDS.HOME_EXP_HOOKS]: {
    id: ACTION_IDS.HOME_EXP_HOOKS,
    surface: "home",
    kind: "route",
    description: "首页扩展-Hooks",
  },
  [ACTION_IDS.HOME_EXP_SEE_ALL]: {
    id: ACTION_IDS.HOME_EXP_SEE_ALL,
    surface: "home",
    kind: "route",
    description: "首页扩展-See all",
  },
  [ACTION_IDS.HOME_EXP_SEE_ALL_BESTOF]: {
    id: ACTION_IDS.HOME_EXP_SEE_ALL_BESTOF,
    surface: "home",
    kind: "route",
    description: "首页扩展-See all-Best Of",
  },
  [ACTION_IDS.HOME_EXP_SEE_ALL_STAFF]: {
    id: ACTION_IDS.HOME_EXP_SEE_ALL_STAFF,
    surface: "home",
    kind: "route",
    description: "首页扩展-See all-Staff Picks",
  },
  [ACTION_IDS.HOME_EXP_SEE_ALL_CONTESTS]: {
    id: ACTION_IDS.HOME_EXP_SEE_ALL_CONTESTS,
    surface: "home",
    kind: "route",
    description: "首页扩展-See all-Contests",
  },
  [ACTION_IDS.HOME_EXP_SEE_ALL_STUDIO]: {
    id: ACTION_IDS.HOME_EXP_SEE_ALL_STUDIO,
    surface: "home",
    kind: "route",
    description: "首页扩展-See all-Made with Studio",
  },
  [ACTION_IDS.HOME_EXP_SEE_ALL_NEW_SONGS]: {
    id: ACTION_IDS.HOME_EXP_SEE_ALL_NEW_SONGS,
    surface: "home",
    kind: "route",
    description: "首页扩展-See all-New Songs",
  },
  [ACTION_IDS.HOME_EXP_SEE_ALL_CREATORS]: {
    id: ACTION_IDS.HOME_EXP_SEE_ALL_CREATORS,
    surface: "home",
    kind: "route",
    description: "首页扩展-See all-Creators",
  },
  [ACTION_IDS.HOME_EXP_SEE_ALL_HOOKS]: {
    id: ACTION_IDS.HOME_EXP_SEE_ALL_HOOKS,
    surface: "home",
    kind: "route",
    description: "首页扩展-See all-Hooks",
  },
  [ACTION_IDS.HOME_EXP_CTA_DASHBOARD]: {
    id: ACTION_IDS.HOME_EXP_CTA_DASHBOARD,
    surface: "home",
    kind: "route",
    description: "首页扩展-CTA 工作台",
  },
  [ACTION_IDS.HOME_EXP_CTA_COMMUNITY]: {
    id: ACTION_IDS.HOME_EXP_CTA_COMMUNITY,
    surface: "home",
    kind: "route",
    description: "首页扩展-CTA 社区",
  },
  [ACTION_IDS.DETAILS_HERO_BACK]: {
    id: ACTION_IDS.DETAILS_HERO_BACK,
    surface: "details",
    kind: "back",
    description: "详情返回",
  },
  [ACTION_IDS.DETAILS_HERO_WATCH_NOW]: {
    id: ACTION_IDS.DETAILS_HERO_WATCH_NOW,
    surface: "details",
    kind: "modal",
    description: "详情立即观看",
  },
  [ACTION_IDS.DETAILS_HERO_PODCAST]: {
    id: ACTION_IDS.DETAILS_HERO_PODCAST,
    surface: "details",
    kind: "modal",
    description: "详情播客播放",
  },
  [ACTION_IDS.DETAILS_ASSET_DOWNLOAD]: {
    id: ACTION_IDS.DETAILS_ASSET_DOWNLOAD,
    surface: "details",
    kind: "domain",
    description: "详情素材下载",
  },
  [ACTION_IDS.PREVIEW_NAV_BACK]: {
    id: ACTION_IDS.PREVIEW_NAV_BACK,
    surface: "preview",
    kind: "back",
    description: "预览返回",
  },
  [ACTION_IDS.PREVIEW_NAV_FAVORITE]: {
    id: ACTION_IDS.PREVIEW_NAV_FAVORITE,
    surface: "preview",
    kind: "domain",
    description: "预览收藏",
  },
  [ACTION_IDS.PREVIEW_NAV_SHARE]: {
    id: ACTION_IDS.PREVIEW_NAV_SHARE,
    surface: "preview",
    kind: "clipboard",
    description: "预览分享",
  },
  [ACTION_IDS.PREVIEW_CTA_VIDEO]: {
    id: ACTION_IDS.PREVIEW_CTA_VIDEO,
    surface: "preview",
    kind: "route",
    description: "预览 CTA-视频",
  },
  [ACTION_IDS.PREVIEW_CTA_PODCAST]: {
    id: ACTION_IDS.PREVIEW_CTA_PODCAST,
    surface: "preview",
    kind: "route",
    description: "预览 CTA-播客",
  },
  [ACTION_IDS.PREVIEW_CTA_DOCUMENT]: {
    id: ACTION_IDS.PREVIEW_CTA_DOCUMENT,
    surface: "preview",
    kind: "route",
    description: "预览 CTA-文档",
  },
};

export type ActionLogEntry = {
  id: ActionId;
  at: number;
  detail?: string;
};

declare global {
  interface Window {
    __actionLog?: ActionLogEntry[];
  }
}

export const recordAction = (id: ActionId, detail?: string) => {
  if (typeof window === "undefined") {
    return;
  }
  if (!window.__actionLog) {
    window.__actionLog = [];
  }
  window.__actionLog.push({
    id,
    at: Date.now(),
    detail,
  });
};
