# 📁 GestureBeats - File Reference Guide

## 📖 Documentation Files (Read These First!)

### 🚀 **QUICK_START.md** ⭐ START HERE
- 5-minute setup guide
- Step-by-step instructions
- Quick troubleshooting
- **Best for first-time users**

### 📋 **INSTALLATION.md** (Detailed Setup)
- Complete installation guide
- System requirements
- Verification checklist
- Advanced troubleshooting
- **Best for detailed help**

### 📚 **SETUP_GUIDE.md** (Complete Manual)
- Feature documentation
- API endpoints reference
- Customization guide
- Deployment instructions
- **Best for developers**

### 📝 **PROJECT_SUMMARY.md** (Overview)
- Project overview
- Technology stack
- File structure
- Quick reference
- **Best for understanding the project**

---

## 🎯 Main Application Files

### 🐍 **app.py**
**Backend - Python Flask**
- REST API server
- Playlist management
- Player state handling
- Gesture command processing
- **Run this to start the server**

### 🌐 **templates/index.html**
**Frontend - HTML**
- Bootstrap 5 HTML template
- UI structure
- Form elements
- Audio element
- **Uses Bootstrap framework**

### 🎨 **static/css/style.css**
**Frontend - CSS**
- Bootstrap theme override
- Custom animations
- 3D effects
- Glassmorphism design
- **Beautiful, professional styling**

### ⚙️ **static/js/api.js**
**Frontend - JavaScript API Client**
- Communicates with Flask backend
- REST API wrapper
- Request handling
- Error management

### 🎵 **static/js/player.js**
**Frontend - JavaScript Player Logic**
- Music player functionality
- Audio control
- UI updates
- Playlist management
- Spectrum analyzer

### 👋 **static/js/gesture.js**
**Frontend - JavaScript Gesture Recognition**
- MediaPipe integration
- Hand detection
- Gesture recognition
- Gesture to action mapping

---

## ⚙️ Configuration Files

### **requirements.txt**
Python package dependencies:
- Flask 2.3.3
- Flask-CORS 4.0.0
- Werkzeug 2.3.7

**Usage:**
```bash
pip install -r requirements.txt
```

### **.env.example**
Environment variables template:
- FLASK_ENV
- SERVER_PORT
- CORS_ORIGINS
- GESTURE settings

**Usage:**
Copy to `.env` and customize

---

## 🚀 Startup Scripts

### **start.bat** (Windows)
- Windows batch script
- Automatic dependency check
- Flask server startup
- Python validation

**Usage:**
```bash
start.bat
```

### **start.sh** (macOS/Linux)
- Shell script for Unix systems
- Python 3 validation
- Virtual environment support
- Server startup

**Usage:**
```bash
chmod +x start.sh
./start.sh
```

---

## 📂 Directory Structure

```
vs/
│
├── 📖 Documentation
│   ├── QUICK_START.md ............ 5-minute setup
│   ├── INSTALLATION.md ........... Detailed guide
│   ├── SETUP_GUIDE.md ............ Complete manual
│   ├── PROJECT_SUMMARY.md ........ Project overview
│   └── FILE_REFERENCE.md ......... This file
│
├── 🐍 Backend
│   ├── app.py .................... Flask server
│   └── requirements.txt ........... Dependencies
│
├── 🌐 Frontend
│   ├── templates/
│   │   └── index.html ............ HTML template
│   └── static/
│       ├── css/
│       │   └── style.css ......... CSS styling
│       └── js/
│           ├── api.js ............ API client
│           ├── player.js ......... Player logic
│           └── gesture.js ........ Gesture control
│
├── 🚀 Scripts
│   ├── start.bat ................. Windows startup
│   └── start.sh .................. Mac/Linux startup
│
├── ⚙️ Config
│   └── .env.example .............. Environment template
│
└── 📝 Other
    └── (Auto-generated files)
```

---

## 🎯 File Usage by Role

### 👤 **For Users**
- Read: `QUICK_START.md`
- Read: `SETUP_GUIDE.md` (if needed)
- Run: `start.bat` or `start.sh`
- Open: `http://localhost:5000`

