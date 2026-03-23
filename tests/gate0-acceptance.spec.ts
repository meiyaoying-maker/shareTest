import { test, expect, Page } from '@playwright/test';

const BASE = 'http://127.0.0.1:4173';

async function open(page: Page, path = '/') {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
}

function navButton(page: Page, label: string) {
  return page.locator('nav button').filter({ hasText: new RegExp(`^${label}$`, 'i') }).first();
}

test.describe('Gate-0 Acceptance Cases', () => {
  test('AC-01 首页主内容在3秒内可见', async ({ page }) => {
    await open(page, '/');
    await expect(page.getByRole('button', { name: 'Play Now' })).toBeVisible({ timeout: 3000 });
    await expect(page.getByRole('button', { name: 'Details' })).toBeVisible({ timeout: 3000 });
    await expect(page.getByText('LOADING DETAILS')).toHaveCount(0);
  });

  test('AC-02 详情页进入并返回首页', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'Details' }).click();
    await expect(page.getByRole('button', { name: 'Edit Page' })).toBeVisible();
    await page.getByRole('button', { name: 'Back' }).first().click();
    await expect(page.getByRole('button', { name: 'Details' })).toBeVisible();
  });

  test('AC-03 Dashboard 筛选标签可切换', async ({ page }) => {
    await open(page, '/');
    await navButton(page, 'Creator Studio').click();
    for (const tab of ['All', 'Published', 'Draft', 'Archived']) {
      const tabBtn = page.getByRole('button', { name: new RegExp(`^${tab}$`, 'i') }).first();
      await expect(tabBtn).toBeVisible();
      await tabBtn.click();
      await page.waitForTimeout(200);
    }
  });

  test('AC-04 Draft 执行 Publish 后出现反馈', async ({ page }) => {
    await open(page, '/');
    await navButton(page, 'Creator Studio').click();
    const publishBtn = page.locator('button[title="Publish"]').first();
    await expect(publishBtn).toBeVisible();
    await publishBtn.click();
    await expect(page.getByText('Topic Published')).toBeVisible();
  });

  test('AC-05 Unpublish/Archive/Restore 状态迁移可执行', async ({ page }) => {
    await open(page, '/');
    await navButton(page, 'Creator Studio').click();

    const unpublishBtn = page.locator('button[title="Unpublish (Move to Drafts)"]').first();
    await expect(unpublishBtn).toBeVisible();
    await unpublishBtn.click();
    await expect(page.getByText('moved to Drafts')).toBeVisible();

    const archiveBtn = page.locator('button[title="Archive"]').first();
    await expect(archiveBtn).toBeVisible();
    await archiveBtn.click();
    await expect(page.getByText('Topic Archived')).toBeVisible();

    await page.getByRole('button', { name: /^Archived$/i }).click();
    const restoreBtn = page.locator('button[title="Restore to Drafts"]').first();
    await expect(restoreBtn).toBeVisible();
    await restoreBtn.click();
    await expect(page.getByText('restored to Drafts')).toBeVisible();
  });

  test('AC-06 删除项目取消与确认都可执行', async ({ page }) => {
    await open(page, '/');
    await navButton(page, 'Creator Studio').click();

    const deleteButtons = page.locator('button[title="Delete"]');
    const deleteBtn = deleteButtons.first();
    await expect(deleteBtn).toBeVisible();
    const beforeCount = await deleteButtons.count();
    await deleteBtn.click();
    await expect(page.getByText('Delete Project?')).toBeVisible();

    await page.getByRole('button', { name: /^Cancel$/i }).click();
    await expect(page.getByText('Delete Project?')).toHaveCount(0);

    await deleteBtn.click();
    const deleteOverlay = page.locator('h4', { hasText: 'Delete Project?' }).locator('..').locator('..').first();
    await expect(deleteOverlay).toBeVisible();
    await deleteOverlay.locator('button.bg-red-500\\/20').click();
    await expect(deleteButtons).toHaveCount(beforeCount - 1);
  });

  test('AC-07 新建项目最小必填后可保存并进入详情', async ({ page }) => {
    await open(page, '/');
    await navButton(page, 'New Project').click();

    await page.getByPlaceholder('e.g. Dune: Part Two').fill('Gate0 New Project');
    await page.getByPlaceholder('e.g. The Saga Continues').fill('Gate0 Subtitle');
    await page.getByPlaceholder('Brief summary for the hero section...').fill('This is a valid hero description for gate zero.');
    await page.getByPlaceholder('e.g. MARCH 2024').fill('MARCH 2026');
    await page.getByPlaceholder('e.g. Denis Villeneuve').fill('Gate0 Author');

    await page.getByRole('button', { name: /Info & Tags/i }).first().click();
    await page.getByPlaceholder("# The Story Begins...\n\nType '/' for commands or use the toolbar above.").fill('This is a valid info section content with enough length.');

    await page.getByRole('button', { name: /^Publish$/i }).click();
    await expect(page.getByRole('button', { name: 'Edit Page' })).toBeVisible({ timeout: 10000 });
  });

  test('AC-08 编辑项目标题后保存并回到详情', async ({ page }) => {
    await open(page, '/');
    await navButton(page, 'Creator Studio').click();

    await page.getByRole('button', { name: /^Edit$/i }).first().click();
    const newTitle = `Edited-${Date.now()}`;
    await page.getByPlaceholder('e.g. Dune: Part Two').fill(newTitle);
    await page.getByRole('button', { name: /^Publish$/i }).click();

    await expect(page.getByRole('button', { name: 'Edit Page' })).toBeVisible({ timeout: 10000 });
    await expect(page.locator('h1', { hasText: newTitle }).first()).toBeVisible();
  });

  test('AC-09 非法表单提交出现校验提示', async ({ page }) => {
    await open(page, '/');
    await navButton(page, 'Creator Studio').click();

    await page.getByRole('button', { name: /^Edit$/i }).first().click();
    await page.getByPlaceholder('e.g. Dune: Part Two').fill('');
    await page.getByRole('button', { name: /^Publish$/i }).click();

    await expect(page.getByText('Validation failed:')).toBeVisible();
  });

  test('AC-10 Profile 七个 Tab 可切换渲染', async ({ page }) => {
    await open(page, '/');
    await page.locator('nav img[alt="User Avatar"]').click();

    const tabButtons = ['Projects', 'Collections', 'Likes', 'Followers', 'History', 'Account', 'Settings'];
    for (const label of tabButtons) {
      const btn = page.getByRole('button', { name: new RegExp(label, 'i') }).first();
      await expect(btn).toBeVisible();
      await btn.click();
      await page.waitForTimeout(200);
      const text = await page.locator('body').innerText();
      expect(text.length).toBeGreaterThan(20);
    }
  });

  test('AC-11 侧栏 Settings 进入 Profile Settings 且 URL 含 tab 参数', async ({ page }) => {
    await open(page, '/');
    await navButton(page, 'Settings').click();
    await expect(page).toHaveURL(/\/profile\?tab=settings/);
  });

  test('AC-12 Search/Favorites 入口不应误落详情加载态', async ({ page }) => {
    await open(page, '/');

    await navButton(page, 'Search').click();
    await page.waitForTimeout(600);
    await expect(page.getByText('LOADING DETAILS')).toHaveCount(0);

    await navButton(page, 'Favorites').click();
    await page.waitForTimeout(600);
    await expect(page.getByText('LOADING DETAILS')).toHaveCount(0);
  });

  test('AC-13 直达 /topic/1 应进入 Topic 页面', async ({ page }) => {
    await open(page, '/topic/1');
    await expect(page.getByRole('heading', { name: 'Related Topics' })).toBeVisible();
  });

  test('AC-14 直达 /topic/1/preview 应进入 Preview 页面', async ({ page }) => {
    await open(page, '/topic/1/preview');
    await expect(page.getByText('数字化转型知识专题')).toBeVisible();
  });
});
