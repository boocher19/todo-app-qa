@echo off
chcp 65001 >nul
setlocal
rem Works from any folder: paths are based on this file's folder and the current user.
if not defined ANDROID_HOME set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
if not defined JAVA_HOME set "JAVA_HOME=%LOCALAPPDATA%\Programs\jdk-17"
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
cd /d "%~dp0e2e"

where node >nul 2>nul
if errorlevel 1 goto nonode
if not exist "%ANDROID_HOME%\platform-tools" goto nosdk

rem First run after download: install the test packages (node_modules).
if exist "node_modules" goto run
echo [Setup] First run. Installing test packages (npm install).
call npm install
if errorlevel 1 goto failed

:run
node --test --test-reporter=spec
set "RESULT=%ERRORLEVEL%"
pause
exit /b %RESULT%

:nonode
echo [Error] Node.js was not found. Install Node.js and run this file again.
goto stop

:nosdk
echo [Error] Android SDK was not found at %ANDROID_HOME%
echo         Install Android Studio, or set ANDROID_HOME to your SDK folder.
goto stop

:failed
echo [Error] npm install failed. Check the internet connection and run this file again.

:stop
pause
exit /b 1