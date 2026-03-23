# 工程优化升级 PRD（五迭代闭环 / 手册级）

> 文档 ID：`PRD-ENG-UPGRADE-2026-03-19`
> 
> 对齐手册：`docs/product-rd-handbook.md`（当前基线 `v1.13`）
> 
> 对齐目标：将“路由与入口、浏览者、创作者、管理者、SaaS 架构”五轮优化升级拆解为可执行技术方案，并形成页面-数据-动作-权限-测试全链路追溯。

## 0. 阅读方式与追溯规则

- 追溯编号：`REQ-*` 需求项、`PAGE-*` 页面项、`ACT-*` 控件动作项、`DATA-*` 数据项、`RBAC-*` 权限项、`TEST-*` 验证项。
- 本文默认约束：所有可见控件必须绑定 `Route` 或 `Domain Command`；所有跨页业务数据必须由 `mock-domain` 统一写入；角色缺失一律降级只读。

## 1. 需求分析结论

### 1.1 业务目标（REQ）

- `REQ-01` 建立可直达、可回退、可追溯的路由与入口闭环。
- `REQ-02` 打通浏览者“浏览-互动-收藏-历史回流”闭环。
- `REQ-03` 打通创作者“创建-编辑-发布-撤回-归档-删除”闭环。
- `REQ-04` 补齐管理者“审核-治理-角色权限”闭环。
- `REQ-05` 以容器重构 + 类型收口完成 SaaS 架构级收口。

### 1.2 用户场景

- 浏览者：从首页发现内容，进入专题/详情，产生点赞、收藏、评论，并在历史中回流。
- 创作者：在工作台完成内容生产与状态流转，删除/恢复操作可审计。
- 管理者：在审核中心处理待审项目，在治理中心管理角色与越权策略。

### 1.3 范围边界（In/Out）

- In：现有业务域的链路闭环、权限闭环、数据闭环、门禁闭环。
- Out：不引入全新业务线（支付、推荐算法平台、多租户计费等）。

### 1.4 成功指标（量化）

- 角色链路覆盖率 `>= 95%`（Owner/Editor/Viewer/Admin/Reviewer 的关键路径）。
- 控件动作覆盖率 `= 100%`（可见可点控件均有动作协议）。
- 跨页数据一致性 `>= 99%`（命令后在至少 2 页复核一致）。
- 权限越权拦截率 `= 100%`（被拒动作必须失败且反馈可见）。

### 1.5 验收条件

- 保留 Gate0-5，全部通过。
- 新增 Gate：角色链路覆盖率、控件动作覆盖率、跨页数据一致性、权限越权拦截率。
- 文档、测试、脚本三方可追溯。

### 1.6 当前现状差距（As-Is）

| 编号 | 现状事实 | 证据文件 | 影响 |
|---|---|---|---|
| GAP-01 | `/search`、`/favorites` 仍为 UtilityPlaceholder | `index.tsx` | 入口可达但业务不可用 |
| GAP-02 | 首页卡片与按钮存在空动作（如 `Play Now`、`Preview`） | `src/components/features/home/FeaturedHero.tsx` `src/components/features/home/ContentRail.tsx` | 浏览链路断点 |
| GAP-03 | Topic Preview 为静态数据页，非 id 驱动 | `src/app/topic/[id]/preview/page.tsx` | 数据不可回流、不可复核 |
| GAP-04 | 删除仍有本地假删除（Dashboard filter / Profile console） | `src/app/dashboard/page.tsx` `src/app/profile/page.tsx` | 状态不可追溯 |
| GAP-05 | 管理者页缺失（审核队列/治理中心/角色管理） | `src/app/*` | 管理闭环缺失 |
| GAP-06 | `mock-db` 仍含 `let projects: any[]` | `src/lib/mock-db.ts` | 类型治理风险 |

### 图 1：当前系统拓扑（As-Is）

```mermaid
flowchart LR
    A[UI Pages] --> B[index.tsx Route Switch]
    B --> C[route-map.ts]
    A --> D[Local Component State]
    A --> E[mock-domain Commands]
    E --> F[mock-db In-Memory]
    D -. bypass .-> F
    G[Playwright Gate0-5] --> A
    H[RBAC Resolver] --> E
```

