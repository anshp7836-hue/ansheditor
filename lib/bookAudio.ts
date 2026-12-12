// Procedural Web Audio API sound synthesis for hardcover opening & realistic paper page turns

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function createPaperNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Soften white noise toward textured paper rustle spectrum
    b0 = 0.997 * b0 + white * 0.045;
    b1 = 0.96 * b1 + white * 0.14;
    b2 = 0.72 * b2 + white * 0.35;
    data[i] = (b0 + b1 + b2) * 0.45;
  }
  return buffer;
}

export function unlockBookAudio() {
  getAudioContext();
}

export function playPageTurnSound() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return;

  try {
    const now = ctx.currentTime;

    // Stage 1: Crisp finger-lift & paper sweep across 0.38s
    const swipeDur = 0.4;
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = createPaperNoiseBuffer(ctx, swipeDur);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(1.15, now);
    filter.frequency.setValueAtTime(1850, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.12);
    filter.frequency.exponentialRampToValueAtTime(850, now + swipeDur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + swipeDur);

    noiseSrc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noiseSrc.start(now);
    noiseSrc.stop(now + swipeDur);

    // Stage 2: Subtle soft page settle onto the opposite stack
    const settleStart = now + 0.31;
    const settleDur = 0.14;
    const settleSrc = ctx.createBufferSource();
    settleSrc.buffer = createPaperNoiseBuffer(ctx, settleDur);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(620, settleStart);

    const settleGain = ctx.createGain();
    settleGain.gain.setValueAtTime(0.001, settleStart);
    settleGain.gain.linearRampToValueAtTime(0.16, settleStart + 0.025);
    settleGain.gain.exponentialRampToValueAtTime(0.001, settleStart + settleDur);

    settleSrc.connect(lp);
    lp.connect(settleGain);
    settleGain.connect(ctx.destination);
    settleSrc.start(settleStart);
    settleSrc.stop(settleStart + settleDur);
  } catch {
    // Ignore audio context issues silently
  }
}

export function playBookOpenSound() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return;

  try {
    const now = ctx.currentTime;
    const dur = 0.55;
    const src = ctx.createBufferSource();
    src.buffer = createPaperNoiseBuffer(ctx, dur);

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.setValueAtTime(0.9, now);
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(1400, now + 0.25);
    bp.frequency.exponentialRampToValueAtTime(520, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur);
  } catch {
    // Ignore audio context issues silently
  }
}
