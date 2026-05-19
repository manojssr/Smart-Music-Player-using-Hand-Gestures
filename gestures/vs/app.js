// =======================
// MUSIC PLAYER APPLICATION
// =======================

class GestureBeatsPlayer {
    constructor() {
        // DOM Elements
        this.audioPlayer = document.getElementById('audioPlayer');
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.progressSlider = document.getElementById('progressSlider');
        this.progressFill = document.getElementById('progressFill');
        this.songTitle = document.getElementById('songTitle');
        this.artistName = document.getElementById('artistName');
        this.currentTimeEl = document.getElementById('currentTime');
        this.durationEl = document.getElementById('duration');
        this.volumeValue = document.getElementById('volumeValue');
        this.repeatBtn = document.getElementById('repeatBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.playlistList = document.getElementById('playlistList');
        this.addSongBtn = document.getElementById('addSongBtn');
        this.albumArt = document.getElementById('albumArt');
        this.toggleCameraBtn = document.getElementById('toggleCamera');
        this.gestureText = document.getElementById('gestureText');
        this.handStatus = document.getElementById('handStatus');
        this.volumeIcon = document.getElementById('volumeIcon');

        // Player State
        this.isPlaying = false;
        this.repeatMode = 0; // 0: off, 1: all, 2: one
        this.isShuffle = false;
        this.currentTrackIndex = 0;
        this.detectedGesture = null;
        this.lastGestureTime = 0;
        this.gestureDebounce = 500;

        // Playlist (Sample Data)
        this.playlist = [
            {
                id: 1,
                title: 'Midnight Dreams',
                artist: 'Luna Echo',
                duration: 240,
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
            },
            {
                id: 2,
                title: 'Neon Nights',
                artist: 'Cyber Pulse',
                duration: 200,
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
            },
            {
                id: 3,
                title: 'Digital Dawn',
                artist: 'Synth Wave',
                duration: 180,
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
            },
            {
                id: 4,
                title: 'Electric Horizon',
                artist: 'Neon Glow',
                duration: 220,
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
            },
            {
                id: 5,
                title: 'Cosmic Journey',
                artist: 'Space Traveler',
                duration: 260,
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
            }
        ];

        // Gesture Recognition
        this.hands = null;
        this.cameraStream = null;
        this.isGestureControlActive = false;
        this.gestureGuide = document.getElementById('gestureGuide');

        // Canvas for drawing
        this.canvas = document.getElementById('canvas');
        this.video = document.getElementById('video');
        this.canvasCtx = this.canvas.getContext('2d');

        // 3D Scene
        this.scene = null;
        this.camera = null;
        this.renderer = null;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadPlaylist();
        this.setupSpectralVisualizer();
        this.initMediaPipe();
        this.setupThreeJS();
    }

    setupEventListeners() {
        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.prevBtn.addEventListener('click', () => this.previousTrack());
        this.nextBtn.addEventListener('click', () => this.nextTrack());
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        this.progressSlider.addEventListener('change', (e) => this.seek(e.target.value));
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.addSongBtn.addEventListener('click', () => this.addNewSong());
        this.toggleCameraBtn.addEventListener('click', () => this.toggleGestureControl());

        this.audioPlayer.addEventListener('timeupdate', () => this.updateProgress());
        this.audioPlayer.addEventListener('loadedmetadata', () => this.updateDuration());
        this.audioPlayer.addEventListener('ended', () => this.handleTrackEnd());
        this.audioPlayer.addEventListener('play', () => {
            this.isPlaying = true;
            this.updatePlayButtonUI();
            this.albumArt.classList.add('playing');
            this.albumArt.classList.remove('paused');
        });
        this.audioPlayer.addEventListener('pause', () => {
            this.isPlaying = false;
            this.updatePlayButtonUI();
            this.albumArt.classList.add('paused');
            this.albumArt.classList.remove('playing');
        });
    }

    loadPlaylist() {
        this.updatePlaylistUI();
        this.loadTrack(0);
    }

    updatePlaylistUI() {
        this.playlistList.innerHTML = '';
        this.playlist.forEach((track, index) => {
            const item = document.createElement('div');
            item.className = `playlist-item ${index === this.currentTrackIndex ? 'active' : ''}`;
            item.innerHTML = `
                <div class="playlist-item-title">${track.title}</div>
                <div class="playlist-item-artist">${track.artist}</div>
                <div class="playlist-item-duration">${this.formatTime(track.duration)}</div>
            `;
            item.addEventListener('click', () => {
                this.currentTrackIndex = index;
                this.loadTrack(index);
                this.play();
                this.updatePlaylistUI();
            });
            this.playlistList.appendChild(item);
        });
    }

    loadTrack(index) {
        const track = this.playlist[index];
        this.audioPlayer.src = track.url;
        this.songTitle.textContent = track.title;
        this.artistName.textContent = track.artist;
        this.currentTrackIndex = index;
        this.updatePlaylistUI();
    }

    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    play() {
        this.audioPlayer.play();
    }

    pause() {
        this.audioPlayer.pause();
    }

    nextTrack() {
        if (this.isShuffle) {
            this.currentTrackIndex = Math.floor(Math.random() * this.playlist.length);
        } else {
            this.currentTrackIndex = (this.currentTrackIndex + 1) % this.playlist.length;
        }
        this.loadTrack(this.currentTrackIndex);
        this.play();
    }

    previousTrack() {
        this.currentTrackIndex = (this.currentTrackIndex - 1 + this.playlist.length) % this.playlist.length;
        this.loadTrack(this.currentTrackIndex);
        this.play();
    }

    seek(value) {
        const time = (value / 100) * this.audioPlayer.duration;
        this.audioPlayer.currentTime = time;
    }

    setVolume(value) {
        this.audioPlayer.volume = value / 100;
        this.volumeValue.textContent = value;
        this.updateVolumeIcon(value);
    }

    updateVolumeIcon(value) {
        if (value == 0) {
            this.volumeIcon.textContent = '🔇';
        } else if (value < 33) {
            this.volumeIcon.textContent = '🔈';
        } else if (value < 66) {
            this.volumeIcon.textContent = '🔉';
        } else {
            this.volumeIcon.textContent = '🔊';
        }
    }

    toggleRepeat() {
        this.repeatMode = (this.repeatMode + 1) % 3;
        const repeatIcon = document.getElementById('repeatIcon');
        const repeatText = document.getElementById('repeatText');

        switch (this.repeatMode) {
            case 0:
                this.repeatBtn.classList.remove('active');
                repeatIcon.textContent = '🔁';
                repeatText.textContent = 'Off';
                break;
            case 1:
                this.repeatBtn.classList.add('active');
                repeatIcon.textContent = '🔁';
                repeatText.textContent = 'All';
                break;
            case 2:
                this.repeatBtn.classList.add('active');
                repeatIcon.textContent = '🔂';
                repeatText.textContent = 'One';
                break;
        }
    }

    toggleShuffle() {
        this.isShuffle = !this.isShuffle;
        this.shuffleBtn.classList.toggle('active');
    }

    handleTrackEnd() {
        if (this.repeatMode === 2) {
            this.audioPlayer.currentTime = 0;
            this.play();
        } else {
            this.nextTrack();
        }
    }

    updateProgress() {
        if (this.audioPlayer.duration) {
            const percent = (this.audioPlayer.currentTime / this.audioPlayer.duration) * 100;
            this.progressFill.style.width = percent + '%';
            this.progressSlider.value = percent;
            this.currentTimeEl.textContent = this.formatTime(this.audioPlayer.currentTime);
        }
    }

    updateDuration() {
        this.durationEl.textContent = this.formatTime(this.audioPlayer.duration);
    }

    updatePlayButtonUI() {
        if (this.isPlaying) {
            this.playBtn.querySelector('span').textContent = '⏸';
        } else {
            this.playBtn.querySelector('span').textContent = '▶';
        }
    }

    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    addNewSong() {
        const title = prompt('Enter song title:');
        if (!title) return;
        const artist = prompt('Enter artist name:');
        if (!artist) return;
        const url = prompt('Enter song URL (must be CORS enabled):');
        if (!url) return;

        this.playlist.push({
            id: this.playlist.length + 1,
            title: title,
            artist: artist,
            duration: 180,
            url: url
        });
        this.updatePlaylistUI();
    }

    // =======================
    // GESTURE CONTROL
    // =======================

    async initMediaPipe() {
        const { Hands, FilesetResolver } = await window;

        try {
            const hands = await Hands.createInstance({
                baseOptions: {
                    modelAssetPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.binarypb'
                },
                runningMode: 'VIDEO',
                numHands: 2
            });
            this.hands = hands;
        } catch (error) {
            console.warn('MediaPipe initialization failed:', error);
            this.gestureText.textContent = 'Gesture unavailable';
        }
    }

    toggleGestureControl() {
        this.isGestureControlActive = !this.isGestureControlActive;

        if (this.isGestureControlActive) {
            this.startCamera();
            this.toggleCameraBtn.classList.add('active');
            this.toggleCameraBtn.querySelector('span').textContent = '👋 Disable Gestures';
            document.querySelector('.camera-container').classList.remove('camera-hidden');
        } else {
            this.stopCamera();
            this.toggleCameraBtn.classList.remove('active');
            this.toggleCameraBtn.querySelector('span').textContent = '👋 Enable Gestures';
            document.querySelector('.camera-container').classList.add('camera-hidden');
        }
    }

    startCamera() {
        if (!this.hands) {
            alert('Hand gesture recognition is not available in your browser');
            this.toggleCameraBtn.classList.remove('active');
            return;
        }

        navigator.mediaDevices
            .getUserMedia({ video: { width: 200, height: 150 } })
            .then((stream) => {
                this.cameraStream = stream;
                this.video.srcObject = stream;
                this.video.play();
                this.detectGestures();
            })
            .catch((error) => {
                console.error('Camera access denied:', error);
                this.gestureText.textContent = 'Camera access denied';
                this.toggleCameraBtn.classList.remove('active');
            });
    }

    stopCamera() {
        if (this.cameraStream) {
            this.cameraStream.getTracks().forEach((track) => track.stop());
            this.cameraStream = null;
        }
    }

    detectGestures() {
        const detectFrame = async () => {
            if (!this.hands || !this.isGestureControlActive) {
                return;
            }

            try {
                const results = await this.hands.detectForVideo(this.video, performance.now());
                this.processGestures(results);
                this.drawGestures(results);
            } catch (error) {
                console.error('Gesture detection error:', error);
            }

            if (this.isGestureControlActive) {
                requestAnimationFrame(detectFrame);
            }
        };

        detectFrame();
    }

    processGestures(results) {
        if (!results.landmarks || results.landmarks.length === 0) {
            this.handStatus.textContent = 'No hands detected';
            return;
        }

        this.handStatus.textContent = `${results.landmarks.length} hand(s) detected`;

        results.landmarks.forEach((landmarks, handIndex) => {
            const gesture = this.recognizeGesture(landmarks);
            if (gesture) {
                this.handleGesture(gesture);
            }
        });
    }

    recognizeGesture(landmarks) {
        // Key landmarks
        const thumb = landmarks[4];
        const index = landmarks[8];
        const middle = landmarks[12];
        const ring = landmarks[16];
        const pinky = landmarks[20];
        const palm = landmarks[0];

        // Calculate distances
        const indexToThumb = this.distance(index, thumb);
        const middleToThumb = this.distance(middle, thumb);
        const ringToThumb = this.distance(ring, thumb);
        const pinkyToThumb = this.distance(pinky, thumb);
        const indexToMiddle = this.distance(index, middle);
        const indexUp = index.y < landmarks[6].y;
        const middleUp = middle.y < landmarks[10].y;
        const ringUp = ring.y < landmarks[14].y;
        const pinkyUp = pinky.y < landmarks[18].y;
        const thumbUp = thumb.y < landmarks[2].y;

        // Peace Sign (Index and Middle up, others down) = Play/Pause
        if (indexUp && middleUp && !ringUp && !pinkyUp && indexToMiddle < 0.05) {
            return 'peace_sign';
        }

        // Thumbs Up (Thumb up, all fingers closed)
        if (thumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp) {
            return 'thumbs_up';
        }

        // Thumbs Down (Thumb down, all fingers closed)
        if (!thumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp) {
            return 'thumbs_down';
        }

        // Open Hand (All fingers up and spread)
        if (indexUp && middleUp && ringUp && pinkyUp && indexToThumb > 0.1) {
            return 'open_hand';
        }

        // Rock Sign (Index and Pinky up, middle and ring down)
        if (indexUp && !middleUp && !ringUp && pinkyUp) {
            return 'rock_sign';
        }

        // Fingers Crossed (Index and Middle crossed, Thumb across)
        if (Math.abs(index.x - middle.x) < 0.03 && indexUp && middleUp) {
            return 'fingers_crossed';
        }

        return null;
    }

    distance(point1, point2) {
        const dx = point1.x - point2.x;
        const dy = point1.y - point2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    handleGesture(gesture) {
        const now = Date.now();
        if (now - this.lastGestureTime < this.gestureDebounce) {
            return;
        }

        this.lastGestureTime = now;
        this.detectedGesture = gesture;
        this.gestureText.textContent = this.getGestureLabel(gesture);

        switch (gesture) {
            case 'peace_sign':
                this.togglePlay();
                break;
            case 'thumbs_up':
                this.nextTrack();
                break;
            case 'thumbs_down':
                this.previousTrack();
                break;
            case 'open_hand':
                // Volume control based on hand position
                this.handleVolumeGesture();
                break;
            case 'rock_sign':
                this.toggleShuffle();
                break;
            case 'fingers_crossed':
                this.toggleRepeat();
                break;
        }
    }

    handleVolumeGesture() {
        // Volume control would be enhanced with hand height tracking
        // For now, just toggle mute/unmute
        if (this.audioPlayer.volume === 0) {
            this.audioPlayer.volume = 0.7;
            this.volumeSlider.value = 70;
        } else {
            this.audioPlayer.volume = 0;
            this.volumeSlider.value = 0;
        }
        this.updateVolumeIcon(this.volumeSlider.value);
    }

    getGestureLabel(gesture) {
        const labels = {
            peace_sign: '✌️ Play/Pause',
            thumbs_up: '👍 Next',
            thumbs_down: '👎 Previous',
            open_hand: '🤚 Volume',
            rock_sign: '🤟 Shuffle',
            fingers_crossed: '🤞 Repeat'
        };
        return labels[gesture] || gesture;
    }

    drawGestures(results) {
        this.canvas.width = this.video.videoWidth;
        this.canvas.height = this.video.videoHeight;
        this.canvasCtx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (results.landmarks) {
            results.landmarks.forEach((landmarks) => {
                this.drawConnectors(landmarks);
                this.drawLandmarks(landmarks);
            });
        }
    }

    drawConnectors(landmarks) {
        const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
            [0, 5], [5, 6], [6, 7], [7, 8], // Index
            [0, 9], [9, 10], [10, 11], [11, 12], // Middle
            [0, 13], [13, 14], [14, 15], [15, 16], // Ring
            [0, 17], [17, 18], [18, 19], [19, 20] // Pinky
        ];

        this.canvasCtx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
        this.canvasCtx.lineWidth = 2;

        connections.forEach(([start, end]) => {
            const p1 = landmarks[start];
            const p2 = landmarks[end];
            this.canvasCtx.beginPath();
            this.canvasCtx.moveTo(p1.x * this.canvas.width, p1.y * this.canvas.height);
            this.canvasCtx.lineTo(p2.x * this.canvas.width, p2.y * this.canvas.height);
            this.canvasCtx.stroke();
        });
    }

    drawLandmarks(landmarks) {
        this.canvasCtx.fillStyle = 'rgba(255, 0, 110, 0.8)';
        landmarks.forEach((point) => {
            this.canvasCtx.beginPath();
            this.canvasCtx.arc(
                point.x * this.canvas.width,
                point.y * this.canvas.height,
                3,
                0,
                2 * Math.PI
            );
            this.canvasCtx.fill();
        });
    }

    // =======================
    // 3D VISUALIZATION
    // =======================

    setupThreeJS() {
        const container = document.getElementById('backgroundScene');
        if (!container) return;

        const width = window.innerWidth;
        const height = window.innerHeight;

        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0e27);

        // Camera
        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        this.camera.position.z = 5;

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(this.renderer.domElement);

        // Create 3D objects
        this.create3DObjects();
        this.animate3D();

        window.addEventListener('resize', () => this.onWindowResize());
    }

