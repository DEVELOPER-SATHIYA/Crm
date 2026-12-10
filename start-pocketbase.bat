@echo off
REM FasTrak CRM - starts PocketBase, which serves both the database and the app.
REM Open http://localhost:8090 on this PC, or http://<this-PC-name-or-IP>:8090 from other office PCs.
cd /d "%~dp0pocketbase"

if not exist pocketbase.exe (
  echo First run: unpacking PocketBase...
  powershell -NoProfile -Command "Expand-Archive -Path 'pocketbase_0.40.6_windows_amd64.zip' -DestinationPath '.' -Force"
)

echo.
echo  FasTrak CRM is starting.
echo  App:         http://localhost:8090
echo  Admin panel: http://localhost:8090/_/
echo  Keep this window open while the CRM is in use. Close it to stop the CRM.
echo.
pocketbase.exe serve --http 0.0.0.0:8090
pause
