# 安立方 · 应急防灾科普交互页面（PC 端）Spec

## Why

《高级网页设计 I》三级项目要求独立完成一个 PC 端完整网站：前台 ≥8 页、真实后端 + 真实数据库、≥5 个 JSON 接口、登录注册与鉴权、后台 3 实体 CRUD、仪表盘图表、LLM 实际调用、可解释算法与完整开发记录。

当前仓库已有：Node + Express（9526）+ MySQL 路径 A 的后端骨架、`zhang_news` / `zhang_gallery` / `zhang_guide` / `zhang_user` 等表、首页与数据库连接页、资讯列表页、图文列表页、本地 iconfont 与图片素材、AGENTS.md 与三份记录文件。仍缺：科普列表/详情、登录注册、个人中心、AI 物资参谋、安立方指数算法、后台管理与仪表盘，以及对应的接口与数据表。

本 Spec 用于把上述缺口规划为可执行、可验收的实施方案，对齐指导书 20 项评分标准，并按用户要求把**管理端首页地址放进「我的」页面**。

## What Changes

- 前台由 4 页扩展为 **10 页**（9 个前台 + 管理入口），统一深色科技视觉、`zhang_` 前缀、本地资源、无 CDN
- 新增数据表 4 张（`zhang_session`、`zhang_prepared_check`、`zhang_drill_record`、`zhang_weight`），修改 1 张（`zhang_guide` 增加正文列并补数据）
- 后端新增约 20 个 `/api/` 接口（内容列表/详情/搜索/分页、注册登录、指数、AI、后台 CRUD、统计），统一 `{ code, msg, data }`
- 接入 SiliconFlow LLM（`deepseek-ai/DeepSeek-V4-Flash`），密钥仅存 `backend/.env`
- 实现可解释的加权「安立方指数」算法（0–100）与后台 ECharts 仪表盘
- 后台 3 实体（科普、资讯、用户）增删改查 + 搜索 + 分页 + 鉴权拦截
- 补记录：`zhang_interface.md`、`zhang_database.md`、`zhangyuanyuan_prompt.md`（提示词累计 ≥10 条）

**BREAKING**：`zhang_guide` 增加 `zhang_content` 列；首页导航卡片与页脚会改版（新增登录/我的入口）。

## Impact

- Affected specs：页面结构、数据与接口、鉴权、算法、AI 调用、后台管理、开发记录
- Affected code：
  - `frontend/`：`index.html`、新增 `list.html`、`detail.html`、`news_detail.html`、`login.html`、`register.html`、`profile.html`、`preparedness.html`、`admin/*.html`；`css/`、`js/`、`js/echarts.min.js`（本地）
  - `backend/`：`app.js`、`controllers/`、`routes/`、`models/`、`middlewares/`、`.env`（新增 `AI_API_KEY`）
  - 记录：`backend/zhang_interface.md`、`backend/zhang_database.md`、`zhangyuanyuan_prompt.md`

## 页面清单（PC 端，定宽 1200–1440，不做移动端适配）

| # | 文件 | 名称 | 层级 | 主要功能 |
| --- | --- | --- | --- | --- |
| 1 | `index.html` | 首页 | 一级 | Canvas 粒子背景、轮播、推荐科普、安立方指数入口、AI 参谋入口 |
| 2 | `list.html` | 科普列表 | 二级 | 分类筛选、关键词搜索、分页、卡片网格 |
| 3 | `detail.html` | 科普详情 | 三级 | `?id=` 取参、正文、相关推荐、收藏（localStorage） |
| 4 | `news.html` | 资讯列表（已有） | 二级 | 关键词搜索、分页（改造） |
| 5 | `news_detail.html` | 资讯详情 | 三级 | `?id=` 取参、正文、相关推荐 |
| 6 | `gallery.html` | 图文列表（已有） | 二级 | 图文卡片 |
| 7 | `login.html` | 登录 | — | 表单校验、图形验证码（Canvas）、token 保持、`?redirect=` 回跳 |
| 8 | `register.html` | 注册 | — | 正则校验、密码强度、注册接口 |
| 9 | `profile.html` | 我的 | — | 用户信息、安立方指数环 + 维度明细、收藏列表、**管理端首页入口** |
| 10 | `preparedness.html` | 应急准备 | — | AI 物资参谋生成清单、物资勾选保存、防灾小测验 |
| — | `admin/index.html` | 后台仪表盘 | — | ECharts 图表、统计卡片、侧边导航 |
| — | `admin/news.html` | 资讯管理 | — | 列表/搜索/分页/新增/编辑/删除 |
| — | `admin/guide.html` | 科普管理 | — | 同上 |
| — | `admin/user.html` | 用户管理 | — | 同上 |

