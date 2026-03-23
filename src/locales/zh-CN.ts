export const zhCN = {
  app: {
    loading: {
      generic: "加载中",
      transition: "页面切换中",
      details: "详情加载中",
      creatorHub: "创作者中心加载中",
      studio: "工作台加载中",
      topic: "专题加载中",
    },
    utility: {
      searchTitle: "搜索",
      searchDescription: "搜索页已独立路由，不会再误落详情加载态。",
      favoritesTitle: "收藏",
      favoritesDescription: "收藏页已独立路由，并支持 URL 直达。",
      notFoundTitle: "页面不存在",
      notFoundDescription: "未知路径会进入显式兜底页，不再静默跳转详情页。",
      backHome: "返回首页",
    },
  },
  feedback: {
    loadingTitle: "正在加载",
    emptyTitle: "暂无内容",
    errorTitle: "加载失败",
    emptyDescription: "当前没有可展示的数据，请稍后重试。",
    loadingDescription: "请稍候，系统正在准备页面内容。",
    errorDescription: "发生异常，请稍后重试或返回上一页。",
    back: "返回",
  },
  dashboard: {
    toast: {
      published: "专题已发布",
      movedToDraft: "专题已移至草稿箱",
      archived: "专题已归档",
      restoredToDraft: "专题已恢复到草稿箱",
      deleted: "专题已删除",
      publishDenied: "当前角色没有发布权限",
      archiveDenied: "当前角色没有归档权限",
      deleteDenied: "当前角色没有删除权限",
      publishFailed: "发布失败，请稍后重试",
      operationFailed: "操作失败，请稍后重试",
      archiveFailed: "归档失败，请稍后重试",
      restoreFailed: "恢复失败，请稍后重试",
    },
  },
  topic: {
    notFoundTitle: "专题不存在",
    notFoundAction: "返回上一页",
    linkCopied: "链接已复制",
    noRelatedTopics: "暂无相关推荐专题",
    discussionTitle: "讨论区",
    inputPlaceholder: "分享你的观点，或提出问题...",
    post: "发布",
    me: "我",
    justNow: "刚刚",
  },
  profile: {
    likes: {
      emptyTitle: "暂无点赞项目",
      emptyDescription: "你点赞的项目会展示在这里。",
    },
    followers: {
      emptyTitle: "暂无关注者",
      searchPlaceholder: "搜索关注者...",
      remove: "移除关注者",
    },
    history: {
      emptyTitle: "暂无观看记录",
      emptyDescription: "你浏览过的项目会展示在这里。",
    },
    projects: {
      searchPlaceholder: "搜索我的项目...",
      emptyTitle: "暂无项目",
      emptyDescription: "试试更换关键词，或新建一个项目。",
      newProject: "新建项目",
    },
    collections: {
      emptyTitle: "收藏夹为空",
      emptyDescription: "先去浏览并收藏一些项目吧。",
    },
  },
  studio: {
    notFoundTitle: "项目不存在",
    notFoundAction: "返回",
  },
  details: {
    info: {
      noContent: "暂无内容",
      noDescription: "暂无描述",
    },
    loadingLabel: "加载中…",
  },
} as const;

export type LocaleDictionary = typeof zhCN;
