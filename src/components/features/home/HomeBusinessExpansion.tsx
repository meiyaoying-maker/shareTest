"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Disc3, Heart, Play, Sparkles, Trophy, Users2, Waves } from "lucide-react";
import { BestOfStackCard, BestOfStackTheme } from "./BestOfStackCard";
import { RailScroller, RailSpec } from "./RailScroller";

export type HomeExploreSectionId =
  | "best-of"
  | "staff-picks"
  | "contests"
  | "made-with-studio"
  | "new-songs"
  | "creators"
  | "hooks";

const SEE_ALL_ACTION_IDS: Record<HomeExploreSectionId, string> = {
  "best-of": "home.expansion.bestof.see-all",
  "staff-picks": "home.expansion.staff.see-all",
  contests: "home.expansion.contests.see-all",
  "made-with-studio": "home.expansion.studio.see-all",
  "new-songs": "home.expansion.newsongs.see-all",
  creators: "home.expansion.creators.see-all",
  hooks: "home.expansion.hooks.see-all",
};

const RAIL_SPECS: Record<HomeExploreSectionId, RailSpec> = {
  "best-of": { cardWidth: 200, gap: 16, railPaddingX: 0 },
  "staff-picks": { cardWidth: 200, gap: 16, railPaddingX: 0 },
  contests: { cardWidth: 200, gap: 16, railPaddingX: 0 },
  "made-with-studio": { cardWidth: 200, gap: 16, railPaddingX: 0 },
  "new-songs": { cardWidth: 200, gap: 16, railPaddingX: 0 },
  creators: { cardWidth: 200, gap: 16, railPaddingX: 0 },
  hooks: { cardWidth: 200, gap: 16, railPaddingX: 0 },
};

type SectionButtonProps = {
  title: string;
  section: HomeExploreSectionId;
  onSeeAll: (section: HomeExploreSectionId) => void;
  actionId: string;
};

type HomeBusinessExpansionProps = {
  onOpenBestOf: (projectId: string) => void;
  onOpenStaffPick: (projectId: string) => void;
  onOpenContestRemix: (projectId: string) => void;
  onOpenContestPage: () => void;
  onOpenStudio: (projectId: string) => void;
  onOpenNewSong: (projectId: string) => void;
  onOpenCreator: (projectId: string) => void;
  onOpenHook: (projectId: string) => void;
  onSeeAll: (section: HomeExploreSectionId) => void;
  onOpenDashboardCta: () => void;
  onOpenCommunityCta: () => void;
};

type GenreTile = {
  id: string;
  title: string;
  subtitle: string;
  theme: BestOfStackTheme;
  projectId: string;
};

type TrackCard = {
  id: string;
  title: string;
  artist: string;
  image: string;
  tag: string;
  plays: number;
  likes: number;
  projectId: string;
};

type ContestCard = {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  projectId: string;
};

type CreatorCard = {
  id: string;
  name: string;
  followers: string;
  avatar: string;
  projectId: string;
};

type HookCard = {
  id: string;
  title: string;
  author: string;
  image: string;
  projectId: string;
};

const duplicateRailItems = <T extends { id: string }>(items: T[]): T[] =>
  items.flatMap((item, index) => [item, { ...item, id: `${item.id}-audit-${index + 1}` }]);

