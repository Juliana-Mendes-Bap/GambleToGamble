/**
 * audio.js
 * Generates programmatic sound effects using the Web Audio API.
 * Avoids the need for external asset loading and guarantees 100% offline support.
 */

class AudioSynth {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (this.ctx) return;
        // Lazily create AudioContext on user interaction
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContextClass();
        } catch (e) {
            console.error("Web Audio API not supported in this browser", e);
        }
    }

    toggle(enabled) {
        this.enabled = enabled;
        if (enabled) {
            this.init();
        }
    }

    createNoiseBuffer() {
        if (!this.ctx) return null;
        const bufferSize = this.ctx.sampleRate * 1.0; // 1 second of noise
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    playCardDeal() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        const ctx = this.ctx;
        const now = ctx.currentTime;

        // Soft whoosh / paper friction noise
        const noise = ctx.createBufferSource();
        const buffer = this.createNoiseBuffer();
        if (!buffer) return;
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 3.0;
        // Sweep frequency down to simulate card friction slowing down
        filter.frequency.setValueAtTime(1500, now);
        filter.frequency.exponentialRampToValueAtTime(300, now + 0.15);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.2, now + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

        noise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        noise.start(now);
        noise.stop(now + 0.16);
    }

    playChipClink() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        const ctx = this.ctx;
        const now = ctx.currentTime;

        // Synthesize metal clink using two high-pitched sine oscillators
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.value = 3500; // 3.5 kHz

        osc2.type = 'sine';
        osc2.frequency.value = 4200; // 4.2 kHz (inharmonic pair)

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.15, now + 0.005);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.1);
        osc2.stop(now + 0.1);

        // Subtly play a second slightly delayed clink to sound like multiple chips
        setTimeout(() => {
            if (!this.enabled || !this.ctx) return;
            const now2 = this.ctx.currentTime;
            const o1 = this.ctx.createOscillator();
            const o2 = this.ctx.createOscillator();
            const g = this.ctx.createGain();

            o1.type = 'sine';
            o1.frequency.value = 3300;
            o2.type = 'sine';
            o2.frequency.value = 3900;

            g.gain.setValueAtTime(0, now2);
            g.gain.linearRampToValueAtTime(0.1, now2 + 0.005);
            g.gain.exponentialRampToValueAtTime(0.001, now2 + 0.06);

            o1.connect(g);
            o2.connect(g);
            g.connect(this.ctx.destination);

            o1.start(now2);
            o2.start(now2);
            o1.stop(now2 + 0.08);
            o2.stop(now2 + 0.08);
        }, 40);
    }

    playCheckKnock() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        const ctx = this.ctx;
        
        // Two consecutive thuds on the table
        const playThud = (delay) => {
            const now = ctx.currentTime + delay;
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(120, now);
            osc.frequency.exponentialRampToValueAtTime(40, now + 0.08);

            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.4, now + 0.005);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

            osc.connect(gainNode);
            gainNode.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + 0.12);
        };

        playThud(0);
        playThud(0.18);
    }

    playFold() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        const ctx = this.ctx;
        const now = ctx.currentTime;

        // Low-frequency noise sweep simulating card sliding on felt
        const noise = ctx.createBufferSource();
        const buffer = this.createNoiseBuffer();
        if (!buffer) return;
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.25);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.12, now + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        noise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        noise.start(now);
        noise.stop(now + 0.3);
    }

    playWin() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        const ctx = this.ctx;
        const now = ctx.currentTime;

        // Upward major arpeggio chime (C major: C5, E5, G5, C6)
        const notes = [523.25, 659.25, 783.99, 1046.50];
        
        notes.forEach((freq, index) => {
            const time = now + index * 0.08;
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, time);

            gainNode.gain.setValueAtTime(0, time);
            gainNode.gain.linearRampToValueAtTime(0.15, time + 0.008);
            gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.3);

            osc.connect(gainNode);
            gainNode.connect(ctx.destination);

            osc.start(time);
            osc.stop(time + 0.35);
        });
    }
}

// Export for environment (node/browser)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = new AudioSynth();
} else {
    // Browser global export
    window.PokerAudio = new AudioSynth();
}
