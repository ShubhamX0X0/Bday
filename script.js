/* ==========================================
   SOUND ENGINE (Web Audio API Synthesizer)
   ========================================== */
let audioCtx = null;
let isMuted = false;

// Initialize Audio Context on Interaction
function initAudio() {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    } catch (e) {
        console.warn("AudioContext not supported or blocked:", e);
    }
}

// Toggle sound control
function toggleMute() {
    isMuted = !isMuted;
    const muteIcon = document.getElementById("mute-icon");
    if (isMuted) {
        muteIcon.textContent = "🔇";
    } else {
        muteIcon.textContent = "🔊";
        initAudio();
        // Play a sweet confirmation chime
        playSynthSound('chime');
    }
}

// Synth Sound Player
function playSynthSound(type) {
    if (isMuted) return;
    try {
        initAudio();
        if (!audioCtx) return;
        
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        
        const now = audioCtx.currentTime;
    
    switch(type) {
        case 'horn': {
            // Synthesize a party horn using brassy oscillators + frequency slide
            const duration = 0.55;
            
            const osc1 = audioCtx.createOscillator();
            const osc2 = audioCtx.createOscillator();
            const gain1 = audioCtx.createGain();
            const gain2 = audioCtx.createGain();
            const filter = audioCtx.createBiquadFilter();
            
            osc1.type = 'sawtooth';
            osc1.frequency.setValueAtTime(340, now);
            osc1.frequency.exponentialRampToValueAtTime(180, now + duration);
            
            osc2.type = 'sawtooth';
            osc2.frequency.setValueAtTime(344, now); // slightly detuned
            osc2.frequency.exponentialRampToValueAtTime(182, now + duration);
            
            gain1.gain.setValueAtTime(0.12, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + duration);
            
            gain2.gain.setValueAtTime(0.12, now);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + duration);
            
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1200, now);
            filter.frequency.exponentialRampToValueAtTime(380, now + duration);
            
            osc1.connect(gain1);
            osc2.connect(gain2);
            gain1.connect(filter);
            gain2.connect(filter);
            filter.connect(audioCtx.destination);
            
            osc1.start(now);
            osc2.start(now);
            osc1.stop(now + duration);
            osc2.stop(now + duration);
            break;
        }
        case 'chime': {
            // Crystal chime sound: sweeping sine harmonics
            const duration = 0.9;
            const notes = [587.33, 880, 1174.66, 1760]; // D5, A5, D6, A6
            
            notes.forEach((freq, i) => {
                const triggerTime = now + (i * 0.06);
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, triggerTime);
                
                gain.gain.setValueAtTime(0, triggerTime);
                gain.gain.linearRampToValueAtTime(0.07, triggerTime + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0005, triggerTime + duration);
                
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                
                osc.start(triggerTime);
                osc.stop(triggerTime + duration);
            });
            break;
        }
        case 'pop': {
            // Confetti pop: short pulse of white noise
            const bufferSize = audioCtx.sampleRate * 0.05; // 50ms
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buffer.getChannelData(0);
            
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(800, now);
            filter.frequency.exponentialRampToValueAtTime(80, now + 0.05);
            
            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);
            
            noise.start(now);
            noise.stop(now + 0.05);
            break;
        }
        case 'space': {
            // Laser glide for runaway buttons
            const duration = 0.25;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(1600, now);
            osc.frequency.exponentialRampToValueAtTime(140, now + duration);
            
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start(now);
            osc.stop(now + duration);
            break;
        }
        case 'alarm': {
            // Warning blip
            const duration = 0.5;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = 'square';
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.setValueAtTime(440, now + 0.12);
            osc.frequency.setValueAtTime(880, now + 0.24);
            osc.frequency.setValueAtTime(440, now + 0.36);
            
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start(now);
            osc.stop(now + duration);
            break;
        }
        case 'fanfare': {
            // Epic victory melody arpeggio
            const scale = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
            scale.forEach((freq, idx) => {
                const noteTime = now + (idx * 0.12);
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                const filter = audioCtx.createBiquadFilter();
                
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, noteTime);
                
                gain.gain.setValueAtTime(0, noteTime);
                gain.gain.linearRampToValueAtTime(0.12, noteTime + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.3);
                
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(1000, noteTime);
                
                osc.connect(filter);
                filter.connect(gain);
                gain.connect(audioCtx.destination);
                
                osc.start(noteTime);
                osc.stop(noteTime + 0.45);
            });
            break;
        }
    }
    } catch (e) {
        console.warn("Failed to play sound:", e);
    }
}


/* ==========================================
   VISUALS ENGINE (Canvas Confetti System)
   ========================================== */
const canvas = document.getElementById("confetti-canvas");
const ctx = canvas.getContext("2d");

let particles = [];
let animFrameId = null;

// Dynamically resize canvas context
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Individual Particle Blueprint
class Confetti {
    constructor(x, y, isBurst = false) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 8 + 6;
        
        const palette = [
            '#ff007f', // pink
            '#7928ca', // purple
            '#0070f3', // blue
            '#38ef7d', // green
            '#ffd700', // gold
            '#ff4e50'  // bright red
        ];
        this.color = palette[Math.floor(Math.random() * palette.length)];
        
        // 0: Rect, 1: Circle, 2: Triangle
        this.shape = Math.floor(Math.random() * 3);
        
