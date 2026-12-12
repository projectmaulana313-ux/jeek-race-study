// js/audio.js — Web Audio API Engine Sound, Turbo Whistle, Exhaust Pop, Quiz & Christmas Tree Beeps
(function () {
  class JeekAudioEngine {
    constructor() {
      this.ctx = null;
      this.running = false;
      this.muted = false;
      this.masterVolume = 0.85;
      this.engineVolume = 0.90;
      this.sfxEnabled = true;
      this.osc1 = null;
      this.osc2 = null;
      this.turboOsc = null;
      this.engineGain = null;
      this.turboGain = null;
      this.filter = null;
      this.profile = "i4-turbo";
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    setSettings(opts = {}) {
      if (typeof opts.masterVolume === "number") {
        this.masterVolume = Math.max(0, Math.min(1, opts.masterVolume));
      }
      if (typeof opts.engineVolume === "number") {
        this.engineVolume = Math.max(0, Math.min(1, opts.engineVolume));
      }
      if (typeof opts.sfxEnabled === "boolean") {
        this.sfxEnabled = opts.sfxEnabled;
      }
      if (this.engineGain && this.ctx && this.running) {
        const target = this.muted ? 0 : 0.14 * this.masterVolume * this.engineVolume;
        this.engineGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
      }
    }

    setMuted(flag) {
      this.muted = !!flag;
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.setTargetAtTime(this.muted ? 0 : 0.14 * this.masterVolume * this.engineVolume, this.ctx.currentTime, 0.05);
      }
      if (this.muted) {
        this.stopEngine();
      }
    }

    startEngine(profile = "i4-turbo", hasTurbo = true) {
      this.init();
      if (!this.ctx || this.running) return;
      this.profile = profile;

      const now = this.ctx.currentTime;
      this.osc1 = this.ctx.createOscillator();
      this.osc2 = this.ctx.createOscillator();
      this.turboOsc = this.ctx.createOscillator();

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = "lowpass";
      this.filter.frequency.setValueAtTime(320, now);

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.setValueAtTime(this.muted ? 0 : 0.14 * this.masterVolume * this.engineVolume, now);

      this.turboGain = this.ctx.createGain();
      this.turboGain.gain.setValueAtTime(0, now);

      this.osc1.type = "sawtooth";
      this.osc2.type = profile === "i6-turbo" ? "triangle" : "square";
      this.turboOsc.type = "sine";

      this.osc1.frequency.setValueAtTime(55, now);
      this.osc2.frequency.setValueAtTime(110, now);
      this.turboOsc.frequency.setValueAtTime(900, now);

      this.osc1.connect(this.filter);
      this.osc2.connect(this.filter);
      this.filter.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);

      if (hasTurbo) {
        this.turboOsc.connect(this.turboGain);
        this.turboGain.connect(this.ctx.destination);
      }

      this.osc1.start(now);
      this.osc2.start(now);
      this.turboOsc.start(now);
      this.running = true;
    }

    updateEngine(rpm, maxRpm, throttle = 0.5, exhaustStage = 0, hasTurbo = true) {
      if (!this.running || !this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const ratio = Math.max(0.08, Math.min(1.1, rpm / maxRpm));

      const baseMult = this.profile === "diesel-vgt" ? 130 : this.profile === "i6-turbo" ? 210 : 185;
      const freq1 = 36 + ratio * baseMult;
      const harmonic = this.profile === "i6-turbo" ? 1.5 : this.profile === "turbo-3cyl" ? 1.33 : 2.0;

      this.osc1.frequency.setTargetAtTime(freq1, now, 0.03);
      this.osc2.frequency.setTargetAtTime(freq1 * harmonic, now, 0.03);

      const cutoff = 260 + ratio * (1400 + exhaustStage * 380) + throttle * 500;
      this.filter.frequency.setTargetAtTime(cutoff, now, 0.04);

      const vol = (0.09 + throttle * 0.08 + exhaustStage * 0.02) * this.masterVolume * this.engineVolume;
      this.engineGain.gain.setTargetAtTime(vol, now, 0.04);

      if (hasTurbo && this.turboGain) {
        const spool = Math.max(0, ratio - 0.35) * throttle;
        this.turboOsc.frequency.setTargetAtTime(1200 + spool * 2800, now, 0.06);
        this.turboGain.gain.setTargetAtTime(spool * 0.035 * this.masterVolume * this.engineVolume, now, 0.06);
      }
    }

    stopEngine() {
      if (!this.running) return;
      try {
        this.osc1.stop();
        this.osc2.stop();
        this.turboOsc.stop();
      } catch (e) {}
      this.running = false;
    }

    playBeep(freq = 620, duration = 0.14, type = "sine", vol = 0.14) {
      this.init();
      if (!this.ctx || this.muted || !this.sfxEnabled) return;
      const effVol = Math.max(0.001, vol * this.masterVolume);
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(effVol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    playCorrect() {
      this.playBeep(523.25, 0.11, "triangle", 0.11);
      setTimeout(() => this.playBeep(659.25, 0.11, "triangle", 0.11), 80);
      setTimeout(() => this.playBeep(783.99, 0.2, "triangle", 0.12), 160);
    }

    playWrong() {
      this.playBeep(210, 0.15, "sawtooth", 0.07);
      setTimeout(() => this.playBeep(165, 0.22, "sawtooth", 0.07), 130);
    }

    playUpgrade() {
      this.playBeep(360, 0.08, "square", 0.07);
      setTimeout(() => this.playBeep(540, 0.1, "square", 0.07), 70);
      setTimeout(() => this.playBeep(780, 0.15, "triangle", 0.09), 140);
    }

    playBackfire() {
      this.init();
      if (!this.ctx || this.muted || !this.sfxEnabled) return;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.12);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 360;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(Math.max(0.001, 0.3 * this.masterVolume * this.engineVolume), this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();
    }

    playTurboFlutter() {
      this.init();
      if (!this.ctx || this.muted || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.22);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const mod = 0.55 + 0.45 * Math.sin(i * 0.018);
        data[i] = (Math.random() * 2 - 1) * mod * Math.exp(-i / (bufferSize * 0.48));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(950, now + 0.2);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(Math.max(0.001, 0.14 * this.masterVolume * this.engineVolume), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
    }

    playFalseStart() {
      this.playBeep(145, 0.16, "sawtooth", 0.14);
      setTimeout(() => this.playBeep(130, 0.24, "sawtooth", 0.14), 170);
    }

    playFinish() {
      this.playBeep(659.25, 0.12, "triangle", 0.12);
      setTimeout(() => this.playBeep(880, 0.14, "triangle", 0.12), 110);
      setTimeout(() => this.playBeep(1174.66, 0.28, "triangle", 0.14), 230);
    }
  }

  window.JeekAudio = new JeekAudioEngine();
})();
