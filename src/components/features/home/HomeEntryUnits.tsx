"use client";

import React from "react";
import {
  ArrowRight,
  Bookmark,
  Compass,
  Flame,
  Heart,
  History,
  LayoutDashboard,
  MessageCircle,
  Play,
  Search,
  Sparkles,
} from "lucide-react";
import { ACTION_IDS } from "../../../lib/action-map";
import { RailScroller, RailSpec } from "./RailScroller";

interface HomeEntryUnitsProps {
  onContinueWatching: (projectId: string, progress: number) => void;
  onBrowseHistory: () => void;
  onHotTopic: (projectId: string) => void;
  onQuickEntry: (target: "search" | "favorites" | "dashboard") => void;
}

type ContinueWatchingItem = {
  id: string;
  projectId: string;
  title: string;
  poster: string;
  progress: number;
};

type HotTopicMockItem = {
  id: string;
  projectId: string;
  title: string;
  summary: string;
  summaryLength: number;
  playCount: number;
  likeCount: number;
  commentCount: number;
  saveCount: number;
  poster: string;
  authorName: string;
  authorAvatar: string;
  typeLabel: string;
  tagTone: "electric" | "aurora" | "ember" | "ocean" | "violet" | "lime" | "sunset" | "silver";
};

const CONTINUE_WATCHING_MOCK: ContinueWatchingItem[] = [
  {
    id: "cw-01",
    projectId: "1",
    title: "银河边界",
    poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=900&q=80",
    progress: 18,
  },
  {
    id: "cw-02",
    projectId: "2",
    title: "冷焰计划",
    poster: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=900&q=80",
    progress: 27,
  },
  {
    id: "cw-03",
    projectId: "3",
    title: "雾港回声",
    poster: "https://images.unsplash.com/photo-1615840287214-7ff58936c4cf?auto=format&fit=crop&w=900&q=80",
    progress: 33,
  },
  {
    id: "cw-04",
    projectId: "4",
    title: "异步记忆",
    poster: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80",
    progress: 41,
  },
  {
    id: "cw-05",
    projectId: "5",
    title: "电波纪元",
    poster: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80",
    progress: 52,
  },
  {
    id: "cw-06",
    projectId: "6",
    title: "白夜巡航",
    poster: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80",
    progress: 64,
  },
  {
    id: "cw-07",
    projectId: "1",
    title: "静态风暴",
    poster: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=900&q=80",
    progress: 73,
  },
  {
    id: "cw-08",
    projectId: "2",
    title: "深海灯塔",
    poster: "https://images.unsplash.com/photo-1470229538611-16ba8c7ffbd7?auto=format&fit=crop&w=900&q=80",
    progress: 81,
  },
  {
    id: "cw-09",
    projectId: "3",
    title: "地平线代码",
    poster: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    progress: 86,
  },
  {
    id: "cw-10",
    projectId: "4",
    title: "第七轨迹",
    poster: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=900&q=80",
    progress: 90,
  },
  {
    id: "cw-11",
    projectId: "5",
    title: "回路旅人",
    poster: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=80",
    progress: 94,
  },
  {
    id: "cw-12",
    projectId: "6",
    title: "未完章节",
    poster: "https://images.unsplash.com/photo-1496293455970-f8581aae0e3b?auto=format&fit=crop&w=900&q=80",
    progress: 97,
  },
];

const SUMMARY_LIBRARY = [
  "赛博声场重构计划聚焦城市夜航采样与情绪节奏联动，",
  "实验叙事音轨以低频脉冲和人声切片构建沉浸式阅读路径，",
  "创作者通过分层编曲与光影脚本同步，实现可感知的纵深氛围，",
  "平台热门专题聚合播放反馈与互动数据，为浏览者提供高效决策线索，",
];

const buildMockSummary = (length: number, seed: number) => {
  const source = SUMMARY_LIBRARY[seed % SUMMARY_LIBRARY.length];
  return source.repeat(Math.ceil(length / source.length)).slice(0, length);
};

const resolveSummaryTier = (summaryLength: number) => {
  if (summaryLength <= 30) {
    return "short";
  }
  if (summaryLength <= 100) {
    return "medium";
  }
  if (summaryLength <= 200) {
    return "long";
  }
  return "xlong";
};

