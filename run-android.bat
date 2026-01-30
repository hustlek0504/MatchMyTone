@echo off
echo ========================================
echo   Running MatchMyTone on Android
echo ========================================
echo.

REM Check if Android emulator/device is available
echo Checking for Android devices/emulators...
call adb devices
echo.

echo Starting Expo and building for Android...
echo Note: Make sure you have an Android emulator running or a device connected!
echo.

call npx expo run:android

pause