说明：当前架构已具备 RouteMap、RBAC 与 mock-domain 基础，但仍存在“局部状态绕写”“占位页”“静态预览页”三类闭环缺口。

## 2. 竞品对标结论

### 2.1 竞品 A：YouTube Studio（创作者闭环）

- 优点：创建-发布-下线链路完整，状态机与反馈统一。
- 缺点：权限与治理维度对团队协作扩展有限。
- 可借鉴：发布状态、审核状态、反馈态统一绑定同一领域模型。
- 需规避：UI 与后端状态不同步导致“显示成功但未落库”。

### 2.2 竞品 B：GitLab（管理与权限闭环）

- 优点：审批队列、角色权限、审计链条强。
- 缺点：交互复杂，普通浏览者路径不够轻。
- 可借鉴：命令级鉴权 + 队列化审核 + 治理规则显式化。
- 需规避：过度流程化导致创作者效率下降。

### 2.3 对标结论（采纳策略）

- 采纳：YouTube Studio 的创作者状态机 + GitLab 的命令鉴权与审计。
- 不采纳：重审批、重配置的复杂后台交互；本项目优先“轻治理、强可追溯”。

## 3. 方案确认结论（含风险与取舍）

### 3.1 最终方案

- 以 `RouteMap + ActionMap + mock-domain + RBAC Command Guard + Gate 扩展` 为主骨架。
- 五轮迭代按依赖顺序执行，不并行跳步。

### 图 2：目标架构拓扑（To-Be）

```mermaid
flowchart TB
    subgraph UI[Role Containers]
      V[Viewer Container]
      C[Creator Container]
      M[Manager Container]
    end

    UI --> NAV[RouteMap + Navigation Intent]
    UI --> ACT[ActionMap Registry]

    ACT --> CMD[mock-domain Commands]
    NAV --> PAGE[Page Modules]
    PAGE --> QUERY[mock-domain Queries]

    CMD --> DB[(mock-db)]
    QUERY --> DB

    CMD --> GUARD[RBAC Guard]
    GUARD --> POLICY[Role + Scope Policy]

    TEST[Gate0-9] --> UI
    TEST --> CMD
    TEST --> POLICY
```

说明：UI 不直接写业务态，所有写操作经 ActionMap 路由到命令层，再由 RBAC 守卫裁决并回写统一数据源。

### 3.2 关键取舍

- 取舍 1：优先可追溯而非短期开发速度，接受前期 ActionMap 梳理成本。
- 取舍 2：优先命令层鉴权而非纯 UI 隐藏，避免“按钮不可见但命令可执行”。
- 取舍 3：优先 id 驱动渲染与统一数据源，避免多页面状态漂移。

### 3.3 风险与前置规避

| 风险 | 描述 | 前置规避措施 |
|---|---|---|
| R-01 | 历史路由与新 RouteMap 冲突 | 保留 legacy 解析，新增 unknown fallback 自动化 |
| R-02 | ActionMap 初期遗漏控件 | 新增控件动作覆盖率 Gate，发布前阻断 |
| R-03 | Preview 改造引入渲染回归 | 先接只读 id 查询，再接互动命令，分两步回归 |
| R-04 | 管理者页引入后权限边界不清 | 角色矩阵和命令矩阵同时验收 |
| R-05 | 架构收口影响现有组件引用 | 采用容器层兼容适配器，先迁移后清理 |

### 图 3：页面跳转与回退拓扑

```mermaid
flowchart LR
    HOME[/ /] --> TOPIC[/topic/:id/]
    HOME --> DETAILS[/details/:id/]
    HOME --> SEARCH[/search/]
    HOME --> FAVORITES[/favorites/]

    TOPIC --> PREVIEW[/topic/:id/preview/]
    TOPIC --> DETAILS

    DASH[/dashboard/] --> EDIT[/studio/edit/:id/]
    DASH --> NEW[/studio/new/]
    EDIT --> DETAILS
    NEW --> DETAILS

    PROFILE[/profile/] --> DETAILS
    PROFILE --> EDIT

    REVIEWQ[/review/queue/] --> REVIEWD[/review/:id/]
    REVIEWD --> GOV[/governance/]

    classDef fallback fill:#fff,stroke:#666,stroke-dasharray: 5 5;
    NF[/404 not-found/]:::fallback
```

