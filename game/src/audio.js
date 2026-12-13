// Tiny synthesized sound effects (WebAudio, no audio files, no network).
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch (err) {
    // Audio is decoration; a blocked context must never break a turn.
  }
}

export function playSound(name) {
  if (name === 'select') tone(660, 0.07, 'triangle', 0.05);
  else if (name === 'move') { tone(320, 0.09, 'triangle', 0.05, 420); tone(420, 0.09, 'triangle', 0.04, 520, 0.08); }
  else if (name === 'hit') { tone(180, 0.16, 'sawtooth', 0.09, 70); tone(90, 0.2, 'square', 0.05, 50); }
  else if (name === 'crit') { tone(880, 0.12, 'sawtooth', 0.08, 220); tone(140, 0.24, 'square', 0.09, 55, 0.05); }
  else if (name === 'miss') tone(520, 0.14, 'sine', 0.05, 240);
  else if (name === 'heal') { tone(523, 0.16, 'sine', 0.06); tone(659, 0.16, 'sine', 0.06, null, 0.1); tone(784, 0.22, 'sine', 0.06, null, 0.2); }
  else if (name === 'ability') { tone(220, 0.3, 'sawtooth', 0.07, 880); tone(110, 0.34, 'triangle', 0.08, 440, 0.04); }
  else if (name === 'death') tone(392, 0.4, 'triangle', 0.08, 98);
  else if (name === 'turn') tone(440, 0.1, 'triangle', 0.05, 587);
  else if (name === 'victory') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.08, null, i * 0.14));
  else if (name === 'defeat') [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.08, null, i * 0.17));
}
