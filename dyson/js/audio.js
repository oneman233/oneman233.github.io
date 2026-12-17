// =========================================================================
// 合成 Web Audio 音效引擎
// =========================================================================
window.DG = window.DG || {};

DG.audio = {
  ctx: null,
  muted: false,
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },
  tone(freq, dur = 0.09, type = 'sine', gainVal = 0.08, slideTo = null) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  },
  click(combo = 1) {
    const pitch = 320 + Math.min(combo, 5) * 75 + Math.random() * 25;
    this.tone(pitch, 0.08, 'triangle', 0.06, pitch * 1.35);
  },
  build() {
    this.tone(260, 0.12, 'triangle', 0.07, 520);
    setTimeout(() => this.tone(390, 0.14, 'sine', 0.06, 620), 45);
  },
  tech() {
    [440, 554, 659, 880].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.22, 'sine', 0.07), i * 65);
    });
  },
  comet() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.25, 'triangle', 0.08), i * 50);
    });
  }
};
