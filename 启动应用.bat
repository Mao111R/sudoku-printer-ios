@echo off
chcp 65001 >nul
title 5x5数独生成打印工具
cd /d "%~dp0"
call npm start
pause
