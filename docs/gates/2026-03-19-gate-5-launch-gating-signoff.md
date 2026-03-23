# Gate-5 上线门禁与回归签署记录

> 版本：`Gate-5 / 2026-03-19`
> 对齐基线：`docs/plans/2026-03-18-v1-launch-readiness-plan.md`（阶段 5：上线门禁与回归）
> 自动执行时间：`2026-03-19 18:26:39 CST`
> 门禁命令：`npm run gate5`

## 1. Gate-5 门禁结果总览

| 门禁项 | 结果 | 说明 |
|---|---|---|
| 构建门禁（build） | PASS | npm run build PASS |
| 资源入口完整性 | PASS | 缺失资源：0 |
| 包体预算（single <= 500KB, total <= 900KB） | PASS | 最大 JS：index-D1g2O63q.js (234.8KB)；总 JS：808.34KB |
| 自动化回归聚合 | FAIL | 0 条，失败 1 条 |

## 2. 资源入口完整性明细

- 检查文件：`dist/index.html`
- 引用总数：`5`
- 缺失引用：`0`

## 3. 包体预算明细

- 单包预算：`<= 500KB`
- 总包预算：`<= 900KB`
- 单包判定：`PASS`
- 总包判定：`PASS`
- 最大 JS 产物：`index-D1g2O63q.js (234.8KB)`
- Top 5 JS 产物：
  - `index-D1g2O63q.js`：234.8KB
  - `ProjectForm-BwES-vMC.js`：183.38KB
  - `motion-CAKoHQD_.js`：129.11KB
  - `index-KqZLv_1W.js`：66.01KB
  - `dnd-D50SCCgq.js`：48.63KB

## 4. 自动化回归聚合（按套件）

| 测试文件 | Total | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| tests/gate0-acceptance.spec.ts | 0 | 0 | 0 | 0 |
| tests/gate0-action-coverage.spec.ts | 0 | 0 | 0 | 0 |
| tests/gate1-acceptance.spec.ts | 0 | 0 | 0 | 0 |
| tests/gate2-mock-domain.spec.ts | 0 | 0 | 0 | 0 |
| tests/gate2-project-schema.spec.ts | 0 | 0 | 0 | 0 |
| tests/gate2-page-domain-adoption.spec.ts | 0 | 0 | 0 | 0 |
| tests/gate3-rbac-closure.spec.ts | 0 | 0 | 0 | 0 |
| tests/gate4-page-optimization.spec.ts | 0 | 0 | 0 | 0 |

- 聚合统计：`total=0`，`passed=0`，`failed=1`，`flaky=0`，`skipped=0`
- Playwright 报告：`test-results/gate5/gate5-playwright-report.json`
- Gate-5 摘要 JSON：`test-results/gate5/gate5-summary.json`

## 5. Gate-5 签署结论

- Gate-5 判定：`NO-GO`
- 判定规则：构建、入口完整性、预算、自动化回归任一 FAIL 即 `NO-GO`。

## 6. 签署栏

| 角色 | 签署人 | 结论（GO/NO-GO） | 时间 | 备注 |
|---|---|---|---|---|
| 产品负责人 | 待签署 | 待签署 | 待签署 |  | 
| 测试负责人 | 待签署 | 待签署 | 待签署 |  | 
| 研发负责人 | Codex 自动执行 | NO-GO | 2026-03-19 18:26:39 CST | 自动门禁执行结果 | 

## 7. 问题增补条款（本次新增）

### ISSUE-2026-03-19-14
- 问题描述：Gate 聚合回归并行执行导致共享状态相互污染，出现假失败并误阻断上线结论。
- 解决策略：Gate-5 聚合固定 `--workers=1`，并按测试文件输出失败归因。
- 新增规范条款：共享状态回归必须显式声明“串行执行或环境隔离”策略。
- 手册同步：`docs/product-rd-handbook.md` 已更新 `v1.10` 与 ISSUE-2026-03-19-14。
