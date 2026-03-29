// Web Audio API sound generation - no external files needed
const Audio = {
  ctx: null,
  bgmGain: null,
  sfxGain: null,
  bgmPlaying: false,

  init() {
    // Create on first user interaction
    this._ready = false;
  },

  _ensureCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.3;
      this.bgmGain.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.5;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },

  // Hit sound - white noise burst + sine thud
  playHit(strength) {
    this._ensureCtx();
    const t = this.ctx.currentTime;
    const dur = 0.05 + strength * 0.03;

    // Noise burst
    const bufSize = this.ctx.sampleRate * dur;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.6;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4 + strength * 0.1, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, t + dur);
    noise.connect(noiseGain).connect(this.sfxGain);
    noise.start(t);
    noise.stop(t + dur);

    // Sine thud
    const osc = this.ctx.createOscillator();
    osc.frequency.setValueAtTime(100 + strength * 30, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + dur);
    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.5, t);
    oscGain.gain.exponentialRampToValueAtTime(0.01, t + dur);
    osc.connect(oscGain).connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur);
  },

  // Strong hit - bass sweep
  playStrongHit() {
    this._ensureCtx();
    const t = this.ctx.currentTime;

    this.playHit(3);

    const osc = this.ctx.createOscillator();
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.3);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
    osc.connect(g).connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.3);
  },

  // KO blast - ascending sweep + noise explosion
  playKO() {
    this._ensureCtx();
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.2);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.5);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
    osc.connect(g).connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.5);

    // Noise
    const bufSize = this.ctx.sampleRate * 0.4;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1);
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.5, t);
    ng.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
    noise.connect(ng).connect(this.sfxGain);
    noise.start(t);
    noise.stop(t + 0.4);
  },

  // Jump chirp
  playJump() {
    this._ensureCtx();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.08);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.15, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 0.08);
    osc.connect(g).connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.08);
  },

  // Menu select
  playSelect() {
    this._ensureCtx();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.setValueAtTime(660, t + 0.05);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    osc.connect(g).connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.12);
  },

  // BGM - simple chiptune loop
  _bgmInterval: null,

  playBGM(type) {
    this._ensureCtx();
    this.stopBGM();

    const bpm = 140;
    const beatDur = 60 / bpm;

    // Pentatonic scale notes
    const scales = {
      battle: [262, 294, 330, 392, 440, 524, 588, 660],
      title: [196, 220, 262, 294, 330, 392, 440, 524],
    };
    const notes = scales[type] || scales.battle;

    const playNote = () => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const note = notes[Math.floor(Math.random() * notes.length)];

      // Melody
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = note;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + beatDur * 0.8);
      osc.connect(g).connect(this.bgmGain);
      osc.start(t);
      osc.stop(t + beatDur * 0.8);

      // Bass (every other beat)
      if (Math.random() > 0.5) {
        const bass = this.ctx.createOscillator();
        bass.type = 'triangle';
        bass.frequency.value = note / 4;
        const bg = this.ctx.createGain();
        bg.gain.setValueAtTime(0.15, t);
        bg.gain.exponentialRampToValueAtTime(0.01, t + beatDur * 0.6);
        bass.connect(bg).connect(this.bgmGain);
        bass.start(t);
        bass.stop(t + beatDur * 0.6);
      }
    };

    playNote();
    this._bgmInterval = setInterval(playNote, beatDur * 1000);
    this.bgmPlaying = true;
  },

  stopBGM() {
    if (this._bgmInterval) {
      clearInterval(this._bgmInterval);
      this._bgmInterval = null;
    }
    this.bgmPlaying = false;
  },

  // Dramatic title chord
  playTitleChord() {
    this._ensureCtx();
    const t = this.ctx.currentTime;
    const freqs = [130.8, 196, 262, 330, 392];
    freqs.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.15, t + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.01, t + 2);
      osc.connect(g).connect(this.bgmGain);
      osc.start(t + i * 0.05);
      osc.stop(t + 2);
    });
  },

  // Announcer typewriter click
  playTypewriter() {
    this._ensureCtx();
    const t = this.ctx.currentTime;
    const bufSize = this.ctx.sampleRate * 0.02;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = 0.15;
    noise.connect(g).connect(this.sfxGain);
    noise.start(t);
  },

  // Character select voice - uses HTML5 Audio for file:// compatibility
  _voiceElements: {},
  _currentVoice: null,

  playCharacterVoice(charId) {
    const voiceMap = {
      ume: 'voice/ume.wav',
      catherine: 'voice/baba.wav',
      doctorTane: 'voice/tane.wav',
      metalYoshiko: 'voice/metal.wav',
    };
    const path = voiceMap[charId];
    if (!path) return;

    // Stop any currently playing voice
    if (this._currentVoice) {
      try {
        this._currentVoice.pause();
        this._currentVoice.currentTime = 0;
      } catch(e) {}
    }

    // Create or reuse Audio element
    if (!this._voiceElements[charId]) {
      this._voiceElements[charId] = new window.Audio(path);
      this._voiceElements[charId].volume = 0.8;
    }

    const audio = this._voiceElements[charId];
    audio.currentTime = 0;
    audio.play().catch(err => {
      console.warn('Voice play failed:', charId, err);
    });
    this._currentVoice = audio;
  },

  // Victory fanfare
  playVictory() {
    this._ensureCtx();
    const t = this.ctx.currentTime;
    const melody = [392, 440, 494, 524, 0, 524, 0, 660];
    melody.forEach((f, i) => {
      if (f === 0) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      const start = t + i * 0.15;
      g.gain.setValueAtTime(0.2, start);
      g.gain.exponentialRampToValueAtTime(0.01, start + 0.3);
      osc.connect(g).connect(this.bgmGain);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }
};
