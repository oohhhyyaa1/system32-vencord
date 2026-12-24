@echo off
setlocal EnableExtensions EnableDelayedExpansion
title System32 Ultimate - Local Vencord Installer
color 0B

set "REPO_DIR=%~dp0"
set "PLUGIN_SOURCE=%REPO_DIR%vencord-plugin\system32"
set "DEFAULT_VENCORD=%USERPROFILE%\Vencord"

echo.
echo  ============================================================
echo       SYSTEM32 ULTIMATE  ^|  LOCAL VENCORD INSTALLER
echo  ============================================================
echo.
echo  This script installs the private System32 plugin into a
echo  local Vencord source checkout, builds it, and can launch
echo  the Vencord installer to patch your Discord installation.
echo.
echo  Nothing is submitted to the official Vencord repository.
echo.

if not exist "%PLUGIN_SOURCE%\index.ts" (
    echo [ERROR] Plugin source not found:
    echo         "%PLUGIN_SOURCE%"
    echo Make sure you extracted the complete System32 repository.
    pause
    exit /b 1
)

where git >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Git is missing. Install Git for Windows first:
    echo https://git-scm.com/download/win
    pause
    exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is missing. Install the current LTS release:
    echo https://nodejs.org/
    pause
    exit /b 1
)

where pnpm >nul 2>nul
if errorlevel 1 (
    echo [INFO] pnpm was not found. Trying Corepack...
    where corepack >nul 2>nul
    if not errorlevel 1 (
        call corepack enable
        if not errorlevel 1 call corepack prepare pnpm@latest --activate
    )
)

where pnpm >nul 2>nul
if errorlevel 1 (
    echo [INFO] Corepack did not provide pnpm. Trying npm global install...
    where npm >nul 2>nul
    if errorlevel 1 (
        echo [ERROR] npm is missing. Repair your Node.js installation.
        pause
        exit /b 1
    )
    call npm install --global pnpm
    if errorlevel 1 (
        echo [ERROR] Could not install pnpm.
        echo         You may need an Administrator terminal.
        pause
        exit /b 1
    )
)

where pnpm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] pnpm is still unavailable. Check your PATH and retry.
    pause
    exit /b 1
)

echo [OK] Git, Node.js, and pnpm are available.
echo.
set "VENCORD_DIR="
set /p "VENCORD_DIR=Enter your Vencord source folder [default: %DEFAULT_VENCORD%]: "
if not defined VENCORD_DIR set "VENCORD_DIR=%DEFAULT_VENCORD%"

if not exist "%VENCORD_DIR%\." (
    echo.
    echo [INFO] Vencord source folder does not exist.
    echo [INFO] Cloning official Vencord source into:
    echo        "%VENCORD_DIR%"
    for %%I in ("%VENCORD_DIR%\..") do if not exist "%%~fI" mkdir "%%~fI"
    git clone https://github.com/Vendicated/Vencord "%VENCORD_DIR%"
    if errorlevel 1 (
        echo [ERROR] Vencord clone failed.
        pause
        exit /b 1
    )
) else (
    echo.
    echo [INFO] Using existing Vencord folder.
)

if not exist "%VENCORD_DIR%\package.json" (
    echo [ERROR] This does not look like a Vencord source folder.
    echo         Expected package.json in "%VENCORD_DIR%".
    pause
    exit /b 1
)
if not exist "%VENCORD_DIR%\src\plugins" (
    echo [ERROR] Vencord source directory is missing src\plugins.
    pause
    exit /b 1
)

echo.
echo [INFO] Installing System32 into Vencord userplugins...
if not exist "%VENCORD_DIR%\src\userplugins" mkdir "%VENCORD_DIR%\src\userplugins"
set "PLUGIN_DEST=%VENCORD_DIR%\src\userplugins\system32"

if exist "%PLUGIN_DEST%" (
    echo [WARNING] A System32 plugin folder already exists.
    set "OVERWRITE="
    set /p "OVERWRITE=Replace its files with this repository version? [Y/N]: "
    if /I not "!OVERWRITE!"=="Y" (
        echo [CANCELLED] Existing plugin files were left untouched.
        pause
        exit /b 0
    )
)

if not exist "%PLUGIN_DEST%" mkdir "%PLUGIN_DEST%"
robocopy "%PLUGIN_SOURCE%" "%PLUGIN_DEST%" /MIR /NFL /NDL /NJH /NJS /NP
set "COPY_RESULT=!ERRORLEVEL!"
if !COPY_RESULT! GEQ 8 (
    echo [ERROR] Failed to copy System32 plugin files.
    pause
    exit /b 1
)

echo.
echo [INFO] Installing Vencord dependencies.
cd /d "%VENCORD_DIR%"
call pnpm install --frozen-lockfile
if errorlevel 1 (
    echo.
    echo [ERROR] Dependency installation failed.
    echo Try updating Node.js LTS and rerunning the installer.
    pause
    exit /b 1
)

echo.
echo [INFO] Installing System32's Three.js dependency.
call pnpm add -w three@0.188.0
if errorlevel 1 (
    echo [ERROR] Three.js installation failed.
    pause
    exit /b 1
)
call pnpm add -w -D @types/three@0.188.0
if errorlevel 1 (
    echo [ERROR] Three.js type definitions could not be installed.
    pause
    exit /b 1
)

echo.
echo [INFO] Building Vencord with System32...
call pnpm build
if errorlevel 1 (
    echo.
    echo [ERROR] Vencord build failed. The plugin has been copied,
    echo         but it is not installed into Discord yet.
    echo         Review the build error above before trying again.
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Vencord compiled with the private System32 plugin.
echo.
set "DO_INJECT="
set /p "DO_INJECT=Run the Vencord installer now to patch Discord? [Y/N]: "
if /I not "!DO_INJECT!"=="Y" goto :DONE

echo.
echo Close Discord completely before continuing.
echo Save any work in Discord, then press any key.
pause >nul

echo.
echo [INFO] Launching Vencord installer...
call pnpm inject
if errorlevel 1 (
    echo.
    echo [WARNING] The injector returned an error or was cancelled.
    echo Your custom Vencord build is still available in:
    echo "%VENCORD_DIR%\dist"
    pause
    exit /b 1
)

:DONE
echo.
echo  ============================================================
echo       SYSTEM32 BUILD COMPLETE
echo  ============================================================
echo.
echo  Open Discord and go to:
echo  User Settings ^> Vencord ^> Plugins
echo.
echo  Enable "System32".
echo.
echo  Vencord source: "%VENCORD_DIR%"
echo  Plugin source:  "%PLUGIN_DEST%"
echo.
pause
exit /b 0
