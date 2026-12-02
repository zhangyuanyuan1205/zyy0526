<!--
 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
-->

# 安立方 · 应急防灾科普交互页面

- **学号**：24001010526
- **姓名**：张圆圆
- **班级**：计算机 24005 班
- **项目类别**：自选

面向大众的应急防灾科普交互站点，用可视化与交互页面讲解灾害预警、避险常识与自救互救流程。

## 技术栈

| 层 | 说明 |
| --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript，仅 `canvas` 手写动画，无第三方库与 CDN（`supabase`、`echarts` 除外） |
| 后端 | Node.js + Express，RESTful + MVC，接口统一 `/api/` 前缀，端口固定 `9526` |
| 数据库 | MySQL（连接信息见 `backend/.env`，不入库） |

## 目录结构

```text
.
├─ AGENTS.md                  # 项目开发规范
├─ README.md
├─ zhangyuanyuan_prompt.md    # 提示词记录（追加写入）
├─ backend/
│  ├─ .env                    # 数据库凭据（已 gitignore）
│  ├─ app.js                  # Express 应用装配（跨域、/api 路由、静态托管）
│  ├─ server.js               # 入口，监听 9526
│  ├─ config/                 # 数据库连接池
│  ├─ controllers/            # 控制器
│  ├─ routes/                 # 路由
│  ├─ models/                 # 数据模型
│  ├─ zhang_interface.md      # 接口记录（追加写入）
│  └─ zhang_database.md       # 建库建表 SQL 记录（追加写入）
└─ frontend/
   ├─ index.html              # 首页（导航 + Canvas 背景动画）
   ├─ css/                    # 样式
   ├─ js/                     # 脚本
   ├─ fonts/                  # iconfont 图标
   └─ images/                 # 图片
```

## 本地运行

```bash
cd backend
npm i            # 依赖安装优先 cnpm i，失败再 npm i
npm start        # 启动服务
```

浏览器访问 <http://localhost:9526>（前端由后端 `express.static` 托管）。

`backend/.env` 需包含以下变量（凭据不在仓库中保存）：

```text
DB_HOST=localhost
DB_USER=<数据库用户名>
DB_PASSWORD=<数据库密码>
DB_NAME=<数据库名>
```

## 开发约定

详见 [AGENTS.md](AGENTS.md)：所有 CSS 类名、JS 变量/函数名、数据库表名以 `zhang_` 开头；接口统一返回 `{ code, msg, data }`；每次接口与数据库变更分别追加记录到 `backend/zhang_interface.md`、`backend/zhang_database.md`。