const GENRE_TILES: GenreTile[] = [
  {
    id: "pop",
    title: "Pop",
    subtitle: "Best of Pop",
    theme: {
      color1: "#ff007b",
      color2: "#00e5ff",
      color3: "#7b00ff",
      color4: "#ff4d4d",
      colorBase: "linear-gradient(135deg, #2a004f, #8a0035)",
      card2Edge: "#d62868",
      card3Edge: "#991443",
    },
    projectId: "1",
  },
  {
    id: "country",
    title: "Country",
    subtitle: "Best of Country",
    theme: {
      color1: "#ff9f1c",
      color2: "#ffd166",
      color3: "#ff7f50",
      color4: "#ff4d00",
      colorBase: "linear-gradient(135deg, #4a1f00, #9b4d00)",
      card2Edge: "#d6842e",
      card3Edge: "#8b4b0d",
    },
    projectId: "2",
  },
  {
    id: "afrobeats",
    title: "Afrobeats",
    subtitle: "Best of Afrobeats",
    theme: {
      color1: "#5f4bff",
      color2: "#b845ff",
      color3: "#ff8f6b",
      color4: "#ffaa33",
      colorBase: "linear-gradient(135deg, #22195c, #6c2b6d)",
      card2Edge: "#8f4fd8",
      card3Edge: "#5a2f8f",
    },
    projectId: "3",
  },
  {
    id: "rock",
    title: "Rock",
    subtitle: "Best of Rock",
    theme: {
      color1: "#23d5ab",
      color2: "#0a7f9d",
      color3: "#1fc8db",
      color4: "#0a3d62",
      colorBase: "linear-gradient(135deg, #073340, #041b2d)",
      card2Edge: "#138b8b",
      card3Edge: "#0b4f5d",
    },
    projectId: "4",
  },
  {
    id: "electronic",
    title: "Electronic",
    subtitle: "Best of Electronic",
    theme: {
      color1: "#00a8ff",
      color2: "#3d7eff",
      color3: "#9cff57",
      color4: "#34e7e4",
      colorBase: "linear-gradient(135deg, #04214f, #12367a)",
      card2Edge: "#2f6ed8",
      card3Edge: "#174294",
    },
    projectId: "5",
  },
  {
    id: "latin",
    title: "Latin",
    subtitle: "Best of Latin",
    theme: {
      color1: "#46d436",
      color2: "#a0e418",
      color3: "#f9d423",
      color4: "#36cfc9",
      colorBase: "linear-gradient(135deg, #183f12, #446d14)",
      card2Edge: "#76c11f",
      card3Edge: "#457b17",
    },
    projectId: "6",
  },
  {
    id: "experimental",
    title: "Experimental",
    subtitle: "Best of Experimental",
    theme: {
      color1: "#ff5f6d",
      color2: "#ffc371",
      color3: "#5b86e5",
      color4: "#36d1dc",
      colorBase: "linear-gradient(135deg, #2a1b5c, #5f1f7a)",
      card2Edge: "#d66aa1",
      card3Edge: "#8f3d7a",
    },
    projectId: "1",
  },
  {
    id: "shoegaze",
    title: "Shoegaze",
    subtitle: "Best of Shoegaze",
    theme: {
      color1: "#b06ab3",
      color2: "#4568dc",
      color3: "#e96443",
      color4: "#904e95",
      colorBase: "linear-gradient(135deg, #1f1a44, #4f2f78)",
      card2Edge: "#8f64c8",
      card3Edge: "#5a3f8f",
    },
    projectId: "2",
  },
  {
    id: "alternative",
    title: "Alternative",
    subtitle: "Best of Alternative",
    theme: {
      color1: "#00f5d4",
      color2: "#00bbf9",
      color3: "#9b5de5",
      color4: "#f15bb5",
      colorBase: "linear-gradient(135deg, #00354f, #3f2a7a)",
      card2Edge: "#2d96d1",
      card3Edge: "#245c8f",
    },
    projectId: "3",
  },
  {
    id: "folk",
    title: "Folk",
    subtitle: "Best of Folk",
    theme: {
      color1: "#f2994a",
      color2: "#f2c94c",
      color3: "#6fcf97",
      color4: "#56ccf2",
      colorBase: "linear-gradient(135deg, #4f2a1d, #7b4f2d)",
      card2Edge: "#c78647",
      card3Edge: "#8b5c2e",
    },
    projectId: "4",
  },
];

const STAFF_PICKS: TrackCard[] = [
  {
    id: "staff-1",
    title: "Disco Drift",
    artist: "Velvet H.",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80",
    tag: "v5.4",
    plays: 218000,
    likes: 4600,
    projectId: "1",
  },
  {
    id: "staff-2",
    title: "Delicious",
    artist: "Ross Ellis",
    image: "https://images.unsplash.com/photo-1507874457470-272b3c8d8ee2?auto=format&fit=crop&w=900&q=80",
    tag: "v5",
    plays: 210000,
    likes: 2900,
    projectId: "2",
  },
  {
    id: "staff-3",
    title: "Glass",
    artist: "AM TTA",
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80",
    tag: "Studio",
    plays: 198000,
    likes: 3300,
    projectId: "3",
  },
  {
    id: "staff-4",
    title: "Heartbeat Choir",
    artist: "foreverOfMusic",
    image: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=900&q=80",
    tag: "v5",
    plays: 271000,
    likes: 3900,
    projectId: "4",
  },
  {
    id: "staff-5",
    title: "Don't do it",
    artist: "korean_hamin",
    image: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=900&q=80",
    tag: "Hot",
    plays: 190000,
    likes: 3400,
    projectId: "5",
  },
  {
    id: "staff-6",
    title: "BIRDSONG",
    artist: "miscaizmily",
    image: "https://images.unsplash.com/photo-1483073495202-90ac1388dada?auto=format&fit=crop&w=900&q=80",
    tag: "v5",
    plays: 158000,
    likes: 2600,
    projectId: "6",
  },
];