    create3DObjects() {
        // Floating cubes
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshPhongMaterial({
            color: 0x00d4ff,
            emissive: 0x00a0cc,
            wireframe: false
        });

        for (let i = 0; i < 5; i++) {
            const cube = new THREE.Mesh(geometry, material);
            cube.position.set(
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10
            );
            cube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            cube.scale.set(
                Math.random() * 2 + 1,
                Math.random() * 2 + 1,
                Math.random() * 2 + 1
            );
            this.scene.add(cube);
        }

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        const pointLight = new THREE.PointLight(0x00d4ff, 1);
        pointLight.position.set(5, 5, 5);
        this.scene.add(pointLight);

        const pointLight2 = new THREE.PointLight(0xff006e, 0.8);
        pointLight2.position.set(-5, -5, 5);
        this.scene.add(pointLight2);
    }

    animate3D() {
        if (!this.renderer) return;

        requestAnimationFrame(() => this.animate3D());

        // Rotate objects
        this.scene.children.forEach((child) => {
            if (child instanceof THREE.Mesh) {
                child.rotation.x += 0.002;
                child.rotation.y += 0.003;
            }
        });

        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        if (this.camera && this.renderer) {
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(width, height);
        }
    }

    // =======================
    // SPECTRUM VISUALIZER
    // =======================

    setupSpectralVisualizer() {
        const container = document.getElementById('spectrumVisualizer');
        if (!container) return;

        // Create spectrum bars
        for (let i = 0; i < 64; i++) {
            const bar = document.createElement('div');
            bar.className = 'spectrum-bar';
            container.appendChild(bar);
        }

        // Audio context for spectrum analysis
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;

        // Connect audio player to analyzer
        const source = audioContext.createMediaElementAudioSource(this.audioPlayer);
        source.connect(analyser);
        analyser.connect(audioContext.destination);

        // Animate spectrum
        const animate = () => {
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            analyser.getByteFrequencyData(dataArray);

            const bars = container.querySelectorAll('.spectrum-bar');
            bars.forEach((bar, i) => {
                const height = (dataArray[i] / 255) * 50 + 20;
                bar.style.height = height + 'px';
            });

            requestAnimationFrame(animate);
        };

        // Start animation on first play
        this.audioPlayer.addEventListener('play', () => {
            audioContext.resume();
            animate();
        });
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const player = new GestureBeatsPlayer();
    console.log('🎵 GestureBeats Player initialized!');
});
