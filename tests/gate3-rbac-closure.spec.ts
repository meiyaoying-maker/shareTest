import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  archiveProject,
  publishProject,
  resetMockDomainState,
  restoreProjectToDraft,
  toggleProjectLike,
  unpublishProject,
} from "../src/lib/mock-domain";
import { getProjectById, updateProject } from "../src/lib/mock-db";
import { resolveProjectAccess } from "../src/lib/project-access";
import { ProjectData, UserRole } from "../src/types/project";

const ROOT = process.cwd();
const DASHBOARD_PAGE = join(ROOT, "src/app/dashboard/page.tsx");
const STUDIO_LAYOUT = join(ROOT, "src/components/features/studio/StudioLayout.tsx");

const read = (file: string) => readFileSync(file, "utf-8");

const buildPermissions = (role: UserRole, project: ProjectData) => {
  if (role === "OWNER") {
    return {
      ...project.permissions,
      role,
      canEdit: true,
      canPublish: true,
      canArchive: true,
      canInteract: true,
      canComment: true,
    };
  }

  if (role === "EDITOR") {
    return {
      ...project.permissions,
      role,
      canEdit: true,
      canPublish: true,
      canArchive: false,
      canInteract: true,
      canComment: true,
    };
  }

  return {
    ...project.permissions,
    role,
    canEdit: false,
    canPublish: false,
    canArchive: false,
    canInteract: true,
    canComment: true,
  };
};

const setProjectRole = async (projectId: string, role: UserRole) => {
  const project = await getProjectById(projectId);
  expect(project).toBeTruthy();
  if (!project) {
    throw new Error("Project not found");
  }

  await updateProject(projectId, {
    userRole: role,
    permissions: buildPermissions(role, project),
  });
};

test.describe("Gate-3 RBAC + status closure", () => {
  test.beforeEach(async () => {
    await resetMockDomainState();
  });

  test("G3-AC-01 角色缺失时默认降级 VIEWER 只读", async () => {
    await updateProject("2", {
      userRole: undefined,
      permissions: undefined as unknown as ProjectData["permissions"],
    });
    const project = await getProjectById("2");
    expect(project).toBeTruthy();

    const access = resolveProjectAccess(project ?? undefined);
    expect(access.role).toBe("VIEWER");
    expect(access.canEdit).toBe(false);
    expect(access.canPublish).toBe(false);
    expect(access.canArchive).toBe(false);
  });

  test("G3-AC-02 OWNER 可完成草稿->发布->归档->恢复闭环", async () => {
    await setProjectRole("2", "OWNER");

    const published = await publishProject("2");
    expect(published.status).toBe("PUBLISHED");
    expect(published.lifecycle.phase).toBe("PUBLISHED");

    const archived = await archiveProject("2");
    expect(archived.status).toBe("ARCHIVED");
    expect(archived.lifecycle.phase).toBe("ARCHIVED");
    expect(archived.lifecycle.archivedAt).not.toBeNull();

    const restored = await restoreProjectToDraft("2");
    expect(restored.status).toBe("DRAFT");
    expect(restored.lifecycle.phase).toBe("DRAFT");
    expect(restored.lifecycle.archivedAt).toBeNull();
  });

  test("G3-AC-03 EDITOR 允许发布/撤回，禁止归档", async () => {
    await setProjectRole("2", "EDITOR");

    const published = await publishProject("2");
    expect(published.status).toBe("PUBLISHED");

    await expect(archiveProject("2")).rejects.toThrow("cannot archive");

    const draft = await unpublishProject("2");
    expect(draft.status).toBe("DRAFT");
  });

  test("G3-AC-04 VIEWER 禁止发布与归档", async () => {
    await setProjectRole("2", "VIEWER");

    await expect(publishProject("2")).rejects.toThrow("cannot publish");
    await expect(archiveProject("2")).rejects.toThrow("cannot archive");
  });

  test("G3-AC-05 VIEWER 互动行为仍可执行", async () => {
    await setProjectRole("2", "VIEWER");
    const before = await getProjectById("2");
    expect(before).toBeTruthy();

    const liked = await toggleProjectLike("2");
    expect(liked.analytics.likes).toBe((before?.analytics.likes ?? 0) + 1);
    expect(liked.interaction.likedByCurrentUser).toBe(true);
  });

  test("G3-AC-06 Dashboard/Studio 已接入按钮显隐守卫", () => {
    const dashboardSource = read(DASHBOARD_PAGE);
    const studioSource = read(STUDIO_LAYOUT);

    expect(dashboardSource).toContain("resolveProjectAccess");
    expect(dashboardSource).toContain("access.canPublish");
    expect(dashboardSource).toContain("access.canArchive");
    expect(dashboardSource).toContain("access.canDelete");

    expect(studioSource).toContain("userRole = \"VIEWER\"");
    expect(studioSource).toContain("Read-only");
  });
});

