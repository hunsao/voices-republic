@echo off
rem Serves the built website locally. Close this window to stop it.
cd /d "%~dp0web\dist"
start "" http://localhost:8010/ca/
python -m http.server 8010 --bind 127.0.0.1
