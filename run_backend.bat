@echo off
chcp 65001 >nul
title 舌尖味道后端 - 24002430222 孟梦
cd /d "%~dp0backend"

echo ==============================================
echo  舌尖味道美食分享 - 后端启动中
echo  姓名：孟梦  学号：24002430222
echo  运行目录：%CD%
echo  前台首页：http://localhost:222/index.html
echo  管理端：  http://localhost:222/admin/login.html
echo  数据库：  http://localhost:222/database.html
echo ==============================================
echo.

rem 检查 MySQL 是否已启动（3306 端口）
netstat -ano | findstr /r /c:":3306 .*LISTENING" >nul
if errorlevel 1 (
  echo [提示] 未检测到 MySQL 运行，数据库相关功能会失败。
  echo        请右键“以管理员身份运行” PowerShell 后执行：
  echo          Start-Service MySQL80
  echo.
) else (
  echo [OK] MySQL 正在运行。
)

rem 检查后端是否已在运行（222 端口）
netstat -ano | findstr /r /c:":222 .*LISTENING" >nul
if not errorlevel 1 (
  echo [提示] 222 端口已被占用，后端可能已在运行，直接打开浏览器。
  start "" http://localhost:222/index.html
  ping -n 3 127.0.0.1 >nul
  exit /b 0
)

if not exist "node_modules" (
  echo 未检测到依赖，正在使用 cnpm 安装...
  call cnpm i
  if errorlevel 1 (
    echo cnpm 安装失败，改用 npm 安装...
    call npm i
  )
)

rem 2 秒后自动打开浏览器首页
start "meng_browser" /min cmd /c "ping -n 3 127.0.0.1 >nul & start "" http://localhost:222/index.html"

node app.js

echo.
echo 后端进程已停止，按任意键关闭窗口...
pause >nul
