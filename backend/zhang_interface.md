<!--
 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
-->

# 接口记录 zhang_interface.md（追加写入，禁止覆盖）

所有接口统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code = 0` 成功，非 0 失败。

---

## 1. 获取项目信息

- 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间
- `/api/site/info` | `GET` | 无参数；示例：`GET http://localhost:9526/api/site/info` | `{ code, msg, data }`，见下方示例 | 2026-12-02 08:40

请求示例：

```http
GET http://localhost:9526/api/site/info
```

响应示例：

```json
{
  "code": 0,
  "msg": "获取项目信息成功",
  "data": {
    "projectName": "安立方 · 应急防灾科普交互页面",
    "category": "自选",
    "studentName": "张圆圆",
    "studentId": "24001010526",
    "port": 9526
  }
}
```

---

## 2. 服务健康检查

- 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间
- `/api/health` | `GET` | 无参数；示例：`GET http://localhost:9526/api/health` | `{ code, msg, data }`，见下方示例 | 2026-12-02 08:40

请求示例：

```http
GET http://localhost:9526/api/health
```

响应示例（数据库已连接）：

```json
{
  "code": 0,
  "msg": "服务与数据库均正常",
  "data": { "server": "ok", "database": "connected" }
}
```

响应示例（服务正常但数据库未连接，仍返回 code=0，仅提示信息变化）：

```json
{
  "code": 0,
  "msg": "服务正常，数据库暂未连接",
  "data": { "server": "ok", "database": "disconnected" }
}
```

---

## 3. 测试数据库连接

- 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间
- `/api/db/test` | `POST` | `Content-Type: application/json`，body：`{ "user": "root", "password": "123456" }` | `{ code, msg, data }`，见下方示例 | 2026-12-02 09:30

请求示例：

```http
POST http://localhost:9526/api/db/test
Content-Type: application/json

{ "user": "root", "password": "123456" }
```

说明：`user`、`password` 为必填；主机与数据库名取自 `backend/.env`（`DB_HOST`、`DB_NAME`），不由前端传入。

响应示例（连接成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "host": "localhost",
    "user": "root",
    "version": "8.0.43",
    "databaseCount": 14,
    "projectDatabase": "zhang_anlifang",
    "projectDatabaseExists": true
  }
}
```

响应示例（账号密码错误，code 取 MySQL 错误码 1045）：

```json
{
  "code": 1045,
  "msg": "连接失败：用户名或密码错误，无法通过 MySQL 身份验证",
  "data": { "errorCode": "ER_ACCESS_DENIED_ERROR" }
}
```

响应示例（参数为空，code=1001）：

```json
{
  "code": 1001,
  "msg": "用户名和密码不能为空",
  "data": null
}
```

其他失败码：MySQL 服务未启动返回 `ECONNREFUSED`，连接超时返回 `ETIMEDOUT`，主机无法解析返回 `ENOTFOUND`（`code` 取 MySQL 的 errno 或 1002）。

---

## 4. 获取科技新闻列表

- 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间
- `/api/news` | `GET` | 无参数；示例：`GET http://localhost:9526/api/news` | `{ code, msg, data }`，`data = { total, list[] }`，见下方示例 | 2026-12-02 10:20

请求示例：

```http
GET http://localhost:9526/api/news
```

数据来源：MySQL 表 `zhang_news`，按 `zhang_publish_time` 倒序返回全部记录。

响应示例（成功，共 16 条，此处截取 2 条）：

```json
{
  "code": 0,
  "msg": "获取新闻列表成功",
  "data": {
    "total": 16,
    "list": [
      {
        "id": 16,
        "title": "消防机器人参与化工园区灭火演练",
        "summary": "耐高温消防机器人替代人员进入高危区域灭火。",
        "category": "消防救援",
        "source": "中国消防",
        "views": 1327,
        "publishTime": "2026-11-15 11:25"
      },
      {
        "id": 11,
        "title": "城市地震预警终端进入社区，预警信息 3 秒直达居民手机",
        "summary": "社区布设地震预警终端，联动应急广播与手机推送。",
        "category": "地震预警",
        "source": "中国地震局",
        "views": 864,
        "publishTime": "2026-11-12 08:20"
      }
    ]
  }
}
```

响应示例（查询失败，code=5001）：

```json
{
  "code": 5001,
  "msg": "获取新闻列表失败：<数据库错误信息>",
  "data": null
}
```

