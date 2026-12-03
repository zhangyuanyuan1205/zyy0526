# Checklist

## 页面与结构（评分项 1、2、5、7）
- [ ] 前台页面 ≥8 个（index、list、detail、news、news_detail、gallery、login、register、profile、preparedness），每页含页头/主体/页脚与正确 viewport
- [ ] 首页为 `index.html`，所有新页面在首页导航中有入口（`detail` 类页面除外）
- [ ] 前后端分离，`frontend/`（css/js/images/fonts）与 `backend/`（config/controllers/routes/models/middlewares）目录清晰，无汉字文件名
- [ ] 列表页由分页接口驱动，详情页通过 `?id=` 调用详情接口，正文内容多于列表摘要
- [ ] 页面配色、间距、卡片风格与既有一致，无布局错乱

## 规范与资源（评分项 3、6）
- [ ] 类名/变量/函数/表名均以 `zhang_` 开头，风格统一
- [ ] 每个文件头含「姓名 | 学号 | 时间 | 大模型」注释
- [ ] 全项目无 CDN 外链（检索 `http://`、`https://` 仅出现在注释与接口文档示例中）
- [ ] 自定义图标（iconfont）使用 ≥3 处，图片/字体均为本地文件
- [ ] 无使用带文字截图充当页面图片

## 交互与动画（评分项 8、9）
- [ ] JS 效果 ≥6 个：轮播、tab 分类、搜索防抖、滚动监听、本地存储收藏、表单校验、图形验证码
- [ ] 动画 ≥3 处且覆盖 ≥2 种：Canvas 粒子背景、CSS transition 悬停、CSS animation 呼吸/加载

## 数据与接口（评分项 10、15）
- [ ] 接口 ≥5 个且含列表、详情、搜索，风格接近 RESTful
- [ ] 所有接口统一返回 `{ code, msg, data }`，失败码语义清晰
- [ ] 每个新表测试数据 ≥8 条，`zhang_database.md` 可独立重建数据库
- [ ] `zhang_interface.md` 每条含请求参数示例与响应 JSON 示例

## 登录注册与鉴权（评分项 11、12）
- [ ] 登录、注册页与接口可用，表单含正则校验
- [ ] 密码 bcrypt 存储，token 存 `localStorage`，刷新后登录态保持
- [ ] Canvas 图形验证码可用
- [ ] 未登录访问 `/api/admin/*` 返回 401，后台页面跳转登录页

## 后台与图表（评分项 12、13）
- [ ] 科普、资讯、用户 3 个实体均具备列表、搜索、分页、新增、编辑、删除
- [ ] 后台字段覆盖前台列表与详情的主要内容
- [ ] 仪表盘图表由 `/api/admin/stat/overview` 真实数据驱动（ECharts 本地文件）
- [ ] 图表数字与数据库 `COUNT(*)` 一致

## LLM（评分项 14）
- [ ] `POST /api/ai/checklist` 实际调用 SiliconFlow 模型并返回结构化清单
- [ ] 密钥仅存 `backend/.env`，前端与三份记录文档中均无明文密钥
- [ ] 模型异常时降级清单可用，页面仍可完成演示

## 算法与创新（评分项 18、19）
- [ ] 安立方指数按 30/25/20/15/10 权重计算，返回各维度得分与短板建议
- [ ] 指数数据来源真实（勾选表、演练表、登录时间），非写死
- [ ] AI 推荐物资 → 勾选保存 → 指数变化形成闭环
- [ ] 「我的」页面含管理端首页入口，管理员点击可进入后台

## 记录与发布（评分项 15、17）
- [ ] `zhangyuanyuan_prompt.md` 提示词 ≥10 条，含时间与模型名称
- [ ] Git 提交 ≥3 次，信息符合 Conventional Commits，粒度与功能对应
- [ ] README 含项目概况、技术架构、本地运行步骤
- [ ] 无 `node_modules`、`.env` 被提交
