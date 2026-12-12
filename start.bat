@echo off
chcp 65001 >nul
REM 一键启动（Windows）：双击本文件即可
cd /d "%~dp0"

if not exist ".venv\" (
    echo [1/4] 创建虚拟环境...
    python -m venv .venv || goto :err
)

echo [2/4] 安装依赖...
call .venv\Scripts\python.exe -m pip install --upgrade pip -q
call .venv\Scripts\python.exe -m pip install -r requirements.txt -q || goto :err

echo [3/4] 建表 + 创建测试账号 A / B ...
call .venv\Scripts\python.exe manage.py migrate --noinput || goto :err
call .venv\Scripts\python.exe seed_users.py

echo [4/4] 启动服务器 http://127.0.0.1:8000/
start "" http://127.0.0.1:8000/
call .venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
goto :eof

:err
echo.
echo 出错了，请检查上面红色/报错信息。
pause
