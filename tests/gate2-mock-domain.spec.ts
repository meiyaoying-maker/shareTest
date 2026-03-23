import { expect, test } from "@playwright/test";
import {
  addComment,
  archiveProject,
  publishProject,
  recordVisit,
  resetMockDomainState,
  restoreProjectToDraft,
  toggleProjectLike,
  toggleProjectSave,
} from "../src/lib/mock-domain";
import { getCurrentUser, getProjectById } from "../src/lib/mock-db";

test.describe("Gate-2 mock-domain commands", () => {
  test.beforeEach(async () => {
    await resetMockDomainState();
  });

  test("G2-AC-03 发布命令应更新状态与生命周期", async () => {
    const updated = await publishProject("2");
    expect(updated.status).toBe("PUBLISHED");
    expect(updated.lifecycle.phase).toBe("PUBLISHED");
    expect(updated.lifecycle.publishedAt).not.toBeNull();
  });

  test("G2-AC-04 归档与恢复命令应正确流转", async () => {
    const archived = await archiveProject("2");
    expect(archived.status).toBe("ARCHIVED");
    expect(archived.lifecycle.phase).toBe("ARCHIVED");
    expect(archived.lifecycle.archivedAt).not.toBeNull();

    const restored = await restoreProjectToDraft("2");
    expect(restored.status).toBe("DRAFT");
    expect(restored.lifecycle.phase).toBe("DRAFT");
    expect(restored.lifecycle.archivedAt).toBeNull();
  });

  test("G2-AC-05 点赞命令应同步项目互动与用户画像", async () => {
    const before = await getProjectById("2");
    expect(before).toBeTruthy();

    const liked = await toggleProjectLike("2");
    expect(liked.interaction.likedByCurrentUser).toBe(true);
    expect(liked.analytics.likes).toBe((before?.analytics.likes ?? 0) + 1);

    const userAfterLike = await getCurrentUser();
    expect(userAfterLike.likes).toContain("2");

    const unliked = await toggleProjectLike("2");
    expect(unliked.interaction.likedByCurrentUser).toBe(false);
    expect(unliked.analytics.likes).toBe(before?.analytics.likes ?? 0);

    const userAfterUnlike = await getCurrentUser();
    expect(userAfterUnlike.likes).not.toContain("2");
  });

  test("G2-AC-06 收藏命令应同步项目互动与用户收藏", async () => {
    const saved = await toggleProjectSave("2");
    expect(saved.interaction.savedByCurrentUser).toBe(true);
    expect(saved.analytics.saves).toBeGreaterThan(0);

    const userAfterSave = await getCurrentUser();
    expect(userAfterSave.collections).toContain("2");

    const unsaved = await toggleProjectSave("2");
    expect(unsaved.interaction.savedByCurrentUser).toBe(false);

    const userAfterUnsave = await getCurrentUser();
    expect(userAfterUnsave.collections).not.toContain("2");
  });

  test("G2-AC-07 评论与访问命令应更新统计", async () => {
    const before = await getProjectById("2");
    expect(before).toBeTruthy();

    const afterComment = await addComment("2", "Great work");
    expect(afterComment.analytics.comments).toBe((before?.analytics.comments ?? 0) + 1);
    expect(afterComment.interaction.commentCount).toBe((before?.interaction.commentCount ?? 0) + 1);
    expect(afterComment.interaction.lastCommentAt).not.toBeNull();

    const afterVisit = await recordVisit("2");
    expect(afterVisit.analytics.views).toBe((before?.analytics.views ?? 0) + 1);

    const user = await getCurrentUser();
    expect(user.history.some((item) => item.projectId === "2")).toBe(true);
  });
});
