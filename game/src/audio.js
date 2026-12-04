// VOIDFARER: synthesized sound effects (WebAudio, no audio files).
'use strict';

const AudioFX = (function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) { ctx = null; }
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    try {
      const t = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      gain.gain.setValueAtTime(vol || 0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch (e) { /* audio is best-effort */ }
  }

  return {
    unlock: function () { ensure(); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    thrust: function () { tone(90, 0.12, 'sawtooth', 0.03, 120); },
    scan: function () { tone(880, 0.35, 'sine', 0.10, 1760); },
    survey: function () { tone(523, 0.15, 'triangle', 0.12); setTimeout(function () { tone(784, 0.25, 'triangle', 0.12); }, 120); },
    pickup: function () { tone(660, 0.12, 'square', 0.07, 990); },
    alarm: function () { tone(220, 0.25, 'sawtooth', 0.10, 110); },
    dock: function () { tone(392, 0.2, 'triangle', 0.10); setTimeout(function () { tone(523, 0.3, 'triangle', 0.10); }, 150); },
    win: function () {
      const notes = [523, 659, 784, 1047];
      notes.forEach(function (f, i) { setTimeout(function () { tone(f, 0.4, 'triangle', 0.12); }, i * 160); });
    },
    lose: function () { tone(330, 0.8, 'sawtooth', 0.10, 55); },
  };
})();

if (typeof module !== 'undefined') module.exports = AudioFX;
