# Quick Start Guide - Fix Network Errors

## 🔴 Current Issues Fixed

1. ✅ **Route warnings** - Added default exports to questions.js files
2. ✅ **Network request errors** - Updated API URL to auto-detect platform

## 🚀 Getting Started

### Step 1: Start the Backend Server

1. **Open a terminal/command prompt**
2. **Navigate to backend folder:**
   ```bash
   cd backend
   ```

3. **Install Python dependencies** (if not already installed):
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up PostgreSQL database:**
   - Make sure PostgreSQL is running
   - Create database:
   ```sql
   CREATE DATABASE matchmytone;
   ```
   - Update `backend/.env` file with your PostgreSQL password if different from 'postgres'

5. **Start the Flask server:**
   ```bash
   python app.py
   ```
   
   You should see:
   ```
   * Running on http://0.0.0.0:5000
   ```

### Step 2: Start the Frontend

1. **Open a NEW terminal/command prompt** (keep backend running)
2. **Navigate to project root:**
   ```bash
   cd MatchMyTone
   ```
   
3. **Start Expo:**
   ```bash
   npm start
   # or
   expo start
   ```

### Step 3: Test the Connection

1. The app should now connect to the backend
2. Try logging in or registering
3. If you still see network errors:

   **For Android Emulator:**
   - The app is already configured to use `http://10.0.2.2:5000/api`
   - Make sure backend is running on port 5000

   **For iOS Simulator:**
   - Uses `http://localhost:5000/api`
   - Make sure backend is running

   **For Physical Device:**
   - You need to find your computer's IP address
   - Update `src/api.js` line 15-17 to use your IP:
   ```javascript
   // Find your IP: ipconfig (Windows) or ifconfig (Mac/Linux)
   // Example: return 'http://192.168.1.100:5000/api';
   ```

## 🔍 Troubleshooting

### "Network request failed" Error

**Check:**
1. ✅ Backend server is running (check terminal for "Running on http://0.0.0.0:5000")
2. ✅ Backend is on port 5000
3. ✅ No firewall blocking port 5000
4. ✅ For Android: Using correct URL (10.0.2.2)
5. ✅ For physical device: Using your computer's IP address

### "Database connection error"

**Check:**
1. ✅ PostgreSQL is installed and running
2. ✅ Database 'matchmytone' exists
3. ✅ Password in `.env` file is correct
4. ✅ PostgreSQL is listening on default port 5432

### Backend won't start

**Check:**
1. ✅ All dependencies installed: `pip install -r requirements.txt`
2. ✅ Python 3.7+ is installed
3. ✅ Port 5000 is not in use by another app
4. ✅ `.env` file exists in backend folder

## 📝 API URL Configuration

The API URL is now auto-detected based on platform:
- **Android Emulator**: `http://10.0.2.2:5000/api` ✅
- **iOS Simulator**: `http://localhost:5000/api` ✅
- **Web**: `http://localhost:5000/api` ✅
- **Physical Device**: Update manually in `src/api.js`

## ✅ Verification Checklist

- [ ] Backend server running (see "Running on http://0.0.0.0:5000")
- [ ] PostgreSQL database created
- [ ] `.env` file configured correctly
- [ ] Frontend started with `npm start` or `expo start`
- [ ] Can see backend logs when making requests
- [ ] No more route warnings in console
- [ ] Login/Register works without network errors

If all checkboxes are marked, your app should be working! 🎉


















