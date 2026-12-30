// Procedural Web Audio API sound engine for SOLARIS // COMMAND
// Zero external audio dependencies.

(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastLaser = 0;
      this.lastHit = 0;
    }

    unlock() {
      if (this.muted) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    _env(gainNode, t, attack, peak, decay) {
      gainNode.gain.setValueAtTime(0.0001, t);
      gainNode.gain.linearRampToValueAtTime(peak, t + attack);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    }

    select() {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, t);
      osc.frequency.exponentialRampToValueAtTime(990, t + 0.055);
      this._env(gain, t, 0.005, 0.04, 0.08);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    }

    launch(count = 10, isPlayer = true) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      const base = isPlayer ? 280 : 190;
      const lift = Math.min(220, count * 4);
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base + lift, t + 0.14);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, t);
      this._env(gain, t, 0.01, isPlayer ? 0.055 : 0.025, 0.18);
      osc.connect(filter).connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    }

    laser() {
      if (this.muted || !this.ctx) return;
      const now = performance.now();
      if (now - this.lastLaser < 75) return;
      this.lastLaser = now;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      const start = 1100 + Math.random() * 450;
      osc.frequency.setValueAtTime(start, t);
      osc.frequency.exponentialRampToValueAtTime(260, t + 0.06);
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1200, t);
      this._env(gain, t, 0.002, 0.018, 0.06);
      osc.connect(filter).connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.065);
    }

    impact(shielded = false) {
      if (this.muted || !this.ctx) return;
      const now = performance.now();
      if (now - this.lastHit < 65) return;
      this.lastHit = now;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = shielded ? "sine" : "triangle";
      osc.frequency.setValueAtTime(shielded ? 520 : 150, t);
      osc.frequency.exponentialRampToValueAtTime(shielded ? 240 : 52, t + 0.09);
      this._env(gain, t, 0.003, shielded ? 0.032 : 0.038, 0.1);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.11);
    }

    capture(isPlayer = true) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const notes = isPlayer ? [330, 440, 659.25] : [220, 261.63, 311.13];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + i * 0.045);
        this._env(gain, t + i * 0.045, 0.01, isPlayer ? 0.048 : 0.035, 0.36);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t + i * 0.045);
        osc.stop(t + i * 0.045 + 0.38);
      });
    }

    victory(won = true) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const chord = won
        ? [261.63, 329.63, 392.0, 523.25, 659.25]
        : [220.0, 207.65, 164.81, 130.81];
      chord.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = won ? "triangle" : "sawtooth";
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(won ? 1800 : 700, t);
        osc.frequency.setValueAtTime(freq, t + i * 0.08);
        this._env(gain, t + i * 0.08, 0.03, 0.045, 1.1);
        osc.connect(filter).connect(gain).connect(this.ctx.destination);
        osc.start(t + i * 0.08);
        osc.stop(t + i * 0.08 + 1.15);
      });
    }
  }

  window.soundEngine = new SoundEngine();
})();
