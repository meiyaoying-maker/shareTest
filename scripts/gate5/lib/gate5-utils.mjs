import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export const GATE5_SUITE_FILES = [
  "tests/gate0-acceptance.spec.ts",
  "tests/gate0-action-coverage.spec.ts",
  "tests/gate1-acceptance.spec.ts",
  "tests/gate2-mock-domain.spec.ts",
  "tests/gate2-project-schema.spec.ts",
  "tests/gate2-page-domain-adoption.spec.ts",
  "tests/gate3-rbac-closure.spec.ts",
  "tests/gate4-page-optimization.spec.ts",
];

export const DEFAULT_BUNDLE_BUDGET = {
  maxSingleJsKb: 500,
  maxTotalJsKb: 900,
};

const roundKb = (bytes) => Number((bytes / 1024).toFixed(2));

const isExternalRef = (ref) =>
  ref.startsWith("http://") ||
  ref.startsWith("https://") ||
  ref.startsWith("//") ||
  ref.startsWith("data:") ||
  ref.startsWith("mailto:") ||
  ref.startsWith("javascript:") ||
  ref.startsWith("#");

const normalizeRef = (ref) => ref.split("?")[0].split("#")[0].replace(/^\//, "");

export function validateDistEntryAssets(distDir) {
  const indexFile = join(distDir, "index.html");
  if (!existsSync(indexFile)) {
    return {
      passed: false,
      checkedRefs: [],
      missingRefs: ["index.html"],
      reason: "dist/index.html not found",
    };
  }

  const html = readFileSync(indexFile, "utf8");
  const refs = [];
  const attrMatcher = /(?:src|href)=["']([^"']+)["']/g;
  let match = attrMatcher.exec(html);

  while (match) {
    const candidate = match[1];
    if (!isExternalRef(candidate)) {
      refs.push(candidate);
    }
    match = attrMatcher.exec(html);
  }

  const checkedRefs = refs.filter((ref) => normalizeRef(ref).length > 0);
  const missingRefs = checkedRefs.filter((ref) => !existsSync(join(distDir, normalizeRef(ref))));

  return {
    passed: missingRefs.length === 0,
    checkedRefs,
    missingRefs,
  };
}

export function evaluateBundleBudget(distDir, budget = DEFAULT_BUNDLE_BUDGET) {
  const assetsDir = join(distDir, "assets");
  if (!existsSync(assetsDir)) {
    return {
      passed: false,
      reason: "dist/assets not found",
      jsAssets: [],
      maxJsAsset: null,
      totalJsKb: 0,
      budget,
      maxSingleJsPassed: false,
      maxTotalJsPassed: false,
    };
  }

  const jsAssets = readdirSync(assetsDir)
    .filter((file) => file.endsWith(".js"))
    .map((file) => {
      const bytes = statSync(join(assetsDir, file)).size;
      return {
        file,
        bytes,
        kb: roundKb(bytes),
      };
    })
    .sort((a, b) => b.bytes - a.bytes);

  const maxJsAsset = jsAssets[0] ?? null;
  const totalJsBytes = jsAssets.reduce((sum, asset) => sum + asset.bytes, 0);
  const totalJsKb = roundKb(totalJsBytes);

  const maxSingleJsPassed =
    maxJsAsset === null || maxJsAsset.bytes <= budget.maxSingleJsKb * 1024;
  const maxTotalJsPassed = totalJsBytes <= budget.maxTotalJsKb * 1024;

  return {
    passed: maxSingleJsPassed && maxTotalJsPassed,
    jsAssets,
    maxJsAsset,
    totalJsKb,
    budget,
    maxSingleJsPassed,
    maxTotalJsPassed,
  };
}

const RESULT_FAILED_STATUS = new Set(["failed", "timedOut", "interrupted"]);

const classifySpecStatus = (spec) => {
  let hasPassed = false;
  let hasFailed = false;
  let hasSkipped = false;

  const tests = Array.isArray(spec.tests) ? spec.tests : [];
  for (const test of tests) {
    const results = Array.isArray(test.results) ? test.results : [];
    for (const result of results) {
      const status = result?.status;
      if (!status) {
        continue;
      }

      if (status === "passed") {
        hasPassed = true;
      } else if (status === "skipped") {
        hasSkipped = true;
      } else if (RESULT_FAILED_STATUS.has(status)) {
        hasFailed = true;
      }
    }
  }

  if (hasFailed || spec.ok === false) {
    return "failed";
  }
  if (hasPassed) {
    return "passed";
  }
  if (hasSkipped) {
    return "skipped";
  }

  return "unknown";
};

const walkSuites = (suites, specs = []) => {
  for (const suite of suites ?? []) {
    for (const spec of suite.specs ?? []) {
      specs.push(spec);
    }
    walkSuites(suite.suites ?? [], specs);
  }
  return specs;
};

export function aggregatePlaywrightReport(report, suiteFiles = GATE5_SUITE_FILES) {
  const specs = walkSuites(report?.suites ?? []);

  const files = {};
  for (const suiteFile of suiteFiles) {
    files[suiteFile] = {
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      unknown: 0,
      failedCases: [],
    };
  }

  for (const spec of specs) {
    const file = spec.file ?? "unknown";
    if (!files[file]) {
      files[file] = {
        total: 0,
        passed: 0,
        failed: 0,
        skipped: 0,
        unknown: 0,
        failedCases: [],
      };
    }

    const fileBucket = files[file];
    const status = classifySpecStatus(spec);

    fileBucket.total += 1;
    fileBucket[status] += 1;

    if (status === "failed") {
      fileBucket.failedCases.push(spec.title ?? "Unnamed case");
    }
  }

  const totals = Object.values(files).reduce(
    (sum, entry) => {
      sum.total += entry.total;
      sum.passed += entry.passed;
      sum.failed += entry.failed;
      sum.skipped += entry.skipped;
      sum.unknown += entry.unknown;
      return sum;
    },
    {
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      unknown: 0,
    },
  );

  const stats = report?.stats ?? {};
  const unexpected = Number.isFinite(stats.unexpected) ? Number(stats.unexpected) : totals.failed;
  const expected = Number.isFinite(stats.expected) ? Number(stats.expected) : totals.passed;
  const flaky = Number.isFinite(stats.flaky) ? Number(stats.flaky) : 0;
  const skipped = Number.isFinite(stats.skipped) ? Number(stats.skipped) : totals.skipped;

  return {
    passed: unexpected === 0,
    total: totals.total,
    expected,
    unexpected,
    flaky,
    skipped,
    durationMs: Number.isFinite(stats.duration) ? Number(stats.duration) : null,
    files,
  };
}

const passLabel = (passed) => (passed ? "PASS" : "FAIL");

export function renderGate5SignoffMarkdown(context) {
  const {
    date,
    generatedAt,
    command,
    decision,
    checks,
    entry,
    budget,
    regression,
    reportPath,
    summaryPath,
  } = context;

  const lines = [];
  lines.push("# Gate-5 上线门禁与回归签署记录");
  lines.push("");
  lines.push(`> 版本：\`Gate-5 / ${date}\``);
  lines.push(
    "> 对齐基线：`docs/plans/2026-03-18-v1-launch-readiness-plan.md`（阶段 5：上线门禁与回归）",
  );
  lines.push(`> 自动执行时间：\`${generatedAt}\``);
  lines.push(`> 门禁命令：\`${command}\``);
  lines.push("");

  lines.push("## 1. Gate-5 门禁结果总览");
  lines.push("");
  lines.push("| 门禁项 | 结果 | 说明 |\n|---|---|---|");
  lines.push(
    `| 构建门禁（build） | ${passLabel(checks.build.passed)} | ${checks.build.detail || "-"} |`,
  );
  lines.push(
    `| 资源入口完整性 | ${passLabel(checks.entry.passed)} | 缺失资源：${entry.missingRefs.length} |`,
  );
  lines.push(
    `| 包体预算（single <= ${budget.budget.maxSingleJsKb}KB, total <= ${budget.budget.maxTotalJsKb}KB） | ${passLabel(checks.budget.passed)} | 最大 JS：${budget.maxJsAsset ? `${budget.maxJsAsset.file} (${budget.maxJsAsset.kb}KB)` : "-"}；总 JS：${budget.totalJsKb}KB |`,
  );
  lines.push(
    `| 自动化回归聚合 | ${passLabel(checks.regression.passed)} | ${regression.total} 条，失败 ${regression.unexpected} 条 |`,
  );
  lines.push("");

  lines.push("## 2. 资源入口完整性明细");
  lines.push("");
  lines.push(`- 检查文件：\`dist/index.html\``);
  lines.push(`- 引用总数：\`${entry.checkedRefs.length}\``);
  lines.push(`- 缺失引用：\`${entry.missingRefs.length}\``);
  if (entry.missingRefs.length > 0) {
    lines.push("- 缺失列表：");
    for (const ref of entry.missingRefs) {
      lines.push(`  - \`${ref}\``);
    }
  }
  lines.push("");

  lines.push("## 3. 包体预算明细");
  lines.push("");
  lines.push(`- 单包预算：\`<= ${budget.budget.maxSingleJsKb}KB\``);
  lines.push(`- 总包预算：\`<= ${budget.budget.maxTotalJsKb}KB\``);
  lines.push(`- 单包判定：\`${passLabel(budget.maxSingleJsPassed)}\``);
  lines.push(`- 总包判定：\`${passLabel(budget.maxTotalJsPassed)}\``);
  if (budget.maxJsAsset) {
    lines.push(`- 最大 JS 产物：\`${budget.maxJsAsset.file} (${budget.maxJsAsset.kb}KB)\``);
  }
  lines.push("- Top 5 JS 产物：");
  for (const asset of budget.jsAssets.slice(0, 5)) {
    lines.push(`  - \`${asset.file}\`：${asset.kb}KB`);
  }
  lines.push("");

  lines.push("## 4. 自动化回归聚合（按套件）");
  lines.push("");
  lines.push("| 测试文件 | Total | Passed | Failed | Skipped |\n|---|---:|---:|---:|---:|");
  for (const [file, summary] of Object.entries(regression.files)) {
    lines.push(
      `| ${file} | ${summary.total} | ${summary.passed} | ${summary.failed} | ${summary.skipped} |`,
    );
  }
  lines.push("");
  lines.push(`- 聚合统计：\`total=${regression.total}\`，\`passed=${regression.expected}\`，\`failed=${regression.unexpected}\`，\`flaky=${regression.flaky}\`，\`skipped=${regression.skipped}\``);
  lines.push(`- Playwright 报告：\`${reportPath}\``);
  lines.push(`- Gate-5 摘要 JSON：\`${summaryPath}\``);
  lines.push("");

  lines.push("## 5. Gate-5 签署结论");
  lines.push("");
  lines.push(`- Gate-5 判定：\`${decision}\``);
  lines.push("- 判定规则：构建、入口完整性、预算、自动化回归任一 FAIL 即 `NO-GO`。");
  lines.push("");

  lines.push("## 6. 签署栏");
  lines.push("");
  lines.push("| 角色 | 签署人 | 结论（GO/NO-GO） | 时间 | 备注 |\n|---|---|---|---|---|");
  lines.push("| 产品负责人 | 待签署 | 待签署 | 待签署 |  | ");
  lines.push("| 测试负责人 | 待签署 | 待签署 | 待签署 |  | ");
  lines.push("| 研发负责人 | Codex 自动执行 | " + decision + " | " + generatedAt + " | 自动门禁执行结果 | ");

  lines.push("");
  lines.push("## 7. 问题增补条款（本次新增）");
  lines.push("");
  lines.push("### ISSUE-2026-03-19-14");
  lines.push("- 问题描述：Gate 聚合回归并行执行导致共享状态相互污染，出现假失败并误阻断上线结论。");
  lines.push("- 解决策略：Gate-5 聚合固定 `--workers=1`，并按测试文件输出失败归因。");
  lines.push("- 新增规范条款：共享状态回归必须显式声明“串行执行或环境隔离”策略。");
  lines.push("- 手册同步：`docs/product-rd-handbook.md` 已更新 `v1.10` 与 ISSUE-2026-03-19-14。");

  return lines.join("\n");
}
