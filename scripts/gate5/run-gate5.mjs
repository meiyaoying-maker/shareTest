import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import {
  aggregatePlaywrightReport,
  DEFAULT_BUNDLE_BUDGET,
  evaluateBundleBudget,
  GATE5_SUITE_FILES,
  renderGate5SignoffMarkdown,
  validateDistEntryAssets,
} from "./lib/gate5-utils.mjs";

const ROOT = process.cwd();
const DIST_DIR = join(ROOT, "dist");
const REPORT_DIR = join(ROOT, "test-results", "gate5");
const REGRESSION_REPORT_PATH = join(REPORT_DIR, "gate5-playwright-report.json");
const SUMMARY_PATH = join(REPORT_DIR, "gate5-summary.json");

const run = async () => {
  const now = new Date();
  const dateTag = formatDate(now);
  const timeTag = formatDateTime(now);
  const signoffDocPath = join(ROOT, "docs", "gates", `${dateTag}-gate-5-launch-gating-signoff.md`);

  ensureReportDir();

  console.log("[Gate-5] Step 1/4: build");
  const buildExitCode = await runCommandWithInheritedIo("npm", ["run", "build"]);
  const buildPassed = buildExitCode === 0;

  let entryCheck = {
    passed: false,
    checkedRefs: [],
    missingRefs: ["Build failed, skip entry validation"],
  };
  let budgetCheck = {
    passed: false,
    jsAssets: [],
    maxJsAsset: null,
    totalJsKb: 0,
    budget: DEFAULT_BUNDLE_BUDGET,
    maxSingleJsPassed: false,
    maxTotalJsPassed: false,
  };

  if (buildPassed) {
    console.log("[Gate-5] Step 2/4: dist entry integrity + budget");
    entryCheck = validateDistEntryAssets(DIST_DIR);
    budgetCheck = evaluateBundleBudget(DIST_DIR, DEFAULT_BUNDLE_BUDGET);
  } else {
    console.log("[Gate-5] Build failed, skip dist checks");
  }

  let regressionSummary = {
    passed: false,
    total: 0,
    expected: 0,
    unexpected: 0,
    flaky: 0,
    skipped: 0,
    durationMs: null,
    files: Object.fromEntries(
      GATE5_SUITE_FILES.map((file) => [file, { total: 0, passed: 0, failed: 0, skipped: 0, unknown: 0, failedCases: [] }]),
    ),
  };

  if (buildPassed) {
    console.log("[Gate-5] Step 3/4: regression aggregation");
    let previewProcess = null;

    try {
      previewProcess = spawn("npm", ["run", "preview", "--", "--host", "127.0.0.1", "--port", "4173"], {
        cwd: ROOT,
        stdio: ["ignore", "pipe", "pipe"],
      });

      previewProcess.stdout.on("data", (chunk) => {
        process.stdout.write(`[preview] ${chunk}`);
      });
      previewProcess.stderr.on("data", (chunk) => {
        process.stderr.write(`[preview] ${chunk}`);
      });

      await waitForServer("http://127.0.0.1:4173", 45_000);

      const regression = await runCommandWithCapturedStdout("npx", [
        "playwright",
        "test",
        ...GATE5_SUITE_FILES,
        "--workers=1",
        "--reporter=json",
      ]);

      ensureReportDir();
      writeFileSync(REGRESSION_REPORT_PATH, regression.stdout || "", "utf8");

      if (!regression.stdout.trim()) {
        regressionSummary = {
          ...regressionSummary,
          passed: false,
          unexpected: 1,
        };
      } else {
        const report = JSON.parse(regression.stdout);
        regressionSummary = aggregatePlaywrightReport(report, GATE5_SUITE_FILES);
      }

      if (regression.exitCode !== 0) {
        regressionSummary.passed = false;
      }
    } catch (error) {
      regressionSummary = {
        ...regressionSummary,
        passed: false,
        unexpected: regressionSummary.unexpected + 1,
      };
      console.error("[Gate-5] regression step error:", error instanceof Error ? error.message : String(error));
    } finally {
      if (previewProcess) {
        await stopProcess(previewProcess);
      }
    }
  } else {
    console.log("[Gate-5] Build failed, skip regression tests");
  }

  const checks = {
    build: {
      passed: buildPassed,
      detail: buildPassed ? "npm run build PASS" : `npm run build failed (exit ${buildExitCode})`,
    },
    entry: {
      passed: buildPassed && entryCheck.passed,
      detail: buildPassed
        ? `checked=${entryCheck.checkedRefs.length}, missing=${entryCheck.missingRefs.length}`
        : "skipped",
    },
    budget: {
      passed: buildPassed && budgetCheck.passed,
      detail: buildPassed
        ? `max=${budgetCheck.maxJsAsset ? `${budgetCheck.maxJsAsset.kb}KB` : "-"}, total=${budgetCheck.totalJsKb}KB`
        : "skipped",
    },
    regression: {
      passed: buildPassed && regressionSummary.passed,
      detail: buildPassed
        ? `total=${regressionSummary.total}, failed=${regressionSummary.unexpected}`
        : "skipped",
    },
  };

  const decision =
    checks.build.passed && checks.entry.passed && checks.budget.passed && checks.regression.passed
      ? "GO"
      : "NO-GO";

  const summary = {
    generatedAt: timeTag,
    gate: "Gate-5",
    command: "npm run gate5",
    decision,
    checks,
    entryCheck,
    budgetCheck,
    regressionSummary,
    artifacts: {
      regressionReport: relative(ROOT, REGRESSION_REPORT_PATH),
      signoffDoc: relative(ROOT, signoffDocPath),
    },
  };

  ensureReportDir();
  writeFileSync(SUMMARY_PATH, `${JSON.stringify(summary, null, 2)}\n`, "utf8");

  const signoffDoc = renderGate5SignoffMarkdown({
    date: dateTag,
    generatedAt: timeTag,
    command: "npm run gate5",
    decision,
    checks,
    entry: entryCheck,
    budget: budgetCheck,
    regression: regressionSummary,
    reportPath: relative(ROOT, REGRESSION_REPORT_PATH),
    summaryPath: relative(ROOT, SUMMARY_PATH),
  });

  writeFileSync(signoffDocPath, `${signoffDoc}\n`, "utf8");

  console.log("[Gate-5] Step 4/4: signoff artifacts");
  console.log(`[Gate-5] Summary JSON: ${relative(ROOT, SUMMARY_PATH)}`);
  console.log(`[Gate-5] Signoff doc: ${relative(ROOT, signoffDocPath)}`);
  console.log(`[Gate-5] Decision: ${decision}`);

  if (decision !== "GO") {
    process.exitCode = 1;
  }
};

