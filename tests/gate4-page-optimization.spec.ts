import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();

const read = (file: string) => readFileSync(file, "utf-8");

test.describe("Gate-4 文案/样式/反馈一致性", () => {
  test("G4-AC-01 应存在 zh-CN 字典并覆盖核心反馈文案", () => {
    const localePath = join(ROOT, "src/locales/zh-CN.ts");
    expect(existsSync(localePath)).toBe(true);

    const locale = read(localePath);
    expect(locale).toContain("feedback");
    expect(locale).toContain("loadingTitle");
    expect(locale).toContain("emptyTitle");
    expect(locale).toContain("errorTitle");
    expect(locale).toContain("topic");
    expect(locale).toContain("profile");
  });

  test("G4-AC-02 主链路页面应接入统一 FeedbackState 组件", () => {
    const topic = read(join(ROOT, "src/app/topic/page.tsx"));
    const studioEdit = read(join(ROOT, "src/app/studio/edit/page.tsx"));
    const likes = read(join(ROOT, "src/components/features/profile/LikesManager.tsx"));
    const projects = read(join(ROOT, "src/components/features/profile/ProjectsManager.tsx"));

    expect(topic).toContain("FeedbackState");
    expect(studioEdit).toContain("FeedbackState");
    expect(likes).toContain("FeedbackState");
    expect(projects).toContain("FeedbackState");
  });

  test("G4-AC-03 全局样式入口应完整并由主入口接管", () => {
    const indexCss = join(ROOT, "index.css");
    const fontsCss = join(ROOT, "src/styles/fonts.css");
    const tokensCss = join(ROOT, "src/styles/tokens.css");
    const indexTsx = read(join(ROOT, "index.tsx"));
    const html = read(join(ROOT, "index.html"));

    expect(existsSync(indexCss)).toBe(true);
    expect(existsSync(fontsCss)).toBe(true);
    expect(existsSync(tokensCss)).toBe(true);
    expect(indexTsx).toContain("import \"./index.css\"");
    expect(html).not.toContain("href=\"/index.css\"");
  });

  test("G4-AC-04 构建配置应具备拆包策略以满足包体门禁", () => {
    const viteConfig = read(join(ROOT, "vite.config.ts"));
    expect(viteConfig).toContain("manualChunks");
    expect(viteConfig).toContain("react");
    expect(viteConfig).toContain("motion");
    expect(viteConfig).toContain("icons");
  });

  test("G4-AC-05 全局样式应约束最小文字与图标尺寸", () => {
    const indexCss = read(join(ROOT, "index.css"));
    expect(indexCss).toContain("--min-text-size: 12px");
    expect(indexCss).toContain("--min-icon-size: 12px");
    expect(indexCss).toContain("font-size: max(var(--min-text-size), 1em)");
    expect(indexCss).toContain(".lucide");
    expect(indexCss).toContain("min-width: var(--min-icon-size)");
    expect(indexCss).toContain("min-height: var(--min-icon-size)");
  });
});
