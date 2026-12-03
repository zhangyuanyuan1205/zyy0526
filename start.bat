@echo off
chcp 65001 >nul
rem 姓名：张圆圆 ^| 学号：24001010526 ^| 时间：2026-12-02 ^| 大模型：DeepSeek-V4.1-Flash
rem 用途：一键运行项目（检查环境 - 安装依赖 - 启动后端 9526 - 打开浏览器）
setlocal
title 安立方 · 应急防灾科普交互页面

cd /d "%~dp0backend"

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 后重试。
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] 未检测到依赖，开始安装...
  where cnpm >nul 2>nul
  if errorlevel 1 (
    echo       使用 npm 安装依赖...
    call npm i --no-audit --no-fund
  ) else (
    echo       使用 cnpm 安装依赖...
    call cnpm i --no-audit --no-fund
    if errorlevel 1 (
      echo       cnpm 安装失败，改用 npm 重试...
      call npm i --no-audit --no-fund
    )
  )
  if errorlevel 1 (
    echo [错误] 依赖安装失败，请检查网络后重试。
    pause
    exit /b 1
  )
) else (
  echo [1/3] 依赖已存在，跳过安装。
)

if not exist ".env" (
  echo [警告] 未找到 backend\.env，请参照 README.md 填写数据库连接信息。
)

echo [2/3] 启动后端服务，端口 9526...
echo [3/3] 约 3 秒后自动打开浏览器：http://localhost:9526
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 3; Start-Process 'http://localhost:9526'"

node server.js

echo.
echo 服务已停止，按任意键关闭窗口。
pause
endlocal
