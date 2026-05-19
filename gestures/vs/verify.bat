@echo off
REM GestureBeats - System Verification Script

echo.
echo ================================
echo GestureBeats - System Check
echo ================================
echo.

echo Checking system requirements...
echo.

REM Check Python
echo [1/5] Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo [FAIL] Python not found!
    echo Please install Python from https://www.python.org/
    echo Make sure to check "Add Python to PATH" during installation
    pause
    exit /b 1
) else (
    for /f "tokens=2" %%i in ('python --version 2^>^&1') do set PYTHON_VERSION=%%i
    echo [OK] Python !PYTHON_VERSION! found
)

REM Check pip
echo [2/5] Checking pip...
pip --version >nul 2>&1
if errorlevel 1 (
    echo [FAIL] pip not found!
    echo Try: python -m pip --version
    pause
    exit /b 1
) else (
    echo [OK] pip found
)

REM Check requirements.txt
echo [3/5] Checking requirements.txt...
if exist requirements.txt (
    echo [OK] requirements.txt found
) else (
    echo [FAIL] requirements.txt not found!
    pause
    exit /b 1
)

REM Check HTML template
echo [4/5] Checking templates...
if exist "templates\index.html" (
    echo [OK] templates\index.html found
) else (
    echo [FAIL] templates\index.html not found!
    pause
    exit /b 1
)

REM Check CSS and JS files
echo [5/5] Checking static files...
if exist "static\css\style.css" (
    echo [OK] static\css\style.css found
) else (
    echo [FAIL] static\css\style.css not found!
    pause
    exit /b 1
)

if exist "static\js\api.js" (
    echo [OK] static\js\api.js found
) else (
    echo [FAIL] static\js\api.js not found!
    pause
    exit /b 1
)

if exist "static\js\player.js" (
    echo [OK] static\js\player.js found
) else (
    echo [FAIL] static\js\player.js not found!
    pause
    exit /b 1
)

if exist "static\js\gesture.js" (
    echo [OK] static\js\gesture.js found
) else (
    echo [FAIL] static\js\gesture.js not found!
    pause
    exit /b 1
)

echo.
echo ================================
echo All checks passed! ✓
echo ================================
echo.
echo Next steps:
echo 1. Run: pip install -r requirements.txt
echo 2. Run: python app.py
echo 3. Open: http://localhost:5000
echo.

pause
