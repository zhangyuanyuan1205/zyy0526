# start.bat 完善方案：运行后自动打开前端首页

## 一、摘要

`start.bat` 目前已经有一段"启动 3 秒后打开浏览器"的逻辑，但存在三个可靠性问题：固定延时可能与真实启动时机不匹配、端口被上一次未关闭的服务占用时会崩出 EADDRINUSE 堆栈、打开地址用的是 `/` 而非显式的首页文件。本方案只改 `start.bat` 一个文件：先探测端口是否已被占用（占用则直接打开首页、不重复启动），再用后台 PowerShell 轮询端口，服务真正可连接后自动打开 `http://localhost:9526/index.html`。

## 二、现状分析（基于实际探索）

| 事实 | 位置 |
| --- | --- |
| 前端由 `express.static` 托管 `frontend/`，因此 `/` 即 `frontend/index.html` | [app.js](file:///d:/d:/d:/d:/%E5%A4%A7%E4%B8%89%E2%80%94%E9%AB%98%E7%BA%A7%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/24001010526-%E5%BC%A0%E5%9C%86%E5%9C%86/backend/app.js) L30-L32 |
| 端口固定 9526，**没有任何 EADDRINUSE 处理**，重复启动会直接抛异常终止 | [server.js](file:///d:/d:/d:/d:/%E5%A4%A7%E4%B8%89%E2%80%94%E9%AB%98%E7%BA%A7%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/24001010526-%E5%BC%A0%E5%9C%86%E5%9C%86/backend/server.js) L7-L10 |
| 现有打开浏览器的逻辑：`start "" powershell ... "Start-Sleep -Seconds 3; Start-Process 'http://localhost:9526'"`，固定延时、地址为根路径 | [start.bat](file:///d:/d:/d:/d:/%E5%A4%A7%E4%B8%89%E2%80%94%E9%AB%98%E7%BA%A7%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/24001010526-%E5%BC%A0%E5%9C%86%E5%9C%86/start.bat) L44-L48 |
| 首页有 2 张导航卡（首页、连接数据库），页脚会调用 `/api/site/info` 显示接口状态 | `frontend/index.html` L49-L83 |
| 全项目无其它 `.bat/.cmd/.ps1`；README 只写了 `npm start`，未引用此脚本 | `README.md` L47-L55 |

**已确认的关键约束**：该 bat 必须保持 **UTF-8 无 BOM + CRLF**。此前用 LF 写入会导致 cmd 逐行解析错位（命令被截断、`echo` 变成 `cho`），这是踩过的坑，改动时必须重新规范化为 CRLF；`rem` 头部注释里的 `|` 要继续用 `^|` 转义，否则会被当成管道执行。

## 三、问题定位

1. **固定 3 秒不可靠**：首次运行若还要装依赖，3 秒远不够；反之正常启动又白等。
2. **端口被占用即崩溃**：双击第二次时，`node server.js` 抛 `EADDRINUSE` 堆栈，窗口满是报错，用户误以为项目坏了。
3. **打开地址不明确**：打开的是 `/`，依赖 express.static 的默认 index 行为，显式写到 `index.html` 更直观。

## 四、改动方案（仅 `start.bat`）

### 4.1 新增：启动前端口占用探测

插在"依赖检查"之后、"启动后端"之前：

```bat
rem 端口已被占用说明服务已在运行，直接打开首页，避免 EADDRINUSE 崩溃
powershell -NoProfile -Command "try{ $c=New-Object Net.Sockets.TcpClient; $c.Connect('127.0.0.1',9526); $c.Close(); exit 0 }catch{ exit 1 }"
if not errorlevel 1 (
  echo [提示] 检测到 9526 端口已有服务在运行，直接打开首页。
  start "" "http://localhost:9526/index.html"
  echo 若浏览器未自动弹出，请手动访问：http://localhost:9526/index.html
  pause
  exit /b 0
)
```

### 4.2 替换：固定延时 → 轮询端口就绪后再打开

把现有 L44-L48 替换为：

```bat
echo [3/3] 启动后端服务，端口 9526...
start "" powershell -NoProfile -WindowStyle Hidden -Command "$u='http://localhost:9526/index.html'; for($i=0;$i -lt 40;$i++){ try{ $c=New-Object Net.Sockets.TcpClient; $c.Connect('127.0.0.1',9526); $c.Close(); Start-Process $u; break }catch{ Start-Sleep -Milliseconds 500 } }"
echo       服务就绪后将自动打开首页；若浏览器未弹出，请手动访问 http://localhost:9526/index.html

node server.js
```

- 轮询上限 40 × 500ms ≈ 20 秒，覆盖首次安装依赖后的启动耗时；连上即打开并退出循环。
- 打开地址显式指向 `frontend/index.html` 对应的 URL。
- PowerShell 的 `-Command` 用双引号包裹，内部只用单引号，避免与 cmd 引号冲突。

### 4.3 保持不变的部分

- 第 1-2 行 `@echo off` / `chcp 65001 >nul`、头部 `rem` 注释块（含 `^|` 转义）。
- `setlocal` / `title`、`cd /d "%~dp0backend"`。
- Node、cnpm→npm 依赖安装与失败处理、`.env` 缺失警告。
- 前台 `node server.js` 承接日志、退出后 `pause`、`endlocal`。

### 4.4 写入方式（避免再次踩换行坑）

1. 用 Write 写入完整内容（工具输出为 LF）。
2. 用 PowerShell 规范化为 CRLF 并保持 UTF-8 无 BOM：
   `ReadAllText(utf8)` → 统一为 `` `r`n `` → `WriteAllText(..., UTF8Encoding($false))`。
3. 用 `CR 数 == LF 数` 校验，再用 Read 复核中文与 `^|` 是否完好。

## 五、假设与决策

| 决策 | 取值 | 理由 |
| --- | --- | --- |
| 端口已被占用时 | 直接打开首页并退出，不重复启动、不杀进程 | 课程演示中多为"上次没关"，复用最省事；杀进程风险高 |
| 轮询超时 | 20 秒后不再阻塞 | 主窗口仍正常运行服务，页面可手动刷新 |
| 是否改 `server.js` | 不改 | 超出本次范围，且 bat 层已规避 EADDRINUSE |
| 打开哪个地址 | `/index.html` | 与首页文件一一对应，不依赖 static 默认行为 |
| 是否需要同步 README | 否 | 用户只要求完善 bat；README 现状不冲突 |

## 六、验证步骤

1. 先停掉当前占用 9526 的 node 进程，再执行 `start.bat`：应看到 `[1/3] → [2/3]` 提示，服务就绪后浏览器自动打开首页（标题「安立方」、2 张导航卡）。
2. 保持服务运行，再次执行 `start.bat`：应打印"检测到 9526 端口已有服务在运行"，直接打开首页，**不出现 EADDRINUSE 堆栈**。
3. `Invoke-WebRequest http://localhost:9526/index.html` 返回 200。
4. 校验文件为 UTF-8 无 BOM + CRLF（CR 数 = LF 数），中文提示与 `^|` 注释显示正常。
5. 按 AGENTS.md 追加 `zhangyuanyuan_prompt.md` 记录（时间 | 提示词全文 | 大模型名称）。
