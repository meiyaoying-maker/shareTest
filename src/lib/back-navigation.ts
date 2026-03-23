const APP_HISTORY_DEPTH_KEY = "__appDepth";

type HistoryStateWithDepth = Record<string, unknown> & {
  [APP_HISTORY_DEPTH_KEY]?: number;
};

const getState = (): HistoryStateWithDepth => {
  return (window.history.state as HistoryStateWithDepth | null) ?? {};
};

export const ensureAppHistoryRoot = () => {
  if (typeof window === "undefined") {
    return;
  }

  const state = getState();
  if (typeof state[APP_HISTORY_DEPTH_KEY] === "number") {
    return;
  }

  window.history.replaceState(
    {
      ...state,
      [APP_HISTORY_DEPTH_KEY]: 0,
    },
    "",
    `${window.location.pathname}${window.location.search}`
  );
};

export const pushAppHistoryState = (targetUrl: string) => {
  const state = getState();
  const depth = typeof state[APP_HISTORY_DEPTH_KEY] === "number" ? state[APP_HISTORY_DEPTH_KEY] : 0;
  window.history.pushState(
    {
      ...state,
      [APP_HISTORY_DEPTH_KEY]: depth + 1,
    },
    "",
    targetUrl
  );
};

export const canGoBackInAppHistory = () => {
  const state = getState();
  return typeof state[APP_HISTORY_DEPTH_KEY] === "number" && state[APP_HISTORY_DEPTH_KEY] > 0;
};

export const backOrFallback = (fallback: () => void) => {
  if (typeof window === "undefined") {
    fallback();
    return;
  }

  if (canGoBackInAppHistory()) {
    window.history.back();
    return;
  }

  fallback();
};

