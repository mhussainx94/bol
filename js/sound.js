// Short tones for scanning feedback and the help alarm.
let ctx = null;

export function beep(freq = 880, dur = 0.06, vol = 0.08, at = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = vol;
    osc.connect(gain);
    gain.connect(ctx.destination);
    const t = ctx.currentTime + at;
    osc.start(t);
    osc.stop(t + dur);
  } catch (e) {
    // Audio not available in this browser.
  }
}

export function alarm() {
  for (let k = 0; k < 3; k++) {
    beep(988, 0.18, 0.25, k * 0.32);
    beep(740, 0.12, 0.25, k * 0.32 + 0.18);
  }
}