---

## 5. 获取图文列表

- 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间
- `/api/gallery` | `GET` | 无参数；示例：`GET http://localhost:9526/api/gallery` | `{ code, msg, data }`，`data = { total, list[] }`，见下方示例 | 2026-12-02 10:55

请求示例：

```http
GET http://localhost:9526/api/gallery
```

数据来源：MySQL 表 `zhang_gallery`，按 `zhang_sort` 升序返回；`image` 为相对路径，前端拼接为 `<origin>/images/xxx.svg` 访问。

响应示例（成功，共 8 条，此处截取 2 条）：

```json
{
  "code": 0,
  "msg": "获取图文列表成功",
  "data": {
    "total": 8,
    "list": [
      {
        "id": 1,
        "title": "地震避险三步法：伏地、遮挡、手抓牢",
        "desc": "强震来临时就近躲避，蹲伏在结实桌下，护住头颈并抓牢桌腿，远离玻璃窗与外墙。",
        "image": "images/zhang_gallery_01.svg",
        "category": "地震避险"
      },
      {
        "id": 2,
        "title": "火灾逃生：低姿捂鼻，不乘电梯",
        "desc": "用湿毛巾捂住口鼻贴地前行，沿疏散指示走楼梯撤离，切勿返回取物或乘坐电梯。",
        "image": "images/zhang_gallery_02.svg",
        "category": "火灾逃生"
      }
    ]
  }
}
```

响应示例（查询失败，code=5002）：

```json
{
  "code": 5002,
  "msg": "获取图文列表失败：<数据库错误信息>",
  "data": null
}
```

---

## 6. 获取科普列表（分页 + 分类）

- 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间
- `/api/guide/list` | `GET` | `page`、`size`、`category` 均可选；示例：`GET /api/guide/list?page=1&size=6&category=地震避险` | `data = { total, page, size, pages, category, kw, list[] }` | 2026-12-03 10:30

```json
{
  "code": 0,
  "msg": "获取科普列表成功",
  "data": {
    "total": 12,
    "page": 1,
    "size": 6,
    "pages": 2,
    "category": "地震避险",
    "kw": "",
    "list": [
      {
        "id": 11,
        "title": "地震被困废墟如何保存体力等待救援",
        "category": "地震避险",
        "summary": "保持冷静、减少消耗、有节奏地发出求救信号，是延长生存时间的关键。",
        "image": "images/earthquake_duck_and_cover.jpg",
        "views": 1128,
        "publishTime": "2026-11-11 09:40"
      }
    ]
  }
}
```

## 7. 获取科普详情（浏览量 +1）

- `/api/guide/detail` | `GET` | `id` 必填；示例：`GET /api/guide/detail?id=1` | `data = { id,title,category,summary,content,image,views,publishTime,related[] }` | 2026-12-03 10:30

```json
{
  "code": 0,
  "msg": "获取科普详情成功",
  "data": {
    "id": 1,
    "title": "地震来了怎么办：室内避险三步法",
    "category": "地震避险",
    "summary": "趴下、掩护、稳住，三步记住黄金十二秒的自救动作。",
    "content": "地震发生的瞬间……（正文，含 \n 分段）",
    "image": "images/earthquake_duck_and_cover.jpg",
    "views": 1893,
    "publishTime": "2026-11-09 10:20",
    "related": [
      { "id": 11, "title": "地震被困废墟如何保存体力等待救援", "category": "地震避险", "image": "images/earthquake_duck_and_cover.jpg", "publishTime": "2026-11-11 09:40" }
    ]
  }
}
```

失败：`code=4001` 参数不合法、`code=4004` 文章不存在、`code=5003` 查询异常。

## 8. 搜索科普

- `/api/guide/search` | `GET` | `kw`、`page`、`size`；示例：`GET /api/guide/search?kw=地震&page=1&size=6` | 同科普列表，`data.kw` 回显关键词 | 2026-12-03 10:30

```json
{ "code": 0, "msg": "搜索科普文章成功", "data": { "total": 4, "page": 1, "size": 6, "pages": 1, "kw": "地震", "list": [] } }
```

## 9. 获取科普分类

- `/api/guide/categories` | `GET` | 无参数 | `data = { list: [{ category, count }] }` | 2026-12-03 10:30

