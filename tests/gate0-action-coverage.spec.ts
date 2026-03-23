import { expect, test, Page } from "@playwright/test";

const BASE = "http://127.0.0.1:4173";

async function open(page: Page, path = "/") {
  await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
}

async function actionLogLength(page: Page) {
  return page.evaluate(() => {
    const scoped = window as Window & { __actionLog?: Array<{ id: string; at: number }> };
    return scoped.__actionLog?.length ?? 0;
  });
}

async function lastActionId(page: Page) {
  return page.evaluate(() => {
    const scoped = window as Window & { __actionLog?: Array<{ id: string; at: number }> };
    const tail = scoped.__actionLog?.at(-1);
    return tail?.id ?? null;
  });
}

async function actionLogIncludes(page: Page, actionId: string) {
  return page.evaluate((expected) => {
    const scoped = window as Window & { __actionLog?: Array<{ id: string; at: number }> };
    return Boolean(scoped.__actionLog?.some((entry) => entry.id === expected));
  }, actionId);
}

test.describe("Gate-0 Action Coverage", () => {
  test("G0-AC-15 首页/详情/预览关键控件应绑定 ActionMap 并触发动作记录", async ({ page }) => {
    test.setTimeout(120000);
    const cases: Array<{ path: string; actionId: string }> = [
      { path: "/", actionId: "home.hero.play-now" },
      { path: "/", actionId: "home.hero.details" },
      { path: "/", actionId: "home.quick-entry.search" },
      { path: "/", actionId: "home.expansion.bestof.see-all" },
      { path: "/", actionId: "home.expansion.staff.see-all" },
      { path: "/", actionId: "home.expansion.contests.see-all" },
      { path: "/", actionId: "home.expansion.studio.see-all" },
      { path: "/", actionId: "home.expansion.newsongs.see-all" },
      { path: "/", actionId: "home.expansion.creators.see-all" },
      { path: "/", actionId: "home.expansion.hooks.see-all" },
      { path: "/details/1", actionId: "details.hero.back" },
      { path: "/details/1", actionId: "details.hero.watch-now" },
      { path: "/details/1", actionId: "details.asset.download" },
      { path: "/topic/1/preview", actionId: "preview.nav.back" },
      { path: "/topic/1/preview", actionId: "preview.nav.favorite" },
      { path: "/topic/1/preview", actionId: "preview.nav.share" },
      { path: "/topic/1/preview", actionId: "preview.cta.video" },
      { path: "/topic/1/preview", actionId: "preview.cta.document" },
    ];

    for (const item of cases) {
      await open(page, item.path);

      if (item.actionId === "details.asset.download") {
        await page.locator('[data-preview-id^="asset-"]').first().hover();
      }

      const button = page.locator(`[data-action-id="${item.actionId}"]`).first();
      await button.scrollIntoViewIfNeeded();
      await expect(button).toBeVisible();

      const before = await actionLogLength(page);
      await button.click({ force: true });
      await page.waitForTimeout(200);
      const after = await actionLogLength(page);

      expect(after).toBeGreaterThan(before);
      await expect.poll(() => actionLogIncludes(page, item.actionId), { timeout: 5000 }).toBe(true);
      await expect.poll(() => lastActionId(page), { timeout: 5000 }).not.toBeNull();
    }
  });
});