const CONTESTS: ContestCard[] = [
  {
    id: "contest-1",
    label: "COLLAB",
    title: "Remix \"Sober\" by AViS & Jacob",
    description: "发布你的 remix，赢取官方联合推广位与奖金池。",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80",
    projectId: "1",
  },
  {
    id: "contest-2",
    label: "ANNOUNCED",
    title: "The Remix \"Embedding Jam\" has concluded",
    description: "获奖作品已公布，查看榜单并继续挑战下一轮主题。",
    image: "https://images.unsplash.com/photo-1516280030429-27679b3dc9cf?auto=format&fit=crop&w=900&q=80",
    projectId: "3",
  },
  {
    id: "contest-3",
    label: "WINNERS",
    title: "The Remix \"God's Plan\" has concluded",
    description: "Top 20 作品会进入精选榜，并开放二次创作通道。",
    image: "https://images.unsplash.com/photo-1470229538611-16ba8c7ffbd7?auto=format&fit=crop&w=900&q=80",
    projectId: "4",
  },
];

const STUDIO_MADE: TrackCard[] = [
  {
    id: "studio-1",
    title: "ABYSS",
    artist: "suiisito",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    tag: "Studio",
    plays: 231000,
    likes: 2400,
    projectId: "2",
  },
  {
    id: "studio-2",
    title: "Tame",
    artist: "Wontanyadiet",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80",
    tag: "Studio",
    plays: 75000,
    likes: 1300,
    projectId: "5",
  },
  {
    id: "studio-3",
    title: "You Told Me To Go",
    artist: "sonoa",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
    tag: "Studio",
    plays: 252000,
    likes: 2200,
    projectId: "6",
  },
  {
    id: "studio-4",
    title: "Make a Fortune",
    artist: "Burn the Veil",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80",
    tag: "Studio",
    plays: 158000,
    likes: 3300,
    projectId: "1",
  },
  {
    id: "studio-5",
    title: "Lemonade",
    artist: "IO",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=900&q=80",
    tag: "Studio",
    plays: 111000,
    likes: 1500,
    projectId: "4",
  },
  {
    id: "studio-6",
    title: "Midnight Echo",
    artist: "Mira Q",
    image: "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=900&q=80",
    tag: "Studio",
    plays: 143000,
    likes: 1900,
    projectId: "3",
  },
];

const NEW_SONGS: TrackCard[] = [
  {
    id: "song-1",
    title: "Head Down",
    artist: "REZZAI",
    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=80",
    tag: "v5",
    plays: 30000,
    likes: 900,
    projectId: "3",
  },
  {
    id: "song-2",
    title: "Spin It, In My Heartbeat",
    artist: "DDGB",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80",
    tag: "v5",
    plays: 20000,
    likes: 800,
    projectId: "2",
  },
  {
    id: "song-3",
    title: "samurai flute trap edm",
    artist: "antonio",
    image: "https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?auto=format&fit=crop&w=900&q=80",
    tag: "v5.4",
    plays: 10000,
    likes: 300,
    projectId: "1",
  },
  {
    id: "song-4",
    title: "Wachauer Wunder",
    artist: "bastian68",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80",
    tag: "Folk",
    plays: 5000,
    likes: 200,
    projectId: "6",
  },
  {
    id: "song-5",
    title: "The Ascension",
    artist: "Loredana",
    image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=80",
    tag: "v5.4",
    plays: 13000,
    likes: 700,
    projectId: "4",
  },
  {
    id: "song-6",
    title: "Night Runner",
    artist: "Nova Pulse",
    image: "https://images.unsplash.com/photo-1496293455970-f8581aae0e3b?auto=format&fit=crop&w=900&q=80",
    tag: "v5.4",
    plays: 18000,
    likes: 640,
    projectId: "5",
  },
];

