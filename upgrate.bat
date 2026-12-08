
@echo off
setlocal
chcp 65001 >nul
title MagTech GitHub Auto Push

:: Enter project directory
cd /d "%~dp0"

set "REPO_URL=https://github.com/sondaily/MagTech.git"

echo ========================================
echo       MagTech GitHub Auto Push
echo ========================================
echo.

:: Check Git
git --version >nul 2>&1
if errorlevel 1 goto NO_GIT

:: Check or initialize repository
git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
    echo Initializing Git repository...
    git init
    if errorlevel 1 goto ERROR
)

:: Check remote repository
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    git remote add origin "%REPO_URL%"
    if errorlevel 1 goto ERROR
) else (
    for /f "delims=" %%U in ('git remote get-url origin') do set "CURRENT_URL=%%U"
    if /i not "%CURRENT_URL%"=="%REPO_URL%" goto WRONG_REMOTE
)

:: Set branch
git branch -M main
if errorlevel 1 goto ERROR

:: Generate timestamp
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HH-mm-ss"') do set "TIMESTAMP=%%i"

if not defined TIMESTAMP goto ERROR

set "MESSAGE=Update MagTech website %TIMESTAMP%"

echo Commit message:
echo %MESSAGE%
echo.

:: Add all changes
echo [1/3] Adding files...
git add -A
if errorlevel 1 goto ERROR

:: Check whether there are changes
git diff --cached --quiet
if not errorlevel 1 goto NO_CHANGES

:: Commit
echo.
echo [2/3] Committing...
git commit -m "%MESSAGE%"
if errorlevel 1 goto ERROR

goto PUSH

:NO_CHANGES
echo.
echo No new changes to commit.
goto PUSH

:: Push to GitHub
:PUSH
echo.
echo [3/3] Pushing to GitHub...
git push -u origin main
if errorlevel 1 goto ERROR

echo.
echo ========================================
echo             PUSH SUCCESS
echo ========================================
echo Repository: https://github.com/sondaily/MagTech
echo Commit: %MESSAGE%
echo.
pause
exit /b 0

:NO_GIT
echo ERROR: Git is not installed.
goto FAIL

:WRONG_REMOTE
echo ERROR: Origin points to another repository.
echo Current remote: %CURRENT_URL%
echo Expected remote: %REPO_URL%
goto FAIL

:ERROR
echo.
echo ERROR: Operation failed.
echo Please check the messages above.

:FAIL
echo.
pause
exit /b 1
