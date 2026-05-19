# 🎵 GestureBeats - Complete Installation Guide

## 📋 System Requirements

- **Operating System**: Windows, macOS, or Linux
- **Python**: 3.7 or higher
- **RAM**: 4GB minimum
- **Storage**: 500MB free space
- **Browser**: Chrome, Firefox, Edge, or Safari (latest version)
- **Webcam**: Required for gesture control

## 🚀 Step-by-Step Installation

### Step 1: Verify Python Installation

**Windows:**
```bash
python --version
```

**macOS/Linux:**
```bash
python3 --version
```

Expected output: `Python 3.7` or higher

If Python is not installed, download from: https://www.python.org/downloads/

### Step 2: Navigate to Project Directory

```bash
cd "C:\Users\Rahul B N\OneDrive\Desktop\vs"
```

(Adjust path based on your location)

### Step 3: Create Virtual Environment (Recommended)

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

You should see `(venv)` prefix in your terminal.

### Step 4: Install Dependencies

```bash
pip install -r requirements.txt
```

Wait for installation to complete. You should see:
```
Successfully installed Flask Flask-CORS Werkzeug
```

### Step 5: Run the Application

**Using the startup script:**

**Windows:**
```bash
start.bat
```

**macOS/Linux:**
```bash
chmod +x start.sh
./start.sh
```

**Or manually:**
```bash
python app.py
```

### Step 6: Open in Browser

Open your browser and navigate to:
```
http://localhost:5000
```

You should see the GestureBeats interface!

## ✅ Verification Checklist

- [ ] Python 3.7+ installed
- [ ] In correct project directory
- [ ] `requirements.txt` exists
- [ ] Dependencies installed successfully
- [ ] Flask server running (no errors)
- [ ] Browser shows music player interface
- [ ] Audio controls are responsive

## 🎮 First Time Setup

1. **Check Playlist**
   - You should see 5 sample songs in the playlist
   - Click on any song to load it

2. **Test Audio**
   - Click the play button
   - Verify audio plays in browser speaker/headphones

3. **Test Gestures** (Optional)
   - Click "👋 Enable Gestures" button
   - Allow camera access when prompted
   - Make peace sign (✌️) gesture
   - You should see "Play/Pause" action

4. **Test Controls**
   - Try play/pause, next, previous buttons
   - Adjust volume slider
   - Try repeat and shuffle modes

## 🐛 Troubleshooting

### Issue: "Python not found"
**Solution:**
- Windows: Add Python to PATH
  - Windows key + type "environment variables"
  - Add Python installation folder to PATH
  - Restart terminal

### Issue: "pip: command not found"
**Solution:**
- Reinstall Python with "Add Python to PATH" checked
- Or use: `python -m pip install -r requirements.txt`

### Issue: "Port 5000 already in use"
**Solution:**
- Find process: `lsof -i :5000` (macOS/Linux)
- Kill process: `kill -9 <PID>`
- Or change port in `app.py`: change `port=5000` to `port=5001`

### Issue: "ModuleNotFoundError: No module named 'flask'"
**Solution:**
- Activate virtual environment: `venv\Scripts\activate`
- Run: `pip install -r requirements.txt`

### Issue: "CORS error when fetching from API"
**Solution:**
- Make sure Flask-CORS is installed: `pip install Flask-CORS`
- Restart Flask server
- Clear browser cache (Ctrl+Shift+Delete)

### Issue: "Camera access denied"
**Solution:**
- Check browser permissions (camera icon in address bar)
- Grant camera access to `localhost:5000`
- Try a different browser
- On Windows: Settings > Privacy > Camera > check app is enabled

### Issue: "Audio not playing"
**Solution:**
- Check browser volume is not muted
- Try a different audio URL
- Test in incognito mode to rule out extensions
- Check browser console for CORS errors

## 🔄 Updating Dependencies

To update all packages to latest versions:

```bash
pip install --upgrade -r requirements.txt
```

## 📦 Package Information

**Flask** (2.3.3)
- Web framework for Python
- Handles HTTP requests and responses
- Used for API endpoints

**Flask-CORS** (4.0.0)
- Enables Cross-Origin Resource Sharing
- Allows browser to communicate with backend

**Werkzeug** (2.3.7)
- WSGI utility library
- Used by Flask internally

## 🔐 Security Notes

### For Development Only:
```python
app.run(debug=True)  # Development mode
```

### For Production:
```python
app.run(debug=False)  # Production mode
```

**Important:**
- Never commit `.env` with sensitive data to version control
- Use strong CORS origins in production
- Enable HTTPS for production
- Set secure session cookies

## 📱 Testing on Different Devices

### Same Network:
```bash
# Find your local IP
# Windows: ipconfig
# macOS/Linux: ifconfig

# Access from other device:
http://<your-local-ip>:5000
```

### Mobile Devices:
- Gesture control works on phones with camera
- Touch controls work on all devices
- Responsive design adapts to screen size

## 🎯 Next Steps

After successful installation:

1. **Customize Playlist**
   - Add your favorite songs using ➕ button
   - Use any publicly accessible audio URL

2. **Enable Gestures**
   - Practice hand gestures in good lighting
   - Use gesture guide for reference

3. **Explore Features**
   - Try different repeat and shuffle modes
   - Adjust spectrum visualizer settings
   - Customize colors in CSS

4. **Deploy (Optional)**
   - Heroku, AWS, Google Cloud deployment
   - Follow cloud provider Flask guides
   - Enable HTTPS for production

## 📞 Support Resources

- **Flask Docs**: https://flask.palletsprojects.com/
- **Python Docs**: https://docs.python.org/3/
- **MediaPipe**: https://mediapipe.dev/
- **Bootstrap**: https://getbootstrap.com/

## 🎉 Success!

You're now ready to enjoy GestureBeats! 🎵

For additional help, check:
- Browser console (F12) for errors
- Flask server console output
- SETUP_GUIDE.md for detailed information

Enjoy your music!

---

**Last Updated:** January 2026
