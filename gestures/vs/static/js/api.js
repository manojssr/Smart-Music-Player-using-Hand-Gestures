// ===================================
// API Manager - Handles Flask Backend
// ===================================

class APIManager {
    constructor() {
        // Prefer same-origin so this works on any host/port (local dev + deployment)
        this.baseURL = (window.location && window.location.origin)
            ? `${window.location.origin}/api`
            : 'http://localhost:5000/api';
    }

    async request(endpoint, method = 'GET', data = null) {
        try {
            const options = {
                method,
                headers: {
                    'Content-Type': 'application/json',
                }
            };

            if (data && (method === 'POST' || method === 'PUT')) {
                options.body = JSON.stringify(data);
            }

            const response = await fetch(`${this.baseURL}${endpoint}`, options);

            const isJson = (response.headers.get('content-type') || '').includes('application/json');
            const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '');

            if (!response.ok) {
                const message =
                    (payload && typeof payload === 'object' && (payload.error || payload.message)) ||
                    (typeof payload === 'string' && payload) ||
                    `HTTP error! status: ${response.status}`;
                throw new Error(message);
            }

            return payload ?? { success: true };
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Playlist Endpoints
    async getPlaylist() {
        return this.request('/playlist');
    }

    async addSong(title, artist, url, duration = 180) {
        return this.request('/playlist', 'POST', {
            title,
            artist,
            url,
            duration
        });
    }

    async deleteSong(songId) {
        return this.request(`/playlist/${songId}`, 'DELETE');
    }

    // Player State Endpoints
    async getPlayerState() {
        return this.request('/player/state');
    }

    async updatePlayerState(state) {
        return this.request('/player/state', 'PUT', state);
    }

    async play() {
        return this.request('/player/play', 'POST');
    }

    async pause() {
        return this.request('/player/pause', 'POST');
    }

    async nextTrack() {
        return this.request('/player/next', 'POST');
    }

    async previousTrack() {
        return this.request('/player/previous', 'POST');
    }

    async seek(time) {
        return this.request('/player/seek', 'POST', { time });
    }

    async setVolume(volume) {
        return this.request('/player/volume', 'POST', { volume });
    }

    async toggleRepeat() {
        return this.request('/player/repeat', 'POST');
    }

    async toggleShuffle() {
        return this.request('/player/shuffle', 'POST');
    }

    async playTrack(trackId) {
        return this.request(`/player/track/${trackId}`, 'POST');
    }

    async getCurrentTrack() {
        return this.request('/player/current');
    }

    async getStats() {
        return this.request('/stats');
    }

    async handleGesture(gesture) {
        return this.request('/gesture', 'POST', { gesture });
    }
}

// Export for use in other modules
const api = new APIManager();
