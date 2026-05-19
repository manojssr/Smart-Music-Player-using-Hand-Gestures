// ===================================
// Hand Gesture Recognition
// ===================================

class GestureController {
    constructor() {
        // DOM Elements
        this.toggleCameraBtn = document.getElementById('toggleCamera');
        this.cameraContainer = document.getElementById('cameraContainer');
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.canvasCtx = this.canvas.getContext('2d');
        this.gestureText = document.getElementById('gestureText');
        this.handStatus = document.getElementById('handStatus');

        // State
        this.isGestureActive = false;
        this.cameraStream = null;
        this.hands = null;
        this.detectedGesture = null;

        // Gesture stability + cooldown (more reliable, fewer false triggers)
        this.stabilityFrames = 4;
        this.stableGesture = null;
        this.stableCount = 0;
        this.lastTriggered = { gesture: null, at: 0 };
        this.gestureCooldownMs = {
            peace_sign: 800,
            thumbs_up: 800,
            thumbs_down: 800,
            open_hand: 1500,
            rock_sign: 1000,
            fingers_crossed: 1000,
            ok_sign: 1000,
            custom: 900
        };

        // Additional action throttling (prevents rapid alternation from causing audio "interrupted" errors)
        this.lastActionTriggered = { action: null, at: 0 };
        this.lastAnyActionAt = 0;
        this.anyActionCooldownMs = 250;
        this.actionCooldownMs = {
            play: 700,
            pause: 700,
            stop: 900,
            toggle_play: 700,
            next: 900,
            previous: 900,
            volume_up: 250,
            volume_down: 250,
            volume_toggle: 800,
            shuffle: 800,
            repeat: 800
        };

        // Custom gestures (stored locally)
        this.customGestureStoreKey = 'gesturebeats.customGestures.v1';
        this.customGestures = this.loadCustomGestures();

        // Built-in gesture -> action mapping (user configurable)
        this.builtInMapStoreKey = 'gesturebeats.builtInGestureMap.v1';
        this.builtInGestureMap = this.loadBuiltInGestureMap();
        this.training = {
            active: false,
            name: '',
            action: 'toggle_play',
            samples: [],
            targetSamples: 45, // ~1.5s @ 30fps
            trainedVector: null
        };

        this.init();
    }

    async init() {
        this.setupEventListeners();
        await this.initMediaPipe();
        // allow dragging the camera overlay
        this.enableDrag();
        // Custom gesture "session" (training UI)
        this.initCustomGestureUI();
        // Do NOT auto-start camera — require an explicit click to request permission
    }

    setupEventListeners() {
        this.toggleCameraBtn.addEventListener('click', () => this.toggleGestureControl());
    }

    async initMediaPipe() {
        try {
            if (!window.Hands) {
                console.error('MediaPipe Hands library not loaded');
                this.gestureText.textContent = 'MediaPipe not loaded';
                return;
            }

            this.hands = new window.Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });

