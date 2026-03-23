// Path: src/types/project.ts
import { 
  ProjectSchema, 
  ProjectHeroSchema, 
  ProjectVideoSchema, 
  ProjectCastMemberSchema, 
  ProjectAssetSchema, 
  ProjectInfoSchema 
} from "./ProjectSchema";
import { z } from "zod";

export type UserRole = 'OWNER' | 'EDITOR' | 'VIEWER';

export type ProjectHero = z.infer<typeof ProjectHeroSchema>;
export type ProjectVideo = z.infer<typeof ProjectVideoSchema>;
export type ProjectCastMember = z.infer<typeof ProjectCastMemberSchema>;
export type ProjectAsset = z.infer<typeof ProjectAssetSchema>;
export type ProjectInfo = z.infer<typeof ProjectInfoSchema>;
export type ProjectData = z.infer<typeof ProjectSchema>;
