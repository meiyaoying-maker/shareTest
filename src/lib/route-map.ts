export type AppView =
  | 'home'
  | 'dashboard'
  | 'details'
  | 'studio-new'
  | 'studio-edit'
  | 'profile'
  | 'settings'
  | 'topic'
  | 'topic-preview'
  | 'search'
  | 'favorites'
  | 'not-found';

export type RouteState = {
  view: AppView;
  id?: string;
  query?: Record<string, string>;
};

export const ROUTE_VIEW_WHITELIST: ReadonlyArray<AppView> = [
  'home',
  'dashboard',
  'details',
  'studio-new',
  'studio-edit',
  'profile',
  'settings',
  'topic',
  'topic-preview',
  'search',
  'favorites',
  'not-found',
];

export const NAVIGATION_WHITELIST = [
  'home',
  'dashboard',
  'details',
  'studio-new',
  'studio-edit',
  'profile',
  'profile-settings',
  'settings',
  'topic',
  'topic-preview',
  'search',
  'favorites',
] as const;

export const UNKNOWN_ROUTE_FALLBACK: RouteState = { view: 'not-found' };

export type NavigationParams = Record<string, string>;

const DETAILS_RE = /^\/details\/([^/]+)$/;
const STUDIO_EDIT_RE = /^\/studio\/edit\/([^/]+)$/;
const TOPIC_RE = /^\/topic\/([^/]+)$/;
const TOPIC_PREVIEW_RE = /^\/topic\/([^/]+)\/preview$/;
const LEGACY_DETAILS_RE = /^details-([^?]+)(?:\?(.*))?$/;
const LEGACY_STUDIO_EDIT_RE = /^studio-edit-(.+)$/;

function toQueryObject(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  return Array.from(params.entries()).reduce<Record<string, string>>((acc, [k, v]) => {
    acc[k] = v;
    return acc;
  }, {});
}

function toSearch(query?: Record<string, string>): string {
  if (!query) return '';
  const params = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => {
    if (v) params.set(k, v);
  });
  const str = params.toString();
  return str ? `?${str}` : '';
}

function stripId(params?: NavigationParams): Record<string, string> | undefined {
  if (!params) return undefined;
  const queryEntries = Object.entries(params).filter(([key]) => key !== 'id');
  if (queryEntries.length === 0) return undefined;
  return Object.fromEntries(queryEntries);
}

function parseLegacyNavigateView(view: string): RouteState | null {
  const detailsMatch = view.match(LEGACY_DETAILS_RE);
  if (detailsMatch) {
    const [, id, queryStr] = detailsMatch;
    return {
      view: 'details',
      id,
      query: queryStr ? toQueryObject(`?${queryStr}`) : undefined,
    };
  }

  const studioEditMatch = view.match(LEGACY_STUDIO_EDIT_RE);
  if (studioEditMatch) {
    return { view: 'studio-edit', id: studioEditMatch[1] };
  }

  return null;
}

export const resolveNavigationIntent = (
  view: string,
  params?: NavigationParams,
  fallbackId = '1'
): RouteState => {
  const legacy = parseLegacyNavigateView(view);
  if (legacy) return legacy;

  if (!NAVIGATION_WHITELIST.includes(view as (typeof NAVIGATION_WHITELIST)[number])) {
    return UNKNOWN_ROUTE_FALLBACK;
  }

  switch (view) {
    case 'home':
    case 'dashboard':
    case 'studio-new':
    case 'settings':
    case 'search':
    case 'favorites':
      return { view };
    case 'profile':
      return { view: 'profile', query: params };
    case 'profile-settings':
      return { view: 'profile', query: { tab: 'settings' } };
    case 'details':
      return {
        view: 'details',
        id: params?.id ?? fallbackId,
        query: stripId(params),
      };
    case 'studio-edit':
      return { view: 'studio-edit', id: params?.id ?? fallbackId };
    case 'topic':
      return { view: 'topic', id: params?.id ?? fallbackId };
    case 'topic-preview':
      return { view: 'topic-preview', id: params?.id ?? fallbackId };
    default:
      return UNKNOWN_ROUTE_FALLBACK;
  }
};

export const parseRoute = (pathname: string, search: string): RouteState => {
  if (pathname === '/') return { view: 'home' };
  if (pathname === '/dashboard') return { view: 'dashboard' };
  if (pathname === '/studio/new') return { view: 'studio-new' };
  if (pathname === '/profile') return { view: 'profile', query: toQueryObject(search) };
  if (pathname === '/settings') return { view: 'settings' };
  if (pathname === '/search') return { view: 'search' };
  if (pathname === '/favorites') return { view: 'favorites' };

  const detailsMatch = pathname.match(DETAILS_RE);
  if (detailsMatch) return { view: 'details', id: detailsMatch[1], query: toQueryObject(search) };

  const studioEditMatch = pathname.match(STUDIO_EDIT_RE);
  if (studioEditMatch) return { view: 'studio-edit', id: studioEditMatch[1] };

  const topicPreviewMatch = pathname.match(TOPIC_PREVIEW_RE);
  if (topicPreviewMatch) return { view: 'topic-preview', id: topicPreviewMatch[1] };

  const topicMatch = pathname.match(TOPIC_RE);
  if (topicMatch) return { view: 'topic', id: topicMatch[1] };

  return { view: 'not-found' };
};

export const buildRoute = (state: RouteState): string => {
  switch (state.view) {
    case 'home':
      return '/';
    case 'dashboard':
      return '/dashboard';
    case 'details':
      return `/details/${state.id ?? '1'}${toSearch(state.query)}`;
    case 'studio-new':
      return '/studio/new';
    case 'studio-edit':
      return `/studio/edit/${state.id ?? '1'}`;
    case 'profile':
      return `/profile${toSearch(state.query)}`;
    case 'settings':
      return '/settings';
    case 'topic':
      return `/topic/${state.id ?? '1'}`;
    case 'topic-preview':
      return `/topic/${state.id ?? '1'}/preview`;
    case 'search':
      return '/search';
    case 'favorites':
      return '/favorites';
    default:
      return '/404';
  }
};
