# 🎵 GestureBeats - 3D Music Player with Hand Gesture Control

A professional, feature-rich music player website with stunning 3D visuals and hand gesture recognition for hands-free control.

## 🏗️ Architecture

This is a **full-stack web application** with:
- **Frontend**: HTML5, CSS3 with Bootstrap 5, JavaScript
- **Backend**: Python Flask REST API
- **Gesture Recognition**: MediaPipe (Google's ML framework)
- **3D Visualization**: Three.js
- **Audio Analysis**: Web Audio API

## ⚡ Quick Start

### Prerequisites
- Python 3.7+
- pip (Python package manager)
- Modern web browser (Chrome, Firefox, Edge, Safari)
- Webcam (for gesture control)

### Installation

1. **Clone or Download the project**
```bash
cd vs/
```

2. **Install Python dependencies**
```bash
pip install -r requirements.txt
```

3. **Run the Flask server**
```bash
python app.py
```

4. **Open in browser**
```
http://localhost:5000
```

The app will be available at `http://localhost:5000`

### Project Structure
```
vs/
├── app.py                          # Flask backend
├── requirements.txt                # Python dependencies
├── templates/
│   └── index.html                 # Bootstrap HTML template
└── static/
    ├── css/
    │   └── style.css              # Bootstrap + custom styles
    └── js/
        ├── player.js              # Music player logic
        ├── gesture.js             # Hand gesture recognition
        └── api.js                 # API client for backend
```

## ✨ Features

### Core Music Player Features
- ▶️ **Play/Pause Control** - Play and pause your music seamlessly
- ⏭️ **Next/Previous Track** - Navigate through your playlist
- 📊 **Progress Bar** - Visual progress indicator with seek functionality
- 🔊 **Volume Control** - Adjust volume with visual feedback
- 🔁 **Repeat Modes** - Off, Repeat All, Repeat One
- 🔀 **Shuffle Mode** - Randomize track playback
- 📋 **Playlist Management** - View and manage your music collection
- ➕ **Add Songs** - Add new songs from URLs to your playlist

### 3D Visualization & Design
- 🎨 **Modern UI** - Beautiful Bootstrap design with custom themes
- 💫 **Album Visualization** - Rotating vinyl record with dynamic effects
- 📈 **Spectrum Analyzer** - Real-time frequency visualization
- ✨ **Glassmorphism** - Modern glass effect with backdrop blur
- 🌈 **Color Scheme** - Cyan and pink neon color palette

### Hand Gesture Control
Control your music with hand gestures detected through your webcam:

| Gesture | Action |
|---------|--------|
| ✌️ **Peace Sign** | Play/Pause |
| 👍 **Thumbs Up** | Next Track |
| 👎 **Thumbs Down** | Previous Track |
| 🤚 **Open Hand** | Volume Toggle |
| 🤟 **Rock Sign** | Shuffle Toggle |
| 🤞 **Fingers Crossed** | Repeat Mode |

## 🚀 How to Use

### 1. **Start the Server**
```bash
python app.py
```

2. **Open Browser**
Navigate to: `http://localhost:5000`

### 2. **Basic Controls**
- **Play/Pause**: Click the large play button
- **Navigate**: Use Previous and Next buttons
- **Volume**: Drag the volume slider
- **Progress**: Click on progress bar to seek

### 3. **Add Your Music**
Click the ➕ button in the playlist panel to add new songs. You'll need:
- Song Title
- Artist Name
- Music URL (must be CORS enabled)

### 4. **Enable Gesture Control**
1. Click the "👋 Enable Gestures" button in the bottom right
2. Allow camera access when prompted
3. Position your hand in front of the camera
4. Use the gesture controls shown on the right side

## 🛠️ Technical Stack

**Frontend (HTML/CSS/JavaScript)**
- Bootstrap 5 - Responsive UI components
- CSS3 - Advanced animations and effects
- Vanilla JavaScript - No frameworks needed
- Font Awesome - Icon library

**Backend (Python)**
- Flask - Lightweight web framework
- Flask-CORS - Cross-origin resource sharing
- Python 3 - Fast, reliable server

**Libraries & APIs**
- MediaPipe - Hand gesture recognition
- Three.js - 3D graphics
- Web Audio API - Audio visualization
- Fetch API - HTTP requests

## 📡 API Endpoints

### Playlist Management
- `GET /api/playlist` - Get all songs
- `POST /api/playlist` - Add new song
- `DELETE /api/playlist/<id>` - Remove song

### Player Control
- `POST /api/player/play` - Play music
- `POST /api/player/pause` - Pause music
- `POST /api/player/next` - Next track
- `POST /api/player/previous` - Previous track
- `POST /api/player/seek` - Seek to time
- `POST /api/player/volume` - Set volume
- `POST /api/player/repeat` - Toggle repeat
- `POST /api/player/shuffle` - Toggle shuffle

### Player State
- `GET /api/player/state` - Get current state
- `PUT /api/player/state` - Update state
- `GET /api/player/current` - Get current track
- `GET /api/stats` - Get statistics

## 🎮 Gesture Control Details

### Gesture Recognition
The application uses MediaPipe's hand detection to recognize:
- **Finger positions** - Which fingers are up/down
- **Hand orientation** - Palm facing camera
- **Gesture patterns** - Complex hand formations

## 🎵 Sample Playlist

The app comes with 5 sample tracks:

1. **Midnight Dreams** by Luna Echo (4:00)
2. **Neon Nights** by Cyber Pulse (3:20)
3. **Digital Dawn** by Synth Wave (3:00)
4. **Electric Horizon** by Neon Glow (3:40)
5. **Cosmic Journey** by Space Traveler (4:20)

You can add your own songs using the ➕ button!

## 🔧 Customization

### Backend Configuration

Edit `app.py` to customize:
- Port number: Change `port=5000`
- Debug mode: Set `debug=False` for production
- CORS origins: Add allowed domains
- Playlist data: Add your own tracks

Example:
```python
if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
```

### Frontend Configuration

Edit the CSS variables in `static/css/style.css`:
```css
:root {
    --primary-color: #00d4ff;      /* Cyan */
    --secondary-color: #ff006e;    /* Pink */
    --dark-bg: #0a0e27;           /* Dark Blue */
    --card-bg: #111829;           /* Card Background */
}
```

### Add More Playlist Items

Edit the `PLAYLIST_DATA` in `app.py`:
```python
PLAYLIST_DATA = [
    {
        'id': 1,
        'title': 'Song Title',
        'artist': 'Artist Name',
        'duration': 240,
        'url': 'https://example.com/song.mp3'
    },
    # Add more songs...
]
```

## 🌐 Browser Requirements

- **Modern Browser** (Chrome, Firefox, Edge, Safari)
- **Webcam** (for gesture control)
- **JavaScript Enabled**
- **CORS Support** (for external audio files)

## 🚀 Deployment Options

### Local Network
- Run on your machine: `python app.py`
- Access from other devices: `http://<your-ip>:5000`

### Cloud Deployment (Heroku example)
```bash
# Install Heroku CLI
heroku create your-app-name
git push heroku main
```

### Cloud Deployment (Google Cloud, AWS, Azure)
- Follow platform-specific Flask deployment guides
- Ensure HTTPS is enabled
- Configure CORS for your domain

## 📝 Environment Variables

Create a `.env` file (optional):
```
FLASK_ENV=production
FLASK_DEBUG=False
CORS_ORIGINS=*
```

## 🎯 Advanced Features

### Gesture Recognition Algorithm
- Uses MediaPipe Hands for real-time hand tracking
- Analyzes finger positions and distances
- Debouncing prevents accidental triggers
- Supports multi-hand detection

### Audio Analysis
- Real-time frequency spectrum analysis
- 64-point FFT visualization
- Dynamic audio visualization synchronized with playback

## 📱 Responsive Design

The player is optimized for:
- 💻 **Desktop** - Full experience with gesture control
- 📱 **Tablet** - Touch-friendly interface
- 📲 **Mobile** - Responsive layout

## 🚨 Known Limitations

- Gesture control works best in well-lit environments
- Camera access required for hand gesture recognition
- Audio files must be CORS enabled
- HTTPS required for production camera access

## 💡 Tips for Best Experience

1. **Use Headphones** - For better audio quality
2. **Optimal Lighting** - Use natural or bright artificial light
3. **Clean Background** - Minimize visual clutter
4. **Steady Gestures** - Slow, deliberate hand movements
5. **Close Range** - Keep hand 1-2 feet from camera

## 🐛 Troubleshooting

### Flask Server Won't Start
- Check if port 5000 is in use
- Kill the process: `lsof -i :5000`
- Try a different port: Edit `port=5001` in app.py

### CORS Errors
- Make sure Flask-CORS is installed: `pip install Flask-CORS`
- Verify API calls use correct base URL

### Camera Not Working
- Check browser permissions
- Ensure HTTPS (some browsers require it)
- Verify webcam is not in use by other apps

### No Hand Detection
- Improve lighting conditions
- Position hand clearer in frame
- Ensure hand is fully visible

### Audio Not Playing
- Verify audio URL is correct and CORS enabled
- Check browser console for network errors
- Try different audio format (MP3 recommended)

## 📞 Support

For issues or questions:
1. Check the browser console (F12)
2. Check Flask server console for errors
3. Verify all dependencies are installed: `pip install -r requirements.txt`
4. Test in a different browser
5. Ensure Python 3.7+ is installed: `python --version`

## 🔗 Useful Resources

- Flask Documentation: https://flask.palletsprojects.com/
- Bootstrap 5: https://getbootstrap.com/
- MediaPipe: https://mediapipe.dev/
- Three.js: https://threejs.org/
- Web Audio API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API

## 📄 License

This project is provided as-is for educational and personal use.

## 🎉 Enjoy Your Music!

GestureBeats brings a modern, interactive way to enjoy your music with gestures and beautiful 3D visuals. Have fun exploring!

## 🤝 Contributing

Want to contribute? Feel free to:
1. Report issues
2. Suggest improvements
3. Submit pull requests
4. Share your custom gestures!

## 🔐 Security Notes

- Never expose sensitive data in code
- Keep dependencies updated: `pip install --upgrade -r requirements.txt`
- Use environment variables for configuration
- Enable HTTPS for production

---

**Made with ❤️ by GestureBeats Team**

Last Updated: January 2026