```json
{ "code": 0, "msg": "获取科普分类成功", "data": { "list": [{ "category": "急救技能", "count": 2 }, { "category": "地震避险", "count": 2 }] } }
```

## 10. 获取资讯分页列表（改造）

- `/api/news/list` | `GET` | `page`、`size` 可选；示例：`GET /api/news/list?page=1&size=6` | `data = { total,page,size,pages,kw,list[] }` | 2026-12-03 10:35

```json
{
  "code": 0,
  "msg": "获取新闻列表成功",
  "data": {
    "total": 16,
    "page": 1,
    "size": 6,
    "pages": 3,
    "kw": "",
    "list": [
      { "id": 16, "title": "消防机器人参与化工园区灭火演练", "summary": "耐高温消防机器人替代人员进入高危区域灭火。", "category": "消防救援", "source": "中国消防", "views": 1327, "publishTime": "2026-11-15 11:25" }
    ]
  }
}
```

说明：`GET /api/news` 保留兼容，返回全部资讯；`GET /api/news/search?kw=&page=&size=` 为关键词分页搜索，返回结构同上。

## 11. 获取资讯详情

- `/api/news/detail` | `GET` | `id` 必填；示例：`GET /api/news/detail?id=1` | `data = { id,title,category,source,summary,content,views,publishTime,related[] }`，浏览量 +1 | 2026-12-03 10:35

```json
{
  "code": 0,
  "msg": "获取新闻详情成功",
  "data": {
    "id": 1,
    "title": "国家地震预警工程建成：秒级预警覆盖重点区域",
    "category": "地震预警",
    "source": "中国地震局",
    "summary": "……",
    "content": "……",
    "views": 1001,
    "publishTime": "2026-11-15 10:20",
    "related": [{ "id": 11, "title": "……", "category": "地震预警", "source": "……", "publishTime": "2026-11-12 08:20" }]
  }
}
```

## 12. 图文列表分类过滤（改造）

- `/api/gallery/list` | `GET` | `category` 可选；示例：`GET /api/gallery/list?category=地震避险` | 同 `/api/gallery`，`data = { total, list[] }` | 2026-12-03 10:35
- `/api/gallery/categories` | `GET` | 无参数 | `data = { list: [{ category, count }] }` | 2026-12-03 10:35

```json
{ "code": 0, "msg": "获取图文分类成功", "data": { "list": [{ "category": "地震避险", "count": 1 }, { "category": "火灾逃生", "count": 1 }] } }
```

## 13. 用户注册

- `/api/user/register` | `POST` | JSON：`{ "username": "zhang_demo01", "password": "demo123456", "nickname": "演示用户", "phone": "13900001111" }` | `data = { id, username }` | 2026-12-03 10:50

```json
{
  "code": 0,
  "msg": "注册成功，请登录",
  "data": { "id": 9, "username": "zhang_demo01" }
}
```

校验：用户名 `^[A-Za-z][A-Za-z0-9_]{3,19}$`；密码 6-20 位且不含空格；手机号 `^1[3-9]\d{9}$`；用户名重复返回 `code=4009`；参数不合法返回 `code=4001`；密码使用 bcrypt（盐轮 10）入库。

## 14. 用户登录