const HOT_TOPIC_MOCK: HotTopicMockItem[] = [
  {
    id: "hot-01",
    projectId: "1",
    title: "霓虹回路",
    summary: buildMockSummary(10, 0),
    summaryLength: 10,
    playCount: 492000,
    likeCount: 40000,
    commentCount: 363,
    saveCount: 12800,
    poster: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80",
    authorName: "forever60music",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
    typeLabel: "Synthwave",
    tagTone: "electric",
  },
  {
    id: "hot-02",
    projectId: "2",
    title: "深海光谱",
    summary: buildMockSummary(30, 1),
    summaryLength: 30,
    playCount: 351000,
    likeCount: 28600,
    commentCount: 228,
    saveCount: 9600,
    poster: "https://images.unsplash.com/photo-1534270804882-6b5048b1c1fc?auto=format&fit=crop&w=900&q=80",
    authorName: "Nora Lin",
    authorAvatar: "https://images.unsplash.com/photo-1542204625-de293a2340ff?auto=format&fit=crop&w=120&q=80",
    typeLabel: "Ambient",
    tagTone: "aurora",
  },
  {
    id: "hot-03",
    projectId: "3",
    title: "荒原信号",
    summary: buildMockSummary(60, 2),
    summaryLength: 60,
    playCount: 602000,
    likeCount: 58200,
    commentCount: 611,
    saveCount: 17400,
    poster: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=900&q=80",
    authorName: "Alec Zhou",
    authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
    typeLabel: "Cinematic",
    tagTone: "ember",
  },
  {
    id: "hot-04",
    projectId: "4",
    title: "破晓引擎",
    summary: buildMockSummary(100, 3),
    summaryLength: 100,
    playCount: 420000,
    likeCount: 33400,
    commentCount: 295,
    saveCount: 10300,
    poster: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80",
    authorName: "Mika Studio",
    authorAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80",
    typeLabel: "Electronic",
    tagTone: "ocean",
  },
  {
    id: "hot-05",
    projectId: "1",
    title: "回声协议",
    summary: buildMockSummary(150, 0),
    summaryLength: 150,
    playCount: 311000,
    likeCount: 25100,
    commentCount: 186,
    saveCount: 8900,
    poster: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80",
    authorName: "Kai Pattern",
    authorAvatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=120&q=80",
    typeLabel: "Storytelling",
    tagTone: "violet",
  },
  {
    id: "hot-06",
    projectId: "2",
    title: "风暴频段",
    summary: buildMockSummary(200, 1),
    summaryLength: 200,
    playCount: 436000,
    likeCount: 36200,
    commentCount: 340,
    saveCount: 11700,
    poster: "https://images.unsplash.com/photo-1533134486753-c833f0ed4866?auto=format&fit=crop&w=900&q=80",
    authorName: "Rin Oaks",
    authorAvatar: "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=120&q=80",
    typeLabel: "Experimental",
    tagTone: "lime",
  },
  {
    id: "hot-07",
    projectId: "3",
    title: "轨道余温",
    summary: buildMockSummary(300, 2),
    summaryLength: 300,
    playCount: 251000,
    likeCount: 17500,
    commentCount: 122,
    saveCount: 6800,
    poster: "https://images.unsplash.com/photo-1470229538611-16ba8c7ffbd7?auto=format&fit=crop&w=900&q=80",
    authorName: "Lumi Wave",
    authorAvatar: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=120&q=80",
    typeLabel: "Lo-fi",
    tagTone: "sunset",
  },
  {
    id: "hot-08",
    projectId: "4",
    title: "霜线编码",
    summary: buildMockSummary(500, 3),
    summaryLength: 500,
    playCount: 513000,
    likeCount: 42900,
    commentCount: 471,
    saveCount: 13900,
    poster: "https://images.unsplash.com/photo-1461783436728-0a9217714694?auto=format&fit=crop&w=900&q=80",
    authorName: "Qin Audio",
    authorAvatar: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=120&q=80",
    typeLabel: "Future Bass",
    tagTone: "silver",
  },
];

const CONTINUE_WATCHING_SPEC: RailSpec = {
  cardWidth: 232,
  gap: 16,
  railPaddingX: 0,
};

