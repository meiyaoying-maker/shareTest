import {
  getAllProjects,
  getCurrentUser,
  getProjectById,
  resetMockDbState,
  updateCurrentUser,
  updateProject,
} from "./mock-db";
import { ProjectData } from "../types/project";
import { UserData } from "../types/user";
import { assertProjectActionAllowed } from "./project-access";

const requireProject = async (projectId: string): Promise<ProjectData> => {
  const project = await getProjectById(projectId);
  if (!project) {
    throw new Error(`Project not found: ${projectId}`);
  }
  return project;
};

const uniqueAppend = (items: string[], value: string): string[] => {
  if (items.includes(value)) {
    return items;
  }
  return [...items, value];
};

const removeValue = (items: string[], value: string): string[] => {
  return items.filter((item) => item !== value);
};

const patchUser = async (patch: Partial<UserData>) => {
  await updateCurrentUser(patch);
};

export const resetMockDomainState = async () => {
  resetMockDbState();
};

export const listProjects = async () => {
  return getAllProjects();
};

export const getProjectDetail = async (projectId: string) => {
  return getProjectById(projectId);
};

export const publishProject = async (projectId: string) => {
  const project = await requireProject(projectId);
  assertProjectActionAllowed(project, "PUBLISH");
  const now = new Date().toISOString();
  return updateProject(projectId, {
    status: "PUBLISHED",
    lifecycle: {
      ...project.lifecycle,
      phase: "PUBLISHED",
      publishedAt: now,
      archivedAt: null,
    },
  });
};

export const unpublishProject = async (projectId: string) => {
  const project = await requireProject(projectId);
  assertProjectActionAllowed(project, "PUBLISH");
  return updateProject(projectId, {
    status: "DRAFT",
    lifecycle: {
      ...project.lifecycle,
      phase: "DRAFT",
      archivedAt: null,
    },
  });
};

export const archiveProject = async (projectId: string) => {
  const project = await requireProject(projectId);
  assertProjectActionAllowed(project, "ARCHIVE");
  const now = new Date().toISOString();
  return updateProject(projectId, {
    status: "ARCHIVED",
    lifecycle: {
      ...project.lifecycle,
      phase: "ARCHIVED",
      archivedAt: now,
    },
  });
};

export const restoreProjectToDraft = async (projectId: string) => {
  const project = await requireProject(projectId);
  assertProjectActionAllowed(project, "ARCHIVE");
  return updateProject(projectId, {
    status: "DRAFT",
    lifecycle: {
      ...project.lifecycle,
      phase: "DRAFT",
      archivedAt: null,
    },
  });
};

export const toggleProjectLike = async (projectId: string) => {
  const project = await requireProject(projectId);
  assertProjectActionAllowed(project, "INTERACT");
  const user = await getCurrentUser();
  const nextLiked = !project.interaction.likedByCurrentUser;
  const nextLikes = Math.max(0, project.analytics.likes + (nextLiked ? 1 : -1));

  await patchUser({
    likes: nextLiked ? uniqueAppend(user.likes, projectId) : removeValue(user.likes, projectId),
  });

  return updateProject(projectId, {
    analytics: {
      ...project.analytics,
      likes: nextLikes,
    },
    interaction: {
      ...project.interaction,
      likedByCurrentUser: nextLiked,
    },
  });
};

export const toggleProjectSave = async (projectId: string) => {
  const project = await requireProject(projectId);
  assertProjectActionAllowed(project, "INTERACT");
  const user = await getCurrentUser();
  const nextSaved = !project.interaction.savedByCurrentUser;
  const nextSaves = Math.max(0, project.analytics.saves + (nextSaved ? 1 : -1));

  await patchUser({
    collections: nextSaved
      ? uniqueAppend(user.collections, projectId)
      : removeValue(user.collections, projectId),
  });

  return updateProject(projectId, {
    analytics: {
      ...project.analytics,
      saves: nextSaves,
    },
    interaction: {
      ...project.interaction,
      savedByCurrentUser: nextSaved,
    },
  });
};

export const addComment = async (projectId: string, _content: string) => {
  const project = await requireProject(projectId);
  assertProjectActionAllowed(project, "COMMENT");
  const now = new Date().toISOString();
  return updateProject(projectId, {
    analytics: {
      ...project.analytics,
      comments: project.analytics.comments + 1,
    },
    interaction: {
      ...project.interaction,
      commentCount: project.interaction.commentCount + 1,
      lastCommentAt: now,
    },
  });
};

export const recordVisit = async (projectId: string) => {
  const project = await requireProject(projectId);
  assertProjectActionAllowed(project, "INTERACT");
  const user = await getCurrentUser();
  const now = new Date().toISOString();
  const nextHistory = user.history.filter((item) => item.projectId !== projectId);
  nextHistory.unshift({
    projectId,
    viewedAt: now,
    progress: 0,
  });

  await patchUser({ history: nextHistory });

  return updateProject(projectId, {
    analytics: {
      ...project.analytics,
      views: project.analytics.views + 1,
    },
  });
};
