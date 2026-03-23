import { expect, test } from "@playwright/test";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const loadGate5Utils = async () => import("../scripts/gate5/lib/gate5-utils.mjs");

test.describe("Gate-5 上线门禁脚本能力", () => {
  test("G5-AC-01 资源入口完整性校验应识别缺失产物", async () => {
    const { validateDistEntryAssets } = await loadGate5Utils();
    const root = mkdtempSync(join(tmpdir(), "gate5-entry-"));
    const dist = join(root, "dist");
    const assets = join(dist, "assets");
    mkdirSync(assets, { recursive: true });

    writeFileSync(
      join(dist, "index.html"),
      [
        '<!doctype html>',
        '<link rel="stylesheet" href="/assets/index.css">',
        '<script type="module" src="/assets/index.js"></script>',
      ].join("\n"),
      "utf8",
    );
    writeFileSync(join(assets, "index.css"), "body{}", "utf8");

    const result = validateDistEntryAssets(dist);
    expect(result.passed).toBe(false);
    expect(result.missingRefs).toContain("/assets/index.js");
  });

  test("G5-AC-02 包体预算校验应给出单包阈值判定", async () => {
    const { evaluateBundleBudget } = await loadGate5Utils();
    const root = mkdtempSync(join(tmpdir(), "gate5-budget-"));
    const dist = join(root, "dist");
    const assets = join(dist, "assets");
    mkdirSync(assets, { recursive: true });

    writeFileSync(join(assets, "small.js"), "console.log('ok');", "utf8");
    writeFileSync(join(assets, "huge.js"), "a".repeat(600 * 1024), "utf8");

    const result = evaluateBundleBudget(dist, {
      maxSingleJsKb: 500,
      maxTotalJsKb: 900,
    });

    expect(result.passed).toBe(false);
    expect(result.maxJsAsset?.file).toBe("huge.js");
    expect(result.maxSingleJsPassed).toBe(false);
  });

  test("G5-AC-03 自动化回归聚合应按测试文件统计通过率", async () => {
    const { aggregatePlaywrightReport } = await loadGate5Utils();

    const report = {
      suites: [
        {
          suites: [
            {
              specs: [
                {
                  title: "g0 pass",
                  file: "tests/gate0-acceptance.spec.ts",
                  tests: [{ results: [{ status: "passed" }] }],
                },
                {
                  title: "g0 fail",
                  file: "tests/gate0-acceptance.spec.ts",
                  tests: [{ results: [{ status: "failed" }] }],
                },
                {
                  title: "g1 pass",
                  file: "tests/gate1-acceptance.spec.ts",
                  tests: [{ results: [{ status: "passed" }] }],
                },
              ],
              suites: [],
            },
          ],
          specs: [],
        },
      ],
      stats: {
        expected: 2,
        unexpected: 1,
        flaky: 0,
        skipped: 0,
      },
    };

    const result = aggregatePlaywrightReport(report, [
      "tests/gate0-acceptance.spec.ts",
      "tests/gate1-acceptance.spec.ts",
    ]);

    expect(result.passed).toBe(false);
    expect(result.total).toBe(3);
    expect(result.unexpected).toBe(1);
    expect(result.files["tests/gate0-acceptance.spec.ts"].failed).toBe(1);
    expect(result.files["tests/gate1-acceptance.spec.ts"].passed).toBe(1);
  });
});
