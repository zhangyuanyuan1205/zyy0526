<!--
 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
-->

# 数据库记录 zhang_database.md（追加写入，禁止覆盖）

按执行顺序记录全部 SQL，仅凭本文件即可在新机器上完整重建数据库。
执行顺序：先建库 → 再建表 → 最后插入测试数据。

---

## 1. 创建数据库

```sql
-- 执行时间：2026-12-02 08:45
CREATE DATABASE IF NOT EXISTS `zhang_anlifang`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
```

---

> 业务数据表尚未创建。后续建表、改表与测试数据 `INSERT` 将按执行顺序继续追加在本文件末尾。
