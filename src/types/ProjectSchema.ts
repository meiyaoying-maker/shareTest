import { z } from 'zod';

export const ProjectStatusSchema = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);

export const ProjectHeroSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().min(1, "Subtitle is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  releaseDate: z.string().min(1, "Release date is required"),
  backgroundImage: z.string().url("Background image must be a valid URL"),
  posterImage: z.string().url("Poster image must be a valid URL"),
  authorName: z.string().min(1, "Author name is required"),
  authorAvatar: z.string().url("Author avatar must be a valid URL"),
  watchNowUrl: z.string().url("Watch Now URL must be a valid URL").optional().or(z.literal('')),
  listenPodcastUrl: z.string().url("Podcast URL must be a valid URL").optional().or(z.literal('')),
  listenPodcastTitle: z.string().optional(),
  listenPodcastDescription: z.string().optional(),
});

export const ProjectVideoSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required"),
  thumbnail: z.string().url("Video thumbnail must be a valid URL"),
  duration: z.string().min(1, "Duration is required"),
  videoUrl: z.string().url("Video URL must be a valid URL").optional().or(z.literal('')),
});

export const ProjectCastMemberSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  role: z.string().min(1, "Role is required"),
  avatar: z.string().url("Cast avatar must be a valid URL"),
  tooltipText: z.string().optional()
});

export const ProjectAssetSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  type: z.enum(['doc', 'image', 'model', 'video', 'ppt', 'csv', 'url', 'audio', 'pdf']),
  previewUrl: z.string().url("Asset preview must be a valid URL"),
  size: z.string().min(1, "Size is required")
});

export const ProjectInfoSchema = z.object({
  description: z.string().min(10, "Description must be at least 10 characters"),
  tags: z.array(z.string())
});

export const ProjectLifecycleSchema = z.object({
  phase: ProjectStatusSchema,
  publishedAt: z.string().nullable(),
  archivedAt: z.string().nullable()
});

export const ProjectReviewSchema = z.object({
  state: z.enum(['UNSUBMITTED', 'PENDING', 'APPROVED', 'REJECTED']),
  reviewerId: z.string().nullable(),
  reviewedAt: z.string().nullable(),
  note: z.string().nullable()
});

export const ProjectAnalyticsSchema = z.object({
  views: z.number().int().min(0),
  likes: z.number().int().min(0),
  saves: z.number().int().min(0),
  comments: z.number().int().min(0),
  shares: z.number().int().min(0)
});

export const ProjectInteractionSchema = z.object({
  likedByCurrentUser: z.boolean(),
  savedByCurrentUser: z.boolean(),
  commentCount: z.number().int().min(0),
  lastCommentAt: z.string().nullable()
});

export const ProjectPermissionsSchema = z.object({
  ownerId: z.string().min(1, "Owner ID is required"),
  role: z.enum(['OWNER', 'EDITOR', 'VIEWER']),
  canEdit: z.boolean(),
  canPublish: z.boolean(),
  canArchive: z.boolean(),
  canInteract: z.boolean(),
  canComment: z.boolean()
});

export const ProjectSchema = z.object({
  id: z.string(),
  hero: ProjectHeroSchema,
  videos: z.array(ProjectVideoSchema),
  info: ProjectInfoSchema,
  cast: z.array(ProjectCastMemberSchema),
  assets: z.array(ProjectAssetSchema),
  status: ProjectStatusSchema,
  lifecycle: ProjectLifecycleSchema,
  review: ProjectReviewSchema,
  analytics: ProjectAnalyticsSchema,
  interaction: ProjectInteractionSchema,
  permissions: ProjectPermissionsSchema,
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  userRole: z.enum(['OWNER', 'EDITOR', 'VIEWER']).optional()
});

export type ProjectDataSchema = z.infer<typeof ProjectSchema>;
