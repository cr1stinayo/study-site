@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动本地复习网站服务...
echo 浏览器将在 2 秒后自动打开：http://127.0.0.1:4173/study-site/
echo （请勿关闭此黑色窗口，刷题期间保持开启即可）
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://127.0.0.1:4173/study-site/"
npx vite preview --port 4173 --host 127.0.0.1 --strictPort
pause
