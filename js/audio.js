// Audio Engine (Web Audio API Synthesizer + /sounds folder reserved for external audio)
  /* =========================================================================
   * 3. WEB AUDIO SYNTHESIZED SFX ENGINE (ZERO EXTERNAL FILES)
   * ========================================================================= */
  const SFX = {
    ctx: null,
    muted: false,
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },
    tone(freq, dur, type = 'sine', vol = 0.14, slideTo = null) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    },
    noise(dur, vol = 0.16, filterFreq = 900) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
    },
    playClick() {
      this.tone(420, 0.055, 'triangle', 0.12, 280);
    },
    playDeploy() {
      this.tone(330, 0.09, 'triangle', 0.15, 520);
      setTimeout(() => this.tone(520, 0.1, 'sine', 0.12, 660), 45);
    },
    playError() {
      this.tone(180, 0.14, 'sawtooth', 0.12, 110);
    },
    playArrow() {
      this.noise(0.07, 0.06, 2600);
      this.tone(720, 0.06, 'sine', 0.04, 380);
    },
    playMusket() {
      this.noise(0.11, 0.14, 1800);
      this.tone(240, 0.09, 'square', 0.09, 70);
    },
    playSword(heavy = false) {
      if (heavy) {
        this.tone(420, 0.14, 'sawtooth', 0.16, 120);
        this.noise(0.12, 0.14, 2200);
      } else {
        this.tone(310, 0.08, 'triangle', 0.09, 140);
      }
    },
    playFireballBoom() {
      this.noise(0.42, 0.28, 520);
      this.tone(140, 0.36, 'sawtooth', 0.22, 34);
    },
    playArrowsWave() {
      this.noise(0.14, 0.12, 3200);
      this.tone(540, 0.1, 'triangle', 0.06, 260);
    },
    playTowerFall() {
      this.noise(0.55, 0.32, 380);
      this.tone(110, 0.45, 'sawtooth', 0.24, 32);
      setTimeout(() => this.tone(523, 0.16, 'triangle', 0.16, 784), 160);
    },
    playBanner() {
      this.tone(440, 0.14, 'triangle', 0.16, 554);
      setTimeout(() => this.tone(659, 0.24, 'triangle', 0.18), 110);
    },
    playDeathPop(isBuilding = false) {
      if (!this.ctx || !this.enabled) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        if (isBuilding) {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(160, now);
          osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
          g.gain.setValueAtTime(0.16, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(g); g.connect(this.ctx.destination);
          osc.start(now); osc.stop(now + 0.25);
        } else {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(360, now);
          osc.frequency.exponentialRampToValueAtTime(680, now + 0.04);
          osc.frequency.exponentialRampToValueAtTime(170, now + 0.12);
          g.gain.setValueAtTime(0.11, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
          osc.connect(g); g.connect(this.ctx.destination);
          osc.start(now); osc.stop(now + 0.14);
        }
      } catch (_) {}
    },
    playVictory(win) {
      const notes = win ? [523, 659, 784, 1046] : [392, 349, 311, 261];
      notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.22, 'triangle', 0.16), i * 130));
    }
  };

