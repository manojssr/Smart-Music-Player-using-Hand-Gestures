// ===================================
// Music Player - Main Logic
// ===================================

class MusicPlayer {
    constructor() {
        // DOM Elements
        this.audioPlayer = document.getElementById('audioPlayer');
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.fastForwardBtn = document.getElementById('fastForwardBtn');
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
        this.volumeIcon = document.getElementById('volumeIcon');

        // State
        this.playlist = [];
        this.currentTrackIndex = 0;
        this.isPlaying = false;
        this.repeatMode = 0;
        this.isShuffle = false;
        this._gestureOpChain = Promise.resolve();
        this._lastPlayAlertAt = 0;

        this.init();
    }

    async init() {
        this.setupEventListeners();
        this.setupAlbum3D();
        await this.loadPlaylist();
        this.setupSpectrumVisualizer();
        this.setupAudioPlayer();
    }

    setupEventListeners() {
        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.prevBtn.addEventListener('click', () => this.previousTrack());
        this.nextBtn.addEventListener('click', () => this.nextTrack());
        this.fastForwardBtn.addEventListener('click', () => this.fastForward());
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        this.progressSlider.addEventListener('change', (e) => this.seek(e.target.value));
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.addSongBtn.addEventListener('click', () => this.addNewSong());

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

    setupAudioPlayer() {
        // Handle CORS issues with cross-origin audio
        this.audioPlayer.crossOrigin = 'anonymous';
        
        // Add error handling
        this.audioPlayer.addEventListener('error', (e) => {
            console.error('Audio error:', e);
            const error = this.audioPlayer.error;
            if (error) {
                console.error('Error code:', error.code, 'Message:', error.message);
                alert('Error loading audio: ' + error.message);
            }
        });
        
        this.audioPlayer.addEventListener('canplay', () => {
            console.log('✅ Audio ready to play:', this.songTitle.textContent);
        });
        
        this.audioPlayer.addEventListener('loadstart', () => {
            console.log('📥 Loading audio...');
        });
    }

    setupAlbum3D() {
        const container = document.querySelector('.album-container');
        if (!container) return;

        // Smooth transform transitions
        container.style.transition = 'transform 0.12s ease-out';
        container.style.transformStyle = 'preserve-3d';

        const onMove = (e) => {
            const rect = container.getBoundingClientRect();
            const x = ((e.clientX || (e.touches && e.touches[0].clientX)) - rect.left) / rect.width - 0.5;
            const y = ((e.clientY || (e.touches && e.touches[0].clientY)) - rect.top) / rect.height - 0.5;
            const rotateY = x * 20; // horizontal tilt
            const rotateX = -y * 12; // vertical tilt
            container.style.transform = `rotateY(${rotateY}deg) rotateX(${rotateX}deg)`;
        };

        container.addEventListener('mousemove', onMove);
        container.addEventListener('touchmove', onMove);
        container.addEventListener('mouseleave', () => {
            container.style.transform = '';
        });
        container.addEventListener('touchend', () => {
            container.style.transform = '';
        });
    }

    async loadPlaylist() {
        const result = await api.getPlaylist();
        if (result.success) {
            this.playlist = result.data;
            this.updatePlaylistUI();
            if (this.playlist.length > 0) {
                this.loadTrack(0);
            }
        }
    }

    updatePlaylistUI() {
        this.playlistList.innerHTML = '';
        this.playlist.forEach((track, index) => {
            const item = document.createElement('div');
            item.className = `list-group-item playlist-item ${index === this.currentTrackIndex ? 'active' : ''}`;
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
        if (track) {
            console.log('🎵 Loading track:', track.title, 'URL:', track.url);
            this.audioPlayer.src = track.url;
            this.audioPlayer.load(); // Force load
            this.songTitle.textContent = track.title;
            this.artistName.textContent = track.artist;
            this.currentTrackIndex = index;
        }
    }

    togglePlay() {
        if (this.audioPlayer.paused) {
            this.play();
        } else {
            this.pause();
        }
    }

    play() {
        console.log('▶️ Playing:', this.songTitle.textContent);
        const op = async () => {
            const playPromise = this.audioPlayer.play();
            if (playPromise !== undefined) {
                await playPromise;
            }
        };

        this._gestureOpChain = this._gestureOpChain.then(op).catch((error) => {
            const name = String(error?.name || '');
            const msg = String(error?.message || '');

            // Common when gestures trigger rapid play/pause toggles
            if (name === 'AbortError' || /interrupted/i.test(msg)) {
                console.debug('Play interrupted (ignored)');
                return;
            }

            console.error('Play error:', error);
            const now = Date.now();
            if (!this._lastPlayAlertAt || (now - this._lastPlayAlertAt) > 4000) {
                this._lastPlayAlertAt = now;
                alert('Failed to play audio: ' + (error?.message || error));
            }
        });
    }

    pause() {
        console.log('⏸️ Paused:', this.songTitle.textContent);
        this._gestureOpChain = this._gestureOpChain
            .then(() => { this.audioPlayer.pause(); })
            .catch(() => { });
    }

    stop() {
        console.log('⏹️ Stopped:', this.songTitle.textContent);
        this._gestureOpChain = this._gestureOpChain
            .then(() => {
                this.audioPlayer.pause();
                this.audioPlayer.currentTime = 0;
                this.updateProgress();
            })
            .catch(() => { });
    }

    async nextTrack() {
        const result = await api.nextTrack();
        if (result.track) {
            this.loadTrack(result.data.trackIndex);
            this.play();
            this.updatePlaylistUI();
        }
    }

    async previousTrack() {
        const result = await api.previousTrack();
        if (result.track) {
            this.loadTrack(result.data.trackIndex);
            this.play();
            this.updatePlaylistUI();
        }
    }

    async fastForward() {
        if (!this.audioPlayer.duration || isNaN(this.audioPlayer.duration)) {
            return;
        }

        const increment = 10;
        const nextTime = Math.min(this.audioPlayer.currentTime + increment, this.audioPlayer.duration);
        this.audioPlayer.currentTime = nextTime;
        this.updateProgress();
        await api.seek(Math.floor(nextTime));
    }

    seek(value) {
        const time = (value / 100) * this.audioPlayer.duration;
        this.audioPlayer.currentTime = time;
    }

    async setVolume(value) {
        this.audioPlayer.volume = value / 100;
        this.volumeValue.textContent = value;
        this.updateVolumeIcon(value);
        await api.setVolume(value);
    }

    async changeVolume(delta) {
        const current = parseInt(this.volumeSlider.value || '0', 10) || 0;
        const next = Math.max(0, Math.min(100, current + delta));
        this.volumeSlider.value = next;
        await this.setVolume(next);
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

    async toggleRepeat() {
        const result = await api.toggleRepeat();
        if (result.success) {
            this.repeatMode = result.data.repeatMode;
            this.updateRepeatUI();
        }
    }

    updateRepeatUI() {
        const repeatIcon = document.querySelector('#repeatBtn i');
        const repeatText = document.getElementById('repeatText');

        this.repeatBtn.classList.remove('active');

        switch (this.repeatMode) {
            case 0:
                repeatIcon.className = 'fas fa-repeat';
                repeatText.textContent = 'Off';
                break;
            case 1:
                repeatIcon.className = 'fas fa-repeat';
                repeatText.textContent = 'All';
                this.repeatBtn.classList.add('active');
                break;
            case 2:
                repeatIcon.className = 'fas fa-redo';
                repeatText.textContent = 'One';
                this.repeatBtn.classList.add('active');
                break;
        }
    }

    async toggleShuffle() {
        const result = await api.toggleShuffle();
        if (result.success) {
            this.isShuffle = result.data.isShuffle;
            this.updateShuffleUI();
        }
    }

    updateShuffleUI() {
        const shuffleText = document.getElementById('shuffleText');
        if (this.isShuffle) {
            this.shuffleBtn.classList.add('active');
            shuffleText.textContent = 'On';
        } else {
            this.shuffleBtn.classList.remove('active');
            shuffleText.textContent = 'Off';
        }
    }

    async handleTrackEnd() {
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
        const playIcon = this.playBtn.querySelector('i');
        if (this.isPlaying) {
            playIcon.className = 'fas fa-pause';
        } else {
            playIcon.className = 'fas fa-play';
        }
    }

    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    async addNewSong() {
        const url = prompt('Paste the song URL (must be CORS enabled):');
        if (!url) return;

        const trimmedUrl = url.trim();
        if (!trimmedUrl) return;

        const metadata = this.parseSongMetadataFromUrl(trimmedUrl);
        const result = await api.addSong(metadata.title, metadata.artist, trimmedUrl, 0);
        if (result.success) {
            await this.loadPlaylist();
            alert('Song added successfully!');
        } else {
            alert('Failed to add song: ' + (result.error || 'Unknown error'));
        }
    }

    parseSongMetadataFromUrl(url) {
        let title = 'New Song';
        let artist = 'Unknown Artist';

        try {
            const parsedUrl = new URL(url, window.location.href);
            const path = parsedUrl.pathname;
            const filename = path.split('/').filter(Boolean).pop() || '';
            if (filename) {
                title = filename.replace(/\.(mp3|wav|ogg|m4a|flac|aac|webm)$/i, '');
                title = title.replace(/[-_]+/g, ' ').trim();
                if (!title) {
                    title = 'New Song';
                }
            }
        } catch (error) {
            title = 'New Song';
        }

        return { title, artist };
    }

    setupSpectrumVisualizer() {
        const container = document.getElementById('spectrumVisualizer');
        if (!container) return;

        // Create spectrum bars
        for (let i = 0; i < 64; i++) {
            const bar = document.createElement('div');
            bar.className = 'spectrum-bar';
            container.appendChild(bar);
        }

        // Audio context for spectrum analysis
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;

            const source = audioContext.createMediaElementAudioSource(this.audioPlayer);
            source.connect(analyser);
            analyser.connect(audioContext.destination);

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

            this.audioPlayer.addEventListener('play', () => {
                audioContext.resume();
                animate();
            });
        } catch (error) {
            console.warn('Audio context not available:', error);
        }
    }
}

// Initialize player when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.musicPlayer = new MusicPlayer();
    console.log('🎵 Music Player initialized!');
});
