import { expect, test } from "@playwright/test";
import { ProjectSchema } from "../src/types/ProjectSchema";

const baseProject = {
  id: "p-1",
  hero: {
    title: "Project Alpha",
    subtitle: "Alpha subtitle",
    description: "This is a valid long description for schema validation.",
    releaseDate: "2026-03-19",
    backgroundImage: "https://example.com/background.jpg",
    posterImage: "https://example.com/poster.jpg",
    authorName: "Alice",
    authorAvatar: "https://example.com/avatar.jpg",
    watchNowUrl: "",
    listenPodcastUrl: "",
    listenPodcastTitle: "",
    listenPodcastDescription: "",
  },
  videos: [],
  info: {
    description: "Project info description with enough characters.",
    tags: ["tech", "product"],
  },
  cast: [],
  assets: [],
};

test.describe("Gate-2 ProjectSchema", () => {
  test("G2-AC-01 必须要求 Gate-2 领域字段", () => {
    const result = ProjectSchema.safeParse(baseProject);
    expect(result.success).toBe(false);

    if (result.success) {
      return;
    }

    const paths = result.error.issues.map((issue) => issue.path.join("."));
    expect(paths).toEqual(
      expect.arrayContaining([
        "status",
        "lifecycle",
        "review",
        "analytics",
        "interaction",
        "permissions",
      ]),
    );
  });

  test("G2-AC-02 包含 Gate-2 字段时应通过校验", () => {
    const candidate = {
      ...baseProject,
      status: "DRAFT",
      lifecycle: {
        phase: "DRAFT",
        publishedAt: null,
        archivedAt: null,
      },
      review: {
        state: "UNSUBMITTED",
        reviewerId: null,
        reviewedAt: null,
        note: null,
      },
      analytics: {
        views: 1200,
        likes: 85,
        saves: 31,
        comments: 7,
        shares: 3,
      },
      interaction: {
        likedByCurrentUser: false,
        savedByCurrentUser: true,
        commentCount: 7,
        lastCommentAt: null,
      },
      permissions: {
        ownerId: "user_1",
        role: "OWNER",
        canEdit: true,
        canPublish: true,
        canArchive: true,
        canInteract: true,
        canComment: true,
      },
      userRole: "OWNER",
    };

    const result = ProjectSchema.safeParse(candidate);
    expect(result.success).toBe(true);
  });
});