const CREATORS: CreatorCard[] = [
  {
    id: "creator-1",
    name: "BIDXMEN",
    followers: "34K Followers",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80",
    projectId: "1",
  },
  {
    id: "creator-2",
    name: "EBRG",
    followers: "27K Followers",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=80",
    projectId: "2",
  },
  {
    id: "creator-3",
    name: "리소녀",
    followers: "11K Followers",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80",
    projectId: "3",
  },
  {
    id: "creator-4",
    name: "EvilTyromancer",
    followers: "27K Followers",
    avatar: "https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=500&q=80",
    projectId: "4",
  },
  {
    id: "creator-5",
    name: "Mr.Tree",
    followers: "30K Followers",
    avatar: "https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=500&q=80",
    projectId: "5",
  },
  {
    id: "creator-6",
    name: "AroundOnce",
    followers: "27K Followers",
    avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=500&q=80",
    projectId: "6",
  },
];

const HOOKS: HookCard[] = [
  {
    id: "hook-1",
    title: "World is mine",
    author: "KAYA",
    image: "https://images.unsplash.com/photo-1461784121038-f088ca1e7714?auto=format&fit=crop&w=900&q=80",
    projectId: "2",
  },
  {
    id: "hook-2",
    title: "Rebuild to break down",
    author: "IZAK",
    image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=900&q=80",
    projectId: "3",
  },
  {
    id: "hook-3",
    title: "Tarun Music 004",
    author: "Tarun Music",
    image: "https://images.unsplash.com/photo-1521335629791-ce4aec67dd53?auto=format&fit=crop&w=900&q=80",
    projectId: "4",
  },
  {
    id: "hook-4",
    title: "I Don't Need No Man",
    author: "DJ RICKY",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80",
    projectId: "5",
  },
  {
    id: "hook-5",
    title: "Judgement Day",
    author: "Pogzart",
    image: "https://images.unsplash.com/photo-1446057032654-9d8885db76c6?auto=format&fit=crop&w=900&q=80",
    projectId: "6",
  },
  {
    id: "hook-6",
    title: "Base Frequency",
    author: "SCENA RECORD",
    image: "https://images.unsplash.com/photo-1487180144351-b8472da7d491?auto=format&fit=crop&w=900&q=80",
    projectId: "1",
  },
];

const BEST_OF_ITEMS = duplicateRailItems(GENRE_TILES);
const STAFF_PICKS_ITEMS = duplicateRailItems(STAFF_PICKS);
const CONTEST_ITEMS = duplicateRailItems(CONTESTS);
const STUDIO_MADE_ITEMS = duplicateRailItems(STUDIO_MADE);
const NEW_SONG_ITEMS = duplicateRailItems(NEW_SONGS);
const CREATOR_ITEMS = duplicateRailItems(CREATORS);
const HOOK_ITEMS = duplicateRailItems(HOOKS);

