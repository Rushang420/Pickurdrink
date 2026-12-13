/**
 * Pure Web Audio API realistic beer foley & late-night bar sound engine.
 * Synthesizes:
 * - Hypnotic accelerating/decelerating spin vortex whoosh + tension pulse
 * - Crisp aluminum beer-can pull-tab "KLICK-CRACK-PSSSSHHH!"
 * - Glass beer-bottle metallic crown-cap pry "TSS-POP!" + spinning cap clink + fizz
 * - Multi-wave snowflake firework launch whoosh + delicate crystalline sparkle cascade
 * - Warm late-night Rhodes major-9th jazz chord swell
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.noiseBuffer = null;
    this.spinNodes = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this._createNoiseBuffer(3.0);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (!flag) {
      this.stopSpinSound();
    }
  }

  _createNoiseBuffer(seconds) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  playButtonClick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /**
   * Upgraded hypnotic spin vortex audio: air whoosh + rhythmic tremolo pulse + icy shimmer
   */
  startSpinSound() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.stopSpinSound();

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.Q.setValueAtTime(3.6, now);

    // Subtle rhythmic LFO tremolo that slows down in lockstep with the bottle's RPM!
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(14, now);
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(0.055, now);

    // Smooth harmonic shimmer hum
    const hum = ctx.createOscillator();
    hum.type = 'triangle';
    hum.frequency.setValueAtTime(160, now);
    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.0, now);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);

    src.connect(filter).connect(master).connect(ctx.destination);
    hum.connect(humGain).connect(master);
    lfo.connect(lfoDepth).connect(master.gain);

    src.start(now);
    hum.start(now);
    lfo.start(now);

    this.spinNodes = { src, filter, hum, humGain, lfo, lfoDepth, master };
  }

  updateSpinSound(normalizedSpeed) {
    if (!this.enabled || !this.spinNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const s = Math.max(0, Math.min(1, normalizedSpeed));

    this.spinNodes.filter.frequency.setTargetAtTime(280 + s * 1750, now, 0.04);
    this.spinNodes.master.gain.setTargetAtTime(0.015 + s * 0.15, now, 0.04);
    this.spinNodes.lfo.frequency.setTargetAtTime(2.5 + s * 16.0, now, 0.04);
    this.spinNodes.lfoDepth.gain.setTargetAtTime(s * 0.05, now, 0.04);
    this.spinNodes.hum.frequency.setTargetAtTime(110 + s * 250, now, 0.04);
    this.spinNodes.humGain.gain.setTargetAtTime(s * 0.15, now, 0.04);
  }

  stopSpinSound() {
    if (!this.spinNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const { src, hum, lfo, master } = this.spinNodes;
    try {
      master.gain.setTargetAtTime(0.0001, now, 0.05);
      src.stop(now + 0.18);
      hum.stop(now + 0.18);
      lfo.stop(now + 0.18);
    } catch {
      // already stopped
    }
    this.spinNodes = null;
  }

  playLockChime() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [880, 1318.5, 1760].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.04);
      gain.gain.linearRampToValueAtTime(0.05 - idx * 0.01, now + idx * 0.04 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.65);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.7);
    });
  }

  /**
   * Authentic opening foley for ALL drink types (can / crown / cork / screw) + grand celebration!
   */
  playOpenSound(openType) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (openType === 'crown') {
      this._playCrownCapPop(ctx);
    } else if (openType === 'cork') {
      this._playWineCorkPop(ctx);
    } else if (openType === 'screw') {
      this._playScrewCapOpen(ctx);
    } else {
      this._playBeerCanOpen(ctx);
    }

    const delay = openType === 'cork' ? 0.34 : openType === 'screw' ? 0.38 : 0.18;
    this._playFireworkShowAudio(ctx, delay);
    this._playNightBarChord(ctx, delay + 0.16);
  }

  _playWineCorkPop(ctx) {
    const now = ctx.currentTime;
    const squeak = ctx.createOscillator();
    squeak.type = 'sine';
    squeak.frequency.setValueAtTime(460, now);
    squeak.frequency.linearRampToValueAtTime(720, now + 0.26);
    const sqG = ctx.createGain();
    sqG.gain.setValueAtTime(0.001, now);
    sqG.gain.linearRampToValueAtTime(0.035, now + 0.12);
    sqG.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    squeak.connect(sqG).connect(ctx.destination);
    squeak.start(now);
    squeak.stop(now + 0.29);

    const popT = now + 0.32;
    const popOsc = ctx.createOscillator();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(145, popT);
    popOsc.frequency.exponentialRampToValueAtTime(520, popT + 0.038);
    popOsc.frequency.exponentialRampToValueAtTime(210, popT + 0.15);
    const popG = ctx.createGain();
    popG.gain.setValueAtTime(0.001, popT);
    popG.gain.linearRampToValueAtTime(0.48, popT + 0.012);
    popG.gain.exponentialRampToValueAtTime(0.001, popT + 0.19);
    popOsc.connect(popG).connect(ctx.destination);
    popOsc.start(popT);
    popOsc.stop(popT + 0.22);

    const airSrc = ctx.createBufferSource();
    airSrc.buffer = this.noiseBuffer;
    const airF = ctx.createBiquadFilter();
    airF.type = 'bandpass';
    airF.frequency.setValueAtTime(1400, popT);
    const airG = ctx.createGain();
    airG.gain.setValueAtTime(0.22, popT);
    airG.gain.exponentialRampToValueAtTime(0.001, popT + 0.12);
    airSrc.connect(airF).connect(airG).connect(ctx.destination);
    airSrc.start(popT);
    airSrc.stop(popT + 0.14);
  }

  _playScrewCapOpen(ctx) {
    const now = ctx.currentTime;
    [0.0, 0.055, 0.11].forEach((offset, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(2600 + idx * 550, now + offset);
      filt.Q.setValueAtTime(5.5, now + offset);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22 - idx * 0.04, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.032);
      src.connect(filt).connect(g).connect(ctx.destination);
      src.start(now + offset);
      src.stop(now + offset + 0.04);
    });

    const twistSrc = ctx.createBufferSource();
    twistSrc.buffer = this.noiseBuffer;
    const twistF = ctx.createBiquadFilter();
    twistF.type = 'bandpass';
    twistF.frequency.setValueAtTime(1100, now + 0.12);
    twistF.frequency.linearRampToValueAtTime(2100, now + 0.54);
    twistF.Q.setValueAtTime(4.0, now + 0.12);
    const twistG = ctx.createGain();
    twistG.gain.setValueAtTime(0.001, now + 0.12);
    twistG.gain.linearRampToValueAtTime(0.085, now + 0.24);
    twistG.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    twistSrc.connect(twistF).connect(twistG).connect(ctx.destination);
    twistSrc.start(now + 0.12);
    twistSrc.stop(now + 0.6);

    const pop = ctx.createOscillator();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(320, now + 0.52);
    pop.frequency.exponentialRampToValueAtTime(590, now + 0.58);
    const popG = ctx.createGain();
    popG.gain.setValueAtTime(0.11, now + 0.52);
    popG.gain.exponentialRampToValueAtTime(0.0005, now + 0.68);
    pop.connect(popG).connect(ctx.destination);
    pop.start(now + 0.52);
    pop.stop(now + 0.7);
  }

  _playBeerCanOpen(ctx) {
    const now = ctx.currentTime;

    // 1) Sharp metallic pull-tab "KLICK!"
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = this.noiseBuffer;
    const clickFilter = ctx.createBiquadFilter();
    clickFilter.type = 'bandpass';
    clickFilter.frequency.setValueAtTime(3500, now);
    clickFilter.Q.setValueAtTime(6.0, now);
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.4, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    clickSrc.connect(clickFilter).connect(clickGain).connect(ctx.destination);
    clickSrc.start(now);
    clickSrc.stop(now + 0.05);

    // 2) Aluminum score-flap snap "CRACK!"
    const crackOsc = ctx.createOscillator();
    crackOsc.type = 'triangle';
    crackOsc.frequency.setValueAtTime(1700, now + 0.07);
    crackOsc.frequency.exponentialRampToValueAtTime(420, now + 0.13);
    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.24, now + 0.07);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    crackOsc.connect(crackGain).connect(ctx.destination);
    crackOsc.start(now + 0.07);
    crackOsc.stop(now + 0.15);

    // 3) Crisp pressurized carbonation "PSSSSHHHHHHHH..."
    this._playCarbonationFizz(ctx, now + 0.08, 1.6, 0.28);
  }

  /**
   * Glass Beer Bottle Metallic Crown-Cap POP! (Corona / 1664 / Hoegaarden)
   */
  _playCrownCapPop(ctx) {
    const now = ctx.currentTime;

    // 1) Brief metal pry-lip "tink"
    const pry = ctx.createOscillator();
    pry.type = 'triangle';
    pry.frequency.setValueAtTime(2400, now);
    pry.frequency.exponentialRampToValueAtTime(1200, now + 0.04);
    const pryG = ctx.createGain();
    pryG.gain.setValueAtTime(0.16, now);
    pryG.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    pry.connect(pryG).connect(ctx.destination);
    pry.start(now);
    pry.stop(now + 0.06);

    // 2) Satisfying hollow glass bottle-neck "PFF-POP!" (+0.11s)
    const popT = now + 0.11;
    const popOsc = ctx.createOscillator();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(180, popT);
    popOsc.frequency.exponentialRampToValueAtTime(620, popT + 0.032);
    popOsc.frequency.exponentialRampToValueAtTime(250, popT + 0.13);
    const popGain = ctx.createGain();
    popGain.gain.setValueAtTime(0.001, popT);
    popGain.gain.linearRampToValueAtTime(0.45, popT + 0.01);
    popGain.gain.exponentialRampToValueAtTime(0.001, popT + 0.17);
    popOsc.connect(popGain).connect(ctx.destination);
    popOsc.start(popT);
    popOsc.stop(popT + 0.19);

    // 3) Metallic flying crown-cap airy ring
    const ringOsc = ctx.createOscillator();
    ringOsc.type = 'sine';
    ringOsc.frequency.setValueAtTime(4200, popT + 0.015);
    const ringGain = ctx.createGain();
    ringGain.gain.setValueAtTime(0.06, popT + 0.015);
    ringGain.gain.exponentialRampToValueAtTime(0.0004, popT + 0.24);
    ringOsc.connect(ringGain).connect(ctx.destination);
    ringOsc.start(popT + 0.015);
    ringOsc.stop(popT + 0.26);

    // 4) Effervescent cold beer hiss
    this._playCarbonationFizz(ctx, popT + 0.02, 1.45, 0.24);
  }

  _playCarbonationFizz(ctx, startTime, duration, peakGain) {
    const fizzSrc = ctx.createBufferSource();
    fizzSrc.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(3500, startTime);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(6400, startTime);
    bp.frequency.exponentialRampToValueAtTime(3100, startTime + duration);
    bp.Q.setValueAtTime(0.85, startTime);

    const fizzGain = ctx.createGain();
    fizzGain.gain.setValueAtTime(0.001, startTime);
    fizzGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.05);
    fizzGain.gain.exponentialRampToValueAtTime(peakGain * 0.28, startTime + duration * 0.35);
    fizzGain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration);

    fizzSrc.connect(hp).connect(bp).connect(fizzGain).connect(ctx.destination);
    fizzSrc.start(startTime);
    fizzSrc.stop(startTime + duration + 0.05);
  }

  /**
   * Subtle multi-wave firework soft whoosh-bloom + crystalline snowflake shimmer cascade
   */
  _playFireworkShowAudio(ctx, baseDelay = 0.18) {
    const now = ctx.currentTime + baseDelay;

    // 3 soft distant firework "poof-bloom" impulses timed with the main bursts
    [0.24, 0.56, 1.15].forEach((offset, idx) => {
      const t = now + offset;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(920, t);
      lp.frequency.exponentialRampToValueAtTime(220, t + 0.32);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11 - idx * 0.015, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.38);

      src.connect(lp).connect(g).connect(ctx.destination);
      src.start(t);
      src.stop(t + 0.42);
    });

    // Delicate crystalline snowflake sparkle arpeggio
    const notes = [1567.98, 1975.53, 2349.32, 2637.02, 3135.96, 3520.0, 2959.96, 3951.07];
    notes.forEach((freq, i) => {
      const t = now + 0.12 + i * 0.12 + Math.random() * 0.04;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.024, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);

      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.1);
    });
  }

  /**
   * Lush warm late-night Rhodes major-9th jazz chord progression swell
   */
  _playNightBarChord(ctx, delay = 0.34) {
    const start = ctx.currentTime + delay;
    const freqs = [174.61, 220.0, 261.63, 329.63, 392.0, 493.88];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1120, start);
    lp.frequency.exponentialRampToValueAtTime(420, start + 3.6);
    lp.connect(ctx.destination);

    freqs.forEach((freq, i) => {
      const t = start + i * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.022, t + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);

      osc.connect(gain).connect(lp);
      osc.start(t);
      osc.stop(t + 3.5);
    });
  }
}
