<!--
 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-->

# 安立方 · 应急防灾科普交互页面

- **学号**：24001010526
- **姓名**：张圆圆
- **班级**：计算机 24005 班
- **项目类别**：自选

面向大众的 PC 端应急防灾科普交互站点：用科普文章、图文卡片、AI 物资参谋与可解释的「安立方指数」，把家庭应急准备拆解成可以每天完成的小事，并提供完整的后台内容管理与数据仪表盘。

## 技术栈

| 层 | 说明 |
| --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript；Canvas 粒子背景、Canvas 图形验证码、localStorage 收藏；仅本地引入 iconfont 与 `echarts.min.js`，无任何 CDN 外链 |
| 后端 | Node.js + Express（RESTful + MVC：routes / controllers / models / middlewares），接口统一 `/api/` 前缀，端口固定 `9526`，`express.static` 托管 `frontend/`，全量 CORS |
| 数据库 | MySQL 8（连接信息仅存 `backend/.env`，已 gitignore） |
| 鉴权 | bcryptjs 密码哈希 + `zhang_session` 令牌（Bearer，7 天有效）+ 管理员角色校验 |
| 大模型 | 硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，后端代理调用，超时或异常自动降级为本地规则清单 |

## 页面清单

| 文件 | 说明 |
| --- | --- |
| `frontend/index.html` | 首页：Canvas 粒子、轮播、推荐科普、指数与 AI 入口、页面导航 |
| `frontend/list.html` | 科普列表：分类筛选、关键词搜索、分页 |
| `frontend/detail.html` | 科普详情：`?id=` 取参、正文分段、收藏、相关推荐 |
| `frontend/news.html` | 资讯列表：搜索、分页 |
| `frontend/news_detail.html` | 资讯详情：正文、来源、相关推荐 |
| `frontend/gallery.html` | 应急科普图文卡片 |
| `frontend/login.html` | 登录：Canvas 验证码、登录态保持、`?redirect=` 回跳 |
| `frontend/register.html` | 注册：用户名 / 手机号正则校验、密码强度提示 |
| `frontend/preparedness.html` | 应急准备：AI 物资参谋、物资勾选、路线与预警、防灾小测验 |
| `frontend/profile.html` | 我的：用户信息、安立方指数环、五维明细、收藏、**管理端首页入口** |
| `frontend/admin/index.html` | 后台仪表盘：ECharts 分类饼图与指数分布柱状图 |
| `frontend/admin/news.html` | 资讯管理：列表 / 搜索 / 分页 / 新增 / 编辑 / 删除 |
| `frontend/admin/guide.html` | 科普管理：同上 |
| `frontend/admin/user.html` | 用户管理：同上（不能删除当前登录管理员） |

## 目录结构

```text
.
├─ AGENTS.md                  # 项目开发规范
├─ README.md
├─ zhangyuanyuan_prompt.md    # 提示词记录（追加写入）
├─ start.bat                  # 一键启动后端
├─ backend/
│  ├─ .env                    # 数据库与大模型密钥（已 gitignore）
│  ├─ app.js                  # Express 装配（CORS、/api 路由、静态托管、统一异常）
│  ├─ server.js               # 入口，监听 9526
│  ├─ config/                 # MySQL 连接池
│  ├─ middlewares/            # 登录态与管理员权限校验
│  ├─ controllers/            # 站点、数据库、资讯、图文、科普、用户、指数、AI、后台
│  ├─ routes/                 # 对应路由
│  ├─ models/                 # 数据模型
│  ├─ utils/                  # 日期与分页工具
│  ├─ zhang_interface.md      # 接口记录（追加写入）
│  └─ zhang_database.md       # 建库建表与测试数据 SQL（追加写入，可独立重建）
└─ frontend/
   ├─ *.html                  # 前台页面
   ├─ admin/                  # 后台页面
   ├─ css/                    # 公共样式 + 各页样式
   ├─ js/                     # 公共脚本 + 各页脚本 + echarts.min.js（本地）
   ├─ fonts/                  # 本地 iconfont
   └─ images/                 # 本地实拍图片与备用 SVG
```

## 本地运行

```bash
cd backend
npm i            # 依赖安装优先 cnpm i，失败再 npm i
npm start        # 启动服务（等价于 node server.js）
```

浏览器访问 <http://localhost:9526>。也可在项目根目录双击 `start.bat`。

`backend/.env` 需包含以下变量（凭据不在仓库中保存）：

```text
DB_HOST=localhost
DB_USER=<数据库用户名>
DB_PASSWORD=<数据库密码>
DB_NAME=zhang_anlifang

# 可选：不配置时 AI 物资参谋自动降级为本地规则清单
AI_API_KEY=<硅基流动 API Key>
AI_BASE_URL=https://api.siliconflow.cn
AI_MODEL=deepseek-ai/DeepSeek-V4-Flash
```

数据库可用 `backend/zhang_database.md` 中按顺序记录的 SQL 完整重建。

## 演示账号

| 用户名 | 密码 | 角色 |
| --- | --- | --- |
| `zhang_admin` | `123456` | 管理员（可进入管理端） |
| `zhang_editor` | `123456` | 编辑（非管理员，后台接口返回 403） |
| `zhang_rescuer` 等 | `123456` | 普通用户 |

## 安立方指数

`物资储备 30 + 知识掌握 25 + 路线熟悉 20 + 演练参与 15 + 信息更新 10 = 100`

- 物资储备：饮用水、食品、急救包、手电各 7.5 分
- 知识掌握：最近一次防灾小测验正确率 × 25
- 路线熟悉：已标记疏散路线 20 分，仅浏览 8 分
- 演练参与：完成至少一次演练得 15 分
- 信息更新：近 30 天登录且查看过预警得 10 分

权重存放在 `zhang_weight` 表，接口返回五维明细与短板建议。

## 开发约定

详见 [AGENTS.md](AGENTS.md)：所有 CSS 类名、JS 变量/函数名、数据库表名以 `zhang_` 开头；接口统一返回 `{ code, msg, data }`；每次接口与数据库变更分别追加记录到 `backend/zhang_interface.md`、`backend/zhang_database.md`。
