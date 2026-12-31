import type { WeatherType } from '../types';
import type { CampfireState } from './HomesteadBuilder';

/**
 * Studio-warm procedural Web Audio Engine tailored for relaxing focus & study:
 * - Warm convolution reverb + silky low-pass master bus (zero harsh digital tones!)
 * - Soft, sparse Lo-Fi acoustic pentatonic ambient chords (focus-friendly)
 * - Living nature soundscape: lake water lapping & fish plops, gentle meadow breeze,
 *   rain patter, distant rolling thunder, morning birds, night crickets & pond frogs
 * - Cozy livestock voices: warm distant cow "mooo~", cute chicken clucks
 * - Musical kalimba/wood foley SFX for every farming, fishing & cooking action
 */
export class SoundSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;

  private rainGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private lakeGain: GainNode | null = null;
  private lakeFilter: BiquadFilterNode | null = null;
  private fireGain: GainNode | null = null;

  private enabled = true;
  private unlocked = false;
  private destroyed = false;

  private campfireState: CampfireState = 'off';
  private ambientTime = 0;

  // Natural timers for living world sounds (short initial delays so user hears them promptly!)
  private birdTimer = 3.0;
  private cricketTimer = 1.8;
  private frogTimer = 5.5;
  private cowTimer = 4.5;
  private chickenTimer = 2.5;
  private lakePlopTimer = 5.0;
  private crackleTimer = 0.7;
  private chordTimer = 2.5;
  private chordIdx = 0;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(enabled ? 0.46 : 0.0, now, 0.18);
    }
    if (enabled && !this.unlocked) {
      this.unlock();
    }
  }

  /** Must be called inside a user gesture (e.g., clicking "Bắt đầu" or sound toggle) */
  public unlock(): void {
    if (this.destroyed || typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.setupAudioGraph(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.unlocked = true;
    this.setEnabled(this.enabled);
  }

  private noiseCache = new Map<string, AudioBuffer>();

  /** Cached noise buffers so frequent SFX bursts never re-allocate/refill audio memory */
  private createNoiseBuffer(ctx: AudioContext, seconds: number, pink = true): AudioBuffer {
    const key = `${seconds.toFixed(3)}-${pink ? 'p' : 'w'}`;
    const cached = this.noiseCache.get(key);
    if (cached) return cached;
    const buf = this.buildNoiseBuffer(ctx, seconds, pink);
    this.noiseCache.set(key, buf);
    return buf;
  }

  private buildNoiseBuffer(ctx: AudioContext, seconds: number, pink = true): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (!pink) {
        data[i] = white * 0.45;
      } else {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  /** Creates a soft, lush stereo room impulse response so every sound feels warm & airy */
  private createWarmReverbImpulse(ctx: AudioContext, duration = 1.9, decay = 2.6): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        const white = (Math.random() * 2 - 1) * env;
        lp = lp * 0.72 + white * 0.28; // warm damped high-end tail
        data[i] = lp * 0.55;
      }
    }
    return impulse;
  }

  private setupAudioGraph(ctx: AudioContext): void {
    // Master warm lowpass to eliminate any digital harshness
    const masterWarmth = ctx.createBiquadFilter();
    masterWarmth.type = 'lowpass';
    masterWarmth.frequency.value = 5400;

    const master = ctx.createGain();
    master.gain.value = this.enabled ? 0.46 : 0;
    masterWarmth.connect(master).connect(ctx.destination);
    this.masterGain = master;

    // Dry & Wet (Reverb) buses
    const dryBus = ctx.createGain();
    dryBus.gain.value = 0.82;
    dryBus.connect(masterWarmth);
    this.dryBus = dryBus;

    const convolver = ctx.createConvolver();
    convolver.buffer = this.createWarmReverbImpulse(ctx, 1.85, 2.5);
    const wetBus = ctx.createGain();
    wetBus.gain.value = 0.36;
    wetBus.connect(convolver).connect(masterWarmth);
    this.wetBus = wetBus;

    const pinkBuf = this.createNoiseBuffer(ctx, 3.5, true);

    // 1. Soft Rain Patter Loop
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = pinkBuf;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1350;
    rainFilter.Q.value = 0.5;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter).connect(rainGain).connect(dryBus);
    rainSrc.start();
    this.rainGain = rainGain;

    // 2. Meadow Breeze Loop
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = pinkBuf;
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 280;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.055;
    windSrc.connect(windFilter).connect(windGain).connect(dryBus);
    windSrc.start();
    this.windFilter = windFilter;
    this.windGain = windGain;

    // 3. Gentle Lake Water Lapping Loop (slow wave-modulated soft shimmer!)
    const lakeSrc = ctx.createBufferSource();
    lakeSrc.buffer = pinkBuf;
    lakeSrc.loop = true;
    const lakeFilter = ctx.createBiquadFilter();
    lakeFilter.type = 'bandpass';
    lakeFilter.frequency.value = 540;
    lakeFilter.Q.value = 1.2;
    const lakeGain = ctx.createGain();
    lakeGain.gain.value = 0.045;
    lakeSrc.connect(lakeFilter).connect(lakeGain).connect(dryBus);
    lakeGain.connect(wetBus);
    lakeSrc.start();
    this.lakeFilter = lakeFilter;
    this.lakeGain = lakeGain;

    // 4. Warm Campfire Low Hum
    const fireSrc = ctx.createBufferSource();
    fireSrc.buffer = pinkBuf;
    fireSrc.loop = true;
    const fireFilter = ctx.createBiquadFilter();
    fireFilter.type = 'lowpass';
    fireFilter.frequency.value = 210;
    const fireGain = ctx.createGain();
    fireGain.gain.value = 0;
    fireSrc.connect(fireFilter).connect(fireGain).connect(dryBus);
    fireSrc.start();
    this.fireGain = fireGain;
  }

  public setCampfireState(state: CampfireState): void {
    this.campfireState = state;
  }

  public update(dt: number, weather: WeatherType): void {
    this.ambientTime += dt;
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const isRain = weather === 'day_rain';
    const isStorm = weather === 'day_storm' || weather === 'night_storm';
    const isSunny = weather === 'day_sunny';
    const isNightClear = weather === 'night_clear';

    // Smooth ambient layer mixing
    if (this.rainGain) {
      const targetRain = isStorm ? 0.34 : isRain ? 0.21 : 0.0;
      this.rainGain.gain.setTargetAtTime(targetRain, now, 0.5);
    }
    if (this.windGain && this.windFilter) {
      const targetWind = isStorm ? 0.25 : isRain ? 0.13 : 0.05;
      const targetFreq = isStorm ? 520 : isRain ? 360 : 250;
      this.windGain.gain.setTargetAtTime(targetWind, now, 0.5);
      this.windFilter.frequency.setTargetAtTime(targetFreq, now, 0.5);
    }
    if (this.lakeGain && this.lakeFilter) {
      // Gentle rhythmic lake lapping wave swell
      const wave = 0.5 + 0.5 * Math.sin(this.ambientTime * 0.75);
      this.lakeGain.gain.setTargetAtTime(0.032 + wave * 0.028, now, 0.25);
      this.lakeFilter.frequency.setTargetAtTime(440 + wave * 240, now, 0.25);
    }
    if (this.fireGain) {
      const targetFire = this.campfireState === 'off' ? 0.0 : this.campfireState === 'cooking' ? 0.13 : 0.085;
      this.fireGain.gain.setTargetAtTime(targetFire, now, 0.35);
    }

    // Gentle relaxing Lo-Fi focus chords (slow, dreamy, never distracting)
    this.chordTimer -= dt;
    if (this.chordTimer <= 0) {
      this.chordTimer = 7.5 + Math.random() * 3.0;
      this.playFocusPadChord();
    }

    // Subtle lake water plops / jumping fish ripples
    this.lakePlopTimer -= dt;
    if (this.lakePlopTimer <= 0) {
      this.lakePlopTimer = 6.0 + Math.random() * 7.5;
      this.playLakePlop();
    }

    // Morning birds (Sunny) & Livestock voices (Daytime)
    if (isSunny) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 5.0 + Math.random() * 6.0;
        this.playBirdChirp();
      }
    }

    if (isSunny || isRain) {
      this.cowTimer -= dt;
      if (this.cowTimer <= 0) {
        this.cowTimer = 11.0 + Math.random() * 9.0;
        this.playCowMoo(0.9);
      }

      this.chickenTimer -= dt;
      if (this.chickenTimer <= 0) {
        this.chickenTimer = 7.0 + Math.random() * 6.5;
        this.playChickenCluck(0.9);
      }
    }

    // Peaceful Night crickets & lake frogs
    if (isNightClear) {
      this.cricketTimer -= dt;
      if (this.cricketTimer <= 0) {
        this.cricketTimer = 2.0 + Math.random() * 1.8;
        this.playCricketChirp();
      }
      this.frogTimer -= dt;
      if (this.frogTimer <= 0) {
        this.frogTimer = 7.5 + Math.random() * 6.5;
        this.playPondFrog();
      }
    }

    // Cozy campfire crackles & bubbling stew
    if (this.campfireState !== 'off') {
      this.crackleTimer -= dt;
      if (this.crackleTimer <= 0) {
        this.crackleTimer = 0.5 + Math.random() * 0.9;
        if (this.campfireState === 'cooking' && Math.random() < 0.55) {
          this.playCookBubble();
        } else {
          this.playFireCrackle();
        }
      }
    }
  }

  private canPlay(): boolean {
    return Boolean(this.ctx && this.dryBus && this.wetBus && this.enabled && this.ctx.state === 'running');
  }

  /** Warm musical note routed through both dry & cozy reverb bus */
  private playWarmNote(
    freqStart: number,
    freqEnd: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    delay = 0,
    wetSend = 0.65
  ): void {
    if (!this.canPlay() || !this.ctx || !this.dryBus || !this.wetBus) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.035, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.dryBus);
    if (wetSend > 0) {
      const send = this.ctx.createGain();
      send.gain.value = wetSend;
      gain.connect(send).connect(this.wetBus);
    }
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  private playNoiseBurst(duration: number, filterFreq: number, volume: number, q = 1.0, wetSend = 0.25): void {
    if (!this.canPlay() || !this.ctx || !this.dryBus || !this.wetBus) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(this.ctx, duration + 0.05, false);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = q;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter).connect(gain);
    gain.connect(this.dryBus);
    if (wetSend > 0) {
      const send = this.ctx.createGain();
      send.gain.value = wetSend;
      gain.connect(send).connect(this.wetBus);
    }
    src.start(now);
    src.stop(now + duration + 0.03);
  }

  // === RELAXING STUDY FOCUS PAD (Cmaj9 -> Fmaj7 -> Am9 -> G6) ===

  private playFocusPadChord(): void {
    const chords: number[][] = [
      [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
      [174.61, 261.63, 329.63, 392.0, 440.0],  // Fmaj9
      [220.0, 261.63, 329.63, 392.0, 493.88],  // Am9
      [196.0, 246.94, 293.66, 329.63, 392.0]   // G6
    ];
    const notes = chords[this.chordIdx % chords.length];
    this.chordIdx += 1;

    // Gentle staggered acoustic Rhodes-like swell
    notes.forEach((freq, i) => {
      if (!this.canPlay() || !this.ctx || !this.dryBus || !this.wetBus) return;
      const now = this.ctx.currentTime + i * 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.022, now + 0.9);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.8);

      osc.connect(gain);
      gain.connect(this.dryBus);
      const send = this.ctx.createGain();
      send.gain.value = 0.85;
      gain.connect(send).connect(this.wetBus);
      osc.start(now);
      osc.stop(now + 6.0);
    });
  }

  // === NATURE & LAKE AMBIENT ONE-SHOTS ===

  private playLakePlop(): void {
    // Soft hollow water droplet / fish ripple plop in the lake
    const f = 310 + Math.random() * 140;
    this.playWarmNote(f, f * 1.9, 0.11, 0.04, 'sine', 0, 0.9);
  }

  private playBirdChirp(): void {
    const base = 1750 + Math.random() * 480;
    this.playWarmNote(base, base * 1.24, 0.09, 0.036, 'sine', 0, 0.85);
    this.playWarmNote(base * 1.12, base * 0.94, 0.12, 0.032, 'sine', 0.12, 0.85);
  }

  private playCricketChirp(): void {
    for (let i = 0; i < 3; i++) {
      this.playWarmNote(3650, 3850, 0.032, 0.016, 'sine', i * 0.058, 0.7);
    }
  }

  private playPondFrog(): void {
    // Gentle low woody ribbit beside the night lake
    this.playWarmNote(145, 225, 0.11, 0.042, 'triangle', 0, 0.85);
    this.playWarmNote(160, 240, 0.13, 0.036, 'triangle', 0.16, 0.85);
  }

  private playFireCrackle(): void {
    this.playNoiseBurst(0.035, 2200 + Math.random() * 1200, 0.038, 2.4, 0.3);
  }

  /** Soft distant crack followed by a long warm rolling rumble (relaxing, never jarring) */
  public playThunder(): void {
    if (!this.canPlay() || !this.ctx || !this.dryBus || !this.wetBus) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;

    const crackSrc = ctx.createBufferSource();
    crackSrc.buffer = this.createNoiseBuffer(ctx, 0.3, false);
    const crackF = ctx.createBiquadFilter();
    crackF.type = 'bandpass';
    crackF.frequency.value = 1050;
    crackF.Q.value = 0.7;
    const crackG = ctx.createGain();
    crackG.gain.setValueAtTime(0.0001, t0);
    crackG.gain.linearRampToValueAtTime(0.15, t0 + 0.012);
    crackG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
    crackSrc.connect(crackF).connect(crackG);
    crackG.connect(this.dryBus);
    crackG.connect(this.wetBus);
    crackSrc.start(t0);
    crackSrc.stop(t0 + 0.3);

    const rumble = ctx.createBufferSource();
    rumble.buffer = this.createNoiseBuffer(ctx, 4.4, true);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(150, t0 + 0.25);
    lp.frequency.exponentialRampToValueAtTime(44, t0 + 3.8);
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.0001, t0 + 0.25);
    rg.gain.linearRampToValueAtTime(0.4, t0 + 0.75);
    rg.gain.linearRampToValueAtTime(0.18, t0 + 1.5);
    rg.gain.linearRampToValueAtTime(0.3, t0 + 2.0);
    rg.gain.exponentialRampToValueAtTime(0.001, t0 + 4.1);
    rumble.connect(lp).connect(rg);
    rg.connect(this.dryBus);
    rg.connect(this.wetBus);
    rumble.start(t0 + 0.25);
    rumble.stop(t0 + 4.4);
  }

  public playThunderBasic(): void {
    if (!this.canPlay() || !this.ctx || !this.dryBus || !this.wetBus) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(this.ctx, 2.5, true);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(145, now);
    filter.frequency.exponentialRampToValueAtTime(48, now + 2.2);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.38, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
    src.connect(filter).connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.wetBus);
    src.start(now);
    src.stop(now + 2.45);
  }

  // === CUTE LIVESTOCK VOICES (COW & CHICKEN) ===

  /** Warm, clearly audible cozy farm cow "Mooo~" with dual vocal formants */
  public playCowMoo(volScale = 1.0): void {
    if (!this.canPlay() || !this.ctx || !this.dryBus || !this.wetBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    const base = 122 + Math.random() * 18;
    osc.frequency.setValueAtTime(base * 0.9, now);
    osc.frequency.linearRampToValueAtTime(base * 1.16, now + 0.28);
    osc.frequency.exponentialRampToValueAtTime(base * 0.82, now + 1.05);

    const formant1 = this.ctx.createBiquadFilter();
    formant1.type = 'bandpass';
    formant1.frequency.setValueAtTime(380, now);
    formant1.frequency.linearRampToValueAtTime(580, now + 0.3);
    formant1.frequency.linearRampToValueAtTime(320, now + 1.05);
    formant1.Q.value = 2.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16 * volScale, now + 0.16);
    gain.gain.setValueAtTime(0.14 * volScale, now + 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    osc.connect(formant1).connect(gain);
    gain.connect(this.dryBus);
    const send = this.ctx.createGain();
    send.gain.value = 0.7;
    gain.connect(send).connect(this.wetBus);
    osc.start(now);
    osc.stop(now + 1.15);
  }

  /** Clearly audible cute 3-note chicken "cục... cục-tác!" */
  public playChickenCluck(volScale = 1.0): void {
    const base = 620 + Math.random() * 120;
    this.playWarmNote(base, base * 1.38, 0.07, 0.11 * volScale, 'triangle', 0, 0.55);
    this.playWarmNote(base * 1.05, base * 1.45, 0.065, 0.11 * volScale, 'triangle', 0.13, 0.55);
    this.playWarmNote(base * 1.25, base * 0.85, 0.1, 0.12 * volScale, 'triangle', 0.22, 0.6);
  }

  // === MUSICAL KALIMBA & WOOD FOLEY ACTION SFX ===

  public playStep(): void {
    this.playNoiseBurst(0.032, 480 + Math.random() * 140, 0.022, 1.5, 0.15);
  }

  public playChop(): void {
    this.playWarmNote(165, 76, 0.095, 0.12, 'triangle', 0, 0.35);
    this.playNoiseBurst(0.055, 920, 0.065, 1.6, 0.25);
  }

  public playHoe(): void {
    this.playNoiseBurst(0.075, 580, 0.062, 1.3, 0.2);
    this.playWarmNote(125, 82, 0.07, 0.055, 'sine', 0, 0.25);
  }

  /** Soft, natural watering-can shower ("rào rào" onto soil) with delicate droplet trickles */
  public playWater(): void {
    if (!this.canPlay() || !this.ctx || !this.dryBus || !this.wetBus) return;
    const now = this.ctx.currentTime;

    // Gentle filtered pink-noise shower stream
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(this.ctx, 0.5, true);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(1150, now + 0.42);
    filter.Q.value = 0.85;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.08);
    gain.gain.setValueAtTime(0.095, now + 0.24);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    src.connect(filter).connect(gain);
    gain.connect(this.dryBus);
    const send = this.ctx.createGain();
    send.gain.value = 0.45;
    gain.connect(send).connect(this.wetBus);
    src.start(now);
    src.stop(now + 0.48);

    // 3 tiny soft water droplets landing on soil
    for (let i = 0; i < 3; i++) {
      const f = 780 + Math.random() * 420;
      this.playWarmNote(f, f * 1.22, 0.032, 0.016, 'sine', 0.06 + i * 0.095, 0.5);
    }
  }

  public playChest(open: boolean): void {
    if (open) {
      this.playWarmNote(240, 360, 0.13, 0.075, 'triangle', 0, 0.45);
    } else {
      this.playWarmNote(320, 200, 0.11, 0.068, 'triangle', 0, 0.4);
    }
  }

  public playPluck(): void {
    // Cozy kalimba pluck
    this.playWarmNote(493.88, 659.25, 0.12, 0.068, 'sine', 0, 0.75);
  }

  public playHeart(): void {
    // Warm relaxing pentatonic chime (E5 -> G5 -> C6)
    this.playWarmNote(659.25, 659.25, 0.18, 0.055, 'sine', 0, 0.85);
    this.playWarmNote(783.99, 783.99, 0.22, 0.055, 'sine', 0.09, 0.85);
    this.playWarmNote(1046.5, 1046.5, 0.28, 0.045, 'sine', 0.18, 0.9);
  }

  public playFireLight(): void {
    this.playNoiseBurst(0.3, 380, 0.1, 0.8, 0.5);
    this.playWarmNote(260, 480, 0.2, 0.05, 'triangle', 0, 0.6);
  }

  public playCookBubble(): void {
    const f = 310 + Math.random() * 110;
    this.playWarmNote(f, f * 1.7, 0.08, 0.032, 'sine', 0, 0.65);
  }

  public playFishBite(): void {
    this.playNoiseBurst(0.1, 1200, 0.075, 1.1, 0.5);
    this.playWarmNote(698.46, 932.33, 0.12, 0.075, 'sine', 0.03, 0.8);
  }

  public playFishCatch(): void {
    // Splash + joyful cozy harp arpeggio (C5 -> E5 -> G5 -> C6)
    this.playNoiseBurst(0.2, 1150, 0.09, 0.9, 0.6);
    this.playWarmNote(523.25, 523.25, 0.18, 0.065, 'sine', 0.04, 0.85);
    this.playWarmNote(659.25, 659.25, 0.2, 0.065, 'sine', 0.12, 0.85);
    this.playWarmNote(783.99, 783.99, 0.24, 0.065, 'sine', 0.20, 0.9);
    this.playWarmNote(1046.5, 1046.5, 0.34, 0.055, 'sine', 0.28, 0.95);
  }

  /** Distant atmospheric forest wolf howl at night (cozy-spooky, warm reverb, never harsh) */
  public playWolfHowl(): void {
    if (!this.canPlay() || !this.ctx || !this.dryBus || !this.wetBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.45);
    osc.frequency.setValueAtTime(500, now + 0.85);
    osc.frequency.exponentialRampToValueAtTime(340, now + 1.55);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 620;
    filter.Q.value = 2.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.35);
    gain.gain.setValueAtTime(0.095, now + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    osc.connect(filter).connect(gain);
    gain.connect(this.dryBus);
    const send = this.ctx.createGain();
    send.gain.value = 0.95;
    gain.connect(send).connect(this.wetBus);
    osc.start(now);
    osc.stop(now + 1.65);
  }

  /** Startled yip when the wolf gets scared off by the blazing torch */
  public playWolfFlee(): void {
    this.playWarmNote(620, 340, 0.14, 0.09, 'triangle', 0, 0.7);
    this.playWarmNote(540, 280, 0.16, 0.075, 'triangle', 0.14, 0.75);
  }

  public destroy(): void {
    this.destroyed = true;
    this.noiseCache.clear();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