说明：回退策略统一为“浏览器历史优先，RouteMap 兜底”。若无历史栈，则回退到页面定义的 fallback（如 Topic -> Home）。

### 图 4：动作协议与数据回写拓扑

```mermaid
sequenceDiagram
    participant U as User
    participant BTN as UI Control
    participant AM as ActionMap
    participant DM as mock-domain
    participant RB as RBAC Guard
    participant DB as mock-db

    U->>BTN: click
    BTN->>AM: resolve(actionId, params)
    AM->>DM: command/query
    DM->>RB: assert allowed
    RB-->>DM: allow/deny
    DM->>DB: write/read
    DB-->>DM: next state
    DM-->>BTN: success/error payload
    BTN-->>U: feedback + view update
```

说明：动作协议是本轮核心中枢，解决“控件可点但无动作”“跨页状态不一致”“权限边界失效”三个问题。

### 图 5：角色权限拓扑

```mermaid
flowchart TB
    R1[OWNER] --> P1[Edit Publish Archive Delete]
    R2[EDITOR] --> P2[Edit Publish Interact Comment]
    R3[VIEWER] --> P3[Interact Comment Read]
    R4[REVIEWER] --> P4[Review Approve Reject]
    R5[ADMIN] --> P5[Policy Role Governance]

    P1 --> CMD1[Domain Commands]
    P2 --> CMD1
    P3 --> CMD1
    P4 --> CMD2[Review Commands]
    P5 --> CMD3[Governance Commands]
```

说明：角色授权必须同时体现在 UI 显隐与命令守卫，不允许单点放行。

## 4. 10 维规范章程

| 维度 | 规范条款 | 验证方式 |
|---|---|---|
| UI 设计原则 | 所有可见可点控件必须有动作协议（Route/Command）。 | `TEST-ACT-*` |
| 动效响应机制 | 交互动作必须有 loading/success/error 三态反馈。 | Gate-4 + 新增 Action Gate |
| 页面布局规则 | 角色容器与页面组件分层，容器不承载业务写操作。 | 代码审查 + 目录规则检查 |
| 配色方案 | 状态语义色与权限态色统一 token，不允许页面私有语义色漂移。 | 视觉回归 + token lint |
| 页面元素规范 | 按钮、卡片、Tab 必须声明 `actionId`。 | ActionMap 覆盖率脚本 |
| Icon 系列规范 | 图标仅从统一入口导入，页面直连新增图标需冒烟验证。 | Gate-0 冒烟 |
| 页面功能清单 | 每个页面必须输出“业务/数据/动作/权限/回退”五联表。 | PRD 与验收文档对照 |
| 页面容器元素规范 | 容器负责路由和权限注入，业务组件仅接收已裁决能力。 | 组件契约检查 |
| 页面交互逻辑 | `Topic/Preview/Search/Favorites` 全量 id 驱动。 | Gate-1/Gate-2/Gate-8 |
| 模拟数据方案 | 业务写操作统一走 `mock-domain`，禁止本地假删除/假发布。 | Gate-2 + Gate-7 |

## 5. 实施与验证清单

### 5.1 五迭代总览

| 迭代 | 核心目标 | 交付重点 | 关键门禁 |
|---|---|---|---|
| Iter-1 | 路由与入口闭环 | ActionMap、Search/Favorites 真页化、首页卡片动作打通 | Gate-0/1 + Gate-Action |
| Iter-2 | 浏览者闭环 | 浏览-互动-收藏-历史回流；Topic/Preview id 驱动 | Gate-2 + Gate-Consistency |
| Iter-3 | 创作者闭环 | 创建-编辑-发布-撤回-归档-删除全链路 | Gate-2/3 + Gate-Consistency |
| Iter-4 | 管理者闭环 | 审核队列/详情/治理中心/角色管理 + RBAC 命令守卫 | Gate-3 + Gate-Role |
| Iter-5 | SaaS 架构收口 | 角色容器重构、共享组件层收敛、类型治理 | Gate-4/5 + 全量回归 |

