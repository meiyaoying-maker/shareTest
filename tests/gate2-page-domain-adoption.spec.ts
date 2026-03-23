import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const TOPIC_PAGE = join(ROOT, "src/app/topic/page.tsx");
const DASHBOARD_PAGE = join(ROOT, "src/app/dashboard/page.tsx");
const PROFILE_PAGE = join(ROOT, "src/app/profile/page.tsx");

const read = (file: string) => readFileSync(file, "utf-8");

test.describe("Gate-2 page domain adoption", () => {
  test("G2-AC-08 关键页面应接入 mock-domain 命令层", () => {
    const topicSource = read(TOPIC_PAGE);
    const dashboardSource = read(DASHBOARD_PAGE);
    const profileSource = read(PROFILE_PAGE);

    expect(topicSource).toContain("mock-domain");
    expect(dashboardSource).toContain("mock-domain");
    expect(profileSource).toContain("mock-domain");
  });

  test("G2-AC-09 关键页面不应再包含 as any 业务读取", () => {
    const topicSource = read(TOPIC_PAGE);
    const dashboardSource = read(DASHBOARD_PAGE);
    const profileSource = read(PROFILE_PAGE);

    expect(topicSource.includes("as any")).toBe(false);
    expect(dashboardSource.includes("as any")).toBe(false);
    expect(profileSource.includes("as any")).toBe(false);
  });
});
