# Tasks

- [x] Task 1: 数据层扩展（表结构 + 种子数据）
  - [x] SubTask 1.1: `zhang_guide` 增加 `zhang_content` TEXT 列，为 12 条记录补齐正文
  - [x] SubTask 1.2: 新建 `zhang_session`、`zhang_prepared_check`、`zhang_drill_record`、`zhang_weight` 四张表
  - [x] SubTask 1.3: 为每张新表插入 ≥8 条有业务意义的测试数据（权重表 5 个启用维度 + 3 条扩展）
  - [x] SubTask 1.4: 全部 SQL 按执行顺序追加到 `backend/zhang_database.md`

- [x] Task 2: 后端基础设施
  - [x] SubTask 2.1: 安装 `bcryptjs`，给 `zhang_user` 8 条数据写入 bcrypt 密码（统一密码 `123456` 便于演示）
  - [x] SubTask 2.2: 新增 `middlewares/zhang_auth.middleware.js`（Bearer token 校验、401 统一响应）与 `zhang_admin_only`
  - [x] SubTask 2.3: `app.js` 挂载新路由；统一 404 与异常响应为 `{ code, msg, data }`
  - [x] SubTask 2.4: 下载 `echarts.min.js` 到 `frontend/js/`（本地引用）

- [x] Task 3: 内容接口（科普 / 资讯 / 图文）
  - [x] SubTask 3.1: `GET /api/guide/list`（分页 + 分类过滤）、`/api/guide/detail`（浏览量 +1）、`/api/guide/search`
  - [x] SubTask 3.2: 改造 `GET /api/news/list` 支持分页，新增 `/api/news/detail`、`/api/news/search`
  - [x] SubTask 3.3: `/api/gallery/list` 追加 `category` 过滤
  - [x] SubTask 3.4: 接口逐个自测并把请求/响应示例追加到 `zhang_interface.md`

- [x] Task 4: 用户接口（注册 / 登录 / 信息 / 登出）
  - [x] SubTask 4.1: `POST /api/user/register`（用户名唯一、正则白名单、bcrypt 入库）
  - [x] SubTask 4.2: `POST /api/user/login`（校验密码、写 `zhang_session`、更新 `zhang_last_login`、返回 token）
  - [x] SubTask 4.3: `GET /api/user/info`、`POST /api/user/logout`

- [x] Task 5: 安立方指数与演练接口
  - [x] SubTask 5.1: `GET /api/user/preparedness`：按 `zhang_weight` 计算 5 维度得分、总分与短板建议
  - [x] SubTask 5.2: `POST /api/user/preparedness`：保存物资勾选（存在性判断 + 更新）
  - [x] SubTask 5.3: `POST /api/user/drill`：写演练记录并返回最新指数

- [x] Task 6: AI 物资参谋接口
  - [x] SubTask 6.1: `backend/.env` 增加 `AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL`（密钥不写进任何文档）
  - [x] SubTask 6.2: `POST /api/ai/checklist`：拼 Prompt → fetch SiliconFlow → 解析 JSON 数组 → 统一响应
  - [x] SubTask 6.3: 超时/解析失败降级为本地规则清单（`msg` 标注降级），保证演示可用

- [x] Task 7: 后台接口（3 实体 + 统计）
  - [x] SubTask 7.1: `GET /api/admin/news|guide|user`（分页 + 关键词搜索）
  - [x] SubTask 7.2: 新增/编辑/删除接口（`POST` / `PUT /:id` / `DELETE /:id`），全部经 `zhang_auth` + `zhang_admin_only`
  - [x] SubTask 7.3: `GET /api/admin/stat/overview`：各分类数量、用户数、平均指数、指数区间分布
  - [x] SubTask 7.4: 验证未登录/非管理员访问返回 401/403

- [x] Task 8: 前台登录 / 注册页
  - [x] SubTask 8.1: `register.html` + `zhang_register.js`：用户名/密码/手机号正则校验、错误提示、成功后跳登录
  - [x] SubTask 8.2: `login.html` + `zhang_login.js`：Canvas 图形验证码、校验、token 存 `localStorage`、支持 `?redirect=` 回跳
  - [x] SubTask 8.3: 公共脚本 `zhang_common.js`：渲染页头登录态、退出登录

- [x] Task 9: 科普列表页与详情页
  - [x] SubTask 9.1: `list.html`：分类 tab、搜索框（防抖）、分页、卡片网格
  - [x] SubTask 9.2: `detail.html`：`?id=` 取详、正文渲染、浏览量、收藏到 `localStorage`、相关推荐

- [x] Task 10: 资讯列表改造与资讯详情页
  - [x] SubTask 10.1: `news.html` 接入分页与搜索
  - [x] SubTask 10.2: `news_detail.html` 按 id 加载正文与推荐

- [x] Task 11: 应急准备页（AI 物资参谋 + 物资勾选 + 小测验）
  - [x] SubTask 11.1: 条件表单（人数 / 成员 / 灾种）+ 加载动效 + 调用 `/api/ai/checklist` 渲染卡片
  - [x] SubTask 11.2: 「一键加入我的准备」→ `POST /api/user/preparedness`
  - [x] SubTask 11.3: 3 题防灾小测验，提交 `/api/user/drill` 并提示得分

- [x] Task 12: 我的（个人中心）页
  - [x] SubTask 12.1: 用户信息卡 + 指数环形进度 + 5 维度明细与短板建议
  - [x] SubTask 12.2: 收藏列表（读 `localStorage`）+ 退出登录
  - [x] SubTask 12.3: **管理端首页入口卡片**（`admin/index.html`，按角色显示）

- [x] Task 13: 首页改版
  - [x] SubTask 13.1: 保留 Canvas 背景，增加轮播、推荐科普（接口数据）、指数入口、AI 参谋入口
  - [x] SubTask 13.2: 导航补登录/注册/我的入口，页脚展示登录态

- [x] Task 14: 后台页面
  - [x] SubTask 14.1: `admin/index.html`：登录拦截、统计卡片、ECharts 图表（分类数量 + 指数分布）
  - [x] SubTask 14.2: `admin/news.html`、`admin/guide.html`、`admin/user.html`：表格 + 搜索 + 分页 + 新增/编辑弹窗 + 删除确认
  - [x] SubTask 14.3: 统一 `zhang_admin.js`：401 跳登录、请求封装、提示组件

- [x] Task 15: 验证与记录
  - [x] SubTask 15.1: 全流程回归：8+ 页面、全部接口、401 分支、仪表盘数据一致性
  - [x] SubTask 15.2: 检索确认无 CDN 外链、无汉字文件名、`node_modules` 未入库
  - [x] SubTask 15.3: 补齐 `zhang_interface.md` / `zhang_database.md` / `zhangyuanyuan_prompt.md`（≥10 条）
  - [x] SubTask 15.4: 按功能粒度 `git commit`（≥3 次，Conventional Commits）

# Task Dependencies

- Task 2 依赖 Task 1
- Task 3、4、5、6、7 依赖 Task 2（可并行）
- Task 8 依赖 Task 4
- Task 9、10 依赖 Task 3
- Task 11 依赖 Task 5、Task 6
- Task 12 依赖 Task 4、Task 5
- Task 13 依赖 Task 3
- Task 14 依赖 Task 7
- Task 15 依赖全部
