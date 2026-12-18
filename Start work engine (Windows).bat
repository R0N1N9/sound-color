@echo off
rem Starts the Sound+Color work engine and opens its panel. Close this window to stop it.
cd /d "%~dp0"
start "" http://127.0.0.1:8765
py -3 -m engine 2>nul || python -m engine
pause
