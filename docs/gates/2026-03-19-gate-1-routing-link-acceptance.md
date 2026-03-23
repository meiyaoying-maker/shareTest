# Gate-1 路由优化 + 页面链路优化验收记录

> 版本：`Gate-1 / 2026-03-19`  
> 前置条件：Gate-0 `14/14 PASS` 已签署通过  
> 基线来源：`docs/plans/2026-03-18-v1-launch-readiness-plan.md`（阶段 1）

## 1. RouteMap 白名单与兜底策略验收清单

### 1.1 白名单（URL -> AppView）

| 编号 | URL | 期望视图 | 结果判定规则 |
|---|---|---|---|
| RM-01 | `/` | `home` | 首页 Hero 与内容流可见 |
| RM-02 | `/dashboard` | `dashboard` | Creator Studio 页面可见 |
| RM-03 | `/details/:id` | `details` | 详情页可见，非 loading 锁死 |
| RM-04 | `/studio/new` | `studio-new` | 新建表单可见 |
| RM-05 | `/studio/edit/:id` | `studio-edit` | 编辑表单可见 |
| RM-06 | `/profile` | `profile` | Creator Hub 可见 |
| RM-07 | `/profile?tab=settings` | `profile(settings)` | Account Information 区域可见 |
| RM-08 | `/settings` | `settings` | Settings 页标题可见 |
| RM-09 | `/topic/:id` | `topic` | Topic 页内容与 Related Topics 可见 |
| RM-10 | `/topic/:id/preview` | `topic-preview` | 预览页中文标题可见 |
| RM-11 | `/search` | `search` | Search 占位页可见 |
| RM-12 | `/favorites` | `favorites` | Favorites 占位页可见 |

### 1.2 未知路由兜底

| 编号 | 输入路径 | 期望行为 | 结果判定规则 |
|---|---|---|---|
| FB-01 | 非白名单路径（如 `/route-does-not-exist`） | 命中 `not-found` 可见兜底页 | 显示 `Page Not Found`，不可静默回落至详情页 |

## 2. 入口链路回归清单（Gate-1 必测）

| 编号 | 入口链路 | 验收动作 | 通过标准 |
|---|---|---|---|
| LK-01 | 侧栏：`Home -> Search -> Favorites -> Creator Studio -> Profile Settings` | 依次点击侧栏入口 | URL 与页面视图一一对应，无误跳转/无响应 |
| LK-02 | Profile：`/profile -> History -> Details` | 在 History 点击最近观看项 | 进入 `/details/:id?resume=*` 并可渲染详情页 |
| LK-03 | Profile：`/profile -> Projects -> Details` | 在 Projects 项目卡片点击进入详情 | 进入 `/details/:id` 并可渲染详情页 |
| LK-04 | Topic 相关推荐：`/topic/:id -> /topic/:relatedId -> /topic/:relatedId/preview` | 点击相关推荐卡片与“预览页面”按钮 | Topic 与 Preview 均可达，URL 正确 |

## 3. 自动化用例映射

- 用例文件：`tests/gate1-acceptance.spec.ts`
- 用例覆盖：
1. `G1-AC-01`：RouteMap 白名单可达性
2. `G1-AC-02`：未知路由兜底
3. `G1-AC-03`：侧栏入口链路回归
4. `G1-AC-04`：Profile 入口链路回归
5. `G1-AC-05`：相关推荐链路回归

## 4. 执行记录（2026-03-19）

| 用例ID | 执行人 | 执行时间（CST） | 结果（PASS/FAIL） | 说明 |
|---|---|---|---|---|
| G1-AC-01 | Codex 自动化 | 2026-03-19 09:02 CST | PASS | 白名单 12 条路径可达，未命中兜底页 |
| G1-AC-02 | Codex 自动化 | 2026-03-19 09:02 CST | PASS | 未知路径稳定进入 `Page Not Found` |
| G1-AC-03 | Codex 自动化 | 2026-03-19 09:02 CST | PASS | 侧栏 `Search/Favorites/Studio/Profile Settings` 全链路通过 |
| G1-AC-04 | Codex 自动化 | 2026-03-19 09:02 CST | PASS | Profile `History -> Details` 与 `Projects -> Details` 可达 |
| G1-AC-05 | Codex 自动化 | 2026-03-19 09:02 CST | PASS | 相关推荐 `Topic -> Topic -> Preview` 链路通过 |

## 5. Gate-1 判定规则

1. `G1-AC-01 ~ G1-AC-05` 全部 PASS。
2. 白名单路径无“点击 A 到 B”与“点击无响应”。
3. 未知路由必须显示可见兜底页，禁止静默回落。

## 6. Gate-1 判定结论

- 执行命令：`npx playwright test tests/gate1-acceptance.spec.ts --reporter=list`
- 用例统计：`5` 条；`PASS 5`；`FAIL 0`
- Gate-1 判定：`GO`（Gate-1 通过，可进入 Gate-2）
- 下一阶段：`Gate-2（数据优化 + 模型优化）`
