import { expect, test, Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "http://127.0.0.1:4173";

async function open(page: Page, path = "/") {
  try {
    await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded" });
  } catch (error) {
    test.skip(true, "Preview server is not running on http://127.0.0.1:4173");
    throw error;
  }
  await page.waitForTimeout(600);
}

test.describe("Gate-4 首页 Explore 货架基线", () => {
  test("G4-HE-01 1440 断点几何审计应满足统一卡宽与间距", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1500 });
    await open(page, "/");

    const geometry = await page.evaluate(() => {
      const sections = [
        "home.expansion.bestof.see-all",
        "home.expansion.staff.see-all",
        "home.expansion.contests.see-all",
        "home.expansion.studio.see-all",
        "home.expansion.newsongs.see-all",
        "home.expansion.creators.see-all",
        "home.expansion.hooks.see-all",
      ];

      const sectionBoxes = sections
        .map((id) => {
          const seeAll = document.querySelector<HTMLElement>(`[data-action-id='${id}']`);
          if (!seeAll) {
            return null;
          }
          const header = seeAll.closest(".home-explore-section__header");
          const section = seeAll.closest(".home-explore-section");
          const rail = section?.querySelector<HTMLElement>(".home-business-rail__track");
          const first = rail?.querySelector<HTMLElement>("[data-rail-item='true']");
          const second = rail?.querySelectorAll<HTMLElement>("[data-rail-item='true']")?.[1] ?? null;

          if (!header || !section || !rail || !first) {
            return null;
          }

          const railRect = rail.getBoundingClientRect();
          const firstRect = first.getBoundingClientRect();
          const secondRect = second?.getBoundingClientRect() ?? null;

          return {
            id,
            sectionX: Number(section.getBoundingClientRect().x.toFixed(2)),
            sectionWidth: Number(section.getBoundingClientRect().width.toFixed(2)),
            railX: Number(railRect.x.toFixed(2)),
            railWidth: Number(railRect.width.toFixed(2)),
            cardWidth: Number(firstRect.width.toFixed(2)),
            gap: secondRect ? Number((secondRect.x - firstRect.right).toFixed(2)) : null,
            seeAllY: Number(seeAll.getBoundingClientRect().y.toFixed(2)),
            headerY: Number(header.getBoundingClientRect().y.toFixed(2)),
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        sections: sectionBoxes,
      };
    });

    mkdirSync(join(process.cwd(), "test-results"), { recursive: true });
    writeFileSync(join(process.cwd(), "test-results", "home-explore-geometry.json"), JSON.stringify(geometry, null, 2), "utf-8");

    expect(geometry.sections.length).toBe(7);
    geometry.sections.forEach((section) => {
      expect(section.cardWidth).toBeCloseTo(200, 0);
      expect(section.gap ?? 0).toBeCloseTo(16, 0);
    });
  });

  test("G4-HE-02 视觉回归阈值 2%（需先冻结 baseline）", async ({ page }) => {
    test.skip(!process.env.HOME_EXPLORE_VISUAL_BASELINE, "Set HOME_EXPLORE_VISUAL_BASELINE=1 after freezing baseline image.");
    await page.setViewportSize({ width: 1440, height: 1800 });
    await open(page, "/");
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(600);

    const target = page.locator(".home-explore-content");
    await expect(target).toHaveScreenshot("home-explore-1440.png", {
      maxDiffPixelRatio: 0.02,
      animations: "disabled",
    });
  });

  test("G4-HE-03 扩展区容器宽度应与快捷入口容器一致", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1800 });
    await open(page, "/");
    await page.mouse.wheel(0, 1100);
    await page.waitForTimeout(400);

    const metrics = await page.evaluate(() => {
      const quickEntryTitle = Array.from(document.querySelectorAll("h3")).find((node) =>
        (node.textContent ?? "").includes("快捷入口")
      );
      const quickEntrySection = quickEntryTitle?.closest("section");
      const exploreShell = document.querySelector<HTMLElement>(".home-explore-shell");
      const exploreContent = document.querySelector<HTMLElement>(".home-explore-content");
      if (!quickEntrySection || !exploreShell || !exploreContent) {
        return null;
      }

      const quickRect = quickEntrySection.getBoundingClientRect();
      const shellRect = exploreShell.getBoundingClientRect();
      const exploreRect = exploreContent.getBoundingClientRect();
      const shellStyle = window.getComputedStyle(exploreShell);
      const shellPaddingLeft = parseFloat(shellStyle.paddingLeft || "0");
      const shellPaddingRight = parseFloat(shellStyle.paddingRight || "0");
      return {
        quickX: Number(quickRect.x.toFixed(2)),
        quickWidth: Number(quickRect.width.toFixed(2)),
        shellX: Number(shellRect.x.toFixed(2)),
        shellWidth: Number(shellRect.width.toFixed(2)),
        exploreX: Number(exploreRect.x.toFixed(2)),
        exploreWidth: Number(exploreRect.width.toFixed(2)),
        expectedExploreX: Number((shellRect.x + shellPaddingLeft).toFixed(2)),
        expectedExploreWidth: Number((shellRect.width - shellPaddingLeft - shellPaddingRight).toFixed(2)),
      };
    });

    expect(metrics).not.toBeNull();
    expect(Math.abs((metrics?.quickX ?? 0) - (metrics?.shellX ?? 0))).toBeLessThanOrEqual(1);
    expect(Math.abs((metrics?.quickWidth ?? 0) - (metrics?.shellWidth ?? 0))).toBeLessThanOrEqual(1);
    expect(Math.abs((metrics?.expectedExploreX ?? 0) - (metrics?.exploreX ?? 0))).toBeLessThanOrEqual(1);
    expect(Math.abs((metrics?.expectedExploreWidth ?? 0) - (metrics?.exploreWidth ?? 0))).toBeLessThanOrEqual(1);
  });

  test("G4-HE-04 See all 按钮应为圆角矩形样式", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1300 });
    await open(page, "/");
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(300);

    const style = await page.evaluate(() => {
      const button = document.querySelector<HTMLElement>("[data-action-id='home.expansion.bestof.see-all']");
      if (!button) {
        return null;
      }
      const computed = window.getComputedStyle(button);
      return {
        borderRadius: parseFloat(computed.borderTopLeftRadius || "0"),
        borderTopWidth: parseFloat(computed.borderTopWidth || "0"),
        backgroundColor: computed.backgroundColor,
        paddingInline: parseFloat(computed.paddingLeft || "0") + parseFloat(computed.paddingRight || "0"),
      };
    });

    expect(style).not.toBeNull();
    expect(style?.borderRadius ?? 0).toBeGreaterThanOrEqual(8);
    expect(style?.borderTopWidth ?? 0).toBeGreaterThan(0);
    expect(style?.backgroundColor ?? "rgba(0, 0, 0, 0)").not.toBe("rgba(0, 0, 0, 0)");
    expect(style?.paddingInline ?? 0).toBeGreaterThan(8);
  });

  test("G4-HE-05 Best Of 堆叠卡片 hover 时顶部不得被裁剪", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1300 });
    await open(page, "/");
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(300);

    const firstCard = page.locator(".home-bestof-module .bestof-stack-trigger").first();
    await firstCard.hover();
    await page.waitForTimeout(350);

    const result = await page.evaluate(() => {
      const track = document.querySelector<HTMLElement>(".home-bestof-module .home-business-rail__track");
      const layer = document.querySelector<HTMLElement>(".home-bestof-module .bestof-stack-trigger .bestof-stack-layer-3");
      if (!track || !layer) {
        return null;
      }
      const trackRect = track.getBoundingClientRect();
      const layerRect = layer.getBoundingClientRect();
      return {
        topDelta: Number((layerRect.top - trackRect.top).toFixed(2)),
      };
    });

    expect(result).not.toBeNull();
    expect(result?.topDelta ?? -999).toBeGreaterThanOrEqual(-0.5);
  });

  test("G4-HE-06 货架边界应按滚动状态显示箭头与遮罩", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1300 });
    await open(page, "/");
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(300);

    const readBoundary = async () =>
      page.evaluate(() => {
        const rail = document.querySelector<HTMLElement>("[aria-label='Best Of rail']");
        const root = rail?.closest(".home-business-rail");
        const leftButton = root?.querySelector<HTMLElement>(".home-business-rail__control--left") ?? null;
        const rightButton = root?.querySelector<HTMLElement>(".home-business-rail__control--right") ?? null;
        const leftMask = root?.querySelector<HTMLElement>(".home-business-rail__edge-mask--left") ?? null;
        const rightMask = root?.querySelector<HTMLElement>(".home-business-rail__edge-mask--right") ?? null;

        const isVisible = (node: HTMLElement | null) => {
          if (!node) return false;
          const style = window.getComputedStyle(node);
          return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0.01;
        };

        return {
          hasLeftButton: isVisible(leftButton),
          hasRightButton: isVisible(rightButton),
          hasLeftMask: isVisible(leftMask),
          hasRightMask: isVisible(rightMask),
        };
      });

    const initial = await readBoundary();
    expect(initial.hasLeftButton).toBeFalsy();
    expect(initial.hasLeftMask).toBeFalsy();
    expect(initial.hasRightButton).toBeTruthy();
    expect(initial.hasRightMask).toBeTruthy();

    await page.locator(".home-bestof-module .home-business-rail__control--right").first().click();
    await page.waitForTimeout(500);
    const middle = await readBoundary();
    expect(middle.hasLeftButton).toBeTruthy();
    expect(middle.hasLeftButton || middle.hasLeftMask).toBeTruthy();

    for (let index = 0; index < 30; index += 1) {
      const right = page.locator(".home-bestof-module .home-business-rail__control--right").first();
      if ((await right.count()) === 0) {
        break;
      }
      try {
        await right.click({ timeout: 1500 });
      } catch {
        await page.waitForTimeout(120);
      }
      await page.waitForTimeout(220);
    }
    await page.waitForTimeout(350);

    const end = await readBoundary();
    expect(end.hasRightButton).toBeFalsy();
    expect(end.hasRightMask).toBeFalsy();

    for (let index = 0; index < 30; index += 1) {
      const left = page.locator(".home-bestof-module .home-business-rail__control--left").first();
      if ((await left.count()) === 0) {
        break;
      }
      try {
        await left.click({ timeout: 1500 });
      } catch {
        await page.waitForTimeout(120);
      }
      await page.waitForTimeout(220);
    }
    await page.waitForTimeout(350);

    const backToStart = await readBoundary();
    expect(backToStart.hasLeftButton).toBeFalsy();
    expect(backToStart.hasLeftMask).toBeFalsy();
  });

  test("G4-HE-07 每个栏目应提供 2 倍数据用于排版走查", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1800 });
    await open(page, "/");
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(400);

    const counts = await page.evaluate(() => {
      const rails = [
        { label: "Best Of rail", expected: 20 },
        { label: "Staff Picks rail", expected: 12 },
        { label: "Contests rail", expected: 6 },
        { label: "Made with Studio rail", expected: 12 },
        { label: "New Songs rail", expected: 12 },
        { label: "Creators rail", expected: 12 },
        { label: "Hooks rail", expected: 12 },
      ];

      return rails.map((rail) => {
        const node = document.querySelector<HTMLElement>(`[aria-label='${rail.label}']`);
        const count = node?.querySelectorAll("[data-rail-item='true']").length ?? 0;
        return { ...rail, count };
      });
    });

    counts.forEach((row) => {
      expect(row.count, `${row.label} count mismatch`).toBe(row.expected);
    });
  });

  test("G4-HE-08 热门专题应满足桌面 4x2 与移动 2x4 布局", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1400 });
    await open(page, "/");

    const desktopLayout = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-hot-topic-card='true']"));
      const rowTops: number[] = [];
      cards.forEach((card) => {
        const top = card.getBoundingClientRect().top;
        if (!rowTops.some((value) => Math.abs(value - top) <= 2)) {
          rowTops.push(top);
        }
      });

      const rowSizes = rowTops
        .map((rowTop) => cards.filter((card) => Math.abs(card.getBoundingClientRect().top - rowTop) <= 2).length)
        .sort((a, b) => b - a);

      return {
        count: cards.length,
        rowCount: rowTops.length,
        rowSizes,
      };
    });

    expect(desktopLayout.count).toBe(8);
    expect(desktopLayout.rowCount).toBe(2);
    expect(desktopLayout.rowSizes).toEqual([4, 4]);

    await page.setViewportSize({ width: 390, height: 1600 });
    await open(page, "/");

    const mobileLayout = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-hot-topic-card='true']"));
      const rowTops: number[] = [];
      cards.forEach((card) => {
        const top = card.getBoundingClientRect().top;
        if (!rowTops.some((value) => Math.abs(value - top) <= 2)) {
          rowTops.push(top);
        }
      });

      const rowSizes = rowTops
        .map((rowTop) => cards.filter((card) => Math.abs(card.getBoundingClientRect().top - rowTop) <= 2).length)
        .sort((a, b) => b - a);

      return {
        count: cards.length,
        rowCount: rowTops.length,
        rowSizes,
      };
    });

    expect(mobileLayout.count).toBe(8);
    expect(mobileLayout.rowCount).toBe(4);
    expect(mobileLayout.rowSizes).toEqual([2, 2, 2, 2]);
  });

  test("G4-HE-09 热门专题 hover 应显示纯黑摘要层且摘要启用省略约束", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1400 });
    await open(page, "/");

    const firstCard = page.locator("[data-hot-topic-card='true']").first();
    const firstOverlay = firstCard.locator("[data-hot-topic-overlay='true']");
    const preHoverMetrics = await page.evaluate(() => {
      const card = document.querySelector<HTMLElement>("[data-hot-topic-card='true']");
      const poster = card?.querySelector<HTMLElement>("[data-hot-topic-poster='true']");
      const summary = card?.querySelector<HTMLElement>("[data-hot-topic-summary='true']");
      if (!card || !poster || !summary) {
        return null;
      }
      const posterRect = poster.getBoundingClientRect();
      const summaryRect = summary.getBoundingClientRect();
      return {
        posterCenterY: Number(((posterRect.top + posterRect.bottom) / 2).toFixed(2)),
        summaryCenterY: Number(((summaryRect.top + summaryRect.bottom) / 2).toFixed(2)),
      };
    });

    await firstCard.hover();
    await expect(firstOverlay).toHaveCSS("opacity", "1");
    await expect(firstOverlay).toHaveCSS("background-image", /linear-gradient/);

    const summaryState = await page.evaluate(() => {
      const firstCardNode = document.querySelector<HTMLElement>("[data-hot-topic-card='true']");
      const poster = firstCardNode?.querySelector<HTMLElement>("[data-hot-topic-poster='true']") ?? null;
      const summary = firstCardNode?.querySelector<HTMLElement>("[data-hot-topic-summary='true']") ?? null;
      const overlay = firstCardNode?.querySelector<HTMLElement>("[data-hot-topic-overlay='true']") ?? null;
      if (!summary || !poster) {
        return null;
      }

      const summaryStyle = window.getComputedStyle(summary);
      const overlayStyle = overlay ? window.getComputedStyle(overlay) : null;
      const posterRect = poster.getBoundingClientRect();
      const summaryRect = summary.getBoundingClientRect();
      const clampValue = Number.parseInt(summaryStyle.getPropertyValue("-webkit-line-clamp"), 10);

      return {
        summaryOverflow: summaryStyle.overflow,
        summaryTextOverflow: summaryStyle.textOverflow,
        summaryClamp: Number.isNaN(clampValue) ? 0 : clampValue,
        overlayImage: overlayStyle?.backgroundImage ?? "",
        overlayOpacity: Number(overlayStyle?.opacity ?? "0"),
        posterCenterY: Number(((posterRect.top + posterRect.bottom) / 2).toFixed(2)),
        summaryCenterY: Number(((summaryRect.top + summaryRect.bottom) / 2).toFixed(2)),
      };
    });

    expect(preHoverMetrics).not.toBeNull();
    expect(summaryState).not.toBeNull();
    expect(summaryState?.summaryOverflow).toBe("hidden");
    expect(summaryState?.summaryTextOverflow).toBe("ellipsis");
    expect(summaryState?.summaryClamp ?? 0).toBeGreaterThanOrEqual(3);
    expect(summaryState?.overlayImage ?? "").toContain("linear-gradient");
    expect(summaryState?.overlayOpacity ?? 0).toBeGreaterThanOrEqual(0.99);
    expect((preHoverMetrics?.summaryCenterY ?? 0) - (summaryState?.summaryCenterY ?? 0)).toBeGreaterThanOrEqual(20);
    expect(Math.abs((summaryState?.summaryCenterY ?? 0) - (summaryState?.posterCenterY ?? 0))).toBeLessThanOrEqual(36);
  });

  test("G4-HE-10 热门专题每张卡应展示播放/点赞/评论/收藏四项指标", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1400 });
    await open(page, "/");

    const metrics = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-hot-topic-card='true']"));
      const viewsRows = document.querySelectorAll(".home-hot-topic-card__views").length;
      return cards.map((card) => {
        const statsWrap = card.querySelector<HTMLElement>("[data-hot-topic-stats='true']");
        const stats = statsWrap ? Array.from(statsWrap.querySelectorAll<HTMLElement>("[data-hot-topic-stat]")) : [];
        const names = stats.map((node) => node.dataset.hotTopicStat ?? "");
        const values = stats.map((node) => (node.textContent ?? "").replace(/\s/g, ""));
        const statsStyle = statsWrap ? window.getComputedStyle(statsWrap) : null;
        return {
          viewsRows,
          count: stats.length,
          names,
          values,
          display: statsStyle?.display ?? "",
          whiteSpace: statsStyle?.whiteSpace ?? "",
        };
      });
    });

    expect(metrics.length).toBe(8);
    metrics.forEach((item) => {
      expect(item.viewsRows).toBe(0);
      expect(item.count).toBe(4);
      expect(item.names).toEqual(["play", "like", "comment", "save"]);
      expect(item.display).toBe("flex");
      expect(item.whiteSpace).toBe("nowrap");
      item.values.forEach((value) => {
        expect(value.length).toBeGreaterThan(0);
      });
    });
  });

  test("G4-HE-11 热门专题摘要长度应命中 10/30/60/100/150/200/300/500", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1400 });
    await open(page, "/");

    const lengths = await page.evaluate(() => {
      const summaries = Array.from(document.querySelectorAll<HTMLElement>("[data-hot-topic-summary='true']"));
      return summaries.map((summary) => {
        const expectedLength = Number.parseInt(summary.dataset.summaryLength ?? "0", 10);
        const actualLength = (summary.textContent ?? "").length;
        return {
          expectedLength,
          actualLength,
        };
      });
    });

    const expectedSet = [10, 30, 60, 100, 150, 200, 300, 500];
    const actualExpectedSet = lengths.map((item) => item.expectedLength).sort((a, b) => a - b);

    expect(actualExpectedSet).toEqual(expectedSet);
    lengths.forEach((item) => {
      expect(item.actualLength).toBe(item.expectedLength);
    });
  });

  test("G4-HE-12 热门专题标签应为圆角矩形且 padding 为 6px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1400 });
    await open(page, "/");

    const tagStyles = await page.evaluate(() => {
      const tags = Array.from(document.querySelectorAll<HTMLElement>(".home-hot-topic-card__tag"));
      return tags.map((tag) => {
        const style = window.getComputedStyle(tag);
        return {
          className: tag.className,
          radius: parseFloat(style.borderTopLeftRadius || "0"),
          paddingTop: parseFloat(style.paddingTop || "0"),
          paddingRight: parseFloat(style.paddingRight || "0"),
        };
      });
    });

    expect(tagStyles.length).toBe(8);
    tagStyles.forEach((tag) => {
      expect(tag.radius).toBeLessThan(9999);
      expect(tag.radius).toBeGreaterThanOrEqual(6);
      expect(tag.paddingTop).toBeCloseTo(6, 0);
      expect(tag.paddingRight).toBeCloseTo(6, 0);
    });
  });

  test("G4-HE-13 首页热门专题图标和文字应满足最小 12px 约束", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1400 });
    await open(page, "/");

    const metrics = await page.evaluate(() => {
      const firstCard = document.querySelector<HTMLElement>("[data-hot-topic-card='true']");
      if (!firstCard) {
        return null;
      }

      const title = firstCard.querySelector<HTMLElement>(".home-hot-topic-card__title");
      const summary = firstCard.querySelector<HTMLElement>("[data-hot-topic-summary='true']");
      const author = firstCard.querySelector<HTMLElement>(".home-hot-topic-card__author-name");
      const authorAvatar = firstCard.querySelector<HTMLElement>(".home-hot-topic-card__author-avatar");
      const tag = firstCard.querySelector<HTMLElement>(".home-hot-topic-card__tag");
      const stat = firstCard.querySelector<HTMLElement>("[data-hot-topic-stat='play']");
      const statIcon = stat?.querySelector<HTMLElement>("svg");
      const tagIcon = tag?.querySelector<HTMLElement>("svg");

      const pickFont = (node: HTMLElement | null) => parseFloat(window.getComputedStyle(node ?? document.body).fontSize || "0");
      const pickSize = (node: HTMLElement | null) => {
        const rect = node?.getBoundingClientRect();
        return rect ? { width: rect.width, height: rect.height } : { width: 0, height: 0 };
      };

      return {
        titleFont: pickFont(title),
        summaryFont: pickFont(summary),
        authorFont: pickFont(author),
        tagFont: pickFont(tag),
        statFont: pickFont(stat),
        authorAvatar: pickSize(authorAvatar),
        statIcon: pickSize(statIcon),
        tagIcon: pickSize(tagIcon),
        titlePaddingTop: parseFloat(window.getComputedStyle(title ?? document.body).paddingTop || "0"),
        titlePaddingBottom: parseFloat(window.getComputedStyle(title ?? document.body).paddingBottom || "0"),
      };
    });

    expect(metrics).not.toBeNull();
    expect(metrics?.titleFont ?? 0).toBeGreaterThanOrEqual(12);
    expect(metrics?.summaryFont ?? 0).toBeGreaterThanOrEqual(12);
    expect(metrics?.authorFont ?? 0).toBeGreaterThanOrEqual(12);
    expect(metrics?.tagFont ?? 0).toBeGreaterThanOrEqual(12);
    expect(metrics?.statFont ?? 0).toBeGreaterThanOrEqual(12);
    expect(metrics?.authorAvatar.width ?? 0).toBeGreaterThanOrEqual(28);
    expect(metrics?.authorAvatar.height ?? 0).toBeGreaterThanOrEqual(28);
    expect(metrics?.statIcon.width ?? 0).toBeGreaterThanOrEqual(12);
    expect(metrics?.statIcon.height ?? 0).toBeGreaterThanOrEqual(12);
    expect(metrics?.tagIcon.width ?? 0).toBeGreaterThanOrEqual(12);
    expect(metrics?.tagIcon.height ?? 0).toBeGreaterThanOrEqual(12);
    expect(metrics?.titlePaddingTop ?? 0).toBeCloseTo(6, 0);
    expect(metrics?.titlePaddingBottom ?? 0).toBeCloseTo(6, 0);
  });
});
