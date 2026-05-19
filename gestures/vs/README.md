# 🎵 GestureBeats - 3D Music Player with Hand Gesture Control

A professional, feature-rich music player website with stunning 3D visuals and hand gesture recognition for hands-free control.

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
- 🎨 **Modern UI** - Beautiful gradient backgrounds and 3D card effects
- 💫 **Album Visualization** - Rotating vinyl record with dynamic effects
- 📈 **Spectrum Analyzer** - Real-time frequency visualization
- 🎪 **3D Scene** - Animated 3D objects in the background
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

### 1. **Open the Application**
Simply open `index.html` in your web browser.

### 2. **Basic Controls**
- **Play/Pause**: Click the large play button or use the ▶️/⏸️ button
- **Navigate**: Use ⏮ (Previous) and ⏭ (Next) buttons
- **Volume**: Drag the volume slider or use the 🔊 icon
- **Progress**: Click or drag on the progress bar to seek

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

## 🎮 Gesture Control Tips

- **Good Lighting**: Ensure adequate lighting for better hand detection
- **Clear Space**: Keep clear space around your hands
- **Smooth Movements**: Make gestures slowly and deliberately
- **Distance**: Keep your hand about 1-2 feet from the camera
- **Steady Hands**: Hold gestures for about 1 second to register

## 🛠️ Technical Stack

- **HTML5** - Semantic markup and audio element
- **CSS3** - 3D transforms, animations, gradients, and flexbox
- **JavaScript** - Core player logic and gesture recognition
- **MediaPipe** - Hand gesture detection and tracking
- **Three.js** - 3D scene rendering and visualization
- **Web Audio API** - Audio analysis for spectrum visualization

## 📋 Project Structure

```
vs/
├── index.html      # Main HTML structure
├── styles.css      # All styling and 3D effects
├── app.js          # JavaScript logic and gesture control
└── README.md       # This file
```

## 🎵 Sample Playlist

The app comes with 5 sample tracks:
1. **Midnight Dreams** by Luna Echo (4:00)
2. **Neon Nights** by Cyber Pulse (3:20)
3. **Digital Dawn** by Synth Wave (3:00)
4. **Electric Horizon** by Neon Glow (3:40)
5. **Cosmic Journey** by Space Traveler (4:20)

## 🔧 Customization

### Change Colors
Edit the CSS variables in `styles.css`:
```css
:root {
    --primary-color: #00d4ff;      /* Cyan */
    --secondary-color: #ff006e;    /* Pink */
    --dark-bg: #0a0e27;           /* Dark Blue */
    --card-bg: #111829;           /* Card Background */
}
```

### Add More Playlist Items
Edit the `playlist` array in `app.js`:
```javascript
this.playlist = [
    {
        id: 1,
        title: 'Song Title',
        artist: 'Artist Name',
        duration: 240,
        url: 'https://example.com/song.mp3'
    },
    // Add more songs...
];
```

## 🌐 Browser Requirements

- **Modern Browser** (Chrome, Firefox, Edge, Safari)
- **Webcam** (for gesture control)
- **JavaScript Enabled**
- **CORS Support** (for external audio files)

## ⚙️ Setup Instructions

### For Local Testing
1. Download all files (index.html, styles.css, app.js)
2. Place them in the same directory
3. Open `index.html` in your browser
4. No server required for basic functionality

### For Production
1. Host files on a web server
2. Ensure HTTPS (required for camera access)
3. All media files must have CORS headers enabled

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

### 3D Rendering
- WebGL-based 3D scene
- Animated floating objects
- Dynamic lighting and shaders
- Responsive to window resize

## 📱 Responsive Design

The player is optimized for:
- 💻 **Desktop** - Full experience with gesture control
- 📱 **Tablet** - Touch-friendly interface
- 📲 **Mobile** - Responsive layout (gesture control limited on mobile)

## 🚨 Known Limitations

- Gesture control works best in well-lit environments
- Camera access required for hand gesture recognition
- Audio files must be CORS enabled
- Some browsers may require HTTPS for full functionality

## 💡 Tips for Best Experience

1. **Use Headphones** - For better audio quality
2. **Optimal Lighting** - Use natural or bright artificial light
3. **Clean Background** - Minimize visual clutter
4. **Steady Gestures** - Slow, deliberate hand movements
5. **Test First** - Try a gesture control gesture before playing music

## 🐛 Troubleshooting

### Camera Not Working
- Check browser permissions
- Ensure HTTPS (some browsers require it)
- Verify webcam is not in use by other apps

### No Hand Detection
- Improve lighting conditions
- Position hand clearer in frame
- Ensure hand is fully visible
- Check browser console for errors

### Audio Not Playing
- Verify audio URL is correct and CORS enabled
- Check browser console for network errors
- Try different audio format (MP3 recommended)

## 📞 Support

For issues or questions:
1. Check the browser console for error messages
2. Verify all files are in the correct directory
3. Test in a different browser
4. Ensure JavaScript is enabled

## 📄 License

This project is provided as-is for educational and personal use.

## 🎉 Enjoy Your Music!

GestureBeats brings a modern, interactive way to enjoy your music with gestures and beautiful 3D visuals. Have fun exploring!

---

**Made with ❤️ by GestureBeats Team**