const formatMetric = (value: number) => {
  if (value >= 1_000_000) {
    return `${Math.round(value / 100_000) / 10}M`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 100) / 10}K`;
  }
  return String(value);
};

export const HomeEntryUnits: React.FC<HomeEntryUnitsProps> = ({
  onContinueWatching,
  onBrowseHistory,
  onHotTopic,
  onQuickEntry,
}) => {
  return (
    <section className="w-full px-[10px] md:px-[12px] pb-12 space-y-8">
      <div>
        <div className="home-explore-section__header">
          <h3 className="home-explore-section__title home-continue-section__title">
            <History size={18} />
            继续观看
          </h3>
          <button
            onClick={onBrowseHistory}
            data-action-id={ACTION_IDS.HOME_CONTINUE_HISTORY}
            className="home-explore-section__see-all"
          >
            浏览历史
            <ArrowRight size={14} className="transition-transform" />
          </button>
        </div>
        <RailScroller
          railLabel="Continue watching rail"
          spec={CONTINUE_WATCHING_SPEC}
          enableHorizontalWheel={true}
          className="home-continue-rail"
        >
          {CONTINUE_WATCHING_MOCK.map((item) => (
            <button
              key={item.id}
              onClick={() => onContinueWatching(item.projectId, item.progress)}
              data-action-id={ACTION_IDS.HOME_CONTINUE_WATCHING}
              className="home-continue-card"
            >
              <img src={item.poster} alt={item.title} className="home-continue-card__poster" />
              <div className="home-continue-card__shade" />
              <div className="home-continue-card__hover-icon" aria-hidden="true">
                <Play size={18} />
              </div>
              <p className="home-continue-card__title">{item.title}</p>
              <p className="home-continue-card__progress-text">已观看 {item.progress}%</p>
              <div className="home-continue-card__progress-track">
                <div className="home-continue-card__progress-fill" style={{ width: `${item.progress}%` }} />
              </div>
            </button>
          ))}
        </RailScroller>
      </div>

      <div>
        <h3 className="text-slate-900 dark:text-white font-semibold text-xl flex items-center gap-2">
          <Flame size={18} className="text-orange-500" />
          热门专题
        </h3>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {HOT_TOPIC_MOCK.map((topic) => (
            <button
              key={topic.id}
              onClick={() => onHotTopic(topic.projectId)}
              data-action-id={ACTION_IDS.HOME_HOT_TOPIC}
              data-hot-topic-card="true"
              className="home-hot-topic-card rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:border-lime-500/60 transition-colors text-left"
            >
              <div className="home-hot-topic-card__poster-shell" data-hot-topic-poster="true">
                <img src={topic.poster} alt={topic.title} className="home-hot-topic-card__poster" />
                <div className="home-hot-topic-card__poster-shadow" aria-hidden="true" />
                <div className="home-hot-topic-card__hover-overlay" data-hot-topic-overlay="true">
                  <p
                    className={`home-hot-topic-card__summary home-hot-topic-card__summary--${resolveSummaryTier(topic.summaryLength)}`}
                    data-hot-topic-summary="true"
                    data-summary-length={topic.summaryLength}
                  >
                    {topic.summary}
                  </p>
                </div>
              </div>
              <div className="home-hot-topic-card__meta">
                <p className="home-hot-topic-card__title">{topic.title}</p>
                <div className="home-hot-topic-card__stats" data-hot-topic-stats="true">
                  <span className="home-hot-topic-card__stat" data-hot-topic-stat="play">
                    <Play size={12} />
                    <span>{formatMetric(topic.playCount)}</span>
                  </span>
                  <span className="home-hot-topic-card__stat" data-hot-topic-stat="like">
                    <Heart size={12} />
                    <span>{formatMetric(topic.likeCount)}</span>
                  </span>
                  <span className="home-hot-topic-card__stat" data-hot-topic-stat="comment">
                    <MessageCircle size={12} />
                    <span>{formatMetric(topic.commentCount)}</span>
                  </span>
                  <span className="home-hot-topic-card__stat" data-hot-topic-stat="save">
                    <Bookmark size={12} />
                    <span>{formatMetric(topic.saveCount)}</span>
                  </span>
                </div>
                <div className="home-hot-topic-card__bottom">
                  <div className="home-hot-topic-card__author">
                    <img
                      src={topic.authorAvatar}
                      alt={`${topic.authorName} 头像`}
                      className="home-hot-topic-card__author-avatar"
                    />
                    <span className="home-hot-topic-card__author-name">{topic.authorName}</span>
                  </div>
                  <span className={`home-hot-topic-card__tag home-hot-topic-card__tag--${topic.tagTone}`}>
                    <Sparkles size={12} />
                    <span>{topic.typeLabel}</span>
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-slate-900 dark:text-white font-semibold text-xl flex items-center gap-2">
          <Compass size={18} className="text-sky-500" />
          快捷入口
        </h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => onQuickEntry("search")}
            data-action-id="home.quick-entry.search"
            className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:border-lime-500/60 transition-colors text-left"
          >
            <Search size={18} className="mb-2" />
            <p className="font-semibold">搜索</p>
            <p className="text-xs text-slate-500 dark:text-slate-300 mt-1">按标题、标签快速检索内容</p>
          </button>
          <button
            onClick={() => onQuickEntry("favorites")}
            data-action-id="home.quick-entry.favorites"
            className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:border-lime-500/60 transition-colors text-left"
          >
            <Bookmark size={18} className="mb-2" />
            <p className="font-semibold">收藏</p>
            <p className="text-xs text-slate-500 dark:text-slate-300 mt-1">查看收藏与点赞内容</p>
          </button>
          <button
            onClick={() => onQuickEntry("dashboard")}
            data-action-id="home.quick-entry.dashboard"
            className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:border-lime-500/60 transition-colors text-left"
          >
            <LayoutDashboard size={18} className="mb-2" />
            <p className="font-semibold">创作者工作台</p>
            <p className="text-xs text-slate-500 dark:text-slate-300 mt-1">快速进入创作者工作台</p>
          </button>
        </div>
      </div>
    </section>
  );
};