- `/api/user/login` | `POST` | JSON：`{ "username": "zhang_admin", "password": "123456" }` | `data = { token, tokenType, expireDays, user }` | 2026-12-03 10:50

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "938bafca42896e669da0a8bb837e36f53d341049eb874bbb",
    "tokenType": "Bearer",
    "expireDays": 7,
    "user": { "id": 1, "username": "zhang_admin", "nickname": "张圆圆", "phone": "13800138001", "role": "admin" }
  }
}
```

失败：`code=4002` 用户名或密码错误；`code=4003` 账号已被禁用。令牌写入 `zhang_session`，有效期 7 天，同时更新 `zhang_last_login`。

## 15. 获取当前用户

- `/api/user/info` | `GET` | 请求头 `Authorization: Bearer <token>` | `data = { id,username,nickname,phone,role,status,createTime,lastLogin }` | 2026-12-03 10:50

```json
{
  "code": 0,
  "msg": "获取当前用户成功",
  "data": { "id": 1, "username": "zhang_admin", "nickname": "张圆圆", "phone": "13800138001", "role": "admin", "status": 1, "createTime": "2026-09-01 09:00", "lastLogin": "2026-12-03 16:50" }
}
```

## 16. 退出登录

- `/api/user/logout` | `POST` | 请求头 `Authorization: Bearer <token>` | `data = null` | 2026-12-03 10:50

```json
{ "code": 0, "msg": "已退出登录", "data": null }
```

## 17. 获取安立方指数

- `/api/user/preparedness` | `GET` | 请求头 `Authorization: Bearer <token>` | `data = { score,level,details[],suggest[],checks{},drill,drillCount,lastLogin }` | 2026-12-03 11:00

```json
{
  "code": 0,
  "msg": "获取安立方指数成功",
  "data": {
    "userId": 1,
    "score": 100,
    "level": "优秀",
    "details": [
      { "key": "material", "name": "物资储备", "score": 30, "max": 30, "desc": "饮用水、食品、急救包、手电四项基础物资", "percent": 100 },
      { "key": "knowledge", "name": "知识掌握", "score": 25, "max": 25, "desc": "最近一次防灾小测验的正确率", "percent": 100 },
      { "key": "route", "name": "路线熟悉", "score": 20, "max": 20, "desc": "是否标记过家庭疏散路线", "percent": 100 },
      { "key": "drill", "name": "演练参与", "score": 15, "max": 15, "desc": "是否完成过至少一次防灾演练", "percent": 100 },
      { "key": "info", "name": "信息更新", "score": 10, "max": 10, "desc": "近 30 天登录且查看过预警信息", "percent": 100 }
    ],
    "suggest": [],
    "checks": { "water": true, "food": true, "kit": true, "flashlight": true, "routeMarked": true, "routeViewed": false, "alertRead": true },
    "drill": { "score": 3, "total": 3, "time": "2026-12-02 20:30" },
    "drillCount": 1,
    "lastLogin": "2026-12-03 16:50"
  }
}
```

算法：`物资储备 30（四项各 7.5）+ 知识掌握 25（最近测验正确率×25）+ 路线熟悉 20（标记 20 / 仅浏览 8）+ 演练参与 15（完成≥1 次）+ 信息更新 10（近 30 天登录且看过预警）`，权重取自 `zhang_weight` 中启用的 5 个维度。

## 18. 保存应急准备勾选

- `/api/user/preparedness` | `POST` | 方式一：`{ "items": { "water": true, "food": true, "kit": false, "flashlight": true } }`；方式二：`{ "itemKey": "route_marked", "checked": true }` | 返回最新指数，结构同上 | 2026-12-03 11:00

允许的 `itemKey`：`water`、`food`、`kit`、`flashlight`、`route_marked`、`route_viewed`、`alert_read`。

```json
{ "code": 0, "msg": "准备状态已保存", "data": { "score": 92.5, "level": "优秀" } }
```

## 19. 提交防灾小测验

- `/api/user/drill` | `POST` | JSON：`{ "score": 3, "total": 3 }` | `data = { recordId, score, total, preparedness }` | 2026-12-03 11:00

```json
{
  "code": 0,
  "msg": "演练记录已保存，本次得分 3/3",
  "data": { "recordId": 11, "score": 3, "total": 3, "preparedness": { "score": 100, "level": "优秀" } }
}
```

失败：`code=4001` 得分参数不合法（要求 `0 ≤ score ≤ total`）。

## 20. AI 物资清单

- `/api/ai/checklist` | `POST` | 请求头需登录；JSON：`{ "people": 3, "members": ["老人"], "disaster": "台风" }` | `data = { source, model, people, members, disaster, list[] }` | 2026-12-03 11:20

```json
{
  "code": 0,
  "msg": "AI 物资清单生成成功",
  "data": {
    "source": "llm",
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "people": 3,
    "members": ["老人"],
    "disaster": "台风",
    "list": [{ "category": "饮用水", "item": "瓶装饮用水 9 升/天 × 3 天", "reason": "每人每天约需 3 升饮用水" }]
  }
}
```

降级示例（未配置 `AI_API_KEY`、模型超时或解析失败时仍返回 `code=0`）：

```json
{
  "code": 0,
  "msg": "AI 服务暂不可用，已降级为本地规则清单（未配置 AI_API_KEY）",
  "data": { "source": "fallback", "model": "本地规则清单", "list": [{ "category": "饮用水", "item": "瓶装饮用水 9 升/天 × 3 天", "reason": "每人按 3 升/天准备" }] }
}
```

密钥只保存在 `backend/.env` 的 `AI_API_KEY`，文档与前端不出现明文。

## 21. 后台资讯管理

| 接口路径 | HTTP 方法 | 请求参数（示例） | 响应格式 | 修改时间 |
| --- | --- | --- | --- | --- |
| `/api/admin/news` | `GET` | `page=1&size=10&kw=地震` | `data = { total,page,size,pages,list[] }` | 2026-12-03 11:30 |
| `/api/admin/news` | `POST` | `{ "title":"...","category":"应急演练","source":"安立方编辑部","summary":"...","content":"...","publishTime":"2026-12-03T10:30" }` | `data = { id }` | 2026-12-03 11:30 |
| `/api/admin/news/:id` | `PUT` | 同上 | `data = { id }` | 2026-12-03 11:30 |
| `/api/admin/news/:id` | `DELETE` | 无 body | `data = { id }` | 2026-12-03 11:30 |

均需请求头 `Authorization: Bearer <token>` 且角色为 `admin`。

```json
{ "code": 0, "msg": "新增资讯成功", "data": { "id": 19 } }
```

## 22. 后台科普管理

| 接口路径 | HTTP 方法 | 请求参数（示例） | 响应格式 | 修改时间 |
| --- | --- | --- | --- | --- |
| `/api/admin/guide` | `GET` | `page=1&size=10&kw=地震` | `data = { total,page,size,pages,list[] }` | 2026-12-03 11:30 |
| `/api/admin/guide` | `POST` | `{ "title":"...","category":"地震避险","summary":"...","content":"...","image":"images/family_emergency_kit.jpg","publishTime":"2026-12-03T10:30" }` | `data = { id }` | 2026-12-03 11:30 |
| `/api/admin/guide/:id` | `PUT` | 同上 | `data = { id }` | 2026-12-03 11:30 |
| `/api/admin/guide/:id` | `DELETE` | 无 body | `data = { id }` | 2026-12-03 11:30 |

## 23. 后台用户管理

| 接口路径 | HTTP 方法 | 请求参数（示例） | 响应格式 | 修改时间 |
| --- | --- | --- | --- | --- |
| `/api/admin/user` | `GET` | `page=1&size=10&kw=张` | `data = { total,page,size,pages,list[] }` | 2026-12-03 11:30 |
| `/api/admin/user` | `POST` | `{ "username":"zhang_newuser","password":"123456","nickname":"新用户","phone":"13800000000","role":"user" }` | `data = { id }` | 2026-12-03 11:30 |
| `/api/admin/user/:id` | `PUT` | `{ "nickname":"...","phone":"...","role":"user","status":1,"password":"" }` | `data = { id }` | 2026-12-03 11:30 |
| `/api/admin/user/:id` | `DELETE` | 无 body；不能删除当前登录账号 | `data = { id }` | 2026-12-03 11:30 |

## 24. 仪表盘统计

- `/api/admin/stat/overview` | `GET` | 请求头需管理员 token | `data = { totals,guideCategories[],galleryCategories[],score,recentUsers[] }` | 2026-12-03 11:30

```json
{
  "code": 0,
  "msg": "获取仪表盘统计成功",
  "data": {
    "totals": { "news": 16, "guide": 12, "gallery": 8, "user": 8 },
    "guideCategories": [{ "name": "地震避险", "value": 2 }, { "name": "急救技能", "value": 2 }],
    "galleryCategories": [{ "name": "地震避险", "value": 1 }],
    "score": { "average": 68.8, "distribution": [{ "range": "0-59 待提升", "count": 1 }, { "range": "60-74 及格", "count": 2 }, { "range": "75-89 良好", "count": 3 }, { "range": "90-100 优秀", "count": 2 }] },
    "recentUsers": [{ "id": 1, "username": "zhang_admin", "nickname": "张圆圆", "role": "admin", "lastLogin": "2026-12-03 16:50" }]
  }
}
```

## 25. 鉴权失败响应

- 未携带或携带过期 token 访问需登录接口：HTTP 401

```json
{ "code": 401, "msg": "未登录，请先登录后再访问", "data": null }
```

- 已登录但角色不是 `admin` 访问 `/api/admin/*`：HTTP 403

```json
{ "code": 403, "msg": "权限不足，仅管理员可访问该接口", "data": null }
```

> 以上为 2026-12-03 本轮新增与改造的全部接口，后续接口变更继续追加在本文件末尾。