### 5.2 页面级 PRD（新增与升级）

#### `PAGE-HOME` 首页 `/`（升级）

- 业务：内容发现、快速进入详情/专题/预览。
- 读数据：`listProjects()`（按推荐、热门、继续观看分组）。
- 写数据：`recordVisit(projectId)`。
- 核心按钮与动作：
- `ACT-HOME-PLAY-NOW`：进入 `/topic/:id` 并记录访问。
- `ACT-HOME-DETAILS`：进入 `/details/:id`。
- `ACT-HOME-CARD-OPEN`：卡片进入 `/topic/:id`。
- `ACT-HOME-CARD-PREVIEW`：进入 `/topic/:id/preview`。
- 新建组件：
- `src/components/features/home/HomeModuleRail.tsx`
- `src/components/features/home/HomeActionCard.tsx`
- 前进/回退：
- 前进：`home -> topic/details/preview/search/favorites`
- 回退：由目标页回退到来源页；无历史时回退 `home`

#### `PAGE-SEARCH` 搜索页 `/search`（新增真实页）

- 业务：按标题/标签/状态检索项目并直达。
- 读数据：`listProjects()` + 前端索引过滤（后续可替换服务端检索）。
- 写数据：`recordVisit(projectId)`。
- 核心按钮：
- `ACT-SEARCH-OPEN-DETAILS`、`ACT-SEARCH-OPEN-TOPIC`、`ACT-SEARCH-SAVE`。
- 新建组件：
- `src/app/search/page.tsx`
- `src/components/features/search/SearchFilters.tsx`
- `src/components/features/search/SearchResultCard.tsx`
- 回退：返回来源页；无来源回退 `home`。

#### `PAGE-FAVORITES` 收藏页 `/favorites`（新增真实页）

- 业务：展示用户收藏项目，支持取消收藏、跳转详情/专题。
- 读数据：`getCurrentUser().collections` + `listProjects()`。
- 写数据：`toggleProjectSave(projectId)`、`recordVisit(projectId)`。
- 核心按钮：
- `ACT-FAV-OPEN-DETAILS`
- `ACT-FAV-OPEN-TOPIC`
- `ACT-FAV-UNSAVE`
- 新建组件：
- `src/app/favorites/page.tsx`
- `src/components/features/favorites/FavoritesGrid.tsx`

#### `PAGE-TOPIC` 专题页 `/topic/:id`（升级）

- 业务：消费专题内容、互动与相关推荐跳转。
- 读数据：`getProjectDetail(id)` + `listProjects()`。
- 写数据：`toggleProjectLike/save`、`addComment`、`recordVisit`。
- 核心按钮：点赞、收藏、评论发布、相关推荐、预览。
- 缺口修复：进入页面时补 `recordVisit(id)`；评论与互动结果跨页可复核。

#### `PAGE-TOPIC-PREVIEW` 专题预览 `/topic/:id/preview`（重构）

- 业务：对专题进行只读/轻互动预览。
- 读数据：`getProjectDetail(id)`（全量替换静态常量）。
- 写数据：`toggleProjectSave`、`toggleProjectLike`（可选）、`recordVisit`。
- 核心按钮：返回、收藏、分享、Tab 切换、资产查看。
- 重构要求：所有内容由 `id` 驱动，禁用硬编码标题与静态列表。

#### `PAGE-DASHBOARD` 创作者工作台 `/dashboard`（升级）

- 业务：项目管理、状态流转、删除。
- 读数据：`listProjects()`。
- 写数据：`publishProject/unpublishProject/archiveProject/restoreProjectToDraft/deleteProject`。
- 缺口修复：删除从本地 `setProjects(filter)` 改为 `mock-domain.deleteProject`。

#### `PAGE-STUDIO-NEW` 新建页 `/studio/new`（升级）

- 业务：创建项目。
- 读数据：`EMPTY_PROJECT`。
- 写数据：`createProject`（迭代 3 纳入 mock-domain 封装）。
- 按钮：`Publish`（保存） -> 跳转 `details/:id`。

