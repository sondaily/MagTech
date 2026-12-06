
@echo off
chcp 65001 >nul
setlocal
title MagTech - GitHub 自动推送

cd /d "%~dp0"

set "REPO_URL=https://github.com/sondaily/MagTech.git"

echo ========================================
echo       MagTech GitHub 自动推送工具
echo ========================================
echo.

:: 检查 Git 是否安装
git --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到 Git，请先安装 Git。
    pause
    exit /b 1
)

:: 首次运行：自动初始化 Git 仓库
if not exist ".git" (
    echo [提示] 首次运行，正在初始化 Git...
    git init
    if errorlevel 1 goto ERROR
)

:: 设置主分支名称
git branch -M main
if errorlevel 1 goto ERROR

:: 检查远程仓库
git remote get-url origin >nul 2>&1

if errorlevel 1 (
    echo [提示] 正在绑定 GitHub 仓库...
    git remote add origin "%REPO_URL%"
    if errorlevel 1 goto ERROR
) else (
    for /f "delims=" %%U in ('git remote get-url origin') do set "CURRENT_URL=%%U"

    if /i not "%CURRENT_URL%"=="%REPO_URL%" (
        echo [错误] 当前 origin 指向其他仓库：
        echo %CURRENT_URL%
        echo.
        echo 为避免误操作，本工具不会自动修改远程地址。
        pause
        exit /b 1
    )
)

echo.
echo [1/4] 当前修改：
git status --short
echo.

set /p "MESSAGE=请输入本次更新说明："
if not defined MESSAGE set "MESSAGE=Update MagTech website"

echo.
echo [2/4] 添加项目文件...
git add -A
if errorlevel 1 goto ERROR

git diff --cached --quiet
if not errorlevel 1 (
    echo 没有新的修改需要提交。
    goto PUSH
)

echo.
echo [3/4] 提交修改...
git commit -m "%MESSAGE%"
if errorlevel 1 goto ERROR

:PUSH
echo.
echo [4/4] 推送到 GitHub...
git push -u origin main
if errorlevel 1 goto ERROR

echo.
echo ========================================
echo              推送成功！
echo ========================================
echo 仓库：https://github.com/sondaily/MagTech
echo.
pause
exit /b 0

:ERROR
echo.
echo [错误] 操作未完成，请检查上方提示。
echo 如果是首次推送，请确认 GitHub 仓库是否为空，
echo 以及本地 GitHub 身份验证是否已完成。
pause
exit /b 1
