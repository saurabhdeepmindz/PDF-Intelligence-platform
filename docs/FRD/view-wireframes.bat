@echo off
rem Opens the wireframes in your browser through a small local web server (the pages need http, not a double-click).
cd /d "%~dp0"
start "" "http://localhost:8080/wireframes/index.html"
python -m http.server 8080