            this.hands.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });

            this.hands.onResults((results) => {
                this.processGestures(results);
                this.drawGestures(results);
            });

            // The 'send' function will be called inside detectGestures
            console.log('✅ MediaPipe loaded successfully');
        } catch (error) {
            console.error('MediaPipe initialization failed:', error);
            this.gestureText.textContent = 'MediaPipe error: ' + error.message;
        }
    }

    toggleGestureControl() {
        this.isGestureActive = !this.isGestureActive;

        if (this.isGestureActive) {
            this.toggleCameraBtn.classList.add('active');
            this.toggleCameraBtn.innerHTML = '<i class="fas fa-hand-paper"></i> Disable Gestures';
            this.startCamera();
        } else {
            this.stopCamera();
            this.toggleCameraBtn.classList.remove('active');
            this.toggleCameraBtn.innerHTML = '<i class="fas fa-hand-paper"></i> Enable Gestures';
        }
    }

    startCamera() {
        if (!this.hands) {
            console.error('Hands not initialized');
            alert('⚠️ Hand gesture recognition failed to load. Check console for errors.');
            this.toggleCameraBtn.classList.remove('active');
            this.isGestureActive = false;
            return;
        }

        // Check permission state where supported
        const tryStart = async () => {
            try {
                if (navigator.permissions && navigator.permissions.query) {
                    try {
                        const status = await navigator.permissions.query({ name: 'camera' });
                        if (status.state === 'denied') {
                            this.gestureText.textContent = '❌ Camera denied — allow in settings';
                            this.handStatus.textContent = 'Check browser camera permissions';
                            this.toggleCameraBtn.classList.remove('active');
                            this.isGestureActive = false;
                            return;
                        }
                    } catch (e) {
                        console.log('Permission query not supported');
                    }
                }

                console.log('Requesting camera access...');
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { width: 320, height: 240, facingMode: 'user' } 
                });
                
                this.cameraStream = stream;
                this.video.srcObject = stream;
                this.video.onloadedmetadata = () => {
                    this.video.play().catch(e => console.error('Video play error:', e));
                };
                
                this.cameraContainer.classList.remove('camera-hidden');
                this.gestureText.textContent = '👋 Initializing...';
                this.handStatus.textContent = 'Position your hand';
                console.log('✅ Camera started, detecting gestures...');
                this.detectGestures();
            } catch (error) {
                console.error('Camera error:', error);
                this.gestureText.textContent = '❌ Camera access denied';
                this.handStatus.textContent = error.name;
                this.toggleCameraBtn.classList.remove('active');
                this.isGestureActive = false;
            }
        };

        tryStart();
    }

    stopCamera() {
        if (this.cameraStream) {
            this.cameraStream.getTracks().forEach((track) => track.stop());
            this.cameraStream = null;
        }
        this.cameraContainer.classList.add('camera-hidden');
        this.detectedGesture = null;
        this.stableGesture = null;
        this.stableCount = 0;
        this.lastTriggered = { gesture: null, at: 0 };
        this.gestureText.textContent = 'Gestures disabled';
        this.handStatus.textContent = 'Camera off';
    }

    enableDrag() {
        const el = this.cameraContainer;
        if (!el) return;
        el.style.cursor = 'move';

        let isDown = false;
        let startX = 0;
        let startY = 0;
        let origLeft = 0;
        let origTop = 0;

        el.addEventListener('mousedown', (e) => {
            isDown = true;
            startX = e.clientX;
            startY = e.clientY;
            // compute current position
            const rect = el.getBoundingClientRect();
            origLeft = rect.left;
            origTop = rect.top;
            document.body.style.userSelect = 'none';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            el.style.right = 'auto';
            el.style.left = (origLeft + dx) + 'px';
            el.style.top = (origTop + dy) + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (!isDown) return;
            isDown = false;
            document.body.style.userSelect = 'auto';
        });
    }

    detectGestures() {
        if (!this.hands || !this.isGestureActive) {
            return;
        }

        const video = this.video;
        const hands = this.hands;

        const detectFrame = async () => {
            if (this.isGestureActive && video.readyState >= 2) {
                await hands.send({ image: video });
            }
            if (this.isGestureActive) {
                requestAnimationFrame(detectFrame);
            }
        };

        detectFrame();
    }

    processGestures(results) {
        // MediaPipe Hands uses `multiHandLandmarks` (keep fallback for older/modified builds)
        const landmarkSets = results?.multiHandLandmarks || results?.landmarks || [];

        if (!landmarkSets || landmarkSets.length === 0) {
            this.handStatus.textContent = 'No hands detected';
            this.gestureText.textContent = this.isGestureActive ? 'No gesture' : 'Gestures disabled';
            if (this.training.active) this.updateTrainingUI({ state: 'waiting' });
            this.stableGesture = null;
            this.stableCount = 0;
            return;
        }

        this.handStatus.textContent = `${landmarkSets.length} hand(s) detected`;

        if (this.training.active) {
            // Use the first detected hand for training to keep samples consistent.
            this.captureTrainingSample(landmarkSets[0]);
            return;
        }

        const gestures = landmarkSets
            .map((landmarks) => this.recognizeGesture(landmarks))
            .filter(Boolean);

        const gesture = this.chooseGesture(gestures);
        this.detectedGesture = gesture;
        this.gestureText.textContent = gesture ? this.getGestureLabel(gesture) : 'No gesture';
        this.maybeTriggerGesture(gesture);
    }

    chooseGesture(gestures) {
        if (!gestures || gestures.length === 0) return null;
        const priority = [
            (g) => typeof g === 'string' && g.startsWith('custom:'),
            (g) => g === 'ok_sign',
            (g) => g === 'peace_sign',
            (g) => g === 'fingers_crossed',
            (g) => g === 'thumbs_up',
            (g) => g === 'thumbs_down',
            (g) => g === 'open_hand',
            (g) => g === 'rock_sign'
        ];

        for (const pred of priority) {
            const hit = gestures.find(pred);
            if (hit) return hit;
        }

        return gestures[0];
    }

    maybeTriggerGesture(gesture) {
        if (!gesture) return;

        if (gesture === this.stableGesture) {
            this.stableCount += 1;
        } else {
            this.stableGesture = gesture;
            this.stableCount = 1;
        }

        if (this.stableCount < this.stabilityFrames) return;

        const now = Date.now();
        const cooldown =
            gesture.startsWith('custom:') ? this.gestureCooldownMs.custom : (this.gestureCooldownMs[gesture] ?? 800);

        if (this.lastTriggered.gesture === gesture && (now - this.lastTriggered.at) < cooldown) {
            return;
        }

        this.lastTriggered = { gesture, at: now };
        this.handleGesture(gesture);
    }

    recognizeGesture(landmarks) {
        // Custom gestures (if any) take priority when confidently matched
        const customMatch = this.matchCustomGesture(landmarks);
        if (customMatch) return customMatch;

        // Key landmarks
        const thumb = landmarks[4];
        const index = landmarks[8];
        const middle = landmarks[12];
        const ring = landmarks[16];
        const pinky = landmarks[20];

        // Calculate if fingers are up
        const indexUp = index.y < landmarks[6].y;
        const middleUp = middle.y < landmarks[10].y;
        const ringUp = ring.y < landmarks[14].y;
        const pinkyUp = pinky.y < landmarks[18].y;
        const thumbUp = thumb.y < (landmarks[2].y - 0.02);
        const thumbDown = thumb.y > (landmarks[2].y + 0.02);

        // Calculate distances
        const indexToMiddle = this.distance(index, middle);
        const indexToThumb = this.distance(index, thumb);
        const thumbToIndex = this.distance(thumb, index);

        // Thumbs Up (Thumb up, all fingers closed)
        if (thumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp) {
            return 'thumbs_up';
        }

        // Thumbs Down (Thumb down, all fingers closed)
        if (thumbDown && !indexUp && !middleUp && !ringUp && !pinkyUp) {
            return 'thumbs_down';
        }

        // OK Sign (thumb + index touching, other fingers up)
        if (thumbToIndex < 0.045 && middleUp && ringUp && pinkyUp) {
            return 'ok_sign';
        }

        // Fingers Crossed (Index and Middle close together while up)
        if (indexUp && middleUp && indexToMiddle < 0.03) {
            return 'fingers_crossed';
        }

        // Peace Sign (Index and Middle up, others down, separated)
        if (indexUp && middleUp && !ringUp && !pinkyUp && indexToMiddle > 0.04) {
            return 'peace_sign';
        }

        // Open Hand (All fingers up and spread)
        if (indexUp && middleUp && ringUp && pinkyUp && indexToThumb > 0.08) {
            return 'open_hand';
        }

        // Rock Sign (Index and Pinky up, middle and ring down)
        if (indexUp && !middleUp && !ringUp && pinkyUp) {
            return 'rock_sign';
        }

        return null;
    }

    distance(point1, point2) {
        const dx = point1.x - point2.x;
        const dy = point1.y - point2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    handleGesture(gesture) {
        const label = this.getGestureLabel(gesture);
        this.gestureText.textContent = label;

        // Flash effect on gesture detection
        this.cameraContainer.style.boxShadow = '0 0 30px rgba(0, 240, 255, 0.9)';
        setTimeout(() => {
            this.cameraContainer.style.boxShadow = '0 0 20px rgba(0, 212, 255, 0.3)';
        }, 200);

        // Send to backend (best-effort)
        api.handleGesture(gesture);

        // Handle gesture action (built-in mapping or custom gesture action)
        if (gesture.startsWith('custom:')) {
            this.handleCustomGestureAction(gesture);
            return;
        }

        const map = this.builtInGestureMap || this.defaultBuiltInGestureMap();
        const action = map[gesture] || this.defaultBuiltInGestureMap()[gesture];
        this.performAction(action);
    }

    performAction(action) {
        if (!action || action === 'none') return;

        // Backward compat for previously saved custom gestures
        if (action === 'play_pause') action = 'toggle_play';
        if (action === 'volume') action = 'volume_toggle';

        const now = Date.now();
        if ((now - this.lastAnyActionAt) < this.anyActionCooldownMs) return;

        const cooldown = this.actionCooldownMs[action] ?? 500;
        if (this.lastActionTriggered.action === action && (now - this.lastActionTriggered.at) < cooldown) {
            return;
        }
        this.lastAnyActionAt = now;
        this.lastActionTriggered = { action, at: now };

        switch (action) {
            case 'play':
                window.musicPlayer?.play();
                break;
            case 'pause':
                window.musicPlayer?.pause();
                break;
            case 'stop':
                window.musicPlayer?.stop?.();
                break;
            case 'toggle_play':
                window.musicPlayer?.togglePlay();
                break;
            case 'next':
                window.musicPlayer?.nextTrack();
                break;
            case 'previous':
                window.musicPlayer?.previousTrack();
                break;
            case 'volume_up':
                window.musicPlayer?.changeVolume?.(10);
                break;
            case 'volume_down':
                window.musicPlayer?.changeVolume?.(-10);
                break;
            case 'volume_toggle':
                this.handleVolumeToggle();
                break;
            case 'shuffle':
                window.musicPlayer?.toggleShuffle();
                break;
            case 'repeat':
                window.musicPlayer?.toggleRepeat();
                break;
        }
    }

    handleVolumeToggle() {
        if (!window.musicPlayer) return;
        const currentVolume = parseInt(window.musicPlayer.volumeSlider.value || '0', 10) || 0;
        if (currentVolume === 0) {
            window.musicPlayer.setVolume(70);
        } else {
            window.musicPlayer.setVolume(0);
        }
    }

    getGestureLabel(gesture) {
        if (gesture.startsWith('custom:')) {
            const id = gesture.slice('custom:'.length);
            const match = this.customGestures.find((g) => g.id === id);
            return match ? `Custom: ${match.name}` : 'Custom Gesture';
        }

        const map = this.builtInGestureMap || this.defaultBuiltInGestureMap();
        const action = map[gesture] || this.defaultBuiltInGestureMap()[gesture];
        return action ? this.actionLabel(action) : gesture;
    }

    drawGestures(results) {
        // Set canvas size to match video
        this.canvas.width = this.video.videoWidth;
        this.canvas.height = this.video.videoHeight;
        
        // Clear canvas with semi-transparent background
        this.canvasCtx.fillStyle = 'rgba(10, 14, 39, 0.1)';
        this.canvasCtx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const landmarkSets = results?.multiHandLandmarks || results?.landmarks || [];

        if (landmarkSets && landmarkSets.length > 0) {
            landmarkSets.forEach((landmarks, idx) => {
                this.drawConnectors(landmarks);
                this.drawLandmarks(landmarks);
            });
        } else {
            // Show "no hands" message
            this.canvasCtx.fillStyle = 'rgba(255, 0, 110, 0.6)';
            this.canvasCtx.font = 'bold 14px Arial';
            this.canvasCtx.fillText('No hands detected', 10, 20);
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

        this.canvasCtx.strokeStyle = 'rgba(0, 212, 255, 0.8)';
        this.canvasCtx.lineWidth = 3;
        this.canvasCtx.lineCap = 'round';
        this.canvasCtx.lineJoin = 'round';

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
        landmarks.forEach((point, idx) => {
            // Main landmarks in bright magenta
            this.canvasCtx.fillStyle = 'rgba(255, 0, 110, 0.9)';
            this.canvasCtx.beginPath();
            this.canvasCtx.arc(
                point.x * this.canvas.width,
                point.y * this.canvas.height,
                5,
                0,
                2 * Math.PI
            );
            this.canvasCtx.fill();

            // Outer glow
            this.canvasCtx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
            this.canvasCtx.lineWidth = 2;
            this.canvasCtx.beginPath();
            this.canvasCtx.arc(
                point.x * this.canvas.width,
                point.y * this.canvas.height,
                8,
                0,
                2 * Math.PI
            );
            this.canvasCtx.stroke();
        });
    }

    // ===================================
    // Custom Gestures (Local Training)
    // ===================================

    loadCustomGestures() {
        try {
            const raw = localStorage.getItem(this.customGestureStoreKey);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            console.warn('Failed to load custom gestures:', e);
            return [];
        }
    }

    saveCustomGestures() {
        try {
            localStorage.setItem(this.customGestureStoreKey, JSON.stringify(this.customGestures));
        } catch (e) {
            console.warn('Failed to save custom gestures:', e);
        }
    }

    initCustomGestureUI() {
        const guideBody = document.querySelector('.gesture-guide .card-body');
        if (!guideBody) return;

        const section = document.createElement('div');
        section.className = 'mt-3 pt-3 border-top border-secondary';
        section.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-2">
                <strong class="text-primary small"><i class="fas fa-star"></i> Custom Gestures</strong>
                <button type="button" class="btn btn-sm btn-outline-primary" id="openGestureStudioBtn">
                    <i class="fas fa-sliders"></i> Manage
                </button>
            </div>
            <div id="customGestureQuickList" class="small text-light">No custom gestures yet.</div>
        `;
        guideBody.appendChild(section);

        if (!document.getElementById('gestureStudioModal')) {
            const modalWrap = document.createElement('div');
            modalWrap.innerHTML = `
                <div class="modal fade" id="gestureStudioModal" tabindex="-1" aria-hidden="true">
                    <div class="modal-dialog modal-dialog-centered modal-lg">
                        <div class="modal-content bg-darker border-primary">
                            <div class="modal-header border-primary">
                                <h5 class="modal-title text-primary"><i class="fas fa-hand"></i> Gesture Studio</h5>
                                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div class="modal-body">
                                <div class="row g-3">
                                    <div class="col-md-5">
                                        <label class="form-label small text-uppercase text-muted">Gesture Name</label>
                                        <input id="cgName" class="form-control bg-dark text-light border-primary" placeholder="e.g., Palm Twist" maxlength="24" />
                                    </div>
                                    <div class="col-md-5">
                                        <label class="form-label small text-uppercase text-muted">Action</label>
                                        <select id="cgAction" class="form-select bg-dark text-light border-primary">
                                            <option value="play">Play</option>
                                            <option value="pause">Pause</option>
                                            <option value="stop">Stop</option>
                                            <option value="toggle_play">Play / Pause (Toggle)</option>
                                            <option value="next">Next Track</option>
                                            <option value="previous">Previous Track</option>
                                            <option value="volume_up">Volume Up</option>
                                            <option value="volume_down">Volume Down</option>
                                            <option value="volume_toggle">Volume Toggle</option>
                                            <option value="shuffle">Shuffle</option>
                                            <option value="repeat">Repeat</option>
                                        </select>
                                    </div>
                                    <div class="col-md-2 d-grid">
                                        <label class="form-label small text-uppercase text-muted">&nbsp;</label>
                                        <button id="cgStart" class="btn btn-gradient btn-sm"><i class="fas fa-circle-dot"></i> Capture</button>
                                    </div>

                                    <div class="col-12">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <div id="cgStatus" class="small text-muted">Tip: enable gestures, then hold your hand steady while capturing.</div>
                                            <div class="small text-muted"><span id="cgProgressText">0%</span></div>
                                        </div>
                                        <div class="progress mt-2" style="height: 8px;">
                                            <div id="cgProgressBar" class="progress-bar bg-gradient" role="progressbar" style="width: 0%"></div>
                                        </div>
                                    </div>

                                    <div class="col-12 mt-3">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <strong class="text-primary small">Saved Custom Gestures</strong>
                                            <button id="cgSave" class="btn btn-outline-success btn-sm" disabled>
                                                <i class="fas fa-floppy-disk"></i> Save
                                            </button>
                                        </div>
                                        <div id="cgList" class="small"></div>
                                    </div>

                                    <div class="col-12 mt-4 pt-3 border-top border-secondary">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <strong class="text-primary small"><i class="fas fa-sliders"></i> Built-in Gesture Mapping</strong>
                                            <button id="cgMapSave" class="btn btn-outline-primary btn-sm">
                                                <i class="fas fa-floppy-disk"></i> Save Mapping
                                            </button>
                                        </div>
                                        <div class="small text-muted mb-2">Map each sign to a different action (no duplicates).</div>
                                        <div id="builtInMappingUI" class="small"></div>
                                    </div>
                                </div>
                            </div>
                            <div class="modal-footer border-primary">
                                <button type="button" class="btn btn-sm btn-outline-primary" data-bs-dismiss="modal">Close</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modalWrap.firstElementChild);
        }

        const openBtn = document.getElementById('openGestureStudioBtn');
        const modalEl = document.getElementById('gestureStudioModal');
        const modal = modalEl && window.bootstrap ? new bootstrap.Modal(modalEl) : null;

        openBtn?.addEventListener('click', () => {
            this.refreshCustomGestureUI();
            this.renderBuiltInMappingUI();
            modal?.show();
        });

        document.getElementById('cgStart')?.addEventListener('click', () => {
            const name = (document.getElementById('cgName')?.value || '').trim();
            const action = document.getElementById('cgAction')?.value || 'toggle_play';
            if (!name) {
                alert('Please enter a gesture name.');
                return;
            }
            this.startTraining(name, action);
        });

        document.getElementById('cgSave')?.addEventListener('click', () => {
            this.saveTrainedGesture();
        });

        document.getElementById('cgMapSave')?.addEventListener('click', () => {
            this.saveBuiltInGestureMapFromUI();
        });

        this.refreshCustomGestureUI();
    }

    refreshCustomGestureUI() {
        const quick = document.getElementById('customGestureQuickList');
        if (quick) {
            if (!this.customGestures.length) {
                quick.textContent = 'No custom gestures yet.';
            } else {
                quick.innerHTML = this.customGestures
                    .slice(0, 4)
                    .map((g) => `<div class="text-light">Custom: ${this.escapeHtml(g.name)} <span class="text-muted">→ ${this.actionLabel(g.action)}</span></div>`)
                    .join('') + (this.customGestures.length > 4 ? `<div class="text-muted">+${this.customGestures.length - 4} more…</div>` : '');
            }
        }

        const list = document.getElementById('cgList');
        if (list) {
            if (!this.customGestures.length) {
                list.innerHTML = `<div class="text-muted">No saved gestures. Create one using “Capture”.</div>`;
            } else {
                list.innerHTML = this.customGestures.map((g) => `
                    <div class="d-flex justify-content-between align-items-center p-2 mb-2 rounded" style="background: rgba(0,212,255,0.06); border: 1px solid rgba(0,212,255,0.15);">
                        <div>
                            <div class="text-light fw-bold">Custom: ${this.escapeHtml(g.name)}</div>
                            <div class="text-muted small">${this.actionLabel(g.action)}</div>
                        </div>
                        <div class="d-flex gap-2">
                            <button class="btn btn-sm btn-outline-primary" data-cg-edit="${g.id}" title="Edit">
                                <i class="fas fa-pen"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" data-cg-delete="${g.id}" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('');

                list.querySelectorAll('[data-cg-edit]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-cg-edit');
                        this.editCustomGesture(id);
                    });
                });

                list.querySelectorAll('[data-cg-delete]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-cg-delete');
                        this.customGestures = this.customGestures.filter((x) => x.id !== id);
                        this.saveCustomGestures();
                        this.refreshCustomGestureUI();
                    });
                });
            }
        }
    }

    startTraining(name, action) {
        if (!this.isGestureActive) {
            alert('Please enable gestures first (click “Enable Gestures”).');
            return;
        }

        this.training.active = true;
        this.training.name = name;
        this.training.action = action;
        this.training.samples = [];
        this.training.trainedVector = null;

        this.updateTrainingUI({ state: 'capturing', progress: 0 });
    }

    captureTrainingSample(landmarks) {
        if (!this.training.active) return;

        const vector = this.vectorizeLandmarks(landmarks);
        if (!vector) return;

        this.training.samples.push(vector);

        const progress = Math.min(1, this.training.samples.length / this.training.targetSamples);
        this.updateTrainingUI({ state: 'capturing', progress });

        if (this.training.samples.length >= this.training.targetSamples) {
            this.training.active = false;
            this.training.trainedVector = this.averageVectors(this.training.samples);
            this.updateTrainingUI({ state: 'ready', progress: 1 });
        }
    }

    saveTrainedGesture() {
        if (!this.training.trainedVector) return;

        const id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `cg_${Date.now()}_${Math.random().toString(16).slice(2)}`;
        this.customGestures.push({
            id,
            name: this.training.name,
            action: this.training.action,
            vector: this.training.trainedVector,
            threshold: 0.14
        });

        this.saveCustomGestures();
        this.training.samples = [];
        this.training.trainedVector = null;
        this.updateTrainingUI({ state: 'idle', progress: 0 });
        this.refreshCustomGestureUI();
    }

    updateTrainingUI({ state, progress } = {}) {
        const statusEl = document.getElementById('cgStatus');
        const progressText = document.getElementById('cgProgressText');
        const bar = document.getElementById('cgProgressBar');
        const saveBtn = document.getElementById('cgSave');

        if (typeof progress === 'number') {
            const pct = Math.round(progress * 100);
            if (progressText) progressText.textContent = `${pct}%`;
            if (bar) bar.style.width = `${pct}%`;
        }

        if (statusEl) {
            if (state === 'waiting') statusEl.textContent = 'Waiting for a hand… keep your gesture in frame.';
            if (state === 'capturing') statusEl.textContent = 'Capturing… hold the gesture steady.';
            if (state === 'ready') statusEl.textContent = 'Capture complete. Click “Save”.';
            if (state === 'idle') statusEl.textContent = 'Tip: enable gestures, then hold your hand steady while capturing.';
        }

        if (saveBtn) {
            saveBtn.disabled = !this.training.trainedVector;
        }
    }

    matchCustomGesture(landmarks) {
        if (!this.customGestures.length) return null;
        const vector = this.vectorizeLandmarks(landmarks);
        if (!vector) return null;

        let best = null;
        for (const g of this.customGestures) {
            if (!g.vector || !Array.isArray(g.vector)) continue;
            const d = this.vectorDistance(vector, g.vector);
            if (best === null || d < best.d) best = { id: g.id, d, threshold: g.threshold ?? 0.14 };
        }

        if (!best) return null;
        if (best.d <= best.threshold) return `custom:${best.id}`;
        return null;
    }

    handleCustomGestureAction(gesture) {
        const id = gesture.slice('custom:'.length);
        const match = this.customGestures.find((g) => g.id === id);
        if (!match) return;

        this.performAction(match.action);
    }

    actionLabel(action) {
        const labels = {
            none: 'Disabled',
            play: 'Play',
            pause: 'Pause',
            stop: 'Stop',
            toggle_play: 'Play / Pause (Toggle)',
            next: 'Next Track',
            previous: 'Previous Track',
            volume_up: 'Volume Up',
            volume_down: 'Volume Down',
            volume_toggle: 'Volume Toggle',
            play_pause: 'Play / Pause (Legacy)',
            volume: 'Volume Toggle (Legacy)',
            shuffle: 'Shuffle',
            repeat: 'Repeat'
        };
        return labels[action] || action;
    }

    editCustomGesture(id) {
        const g = this.customGestures.find((x) => x.id === id);
        if (!g) return;

        const name = (prompt('Edit gesture name:', g.name) || '').trim();
        if (!name) return;

        const action = (prompt(
            'Edit action (play, pause, stop, toggle_play, next, previous, volume_up, volume_down, volume_toggle, shuffle, repeat):',
            g.action
        ) || '').trim();
        if (!action) return;

        const allowed = new Set([
            'play',
            'pause',
            'stop',
            'toggle_play',
            'next',
            'previous',
            'volume_up',
            'volume_down',
            'volume_toggle',
            'shuffle',
            'repeat',
            // legacy
            'play_pause',
            'volume'
        ]);
        if (!allowed.has(action)) {
            alert('Invalid action. Please use one of the listed actions.');
            return;
        }

        g.name = name;
        g.action = action;
        this.saveCustomGestures();
        this.refreshCustomGestureUI();
    }

    builtInGestures() {
        return [
            { id: 'peace_sign', label: '✌️ Peace Sign' },
            { id: 'fingers_crossed', label: '🤞 Fingers Crossed' },
            { id: 'ok_sign', label: '👌 OK Sign' },
            { id: 'thumbs_up', label: '👍 Thumbs Up' },
            { id: 'thumbs_down', label: '👎 Thumbs Down' },
            { id: 'open_hand', label: '🤚 Open Hand' },
            { id: 'rock_sign', label: '🤟 Rock Sign' }
        ];
    }

    builtInActions() {
        return [
            { id: 'play', label: 'Play' },
            { id: 'pause', label: 'Pause' },
            { id: 'stop', label: 'Stop' },
            { id: 'toggle_play', label: 'Play/Pause (Toggle)' },
            { id: 'next', label: 'Next Track' },
            { id: 'previous', label: 'Previous Track' },
            { id: 'volume_up', label: 'Volume Up' },
            { id: 'volume_down', label: 'Volume Down' },
            { id: 'shuffle', label: 'Shuffle' },
            { id: 'repeat', label: 'Repeat' }
        ];
    }

    defaultBuiltInGestureMap() {
        return {
            peace_sign: 'play',
            fingers_crossed: 'pause',
            ok_sign: 'stop',
            thumbs_up: 'next',
            thumbs_down: 'previous',
            open_hand: 'volume_up',
            rock_sign: 'volume_down'
        };
    }

    loadBuiltInGestureMap() {
        try {
            const raw = localStorage.getItem(this.builtInMapStoreKey);
            const parsed = raw ? JSON.parse(raw) : null;
            if (parsed && typeof parsed === 'object') return parsed;
            return this.defaultBuiltInGestureMap();
        } catch (e) {
            console.warn('Failed to load built-in gesture map:', e);
            return this.defaultBuiltInGestureMap();
        }
    }

    saveBuiltInGestureMap(map) {
        try {
            this.builtInGestureMap = map;
            localStorage.setItem(this.builtInMapStoreKey, JSON.stringify(map));
        } catch (e) {
            console.warn('Failed to save built-in gesture map:', e);
        }
    }

    renderBuiltInMappingUI() {
        const root = document.getElementById('builtInMappingUI');
        if (!root) return;

        const map = this.builtInGestureMap || this.defaultBuiltInGestureMap();
        const actions = [{ id: 'none', label: 'None (Disable)' }, ...this.builtInActions()];

        root.innerHTML = this.builtInGestures().map((g) => {
            const options = actions.map((a) => {
                const selected = (map[g.id] || 'none') === a.id ? 'selected' : '';
                return `<option value="${a.id}" ${selected}>${a.label}</option>`;
            }).join('');

            return `
                <div class="d-flex align-items-center justify-content-between gap-3 py-2 border-bottom border-secondary">
                    <div class="text-light" style="min-width: 180px;">${g.label}</div>
                    <select class="form-select form-select-sm bg-dark text-light border-primary" data-builtin-map="${g.id}" style="max-width: 300px;">
                        ${options}
                    </select>
                </div>
            `;
        }).join('');
    }

    saveBuiltInGestureMapFromUI() {
        const selects = Array.from(document.querySelectorAll('[data-builtin-map]'));
        if (!selects.length) return;

        const map = {};
        for (const sel of selects) {
            const gid = sel.getAttribute('data-builtin-map');
            map[gid] = sel.value || 'none';
        }

        // Enforce unique actions (except 'none')
        const used = new Map();
        for (const [_, action] of Object.entries(map)) {
            if (!action || action === 'none') continue;
            if (used.has(action)) {
                alert(`Action "${action}" is used by multiple gestures. Please make each gesture unique.`);
                return;
            }
            used.set(action, true);
        }

        this.saveBuiltInGestureMap(map);
        alert('Gesture mapping saved.');
    }

    vectorizeLandmarks(landmarks) {
        try {
            if (!landmarks || landmarks.length < 21) return null;

            const wrist = landmarks[0];
            const midMcp = landmarks[9] || landmarks[5] || landmarks[17];
            const scale = Math.hypot((midMcp.x - wrist.x), (midMcp.y - wrist.y)) || 1;

            const out = [];
            for (let i = 0; i < 21; i++) {
                const p = landmarks[i];
                out.push((p.x - wrist.x) / scale);
                out.push((p.y - wrist.y) / scale);
                out.push(((p.z ?? 0) - (wrist.z ?? 0)) / scale);
            }
            return out;
        } catch (e) {
            return null;
        }
    }

    averageVectors(vectors) {
        if (!vectors.length) return null;
        const len = vectors[0].length;
        const sum = new Array(len).fill(0);
        for (const v of vectors) {
            for (let i = 0; i < len; i++) sum[i] += v[i];
        }
        for (let i = 0; i < len; i++) sum[i] /= vectors.length;
        return sum;
    }

    vectorDistance(a, b) {
        const len = Math.min(a.length, b.length);
        let acc = 0;
        for (let i = 0; i < len; i++) {
            const d = a[i] - b[i];
            acc += d * d;
        }
        return Math.sqrt(acc / len);
    }

    escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, (c) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[c]));
    }
}

// Initialize gesture controller when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.gestureController = new GestureController();
    console.log('👋 Gesture Controller initialized!');
});