#### `PAGE-STUDIO-EDIT` 编辑页 `/studio/edit/:id`（升级）

- 业务：编辑项目与发布。
- 读数据：`getProjectById(id)`。
- 写数据：`updateProject`（迭代 3 纳入 mock-domain 封装）。
- 权限：`canEdit=false` 时只读，按钮禁用且给出反馈。

#### `PAGE-PROFILE` 个人中心 `/profile`（升级）

- 业务：项目管理、收藏、点赞、历史、账户设置。
- 缺口：`onDelete` 仍为本地 `console.log` 伪动作。
- 修复：删除动作统一接入 `mock-domain.deleteProject` 并刷新聚合视图。

#### `PAGE-REVIEW-QUEUE` 审核队列 `/review/queue`（新增）

- 业务：展示 `review.state=PENDING` 项目并分配审核。
- 读数据：`listProjects()`（按 review 过滤）。
- 写数据：`assignReviewer(projectId, reviewerId)`。
- 新组件：`ReviewQueueTable`、`ReviewQueueFilters`。

#### `PAGE-REVIEW-DETAIL` 审核详情 `/review/:id`（新增）

- 业务：审核通过/驳回/退回修改。
- 读数据：`getProjectDetail(id)`。
- 写数据：`approveProject/rejectProject/requestChanges`。
- 权限：仅 `REVIEWER/ADMIN` 可执行审核命令。

#### `PAGE-GOVERNANCE` 治理中心 `/governance`（新增）

- 业务：治理规则、异常动作审计、越权统计。
- 读数据：审计日志（mock）+ 权限策略快照。
- 写数据：规则启停、阈值更新。

#### `PAGE-ROLE-MANAGEMENT` 角色权限 `/governance/roles`（新增）

- 业务：角色与作用域管理（部门/项目）。
- 读数据：角色配置、用户-角色映射。
- 写数据：`grantRole/revokeRole/updateScope`。

### 5.3 ActionMap 控件动作规范

| Action ID | 页面 | 控件 | 动作类型 | 协议 | 失败反馈 | 权限 |
|---|---|---|---|---|---|---|
| ACT-HOME-PLAY-NOW | Home | Hero `Play Now` | Route + Command | `/topic/:id` + `recordVisit` | Toast + 不跳转 | VIEWER+ |
| ACT-HOME-CARD-PREVIEW | Home | Rail `Preview` | Route | `/topic/:id/preview` | 错误态卡片 | VIEWER+ |
| ACT-SEARCH-SAVE | Search | 卡片收藏 | Command | `toggleProjectSave` | 反馈条 | VIEWER+ |
| ACT-FAV-UNSAVE | Favorites | 取消收藏 | Command | `toggleProjectSave` | 反馈条 | VIEWER+ |
| ACT-TOPIC-LIKE | Topic | 点赞按钮 | Command | `toggleProjectLike` | 顶部提示 | VIEWER+ |
| ACT-TOPIC-COMMENT | Topic | 发布评论 | Command | `addComment` | 表单错误提示 | VIEWER+ |
| ACT-DASH-PUBLISH | Dashboard | Publish | Command | `publishProject` | 权限拒绝提示 | EDITOR+ |
| ACT-DASH-ARCHIVE | Dashboard | Archive | Command | `archiveProject` | 权限拒绝提示 | OWNER |
| ACT-DASH-DELETE | Dashboard | Delete | Command | `deleteProject` | 权限拒绝提示 | OWNER |
| ACT-REVIEW-APPROVE | Review Detail | 通过审核 | Command | `approveProject` | 审核失败态 | REVIEWER+ |
| ACT-ROLE-GRANT | Role Management | 授权按钮 | Command | `grantRole` | 拒绝提示 | ADMIN |

### 5.4 数据模型映射（页面到字段）

