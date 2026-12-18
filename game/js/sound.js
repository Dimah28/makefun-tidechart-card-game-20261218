// Tiny WebAudio harbour sounds (card flip, shell clink, harbour bell): no files.
let ctx = null;
function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + when); o.stop(ctx.currentTime + when + dur);
  } catch (e) { /* silence is fine at sea */ }
}
export const playCardSound = () => { tone(520, .12, 'triangle'); tone(780, .14, 'triangle', .06, .06); };
export const bankSound = () => tone(1180, .18, 'sine', .07);
export const hitSound = () => tone(140, .28, 'sawtooth', .09);
export const comboSound = () => { tone(660, .12); tone(880, .12, 'sine', .07, .09); tone(1320, .2, 'sine', .06, .18); };
export const winSound = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .34, 'triangle', .09, i * .14));
export const loseSound = () => [392, 330, 262, 196].forEach((f, i) => tone(f, .4, 'triangle', .09, i * .17));
