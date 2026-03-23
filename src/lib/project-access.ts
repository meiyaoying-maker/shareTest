import { ProjectData, UserRole } from "../types/project";

export type ProjectAction = "EDIT" | "PUBLISH" | "ARCHIVE" | "INTERACT" | "COMMENT" | "DELETE";

export interface ProjectAccess {
  role: UserRole;
  canEdit: boolean;
  canPublish: boolean;
  canArchive: boolean;
  canInteract: boolean;
  canComment: boolean;
  canDelete: boolean;
}

const ROLE_BASELINE: Record<UserRole, Omit<ProjectAccess, "role">> = {
  OWNER: {
    canEdit: true,
    canPublish: true,
    canArchive: true,
    canInteract: true,
    canComment: true,
    canDelete: true,
  },
  EDITOR: {
    canEdit: true,
    canPublish: true,
    canArchive: false,
    canInteract: true,
    canComment: true,
    canDelete: false,
  },
  VIEWER: {
    canEdit: false,
    canPublish: false,
    canArchive: false,
    canInteract: true,
    canComment: true,
    canDelete: false,
  },
};

const isUserRole = (value: unknown): value is UserRole => {
  return value === "OWNER" || value === "EDITOR" || value === "VIEWER";
};

const resolveRole = (project?: Partial<ProjectData>): UserRole => {
  if (isUserRole(project?.userRole)) {
    return project.userRole;
  }
  if (isUserRole(project?.permissions?.role)) {
    return project.permissions.role;
  }
  // Missing/invalid role should always degrade to read-only.
  return "VIEWER";
};

const pick = (value: unknown, fallback: boolean): boolean => {
  return typeof value === "boolean" ? value : fallback;
};

export const resolveProjectAccess = (project?: Partial<ProjectData>): ProjectAccess => {
  const role = resolveRole(project);
  const baseline = ROLE_BASELINE[role];

  return {
    role,
    canEdit: pick(project?.permissions?.canEdit, baseline.canEdit),
    canPublish: pick(project?.permissions?.canPublish, baseline.canPublish),
    canArchive: pick(project?.permissions?.canArchive, baseline.canArchive),
    canInteract: pick(project?.permissions?.canInteract, baseline.canInteract),
    canComment: pick(project?.permissions?.canComment, baseline.canComment),
    canDelete: role === "OWNER",
  };
};

export class PermissionDeniedError extends Error {
  readonly action: ProjectAction;

  constructor(action: ProjectAction, role: UserRole) {
    super(`Permission denied: role ${role} cannot ${action.toLowerCase()} this project.`);
    this.name = "PermissionDeniedError";
    this.action = action;
  }
}

const ACTION_PERMISSION_MAP: Record<ProjectAction, keyof Omit<ProjectAccess, "role">> = {
  EDIT: "canEdit",
  PUBLISH: "canPublish",
  ARCHIVE: "canArchive",
  INTERACT: "canInteract",
  COMMENT: "canComment",
  DELETE: "canDelete",
};

export const assertProjectActionAllowed = (project: Partial<ProjectData> | undefined, action: ProjectAction) => {
  const access = resolveProjectAccess(project);
  const permissionKey = ACTION_PERMISSION_MAP[action];
  if (!access[permissionKey]) {
    throw new PermissionDeniedError(action, access.role);
  }
};

