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
