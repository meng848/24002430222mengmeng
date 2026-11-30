@echo off
chcp 65001 >nul
title MENG TECH BACKEND - 24002430222 孟梦
cd /d "%~dp0backend"

echo ==============================================
echo  科技资讯站后端启动中 - 孟梦 24002430222
echo  运行目录：%CD%
echo  访问地址：http://localhost:222/index.html
echo ==============================================
echo.

if not exist "node_modules" (
  echo 未检测到依赖，正在使用 cnpm 安装...
  call cnpm i
  if errorlevel 1 (
    echo cnpm 安装失败，改用 npm 安装...
    call npm i
  )
)

node app.js

echo.
echo 后端进程已停止，按任意键关闭窗口...
pause >nul
