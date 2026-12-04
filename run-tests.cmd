@echo off
chcp 65001 >nul
set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
set "JAVA_HOME=%LOCALAPPDATA%\Programs\jdk-17"
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
cd /d "%~dp0e2e"
node --test --test-reporter=spec
set "RESULT=%ERRORLEVEL%"
pause
exit /b %RESULT%
