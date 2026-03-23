# Gate-3 权限优化 + 功能闭环验收记录

> 版本：`Gate-3 / 2026-03-19`  
> 对齐基线：`docs/plans/2026-03-18-v1-launch-readiness-plan.md`（阶段 3）

## 1. 验收范围

1. `OWNER/EDITOR/VIEWER` 权限守卫落地，角色缺省默认只读（`VIEWER`）。
2. 权限覆盖按钮显隐与发布/归档/恢复等状态动作。
3. 角色矩阵测试与状态流转闭环（草稿 -> 发布 -> 归档 -> 恢复）可自动验证。

## 2. 角色能力矩阵（Gate-3 实施口径）

| 动作 | OWNER | EDITOR | VIEWER |
|---|---|---|---|
| 进入 Studio | 允许编辑 | 允许编辑 | 允许查看（只读） |
| 保存/发布 | 允许 | 允许 | 禁止 |
| Dashboard 发布/撤回 | 允许 | 允许 | 禁止 |
| Dashboard 归档/恢复 | 允许 | 按 `canArchive` 控制（默认禁止） | 禁止 |
| 删除项目 | 允许 | 禁止 | 禁止 |
| 互动（点赞/收藏/评论） | 允许 | 允许 | 允许 |

## 3. 自动化验收项

| 用例ID | 验收点 | 对应测试 |
|---|---|---|
| G3-AC-01 | 角色缺失默认 `VIEWER` 只读 | `tests/gate3-rbac-closure.spec.ts` |
| G3-AC-02 | OWNER 状态流转闭环通过 | `tests/gate3-rbac-closure.spec.ts` |
| G3-AC-03 | EDITOR 允许发布/撤回，禁止归档 | `tests/gate3-rbac-closure.spec.ts` |
| G3-AC-04 | VIEWER 禁止发布与归档 | `tests/gate3-rbac-closure.spec.ts` |
| G3-AC-05 | VIEWER 互动链路可执行 | `tests/gate3-rbac-closure.spec.ts` |
| G3-AC-06 | Dashboard/Studio 按权限显隐关键按钮 | `tests/gate3-rbac-closure.spec.ts` |

## 4. 通过判定

1. 角色矩阵用例通过率 `100%`。
2. 状态流转闭环链路无越权放行。
3. 缺失角色时无默认 OWNER/Admin 升权行为。

## 5. 本次执行记录（2026-03-19）

1. 自动化命令：`npx playwright test tests/gate2-mock-domain.spec.ts tests/gate2-project-schema.spec.ts tests/gate2-page-domain-adoption.spec.ts tests/gate3-rbac-closure.spec.ts`
2. 自动化结果：`15 passed / 0 failed`
3. 构建命令：`npm run build`
4. 构建结果：`PASS`（保留既有告警：`/index.css` 入口与主包体超过 `500 kB`）