        if (isBurst) {
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 14 + 7;
            this.speedX = Math.cos(angle) * velocity;
            this.speedY = Math.sin(angle) * velocity - 4; // bias upward
        } else {
            this.speedX = Math.random() * 3 - 1.5;
            this.speedY = Math.random() * 3 + 2.5;
        }
        
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 10 - 5;
        this.gravity = 0.28;
        this.decay = Math.random() * 0.012 + 0.006;
        this.opacity = 1;
    }
    
    update() {
        this.speedY += this.gravity;
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;
        this.opacity -= this.decay;
    }
    
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        
        if (this.shape === 0) {
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size / 2);
        } else if (this.shape === 1) {
            ctx.beginPath();
            ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.moveTo(0, -this.size / 2);
            ctx.lineTo(this.size / 2, this.size / 2);
            ctx.lineTo(-this.size / 2, this.size / 2);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }
}

// Spawns explosion from point source
function triggerConfettiBurst(x, y, count = 120) {
    for (let i = 0; i < count; i++) {
        particles.push(new Confetti(x, y, true));
    }
    runConfettiEngine();
}

// Ambient falling particles
function queueAmbientParticles() {
    if (particles.length < 120 && Math.random() < 0.12) {
        particles.push(new Confetti(Math.random() * canvas.width, -10, false));
    }
}

// Main Frame Rendering Loop
function renderConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    queueAmbientParticles();
    
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw();
        
        // Garbage collect offscreen or transparent particles
        if (p.opacity <= 0 || p.y > canvas.height + 10 || p.x < -10 || p.x > canvas.width + 10) {
            particles.splice(i, 1);
        }
    }
    
    // Always keep the rendering loop active once started to support ambient particles
    animFrameId = requestAnimationFrame(renderConfetti);
}

function runConfettiEngine() {
    if (!animFrameId) {
        renderConfetti();
    }
}


/* ==========================================
   APP CONTROLLER & UTILITIES
   ========================================== */

// Open Gift Wrapping Overlay
function openGift() {
    const giftOverlay = document.getElementById("gift-overlay");
    const phoneScreen = document.getElementById("phone-screen");
    
    if (!giftOverlay || giftOverlay.classList.contains("opened")) return;
    
    // Play intro sounds & visual bursts
    initAudio();
    playSynthSound('fanfare');
    triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2, 200);
    
    // Slide transition
    giftOverlay.classList.add("opened");
    phoneScreen.classList.remove("hidden");
    
    // Sync digital time with actual system time
    updatePhoneClock();
    setInterval(updatePhoneClock, 60000);
}

// Switch between dashboard application views
function switchTab(tabId) {
    // Interactive button audio click
    playSynthSound('pop');
    
    // Hide active containers
    const tabPages = document.querySelectorAll(".tab-page");
    tabPages.forEach(page => page.classList.remove("active"));
    
    // Inactivate tab buttons
    const tabButtons = document.querySelectorAll(".tab-btn");
    tabButtons.forEach(btn => btn.classList.remove("active"));
    
    // Active requested selection
    document.getElementById(`tab-${tabId}`).classList.add("active");
    document.getElementById(`btn-${tabId}`).classList.add("active");
}

// Agreement signing process
function signContract() {
    playSynthSound('chime');
    
    // Massive celebration burst
    triggerConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.7, 150);
    
    // Update contract DOM status
    document.getElementById("contract-buttons").classList.add("hidden");
    document.getElementById("contract-signed-msg").classList.remove("hidden");
}

// Smartphone Interface Clock Synchronizer
function updatePhoneClock() {
    const timeDisplay = document.querySelector(".phone-status .time");
    if (timeDisplay) {
        const d = new Date();
        let hours = d.getHours();
        let minutes = d.getMinutes();
        // Zero pad single digits
        hours = hours < 10 ? '0' + hours : hours;
        minutes = minutes < 10 ? '0' + minutes : minutes;
        timeDisplay.textContent = `${hours}:${minutes}`;
    }
}


/* ==========================================
   RUNAWAY BUTTON IMPLEMENTATION
   ========================================== */
const declineBtn = document.getElementById("btn-decline");
const screenContent = document.querySelector(".screen-content");

if (declineBtn && screenContent) {
    // Desktop interaction
    declineBtn.addEventListener("mouseover", escapeButton);
    // Touch interaction
    declineBtn.addEventListener("touchstart", (e) => {
        e.preventDefault();
        escapeButton();
    });
}

function escapeButton() {
    // Alarm or laser alert sound
    playSynthSound('space');
    
    const containerRect = screenContent.getBoundingClientRect();
    const btnRect = declineBtn.getBoundingClientRect();
    
    // Deduct button padding and container borders to keep within visible bounds
    const maxX = containerRect.width - btnRect.width - 24;
    const maxY = containerRect.height - btnRect.height - 24;
    
    // Compute random positions
    const randomX = Math.max(12, Math.random() * maxX);
    const randomY = Math.max(12, Math.random() * maxY);
    
    declineBtn.style.right = "auto";
    declineBtn.style.position = "absolute";
    declineBtn.style.left = `${randomX}px`;
    declineBtn.style.top = `${randomY}px`;
}

function handleGiftTouch(e) {
    e.preventDefault();
    openGift();
}

// Explicit event binding for mobile responsiveness and touch actions
function initGift() {
    const giftOverlay = document.getElementById("gift-overlay");
    if (giftOverlay) {
        giftOverlay.removeEventListener("click", openGift);
        giftOverlay.addEventListener("click", openGift);
        
        giftOverlay.removeEventListener("touchstart", handleGiftTouch);
        giftOverlay.addEventListener("touchstart", handleGiftTouch, { passive: false });
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGift);
} else {
    initGift();
}