const runCommandWithInheritedIo = (command, args) =>
  new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: ROOT,
      stdio: "inherit",
    });

    child.on("close", (code) => {
      resolve(code ?? 1);
    });
  });

const runCommandWithCapturedStdout = (command, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: ROOT,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });

    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });

    child.on("error", (error) => {
      reject(error);
    });

    child.on("close", (code) => {
      if (stderr.trim().length > 0) {
        process.stderr.write(stderr);
      }
      resolve({
        exitCode: code ?? 1,
        stdout,
      });
    });
  });

const waitForServer = async (url, timeoutMs) => {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url, { method: "GET" });
      if (response.ok || response.status < 500) {
        return;
      }
    } catch {
      // continue retry
    }
    await sleep(500);
  }

  throw new Error(`Preview server did not become ready in ${timeoutMs}ms`);
};

const stopProcess = async (child) => {
  if (child.exitCode !== null) {
    return;
  }

  child.kill("SIGTERM");
  await sleep(800);

  if (child.exitCode === null) {
    child.kill("SIGKILL");
  }
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const ensureReportDir = () => {
  mkdirSync(REPORT_DIR, { recursive: true });
};

const formatDate = (value) => {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, "0");
  const day = `${value.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDateTime = (value) => {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, "0");
  const day = `${value.getDate()}`.padStart(2, "0");
  const hour = `${value.getHours()}`.padStart(2, "0");
  const minute = `${value.getMinutes()}`.padStart(2, "0");
  const second = `${value.getSeconds()}`.padStart(2, "0");
  return `${year}-${month}-${day} ${hour}:${minute}:${second} CST`;
};

run().catch((error) => {
  console.error("[Gate-5] fatal error:", error instanceof Error ? error.message : String(error));

  if (!existsSync(SUMMARY_PATH)) {
    ensureReportDir();
    writeFileSync(
      SUMMARY_PATH,
      `${JSON.stringify(
        {
          gate: "Gate-5",
          generatedAt: formatDateTime(new Date()),
          decision: "NO-GO",
          error: error instanceof Error ? error.message : String(error),
        },
        null,
        2,
      )}\n`,
      "utf8",
    );
  }

  process.exit(1);
});
