@echo off
echo Checking for Git...
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Git is not recognized. Please make sure Git is installed and added to your PATH.
    echo You can download it from: https://git-scm.com/downloads
    pause
    exit /b
)

echo.
echo --- Git Configuration ---
echo.
set /p name="Enter your Name (e.g. Nguyen Van A): "
git config --global user.name "%name%"

set /p email="Enter your Email (e.g. email@example.com): "
git config --global user.email "%email%"

echo.
echo Configuration saved!
echo User: %name%
echo Email: %email%
echo.
pause
