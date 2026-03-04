@echo off
echo ========================================
echo   SudokuPad Windows - 构建脚本
echo ========================================
echo.

:: 检查 Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [错误] 未找到 Node.js，请先安装 Node.js
    pause
    exit /b 1
)

echo [1/4] 安装依赖...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [错误] 依赖安装失败
    pause
    exit /b 1
)

echo [2/4] 同步 Web 资源...
if not exist "www" (
    echo [错误] www 目录不存在
    pause
    exit /b 1
)

echo [3/4] 构建 Windows 应用...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [错误] 构建失败
    pause
    exit /b 1
)

echo.
echo ========================================
echo   构建完成！
echo ========================================
echo.
echo 安装包位置: dist\
echo.
echo 可执行文件:
echo   - SudokuPad Setup.exe (安装版)
echo   - SudokuPad.exe (便携版)
echo.
pause