const formatMetric = (value: number) => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(0)}K`;
  }
  return `${value}`;
};

const sectionReveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, ease: "easeOut" as const },
};

const SectionHeader: React.FC<SectionButtonProps> = ({ title, section, onSeeAll, actionId }) => (
  <div className="home-explore-section__header">
    <div>
      <h3 className="home-explore-section__title">{title}</h3>
    </div>
    <button
      onClick={() => onSeeAll(section)}
      data-action-id={actionId}
      className="home-explore-section__see-all"
    >
      See all
      <ArrowRight size={14} className="transition-transform" />
    </button>
  </div>
);

export const HomeBusinessExpansion: React.FC<HomeBusinessExpansionProps> = ({
  onOpenBestOf,
  onOpenStaffPick,
  onOpenContestRemix,
  onOpenContestPage,
  onOpenStudio,
  onOpenNewSong,
  onOpenCreator,
  onOpenHook,
  onSeeAll,
  onOpenDashboardCta,
  onOpenCommunityCta,
}) => {
  return (
    <section className="home-explore-shell">
      <div className="home-explore-content">
        <motion.section {...sectionReveal} className="home-explore-section home-bestof-module">
          <SectionHeader title="Best Of" section="best-of" onSeeAll={onSeeAll} actionId={SEE_ALL_ACTION_IDS["best-of"]} />

          <RailScroller railLabel="Best Of rail" spec={RAIL_SPECS["best-of"]} enableHorizontalWheel={true}>
            {BEST_OF_ITEMS.map((genre, index) => (
              <motion.div
                key={genre.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.4, delay: index * 0.04 }}
              >
                <BestOfStackCard
                  title={genre.subtitle}
                  theme={genre.theme}
                  onClick={() => onOpenBestOf(genre.projectId)}
                  actionId="home.expansion.bestof.open"
                />
              </motion.div>
            ))}
          </RailScroller>
        </motion.section>

        <motion.section {...sectionReveal} className="home-explore-section">
          <SectionHeader title="Staff Picks" section="staff-picks" onSeeAll={onSeeAll} actionId={SEE_ALL_ACTION_IDS["staff-picks"]} />

          <RailScroller railLabel="Staff Picks rail" spec={RAIL_SPECS["staff-picks"]} enableHorizontalWheel={true}>
            {STAFF_PICKS_ITEMS.map((item, index) => (
              <motion.button
                key={item.id}
                data-action-id="home.expansion.staff.open"
                onClick={() => onOpenStaffPick(item.projectId)}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.35, delay: index * 0.03 }}
                whileHover={{ y: -8 }}
                className="home-explore-song-card"
              >
                <div className="home-explore-song-card__media">
                  <img src={item.image} alt={item.title} className="home-explore-song-card__image" />
                  <div className="home-explore-song-card__overlay" />
                  <span className="home-explore-song-card__tag">{item.tag}</span>
                </div>
                <div className="home-explore-song-card__meta">
                  <p className="home-explore-song-card__title">{item.title}</p>
                  <p className="home-explore-song-card__artist">{item.artist}</p>
                  <div className="home-explore-song-card__stats">
                    <span className="inline-flex items-center gap-1">
                      <Play size={12} />
                      {formatMetric(item.plays)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Heart size={12} />
                      {formatMetric(item.likes)}
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </RailScroller>
        </motion.section>

        <motion.section {...sectionReveal} className="home-explore-section">
          <SectionHeader title="Contests" section="contests" onSeeAll={onSeeAll} actionId={SEE_ALL_ACTION_IDS.contests} />

          <RailScroller railLabel="Contests rail" spec={RAIL_SPECS.contests} enableHorizontalWheel={true}>
            {CONTEST_ITEMS.map((contest, index) => (
              <motion.article
                key={contest.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.4, delay: index * 0.07 }}
                className="home-explore-contest-card"
              >
                <img src={contest.image} alt={contest.title} className="home-explore-contest-card__image" />
                <div className="home-explore-contest-card__meta">
                  <div className="home-explore-contest-card__label-row">
                    <span className="home-explore-contest-card__label">{contest.label}</span>
                  </div>
                  <h4 className="home-explore-contest-card__title">{contest.title}</h4>
                  <p className="home-explore-contest-card__desc">{contest.description}</p>
                  <div className="home-explore-contest-card__actions">
                    <button
                      onClick={() => onOpenContestRemix(contest.projectId)}
                      data-action-id="home.expansion.contest.remix"
                      className="home-explore-contest-card__primary-action"
                    >
                      <Sparkles size={12} />
                      Remixes
                    </button>
                    <button
                      onClick={() => onOpenContestPage()}
                      data-action-id="home.expansion.contest.page"
                      className="home-explore-contest-card__secondary-action"
                    >
                      Contest Page
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </RailScroller>
        </motion.section>

        <motion.section {...sectionReveal} className="home-explore-section">
          <SectionHeader
            title="Made with Studio"
            section="made-with-studio"
            onSeeAll={onSeeAll}
            actionId={SEE_ALL_ACTION_IDS["made-with-studio"]}
          />
          <RailScroller railLabel="Made with Studio rail" spec={RAIL_SPECS["made-with-studio"]} enableHorizontalWheel={true}>
            {STUDIO_MADE_ITEMS.map((item) => (
              <motion.button
                key={item.id}
                data-action-id="home.expansion.studio.open"
                onClick={() => onOpenStudio(item.projectId)}
                whileHover={{ y: -8 }}
                className="home-explore-song-card home-explore-song-card--studio"
              >
                <div className="home-explore-song-card__media">
                  <img src={item.image} alt={item.title} className="home-explore-song-card__image" />
                  <div className="home-explore-song-card__overlay" />
                </div>
                <div className="home-explore-song-card__meta">
                  <p className="home-explore-song-card__title">{item.title}</p>
                  <p className="home-explore-song-card__artist">{item.artist}</p>
                  <div className="home-explore-song-card__studio-tag">
                    <Disc3 size={11} />
                    {item.tag}
                  </div>
                </div>
              </motion.button>
            ))}
          </RailScroller>
        </motion.section>

        <motion.section {...sectionReveal} className="home-explore-section">
          <SectionHeader title="New Songs" section="new-songs" onSeeAll={onSeeAll} actionId={SEE_ALL_ACTION_IDS["new-songs"]} />
          <RailScroller railLabel="New Songs rail" spec={RAIL_SPECS["new-songs"]} enableHorizontalWheel={true}>
            {NEW_SONG_ITEMS.map((song) => (
              <motion.button
                key={song.id}
                data-action-id="home.expansion.newsongs.open"
                onClick={() => onOpenNewSong(song.projectId)}
                whileHover={{ y: -8 }}
                className="home-explore-song-card"
              >
                <div className="home-explore-song-card__media">
                  <img src={song.image} alt={song.title} className="home-explore-song-card__image" />
                  <div className="home-explore-song-card__overlay" />
                </div>
                <div className="home-explore-song-card__meta">
                  <p className="home-explore-song-card__title">{song.title}</p>
                  <p className="home-explore-song-card__artist">{song.artist}</p>
                  <div className="home-explore-song-card__stats">
                    <span>{formatMetric(song.plays)} plays</span>
                    <span>{song.tag}</span>
                  </div>
                </div>
              </motion.button>
            ))}
          </RailScroller>
        </motion.section>

        <motion.section {...sectionReveal} className="home-explore-section">
          <SectionHeader title="Creators You May Like" section="creators" onSeeAll={onSeeAll} actionId={SEE_ALL_ACTION_IDS.creators} />
          <RailScroller railLabel="Creators rail" spec={RAIL_SPECS.creators} enableHorizontalWheel={true}>
            {CREATOR_ITEMS.map((creator) => (
              <motion.button
                key={creator.id}
                data-action-id="home.expansion.creators.open"
                onClick={() => onOpenCreator(creator.projectId)}
                whileHover={{ y: -6, scale: 1.03 }}
                className="home-explore-creator-card"
              >
                <div className="home-explore-creator-card__avatar-wrap">
                  <img src={creator.avatar} alt={creator.name} className="home-explore-creator-card__avatar" />
                </div>
                <p className="home-explore-creator-card__name">{creator.name}</p>
                <p className="home-explore-creator-card__followers">{creator.followers}</p>
              </motion.button>
            ))}
          </RailScroller>
        </motion.section>

        <motion.section {...sectionReveal} className="home-explore-section">
          <SectionHeader title="Hooks" section="hooks" onSeeAll={onSeeAll} actionId={SEE_ALL_ACTION_IDS.hooks} />
          <RailScroller railLabel="Hooks rail" spec={RAIL_SPECS.hooks} enableHorizontalWheel={true}>
            {HOOK_ITEMS.map((item) => (
              <motion.button
                key={item.id}
                data-action-id="home.expansion.hooks.open"
                onClick={() => onOpenHook(item.projectId)}
                whileHover={{ y: -8 }}
                className="home-explore-hook-card"
              >
                <img src={item.image} alt={item.title} className="home-explore-hook-card__image" />
                <div className="home-explore-hook-card__overlay" />
                <div className="home-explore-hook-card__meta">
                  <p className="home-explore-hook-card__title">{item.title}</p>
                  <div className="home-explore-hook-card__row">
                    <span>{item.author}</span>
                    <span className="home-explore-hook-card__pill">
                      <Waves size={10} />
                      hook
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </RailScroller>
        </motion.section>

        <motion.section {...sectionReveal} className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-white">业务拓展入口准备完成</p>
              <p className="mt-1 text-xs text-white/55">已补齐首页多模块内容密度，后续可直接接入上传/审核/活动提交通道。</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenDashboardCta}
                data-action-id="home.expansion.cta.dashboard"
                className="inline-flex items-center gap-1 rounded-full bg-lime-300 px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-lime-200"
              >
                <Trophy size={14} />
                Creator Studio
              </button>
              <button
                onClick={onOpenCommunityCta}
                data-action-id="home.expansion.cta.favorites"
                className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-3 py-2 text-xs text-white/85 hover:bg-white/10"
              >
                <Users2 size={14} />
                Community
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    </section>
  );
};