| 数据项 | 字段 | 读页面 | 写命令 |
|---|---|---|---|
| DATA-PROJECT-STATUS | `status/lifecycle.phase` | Dashboard Topic Details | `publish/unpublish/archive/restore` |
| DATA-PROJECT-REVIEW | `review.state/reviewerId/reviewedAt/note` | Review Queue/Detail Governance | `approve/reject/assignReviewer` |
| DATA-PROJECT-ANALYTICS | `analytics.views/likes/saves/comments` | Topic Dashboard Profile | `recordVisit/toggleLike/toggleSave/addComment` |
| DATA-PROJECT-INTERACTION | `interaction.*` | Topic Favorites Profile | `toggleLike/toggleSave/addComment` |
| DATA-PROJECT-PERMISSION | `permissions.* userRole` | Dashboard Studio Review | `grantRole/revokeRole` |
| DATA-USER-COLLECTIONS | `user.collections[]` | Favorites Profile | `toggleProjectSave` |
| DATA-USER-LIKES | `user.likes[]` | Profile Likes | `toggleProjectLike` |
| DATA-USER-HISTORY | `user.history[]` | Profile History Home Continue Watching | `recordVisit/clearHistory` |

### 5.5 权限矩阵与用户状态

#### 用户状态

| 状态 | 描述 | 默认能力 |
|---|---|---|
| S-OWNER | 项目所有者 | 全能力 |
| S-EDITOR | 编辑协作者 | 编辑/发布/互动 |
| S-VIEWER | 浏览者 | 浏览/互动 |
| S-REVIEWER | 审核角色 | 审核命令 |
| S-ADMIN | 系统管理员 | 治理+角色管理 |
| S-UNKNOWN | 角色缺失 | 降级只读（VIEWER） |

#### 命令权限矩阵

| 命令 | OWNER | EDITOR | VIEWER | REVIEWER | ADMIN |
|---|---|---|---|---|---|
| publishProject | Y | Y | N | N | Y |
| archiveProject | Y | N | N | N | Y |
| deleteProject | Y | N | N | N | Y |
| toggleLike/save | Y | Y | Y | Y | Y |
| approve/reject | N | N | N | Y | Y |
| grant/revoke role | N | N | N | N | Y |

### 5.6 前进页面与回退机制（统一规则）

- 规则 1：所有跳转通过 `resolveNavigationIntent -> buildRoute`。
- 规则 2：回退优先 `history.back()`，若不可用则使用页面 fallback。
- 规则 3：动态页必须携带 `id`，缺失则回落最近活跃 id，仍缺失进入 `not-found`。

| 当前页 | 前进入口 | 默认回退 | 无历史回退 |
|---|---|---|---|
| Home | Details/Topic/Search/Favorites/Dashboard | 浏览器历史 | Home |
| Topic | Topic Preview/Related Topic | 浏览器历史 | Home |
| Topic Preview | Topic/Details | 浏览器历史 | Topic(id) |
| Dashboard | Studio New/Edit/Details | 浏览器历史 | Dashboard |
| Studio Edit | Details | 浏览器历史 | Dashboard |
| Review Detail | Governance/Queue | 浏览器历史 | Review Queue |

### 5.7 组件与目录重构清单（Iter-5）

- 新增容器层：
- `src/containers/viewer/*`
- `src/containers/creator/*`
- `src/containers/manager/*`
- 新增共享层：
- `src/components/shared/action/*`
- `src/components/shared/feedback/*`
- 新增协议层：
- `src/lib/action-map.ts`
- `src/lib/navigation/return-stack.ts`
- 类型治理：
- 清理 `mock-db` 的 `any[]`。
- 对 `ProjectData`/`UserData` 全链路收敛。

### 5.8 验证门禁（保留 Gate0-5 + 新增 Gate）

| Gate | 指标 | 目标 | 建议测试文件 |
|---|---|---|---|
| Gate-0 | 关键路径可用性 | 全通过 | `tests/gate0-acceptance.spec.ts` |
| Gate-1 | 路由与入口回归 | 全通过 | `tests/gate1-acceptance.spec.ts` |
| Gate-2 | 领域命令与模型一致性 | 全通过 | `tests/gate2-*.spec.ts` |
| Gate-3 | RBAC 闭环 | 全通过 | `tests/gate3-rbac-closure.spec.ts` |
| Gate-4 | 文案样式反馈一致性 | 全通过 | `tests/gate4-page-optimization.spec.ts` |
| Gate-5 | 发布门禁聚合 | GO | `npm run gate5` |
| Gate-6（新增） | 角色链路覆盖率 | `>=95%` | `tests/gate6-role-coverage.spec.ts` |
| Gate-7（新增） | 控件动作覆盖率 | `=100%` | `tests/gate7-action-coverage.spec.ts` |
| Gate-8（新增） | 跨页数据一致性 | `>=99%` | `tests/gate8-cross-page-consistency.spec.ts` |
| Gate-9（新增） | 越权拦截率 | `=100%` | `tests/gate9-privilege-intercept.spec.ts` |

