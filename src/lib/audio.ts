import type { AmbientModeId } from '@/types/toeic';

export const AMBIENT_MODES: { id: AmbientModeId; label: string }[] = [
  { id: 'off', label: 'AMBIENT: TẮT' },
  { id: 'brown', label: 'BROWN NOISE' },
  { id: 'rain', label: 'MƯA RƠI' },
  { id: 'space', label: 'KHÔNG GIAN' },
  { id: 'alpha', label: 'SÓNG ALPHA' },
  { id: 'fire', label: 'LÒ SƯỞI' }
];

let audioCtx: AudioContext | null = null;
let ambientCleanup: (() => void) | null = null;

function ensureAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = speechSynthesis.getVoices();
  return (
    voices.find(v => v.lang === 'en-US' && /Google|Samantha|Alex|Natural/i.test(v.name)) ||
    voices.find(v => v.lang.startsWith('en-US')) ||
    voices.find(v => v.lang.startsWith('en')) ||
    null
  );
}

export function cancelSpeech(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    speechSynthesis.cancel();
  }
}

export function speakText(text: string, rate = 1.0): Promise<void> {
  return new Promise(resolve => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      resolve();
      return;
    }
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickEnglishVoice();
    if (voice) utter.voice = voice;
    utter.lang = 'en-US';
    utter.rate = rate;
    utter.onend = () => resolve();
    utter.onerror = () => resolve();
    speechSynthesis.speak(utter);
  });
}

export function playBeep(freq = 660, duration = 0.14): void {
  try {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore audio errors
  }
}

export function playMechKey(enabled: boolean, isHeavy = false): void {
  if (!enabled) return;
  try {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    const clickLen = Math.floor(ctx.sampleRate * 0.012);
    const clickBuf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
    const data = clickBuf.getChannelData(0);
    for (let i = 0; i < clickLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clickLen * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = clickBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = (isHeavy ? 1850 : 2800) * jitter;
    hp.Q.value = 1.6;
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(isHeavy ? 0.24 : 0.17, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
    noise.connect(hp);
    hp.connect(clickGain);
    clickGain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime((isHeavy ? 135 : 195) * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.032);
    const thockGain = ctx.createGain();
    thockGain.gain.setValueAtTime(isHeavy ? 0.22 : 0.13, now);
    thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(thockGain);
    thockGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.038);
  } catch {
    // ignore
  }
}

export function stopAmbient(): void {
  if (ambientCleanup) {
    try {
      ambientCleanup();
    } catch {
      // ignore
    }
    ambientCleanup = null;
  }
}

export function startAmbient(modeId: AmbientModeId): void {
  stopAmbient();
  if (modeId === 'off') return;
  const ctx = ensureAudioCtx();
  if (!ctx) return;

  const master = ctx.createGain();
  master.gain.value = 0.001;
  master.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 0.4);
  master.connect(ctx.destination);
  const stoppers: (() => void)[] = [];

  const makeNoiseBuffer = (type: 'brown' | 'pink' | 'white' = 'brown') => {
    const len = 3 * ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const out = buf.getChannelData(0);
    let last = 0;
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === 'brown') {
        out[i] = (last + 0.02 * w) / 1.02;
        last = out[i];
        out[i] *= 3.2;
      } else if (type === 'pink') {
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.95 * b2 + w * 0.048;
        out[i] = (b0 + b1 + b2 + w * 0.015) * 1.4;
      } else {
        out[i] = w;
      }
    }
    return buf;
  };

  if (modeId === 'brown') {
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer('brown');
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const g = ctx.createGain();
    g.gain.value = 0.18;
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    src.start();
    stoppers.push(() => src.stop());
  } else if (modeId === 'rain') {
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer('pink');
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1150;
    bp.Q.value = 0.55;
    const g = ctx.createGain();
    g.gain.value = 0.16;
    src.connect(bp);
    bp.connect(g);
    g.connect(master);
    src.start();
    stoppers.push(() => src.stop());

    const dropTimer = window.setInterval(() => {
      if (ctx.state !== 'running' || Math.random() > 0.55) return;
      const osc = ctx.createOscillator();
      const dg = ctx.createGain();
      const t = ctx.currentTime;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900 + Math.random() * 1400, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.04);
      dg.gain.setValueAtTime(0.018, t);
      dg.gain.exponentialRampToValueAtTime(0.0005, t + 0.045);
      osc.connect(dg);
      dg.connect(master);
      osc.start(t);
      osc.stop(t + 0.05);
    }, 180);
    stoppers.push(() => clearInterval(dropTimer));
  } else if (modeId === 'space') {
    const freqs = [55, 82.41, 110, 164.81];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain);
    lfoGain.connect(lp.frequency);
    lfo.start();
    stoppers.push(() => lfo.stop());

    const g = ctx.createGain();
    g.gain.value = 0.055;
    lp.connect(g);
    g.connect(master);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.connect(lp);
      osc.start();
      stoppers.push(() => osc.stop());
    });
  } else if (modeId === 'alpha') {
    const merger = ctx.createChannelMerger(2);
    const oscL = ctx.createOscillator();
    const oscR = ctx.createOscillator();
    oscL.type = 'sine';
    oscR.type = 'sine';
    oscL.frequency.value = 200;
    oscR.frequency.value = 210;
    const g = ctx.createGain();
    g.gain.value = 0.065;
    oscL.connect(merger, 0, 0);
    oscR.connect(merger, 0, 1);
    merger.connect(g);
    g.connect(master);
    oscL.start();
    oscR.start();
    stoppers.push(() => {
      oscL.stop();
      oscR.stop();
    });
  } else if (modeId === 'fire') {
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer('brown');
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 240;
    const g = ctx.createGain();
    g.gain.value = 0.16;
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    src.start();
    stoppers.push(() => src.stop());

    const crackleTimer = window.setInterval(() => {
      if (ctx.state !== 'running' || Math.random() > 0.45) return;
      const len = Math.floor(ctx.sampleRate * 0.015);
      const b = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      const s = ctx.createBufferSource();
      s.buffer = b;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1800 + Math.random() * 2200;
      const cg = ctx.createGain();
      cg.gain.value = 0.08 + Math.random() * 0.08;
      s.connect(hp);
      hp.connect(cg);
      cg.connect(master);
      s.start();
    }, 220);
    stoppers.push(() => clearInterval(crackleTimer));
  }

  ambientCleanup = () => {
    stoppers.forEach(fn => {
      try {
        fn();
      } catch {
        // ignore
      }
    });
    try {
      master.disconnect();
    } catch {
      // ignore
    }
  };
}
