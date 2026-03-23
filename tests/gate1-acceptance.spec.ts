import { test, expect, Page } from '@playwright/test';

const BASE = 'http://127.0.0.1:4173';

async function open(page: Page, path = '/') {
  await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
}

function navButton(page: Page, label: string) {
  return page.locator('nav button').filter({ hasText: new RegExp(`^${label}$`, 'i') }).first();
}

test.describe('Gate-1 Routing + Entry Regression', () => {
  test('G1-AC-01 RouteMap 白名单路径应可达且不落入兜底页', async ({ page }) => {
    const whitelistPaths = [
      '/',
      '/dashboard',
      '/details/1',
      '/studio/new',
      '/studio/edit/1',
      '/profile',
      '/profile?tab=settings',
      '/settings',
      '/topic/1',
      '/topic/1/preview',
      '/search',
      '/favorites',
    ];

    for (const path of whitelistPaths) {
      await open(page, path);
      await expect(page.getByRole('heading', { name: /Page Not Found/i })).toHaveCount(0);
    }
  });

  test('G1-AC-02 未知路由必须命中可见兜底页', async ({ page }) => {
    await open(page, '/route-does-not-exist');
    await expect(page.getByRole('heading', { name: 'Page Not Found' })).toBeVisible();
  });

  test('G1-AC-03 侧栏入口链路回归（Search/Favorites/Studio/Profile Settings）', async ({ page }) => {
    await open(page, '/');

    await navButton(page, 'Search').click();
    await expect(page).toHaveURL(/\/search$/);
    await expect(page.getByRole('heading', { name: 'Search' })).toBeVisible();

    await navButton(page, 'Favorites').click();
    await expect(page).toHaveURL(/\/favorites$/);
    await expect(page.getByRole('heading', { name: 'Favorites' })).toBeVisible();

    await navButton(page, 'Creator Studio').click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Recent Projects' })).toBeVisible();

    await navButton(page, 'Settings').click();
    await expect(page).toHaveURL(/\/profile\?tab=settings/);
    await expect(page.getByRole('heading', { name: /Account Information/i })).toBeVisible();
  });

  test('G1-AC-04 Profile 入口链路回归（History -> Details，Projects -> Details）', async ({ page }) => {
    await open(page, '/profile');

    await page.getByRole('button', { name: /^History$/i }).click();
    await expect(page.getByRole('heading', { name: /Recently Viewed/i })).toBeVisible();
    await page.getByText(/% watched/i).first().click();
    await expect(page).toHaveURL(/\/details\/\d+\?resume=\d+/);
    await expect(page.getByRole('button', { name: 'Edit Page' })).toBeVisible();

    await open(page, '/profile');
    await page.locator('div.aspect-video.relative.overflow-hidden.cursor-pointer').first().click();
    await expect(page).toHaveURL(/\/details\/\d+$/);
    await expect(page.getByRole('button', { name: 'Edit Page' })).toBeVisible();
  });

  test('G1-AC-05 Topic 相关推荐链路回归（Topic -> Topic / Preview）', async ({ page }) => {
    await open(page, '/dashboard');
    const publishButton = page.locator('button[title="Publish"]').first();
    if (await publishButton.count()) {
      await publishButton.click();
      await expect(page.getByText('Topic Published')).toBeVisible();
    }

    await open(page, '/topic/1');

    const firstRelatedTitle = page.locator('p.text-xs.font-medium.text-white.truncate').first();
    await expect(firstRelatedTitle).toBeVisible();
    const sourceTitle = (await firstRelatedTitle.textContent())?.trim() || '';
    await firstRelatedTitle.click();
    await expect(page).toHaveURL(/\/topic\/\d+$/);
    if (sourceTitle) {
      await expect(page.getByText(sourceTitle, { exact: false }).first()).toBeVisible();
    }

    await page.getByRole('button', { name: /预览页面/i }).first().click();
    await expect(page).toHaveURL(/\/topic\/\d+\/preview$/);
    await expect(page.getByText('数字化转型知识专题')).toBeVisible();
  });
});
