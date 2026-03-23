import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  avatar: z.string().url("Avatar must be a valid URL"),
  bio: z.string().optional(),
  level: z.string().default("Creator"),
  background: z.string().url("Background must be a valid URL").optional(),
  stats: z.object({
    projects: z.number().default(0),
    collections: z.number().default(0),
    likes: z.number().default(0),
    followers: z.number().default(0),
  }),
  collections: z.array(z.string()), // Array of project IDs
  likes: z.array(z.string()).default([]), // Array of project IDs
  followers: z.array(z.object({
    id: z.string(),
    name: z.string(),
    avatar: z.string(),
    role: z.string().optional(),
  })).default([]),
  history: z.array(z.object({
    projectId: z.string(),
    viewedAt: z.string(),
    progress: z.number().default(0), // Percentage or timestamp
  })),
});

export type UserData = z.infer<typeof UserSchema>;
