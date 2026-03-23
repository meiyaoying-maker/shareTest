# Gate-0 可点击产品验收脚本（按页面路径）

> 版本：`Gate-0 / 2026-03-18`  
> 适用：产品/设计/测试当天可直接执行  
> 基线来源：`docs/plans/2026-03-18-v1-launch-readiness-plan.md`（阶段 0）

## 0. 当天启动方式（5 分钟）

1. 安装依赖：`npm install`
2. 启动开发环境：`npm run dev`
3. 打开应用：<http://127.0.0.1:5173/>
4. 打开本脚本并按“页面路径”顺序执行。

---

## 1. 路由清单（可点击）

> 说明：当前版本采用内存态视图切换，部分 URL 直达尚未实现。  
> 验收时按“点击链接 + 入口替代动作”执行，结果记入最后的执行记录表。

| 路径ID | 页面路径 | 点击链接 | 当前直达性 | 入口替代动作（可当天执行） |
|---|---|---|---|---|
| P-01 | `/` | [打开](http://127.0.0.1:5173/) | 可直达 | 无 |
| P-02 | `/details/1` | [打开](http://127.0.0.1:5173/details/1) | 不可直达 | 首页 Hero 点击 `Details` 进入详情 |
| P-03 | `/dashboard` | [打开](http://127.0.0.1:5173/dashboard) | 不可直达 | 侧边栏 `Creator Studio` |
| P-04 | `/studio/new` | [打开](http://127.0.0.1:5173/studio/new) | 不可直达 | 侧边栏 `+` 或 Dashboard 的 `Start New Project` |
| P-05 | `/studio/edit/1` | [打开](http://127.0.0.1:5173/studio/edit/1) | 不可直达 | Dashboard 任一项目卡 `Edit` |
| P-06 | `/profile` | [打开](http://127.0.0.1:5173/profile) | 不可直达 | 侧边栏头像 `Creator Hub` |
| P-07 | `/profile?tab=settings` | [打开](http://127.0.0.1:5173/profile?tab=settings) | 部分可达 | 先进 Profile，再点侧边栏 `Settings` 图标 |
| P-08 | `/settings` | [打开](http://127.0.0.1:5173/settings) | 不可直达 | 当前无稳定入口（记录为阻断项） |
| P-09 | `/topic/1` | [打开](http://127.0.0.1:5173/topic/1) | 不可直达 | 当前主导航未挂载该页（记录为阻断项） |
| P-10 | `/topic/1/preview` | [打开](http://127.0.0.1:5173/topic/1/preview) | 不可直达 | 需先进入 Topic 页面后点“预览页面”按钮 |
| P-11 | `/search` | [打开](http://127.0.0.1:5173/search) | 不可直达 | 侧边栏 `Search`（当前会误落详情态） |
| P-12 | `/favorites` | [打开](http://127.0.0.1:5173/favorites) | 不可直达 | 侧边栏 `Favorites`（当前会误落详情态） |

---

## 2. 页面链路清单（按验收执行顺序）

1. 观众主链路：`/` -> `/details/1` -> 返回 `/`
2. 创作者主链路：`/` -> `/dashboard` -> `/studio/new` -> 提交后进入详情页
3. 编辑链路：`/dashboard` -> `/studio/edit/1` -> 保存 -> 返回详情
4. 个人中心链路：`/` -> `/profile` -> `projects/collections/likes/followers/history/settings/preferences` 分 tab 走查
5. 主题链路（当前阻断）：`/topic/1` -> `/topic/1/preview`（用于记录不可达问题）
6. 导航健壮性链路：`/` -> `/search`、`/favorites`（验证误路由/无反馈）

---

## 3. 角色权限矩阵（Gate-0 签署版）

| 动作 | OWNER | EDITOR | VIEWER | Gate-0 验收口径 |
|---|---|---|---|---|
| 进入 Studio 编辑器 | 应允许 | 应允许 | 应允许（只读） | 以 UI 可见性+禁用态判断 |
| 点击 `Publish` 保存 | 应允许 | 应允许 | 应禁用 | 若可点且成功，判定权限升格风险 |
| Dashboard 发布/归档/恢复 | 应允许 | 应按策略允许 | 应禁用 | 对照按钮显隐和行为结果 |
| 删除项目 | 应允许 | 应按策略限制 | 应禁用 | 弹窗确认后检查数据是否移除 |
| 互动（点赞/收藏/评论） | 应允许 | 应允许 | 应允许 | 当前为页面态，需记录跨页一致性结果 |

> 备注：当前数据中 `userRole` 缺省会回落 OWNER，此项在 Gate-0 记录为高风险观察项。

---

## 4. 产品验收用例表（可直接执行）

| 用例ID | 页面路径 | 验收动作 | 可观察结果（通过标准） | 优先级 |
|---|---|---|---|---|
| AC-01 | `/` | 打开首页，确认 Hero/内容流加载 | 3 秒内可见主内容，无持续 loading 锁死 | P0 |
| AC-02 | `/details/1` | 从首页进入详情页，再返回 | 详情数据完整，返回后回到首页顶部区域 | P0 |
| AC-03 | `/dashboard` | 打开 Creator Studio，切换 `ALL/PUBLISHED/DRAFT/ARCHIVED` | 筛选数量与卡片状态一致 | P0 |
| AC-04 | `/dashboard` | 对 DRAFT 执行 `Publish` | 状态切到 PUBLISHED，出现 toast | P0 |
| AC-05 | `/dashboard` | 对 PUBLISHED 执行 `Unpublish` + `Archive` + `Restore` | 每步状态正确迁移，toast 文案可见 | P0 |
| AC-06 | `/dashboard` | 删除项目（含弹窗取消与确认） | 取消不删除，确认后卡片移除 | P1 |
| AC-07 | `/studio/new` | 新建项目最小必填后保存 | 保存成功并跳转至详情页 | P0 |
| AC-08 | `/studio/edit/1` | 编辑标题并保存 | 返回详情页后标题更新 | P0 |
| AC-09 | `/studio/edit/1` | 提交非法表单（如清空标题） | 出现校验提示，定位到错误区块 | P0 |
| AC-10 | `/profile` | 切换 7 个 tab | 每个 tab 均可渲染，无空白页/崩溃 | P1 |
| AC-11 | `/profile?tab=settings` | 从侧栏 settings 进入 Profile settings tab | 激活 `settings` tab，URL 带 `?tab=settings` | P1 |
| AC-12 | `/search` `/favorites` | 点击侧栏入口 | 记录是否误落详情态或无反馈（当前预期失败） | P0 |
| AC-13 | `/topic/1` | 尝试按路径直达 | 记录不可达并标记阻断（当前预期失败） | P0 |
| AC-14 | `/topic/1/preview` | 尝试按路径直达 | 记录不可达并标记阻断（当前预期失败） | P0 |

---

## 5. 上线门禁（Gate-0 阻断条款）

1. 构建门禁：`npm run build` 必须通过，且无失效资源入口告警。
2. 包体门禁：主 chunk 不得超过 500 kB（gzip 前）。
3. 自动化门禁：至少具备最小冒烟脚本执行入口（当前缺失需记录）。
4. 路径门禁：验收脚本中 P0 页面路径必须可直达；不可直达视为阻断项。

---

## 6. 当天执行记录（2026-03-19 自动化复验）

| 用例ID | 执行人 | 执行时间 | 结果（PASS/FAIL） | 失败截图/说明 | 是否阻断上线 |
|---|---|---|---|---|---|
| AC-01 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | 首页 `Play Now/Details` 在 3 秒内可见 | 否 |
| AC-02 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | 首页可进入详情页，`Back` 可返回首页 | 否 |
| AC-03 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | Dashboard `All/Published/Draft/Archived` 可切换 | 否 |
| AC-04 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | `Publish` 后出现 `Topic Published` 反馈 | 否 |
| AC-05 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | `Unpublish/Archive/Restore` 全流程可执行且有反馈 | 否 |
| AC-06 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | 删除流程覆盖取消与确认，卡片数量按预期变化 | 否 |
| AC-07 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | 新建最小必填后可保存并进入详情页 | 否 |
| AC-08 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | 编辑标题后保存成功并返回详情页 | 否 |
| AC-09 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | 非法提交可见 `Validation failed` 校验提示 | 否 |
| AC-10 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | Profile 七个 tab 可切换并渲染 | 否 |
| AC-11 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | 侧栏 Settings 可进入 `profile?tab=settings` | 否 |
| AC-12 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | `Search/Favorites` 不再误落详情加载态 | 否 |
| AC-13 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | 直达 `/topic/1` 可进入 Topic 页面 | 否 |
| AC-14 | Codex 自动化 | 2026-03-19 08:36 CST | PASS | 直达 `/topic/1/preview` 可进入 Preview 页面 | 否 |

---

## 7. Gate-0 结论判定规则

1. 覆盖率：路由清单、链路清单、角色矩阵、用例表四项齐全才可签署 Gate-0。
2. 可执行性：所有 P0 用例需非研发角色可独立执行（含观察结果）。
3. 阻断策略：P0 失败项默认阻断进入 Gate-1，除非给出书面降级策略与责任人。

---

## 8. 本次审验结论（2026-03-19）

- 执行方式：`npx playwright test tests/gate0-acceptance.spec.ts --reporter=json`
- 用例统计：`14` 条；`PASS 14`；`FAIL 0`
- P0 失败项：`无`
- Gate-0 判定：`GO`（Gate-0 通过，可进入 Gate-1）

### 阶段推进结论

| 项目 | 结论 |
|---|---|
| AC-09 | 已修复 Zod v4 `issues` 解析并通过复验 |
| AC-12 | 已修复导航误路由并通过复验 |
| AC-13 | 已修复 `/topic/:id` URL 直达并通过复验 |
| AC-14 | 已修复 `/topic/:id/preview` URL 直达并通过复验 |