### 👨‍💻 **For Developers**
- Read: `PROJECT_SUMMARY.md`
- Read: `SETUP_GUIDE.md`
- Edit: `app.py` (backend logic)
- Edit: `static/js/*.js` (frontend logic)
- Edit: `static/css/style.css` (styling)

### 🔧 **For DevOps**
- Read: `SETUP_GUIDE.md` (deployment section)
- Review: `requirements.txt`
- Configure: `.env` file
- Deploy using provided scripts

---

## 💾 File Sizes & Load Time

| File | Size | Purpose |
|------|------|---------|
| app.py | ~12 KB | Backend server |
| index.html | ~8 KB | HTML template |
| style.css | ~25 KB | CSS styling |
| api.js | ~4 KB | API client |
| player.js | ~18 KB | Player logic |
| gesture.js | ~12 KB | Gesture control |

**Total Size:** ~80 KB (very lightweight!)

---

## 🔄 Data Flow

```
User Browser
    ↓
Front-End (HTML/CSS/JS)
    ↓
JavaScript API Client (api.js)
    ↓
Flask Backend (app.py)
    ↓
Python Logic
    ↓
JSON Response
    ↓
JavaScript Update UI
    ↓
User Sees Changes
```

---

## 🚀 Common Tasks

### Task: Change Colors
**File:** `static/css/style.css`
**Find:** `:root` section
**Edit:** CSS variables

### Task: Change Port
**File:** `app.py`
**Find:** `port=5000`
**Change:** To desired port

### Task: Add Default Songs
**File:** `app.py`
**Find:** `PLAYLIST_DATA`
**Add:** New song objects

### Task: Deploy to Cloud
**File:** `SETUP_GUIDE.md`
**Section:** Deployment Options

### Task: Debug Issues
**Files:** Check console.log() in browser
**Check:** Flask terminal output
**Read:** Error messages carefully

---

## 📊 File Dependency Map

```
app.py (Backend)
    ├── Provides API endpoints
    └── Called by api.js

index.html (HTML)
    ├── Includes style.css
    ├── Includes api.js
    ├── Includes player.js
    ├── Includes gesture.js
    └── Displays to users

style.css (CSS)
    └── Styles index.html

api.js (API Client)
    ├── Calls app.py endpoints
    └── Used by player.js & gesture.js

player.js (Player)
    ├── Uses api.js
    ├── Interacts with DOM in index.html
    └── Styled by style.css

gesture.js (Gestures)
    ├── Uses api.js
    ├── Calls player.js functions
    ├── Displays to canvas in index.html
    └── Styled by style.css
```

---

## ✅ File Checklist

Ensure all files are present:
- [ ] app.py
- [ ] requirements.txt
- [ ] start.bat
- [ ] start.sh
- [ ] templates/index.html
- [ ] static/css/style.css
- [ ] static/js/api.js
- [ ] static/js/player.js
- [ ] static/js/gesture.js
- [ ] .env.example
- [ ] Documentation files (*.md)

---

## 🆘 Emergency Situations

### If files are corrupted
- Download fresh copies
- Never edit .html/.py directly

### If port is blocked
- Change port in app.py
- Or wait and try again

### If dependencies fail
- Reinstall: `pip install -r requirements.txt`
- Use: `pip install --force-reinstall Flask`

---

## 📞 File-Specific Help

| Issue | File | Fix |
|-------|------|-----|
| Can't start server | app.py | Check Python installed |
| UI looks broken | style.css | Clear browser cache |
| Gestures not work | gesture.js | Check camera permissions |
| API errors | api.js | Check Flask running |
| Audio issues | player.js | Check audio URLs |
| Setup problems | INSTALLATION.md | Follow step-by-step |

---

## 🎓 Learning Path

1. **Start:** Read `QUICK_START.md`
2. **Setup:** Run `start.bat` or `start.sh`
3. **Understand:** Read `PROJECT_SUMMARY.md`
4. **Deep Dive:** Read `SETUP_GUIDE.md`
5. **Code:** Review `app.py`, `static/js/*`
6. **Customize:** Modify CSS/JS as needed
7. **Deploy:** Follow deployment guide

---

## 🎉 You're Ready!

All files are in place and ready to use. Start with `QUICK_START.md`!

---

**Last Updated:** January 2026

**Questions?** Check the relevant .md file or browser console (F12)