### 图 6：门禁验证拓扑

```mermaid
flowchart LR
    DEV[开发提交] --> G0[Gate0 可用性]
    G0 --> G1[Gate1 路由]
    G1 --> G2[Gate2 领域模型]
    G2 --> G3[Gate3 权限]
    G3 --> G4[Gate4 页面规范]
    G4 --> G5[Gate5 发布聚合]
    G5 --> G6[Gate6 角色覆盖]
    G6 --> G7[Gate7 动作覆盖]
    G7 --> G8[Gate8 数据一致]
    G8 --> G9[Gate9 越权拦截]
    G9 --> GO[上线签署]
```

说明：新增 Gate6-9 作为工程治理层门禁，不替代 Gate0-5，而是补齐“角色、动作、一致性、越权”四个高风险面。

### 5.9 迭代落地任务清单（可执行）

1. Iter-1
- 建 `action-map.ts`，给 Home/Details/Topic Preview/Search/Favorites 接入动作协议。
- 新建 Search/Favorites 真页并替换 UtilityPlaceholder。
- 新增 `Gate-7` 基础版（控件动作扫描 + 白名单校验）。

2. Iter-2
- Topic 与 Preview 全量改为 id 驱动。
- 接入 `recordVisit`，打通历史回流。
- 新增 `Gate-8`（互动后跨页复核）。

3. Iter-3
- 新增 `deleteProject` 领域命令并替换全部假删除。
- Studio 与 Dashboard 的发布链路统一走命令层。
- 补创作者闭环回归用例。

4. Iter-4
- 新增 4 个管理者页面（审核队列、审核详情、治理中心、角色管理）。
- 新增 review/governance 命令与 RBAC 策略。
- 新增 `Gate-6` `Gate-9`。

5. Iter-5
- 完成容器层与共享层重构。
- 清理 `any` 与脏数据结构。
- Gate0-9 全量聚合验收与签署文档更新。

### 5.10 实施与验证交付物

- 技术文档：本 PRD + Gate 文档 + 风险清单。
- 代码交付：页面、组件、命令层、路由协议、权限守卫。
- 自动化：Gate0-9 测试脚本与门禁聚合脚本。
- 签署产物：summary + report + signoff 三件套。

## 6. 问题增补条款（本次新增）

### `ISSUE-2026-03-19-17` 首页展示密度与入口覆盖基线缺失

- 问题描述：首页仅有 Hero + 单推荐 Rail，展示单元不足且关键卡片入口覆盖不完整，导致“页面可见但业务入口不充分”。
- 触发条件：用户从首页尝试进入专题、预览、收藏、继续观看等高频路径。
- 根因：缺少首页展示单元基线规范与入口覆盖率指标，验收偏重“页面可打开”而非“入口可闭环”。
- 解决方案：为首页定义模块基线（Hero、推荐、继续观看、热门专题、快捷入口），并将入口动作纳入 ActionMap + Gate-7。
- 新增规范条款：首页必须满足“展示单元完整性 + 入口动作覆盖率”双达标；任一模块仅视觉展示无业务动作，视为阻断项。
- 影响范围：首页、搜索页、收藏页、专题相关推荐链路。
- 生效版本/日期：`v1.13 / 2026-03-19`

## 7. DoR / DoD（本 PRD 对应）

### DoR

- 五迭代范围与依赖确认。
- 页面-数据-动作-权限矩阵确认。
- Gate0-9 指标与阈值确认。

### DoD

- 页面链路闭环与权限闭环通过自动化门禁。
- 文档、测试、脚本可追溯。
- 手册版本记录与问题增补条款已同步。