## 数据模型

- **既有（复用）**
  - `zhang_news`（16 条）：id、title、category、source、summary、content、publish_time、view_count
  - `zhang_gallery`（8 条）：id、title、desc、image、category、sort
  - `zhang_guide`（12 条）：id、title、category、summary、image、publish_time、view_count → **新增 `zhang_content` TEXT，并把 12 条正文补齐**
  - `zhang_user`（8 条）：id、username、password、nickname、phone、role、status、create_time、last_login → 密码改为 bcrypt 存储，`role` 区分 `user` / `admin`
- **新增（每表 ≥8 条测试数据）**
  - `zhang_session`：token、user_id、expire_time、create_time
  - `zhang_prepared_check`：id、user_id、item_key（water/food/kit/flashlight）、checked、update_time
  - `zhang_drill_record`：id、user_id、score、total、create_time
  - `zhang_weight`：id、key、name、weight、desc（5 个启用维度 + 3 条扩展维度占位）

## 接口清单（统一 `{ code, msg, data }`，code=0 成功）

| 分组 | 方法 + 路径 | 说明 |
| --- | --- | --- |
| 科普 | `GET /api/guide/list?page&size&category` | 分页列表，返回 `total` + `list` |
| 科普 | `GET /api/guide/detail?id=` | 详情（浏览量 +1） |
| 科普 | `GET /api/guide/search?kw&page` | 关键词搜索 + 分页 |
| 资讯 | `GET /api/news/list?page&size` | 分页列表（改造现有） |
| 资讯 | `GET /api/news/detail?id=` | 详情 |
| 资讯 | `GET /api/news/search?kw&page` | 搜索 |
| 图文 | `GET /api/gallery/list?category=` | 现有接口，追加分类过滤 |
| 用户 | `POST /api/user/register` | 用户名唯一、bcrypt 入库 |
| 用户 | `POST /api/user/login` | 返回 token + 用户信息 |
| 用户 | `GET /api/user/info` | 携带 token 取当前用户 |
| 用户 | `POST /api/user/logout` | 注销 token |
| 指数 | `GET /api/user/preparedness` | 返回总分 + 5 维度明细 + 短板建议 |
| 指数 | `POST /api/user/preparedness` | 保存物资勾选 |
| 指数 | `POST /api/user/drill` | 提交小测验得分 |
| AI | `POST /api/ai/checklist` | 调 LLM 生成物资清单 |
| 后台 | `GET /api/admin/news?page&size&kw` + `POST` / `PUT /:id` / `DELETE /:id` | 需 token + admin 角色 |
| 后台 | `GET /api/admin/guide?page&size&kw` + `POST` / `PUT /:id` / `DELETE /:id` | 同上 |
| 后台 | `GET /api/admin/user?page&size&kw` + `PUT /:id` / `DELETE /:id` | 同上 |
| 后台 | `GET /api/admin/stat/overview` | 仪表盘数据（各分类数量、指数分布） |
| 基础 | `GET /api/site/info`、`POST /api/db/test` | 已有，保留 |

## ADDED Requirements

### Requirement: 前台页面完整性
系统 SHALL 提供不少于 8 个结构完整（页头/主体/页脚）的前台页面，`viewport` 正确，全部使用本地 CSS/JS/图片/字体，无 CDN。

#### Scenario: 页面清单可达
- **WHEN** 访问 `http://localhost:9526/`
- **THEN** 首页导航可进入列表、详情、登录、注册、我的、图文、资讯与应急准备页，且均为 200

### Requirement: 列表—详情数据驱动
系统 SHALL 使列表页数据来自分页接口，详情页通过 `?id=` 调用详情接口，详情正文多于列表摘要。

#### Scenario: 详情 URL 传参
- **WHEN** 在 `list.html` 点击某卡片进入 `detail.html?id=5`
- **THEN** 页面用 `URLSearchParams` 取 id，请求 `/api/guide/detail?id=5` 并渲染正文、时间、浏览量、相关推荐

#### Scenario: 搜索与分页
- **WHEN** 在列表页输入关键词并回车
- **THEN** 以 `kw` 请求搜索接口，结果更新且分页重置到第 1 页

### Requirement: 登录注册与鉴权
系统 SHALL 提供登录/注册页与接口，密码以 bcrypt 存储，登录返回 token 存 `localStorage`，刷新后保持；至少实现密码加密与 Canvas 图形验证码两项高阶功能。

#### Scenario: 未登录访问后台
- **WHEN** 未携带 token 请求 `/api/admin/news`
- **THEN** 返回 `code: 401`，后台页面跳转 `login.html?redirect=admin/index.html`

