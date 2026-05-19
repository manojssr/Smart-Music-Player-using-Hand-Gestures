# 🚀 Getting Started Guide - 5 Minutes

## Step 1: Open Terminal/Command Prompt (1 min)

**Windows:**
- Press `Win + R`
- Type: `cmd`
- Press Enter

**macOS:**
- Open Terminal (Cmd + Space, type "Terminal")

**Linux:**
- Open Terminal (Ctrl + Alt + T)

## Step 2: Navigate to Project (1 min)

Copy and paste in terminal:

**Windows:**
```bash
cd C:\Users\Rahul B N\OneDrive\Desktop\vs
```

**macOS/Linux:**
```bash
cd ~/Desktop/vs
```

## Step 3: Check Python (30 sec)

```bash
python --version
```

Should show: **Python 3.7** or higher

If not installed: https://www.python.org/downloads/

## Step 4: Install Dependencies (1.5 min)

```bash
pip install -r requirements.txt
```

Wait for completion. You'll see:
```
Successfully installed Flask Flask-CORS Werkzeug
```

## Step 5: Start Server (30 sec)

**Windows:**
```bash
start.bat
```

**macOS/Linux:**
```bash
./start.sh
```

Or run directly:
```bash
python app.py
```

## ✅ Success!

You should see:
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

## Step 6: Open Browser (30 sec)

Click this link or copy to address bar:
```
http://localhost:5000
```

## 🎉 You're Done!

The music player is now running!

---

## 🎮 What to Do Next

### 1️⃣ Play Music
- Click ▶️ button to play
- Click on any song in the playlist

### 2️⃣ Control Music
- **Next**: ⏭️ button
- **Previous**: ⏮️ button
- **Volume**: Drag slider
- **Progress**: Click on progress bar

### 3️⃣ Enable Gestures
- Click "👋 Enable Gestures" button
- Allow camera access
- Make hand gestures!

### 4️⃣ Add Your Music
- Click ➕ button in playlist
- Enter song title, artist, and URL
- Click add

---

## 🎯 Key Gestures

| Make This | Does This |
|-----------|-----------|
| ✌️ Peace Sign | Play/Pause |
| 👍 Thumbs Up | Next Song |
| 👎 Thumbs Down | Previous |
| 🤚 Open Hand | Volume Toggle |
| 🤟 Rock Sign | Shuffle |
| 🤞 Fingers Crossed | Repeat |

---

## 🛑 To Stop Server

Press `Ctrl + C` in the terminal window

---

## ⚠️ If Something Goes Wrong

### Flask Won't Start
```bash
pip install Flask Flask-CORS
python app.py
```

### Port Already in Use
```bash
# Change port in app.py, line ~262:
# Change: port=5000 to port=5001
# Then save and restart
```

### Camera Not Working
- Check browser camera permissions
- Try a different browser
- Check lighting is good

### Audio Not Playing
- Check volume slider isn't at 0
- Try a different audio URL
- Clear browser cache (Ctrl+Shift+Delete)

---

## 📚 Learn More

- **Full Setup**: See `INSTALLATION.md`
- **Full Guide**: See `SETUP_GUIDE.md`
- **Summary**: See `PROJECT_SUMMARY.md`

---

## 🎵 Enjoy Your Music!

Your professional 3D music player with hand gesture control is ready!

Have fun! 🎉
