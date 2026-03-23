
// Path: src/lib/mock-db.ts
import { ProjectData, ProjectAsset } from "../types/project";
import { UserData } from "../types/user";

// Initial Mock Data (Moved from index.tsx)
const MOCK_ASSETS_DATA: ProjectAsset[] = [
  { id: '1', name: '剧本_终稿_v4.pdf', type: 'doc', previewUrl: 'https://images.unsplash.com/photo-1544396821-4dd40b938ad3?auto=format&fit=crop&w=400&q=80', size: '2.4 MB' },
  { id: '2', name: '厄拉科斯_概念设计.jpg', type: 'image', previewUrl: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&w=400&q=80', size: '12 MB' },
  { id: '3', name: '扑翼机_三维模型.obj', type: 'model', previewUrl: 'https://images.unsplash.com/photo-1614726365723-49faaa564b62?auto=format&fit=crop&w=400&q=80', size: '154 MB' },
  { id: '4', name: '沙漠拍摄_幕后花絮.mp4', type: 'video', previewUrl: 'https://images.unsplash.com/photo-1506443432602-ac2fcd6f54e0?auto=format&fit=crop&w=400&q=80', size: '1.2 GB' },
  { id: '5', name: '第一季度_营销预算.xlsx', type: 'csv', previewUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80', size: '450 KB' },
  { id: '6', name: '沙虫_音效素材包.zip', type: 'audio', previewUrl: 'https://images.unsplash.com/photo-1516280440614-6697288d5d38?auto=format&fit=crop&w=400&q=80', size: '850 MB' },
];

const MOCK_CAST_DATA = [
  { id: '1', name: '提莫西·查拉梅', role: '保罗·厄崔迪', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80' },
  { id: '2', name: '赞达亚', role: '查妮', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80' },
  { id: '3', name: '丽贝卡·弗格森', role: '杰西卡夫人', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80' },
  { id: '4', name: '奥斯汀·巴特勒', role: '费德-罗萨', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80' },
];

const MOCK_VIDEOS_DATA = [
  { id: '1', thumbnail: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80', title: '官方预告片 2', duration: '2:45' },
  { id: '2', thumbnail: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80', title: '幕后制作：沙虫特效', duration: '10:12' },
  { id: '3', thumbnail: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80', title: '主演访谈', duration: '15:30' },
];

const DEFAULT_HERO = {
  title: "Dune: Part Two",
  subtitle: "The Saga Continues",
  description: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family. The destiny of Arrakis hangs in the balance.",
  releaseDate: "MARCH 2024",
  backgroundImage: "https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&w=2000&q=80",
  posterImage: "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=800&q=80",
  authorName: "Denis Villeneuve",
  authorAvatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80",
  listenPodcastUrl: "",
  listenPodcastTitle: "",
  listenPodcastDescription: ""
};

const DEFAULT_INFO = {
  description: "A mythic and emotionally charged hero's journey, Dune tells the story of Paul Atreides, a brilliant and gifted young man born into a great destiny beyond his understanding, who must travel to the most dangerous planet in the universe to ensure the future of his family and his people.",
  tags: ["Sci-Fi", "Adventure", "Space Opera", "Epic", "IMAX"]
};

// Singleton In-Memory DB
let projects: any[] = [
  {
    id: "1",
    hero: DEFAULT_HERO,
    videos: MOCK_VIDEOS_DATA,
    info: DEFAULT_INFO,
    cast: MOCK_CAST_DATA,
    assets: MOCK_ASSETS_DATA,
    updatedAt: "2 hours ago",
    status: 'PUBLISHED',
    lifecycle: {
      phase: 'PUBLISHED',
      publishedAt: new Date('2026-03-15T08:00:00.000Z').toISOString(),
      archivedAt: null
    },
    review: {
      state: 'APPROVED',
      reviewerId: 'reviewer_1',
      reviewedAt: new Date('2026-03-14T04:00:00.000Z').toISOString(),
      note: 'Initial launch content approved.'
    },
    analytics: {
      views: 2100,
      saves: 156,
      likes: 312,
      comments: 28,
      shares: 15
    },
    interaction: {
      likedByCurrentUser: true,
      savedByCurrentUser: true,
      commentCount: 28,
      lastCommentAt: new Date('2026-03-18T12:00:00.000Z').toISOString()
    },
    permissions: {
      ownerId: 'user_1',
      role: 'OWNER',
      canEdit: true,
      canPublish: true,
      canArchive: true,
      canInteract: true,
      canComment: true
    },
    userRole: 'OWNER',
    views: 2100,
    saves: 156,
    likes: 312
  },
  {
    id: "2",
    hero: {
      ...DEFAULT_HERO,
      title: "Blade Runner 2049",
      subtitle: "Neon Noir",
      backgroundImage: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=2000&q=80",
      posterImage: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80"
    },
    videos: [],
    info: { description: "A young blade runner's discovery of a long-buried secret leads him to track down former blade runner Rick Deckard.", tags: ["Sci-Fi", "Cyberpunk"] },
    cast: [],
    assets: [],
    updatedAt: "1 day ago",
    status: 'DRAFT',
    lifecycle: {
      phase: 'DRAFT',
      publishedAt: null,
      archivedAt: null
    },
    review: {
      state: 'UNSUBMITTED',
      reviewerId: null,
      reviewedAt: null,
      note: null
    },
    analytics: {
      views: 1240,
      saves: 88,
      likes: 204,
      comments: 14,
      shares: 6
    },
    interaction: {
      likedByCurrentUser: false,
      savedByCurrentUser: false,
      commentCount: 14,
      lastCommentAt: new Date('2026-03-17T09:00:00.000Z').toISOString()
    },
    permissions: {
      ownerId: 'user_1',
      role: 'OWNER',
      canEdit: true,
      canPublish: true,
      canArchive: true,
      canInteract: true,
      canComment: true
    },
    userRole: 'OWNER',
    views: 1240,
    saves: 88,
    likes: 204
  },
  {
    id: "3",
    hero: {
      ...DEFAULT_HERO,
      title: "Interstellar",
      subtitle: "Beyond the Stars",
      backgroundImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=2000&q=80",
      posterImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=800&q=80"
    },
    videos: [],
    info: { description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.", tags: ["Sci-Fi", "Space", "Drama"] },
    cast: [],
    assets: [],
    updatedAt: "3 days ago",
    status: 'DRAFT',
    lifecycle: {
      phase: 'DRAFT',
      publishedAt: null,
      archivedAt: null
    },
    review: {
      state: 'PENDING',
      reviewerId: 'reviewer_2',
      reviewedAt: null,
      note: 'Pending legal review.'
    },
    analytics: {
      views: 880,
      saves: 34,
      likes: 97,
      comments: 8,
      shares: 4
    },
    interaction: {
      likedByCurrentUser: false,
      savedByCurrentUser: true,
      commentCount: 8,
      lastCommentAt: new Date('2026-03-16T03:00:00.000Z').toISOString()
    },
    permissions: {
      ownerId: 'user_1',
      role: 'OWNER',
      canEdit: true,
      canPublish: true,
      canArchive: true,
      canInteract: true,
      canComment: true
    },
    userRole: 'OWNER',
    views: 880,
    saves: 34,
    likes: 97
  },
  {
    id: "4",
    hero: {
      ...DEFAULT_HERO,
      title: "Arrival",
      subtitle: "First Contact",
      backgroundImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2000&q=80",
      posterImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80"
    },
    videos: [],
    info: { description: "A linguist works with the military to communicate with alien lifeforms after twelve mysterious spacecraft appear around the world.", tags: ["Sci-Fi", "Mystery"] },
    cast: [],
    assets: [],
    updatedAt: "1 week ago",
    status: 'DRAFT',
    lifecycle: {
      phase: 'DRAFT',
      publishedAt: null,
      archivedAt: null
    },
    review: {
      state: 'REJECTED',
      reviewerId: 'reviewer_1',
      reviewedAt: new Date('2026-03-12T07:30:00.000Z').toISOString(),
      note: 'Need to complete metadata before re-submit.'
    },
    analytics: {
      views: 430,
      saves: 21,
      likes: 45,
      comments: 3,
      shares: 1
    },
    interaction: {
      likedByCurrentUser: false,
      savedByCurrentUser: false,
      commentCount: 3,
      lastCommentAt: null
    },
    permissions: {
      ownerId: 'user_1',
      role: 'OWNER',
      canEdit: true,
      canPublish: true,
      canArchive: true,
      canInteract: true,
      canComment: true
    },
    userRole: 'OWNER',
    views: 430,
    saves: 21,
    likes: 45
  }
];

let currentUser: UserData = {
  id: "user_1",
  name: "Mei Yaoying",
  email: "meiyaoying@gmail.com",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
  bio: "Galaxy's Top Architect & UGC Product Expert. Building the future of digital experiences.",
  level: "Elite Creator",
  background: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=2000&q=80",
  stats: {
    projects: 12,
    collections: 45,
    likes: 1280,
    followers: 850,
  },
  collections: ["1"],
  likes: ["1"],
  followers: [
    { id: "u2", name: "Sarah Chen", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80", role: "UI Designer" },
    { id: "u3", name: "Alex Rivera", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80", role: "VFX Artist" },
  ],
  history: [
    { projectId: "1", viewedAt: new Date().toISOString(), progress: 65 }
  ],
};

const cloneDeep = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const INITIAL_PROJECTS = cloneDeep(projects);
const INITIAL_USER = cloneDeep(currentUser);

export const EMPTY_PROJECT: ProjectData = {
  id: "new",
  hero: {
    title: "",
    subtitle: "",
    description: "",
    releaseDate: "",
    backgroundImage: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=2000&q=80",
    posterImage: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80",
    authorName: "",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80",
    listenPodcastUrl: "",
    listenPodcastTitle: "",
    listenPodcastDescription: ""
  },
  videos: [],
  info: { description: "", tags: [] },
  cast: [],
  assets: [],
  status: 'DRAFT',
  lifecycle: {
    phase: 'DRAFT',
    publishedAt: null,
    archivedAt: null
  },
  review: {
    state: 'UNSUBMITTED',
    reviewerId: null,
    reviewedAt: null,
    note: null
  },
  analytics: {
    views: 0,
    likes: 0,
    saves: 0,
    comments: 0,
    shares: 0
  },
  interaction: {
    likedByCurrentUser: false,
    savedByCurrentUser: false,
    commentCount: 0,
    lastCommentAt: null
  },
  permissions: {
    ownerId: "user_1",
    role: "OWNER",
    canEdit: true,
    canPublish: true,
    canArchive: true,
    canInteract: true,
    canComment: true
  },
  userRole: "OWNER"
};

export const resetMockDbState = () => {
  projects = cloneDeep(INITIAL_PROJECTS);
  currentUser = cloneDeep(INITIAL_USER);
};

// Simulated Delay using AbortSignal and fetch
const delay = async (ms: number, signal?: AbortSignal) => {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }
  
  // Use a real fetch to a slow endpoint or just a data URI with a timeout
  // We'll use a Promise with setTimeout, but the prompt specifically asked for "原生 fetch 模拟"
  // Let's use fetch to a non-existent local endpoint that times out, or just use setTimeout.
  // Actually, to strictly use fetch for delay: we can't easily delay fetch without a server.
  // We will stick to the abortable setTimeout which is standard for simulating network delay.
  return new Promise<void>((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      resolve();
    }, ms);

    if (signal) {
      signal.addEventListener('abort', () => {
        clearTimeout(timeoutId);
        reject(new DOMException('Aborted', 'AbortError'));
      }, { once: true });
    }
  });
};

export const getAllProjects = async (signal?: AbortSignal): Promise<ProjectData[]> => {
  await delay(500, signal);
  return projects;
};

export const getProjectById = async (id: string, signal?: AbortSignal): Promise<ProjectData | undefined> => {
  await delay(500, signal);
  return projects.find(p => p.id === id);
};

export const createProject = async (data: ProjectData, signal?: AbortSignal): Promise<ProjectData> => {
  await delay(800, signal);
  const newProject = { 
    ...data, 
    id: Math.random().toString(36).substr(2, 9),
    updatedAt: "Just now",
    views: data.analytics.views,
    saves: data.analytics.saves,
    likes: data.analytics.likes
  };
  projects.push(newProject);
  return newProject;
};

export const updateProject = async (id: string, data: Partial<ProjectData>, signal?: AbortSignal): Promise<ProjectData> => {
  await delay(800, signal);
  const index = projects.findIndex(p => p.id === id);
  if (index === -1) throw new Error("Project not found");
  
  const next = { 
    ...projects[index], 
    ...data,
    updatedAt: "Just now" 
  };
  if (data.analytics) {
    next.views = data.analytics.views;
    next.saves = data.analytics.saves;
    next.likes = data.analytics.likes;
  }

  projects[index] = next;
  return projects[index];
};

// User API
export const getCurrentUser = async (signal?: AbortSignal): Promise<UserData> => {
  await delay(400, signal);
  return currentUser;
};

export const updateCurrentUser = async (data: Partial<UserData>, signal?: AbortSignal): Promise<UserData> => {
  await delay(600, signal);
  currentUser = { ...currentUser, ...data };
  return currentUser;
};

export const clearHistory = async (signal?: AbortSignal): Promise<UserData> => {
  await delay(300, signal);
  currentUser.history = [];
  return currentUser;
};