#### Scenario: 登录保持
- **WHEN** 登录后刷新 `profile.html`
- **THEN** 携带 token 请求 `/api/user/info` 成功，页面仍显示用户信息

### Requirement: 安立方指数算法
系统 SHALL 按加权维度计算 0–100 可解释指数，并在「我的」页面展示总分与各维度明细及短板建议。

维度与规则：物资储备 30（水/食/急救包/手电各 7.5）、知识掌握 25（测验正确率×25）、路线熟悉 20（标记 20 / 仅浏览 8）、演练参与 15（完成 1 次得 15）、信息更新 10（近 30 天登录且看过预警）。

#### Scenario: 指数计算
- **WHEN** 用户勾选全部 4 项物资、测验 3/3、标记路线、完成 1 次演练并近 30 天登录
- **THEN** `GET /api/user/preparedness` 返回 `score: 100` 且各维度满分，`suggest` 为空

### Requirement: AI 物资参谋
系统 SHALL 通过后端代理调用 SiliconFlow `deepseek-ai/DeepSeek-V4-Flash`，根据家庭人数、成员构成、所在地区灾种生成结构化物资清单；密钥只存 `backend/.env`，不出现于前端与文档。

#### Scenario: 生成清单
- **WHEN** 用户在 `preparedness.html` 选择「3 人 / 含老人 / 台风」并点击生成
- **THEN** 前端展示加载动效，`POST /api/ai/checklist` 返回 `[{category,item,reason}]` 卡片列表，可一键勾选为我的准备

#### Scenario: 模型不可用
- **WHEN** LLM 请求超时或报错
- **THEN** 接口返回 `code: 0` 的本地规则清单并在 `msg` 标注「已降级」，页面仍可演示

### Requirement: 后台管理与仪表盘
系统 SHALL 提供后台登录拦截与 3 个实体（科普、资讯、用户）的列表、搜索、分页、新增、编辑、删除，并提供统计接口驱动的 ECharts 仪表盘。

#### Scenario: 仪表盘真实数据
- **WHEN** 管理员进入 `admin/index.html`
- **THEN** 图表数据来自 `/api/admin/stat/overview`（各分类数量、指数区间分布），非写死

#### Scenario: 我的页面进入后台
- **WHEN** 管理员用户在 `profile.html` 点击「管理端首页」
- **THEN** 新窗口打开 `admin/index.html`，未登录时跳登录页

### Requirement: 开发记录与规范
系统 SHALL 持续追加三份记录文件，提示词 ≥10 条；数据库文档可重建库并含每表 ≥8 条测试数据；接口文档含请求与响应示例；所有文件头含姓名/学号/时间；类名/变量/函数/表名以 `zhang_` 开头。

#### Scenario: 重建数据库
- **WHEN** 在空 MySQL 中依次执行 `zhang_database.md` 的 SQL
- **THEN** 得到与开发库一致的表结构与测试数据

## 关键实现决策

1. **鉴权**：登录生成随机 token 存 `zhang_session`（7 天有效），请求头 `Authorization: Bearer <token>`；中间件 `zhang_auth` 校验并挂载 `req.zhang_user`；后台接口追加 `zhang_admin_only`。
2. **密码**：`bcryptjs`（纯 JS，无编译依赖），盐轮 10。
3. **AI**：后端用原生 `fetch` 调 SiliconFlow `/v1/chat/completions`，超时 20s；Prompt 要求仅输出 JSON 数组；解析失败或超时走本地规则清单降级。
4. **ECharts**：下载 `echarts.min.js` 至 `frontend/js/`（本地引用，符合"允许 ECharts、禁止 CDN"）。
5. **收藏**：存 `localStorage`，不建表（满足"本地存储"JS 效果项）。
6. **演练/测验**：题目内置在 `preparedness.html` 的 JS 中，提交得分写 `zhang_drill_record`，计入指数。
7. **我的页面管理入口**：`profile.html` 内展示 `admin/index.html` 链接卡片；根据 `role` 是否显示。
8. **视觉**：沿用现有深色科技风（`#060e1a` 底 + 橙/青强调色），新增页面复用同一套 CSS 变量与卡片规范。

## 验证方式

- 接口：Apifox / PowerShell `Invoke-WebRequest` 逐条验证成功与 401 分支
- 页面：浏览器实测每页渲染、控制台无报错、无 404、无 CDN
- 数据：SQL 校验各表 ≥8 条；仪表盘数字与 `COUNT(*)` 一致
- 规范：全项目检索 `http(s)://` 确认无外链资源；`git log` 提交 ≥3 次且信息规范
