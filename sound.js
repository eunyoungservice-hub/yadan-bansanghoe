// 효과음과 배경음. 녹음 파일 없이 그 자리에서 합성한다.
const Sound = (() => {
  let ac, out, on = true, beat = null;
  try { on = localStorage.getItem('bsh-mute') !== '1'; } catch {}
  const wake = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (!out) { out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); } if (ac.state !== 'running') ac.resume(); } catch {} };
  addEventListener('pointerdown', wake); addEventListener('pointerup', wake);
  const note = (f, at = 0, len = .12, type = 'square', vol = .12, to) => {
    if (!on || !ac || ac.state !== 'running') return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
  };
  const fx = {
    ok: () => { note(784, 0, .07); note(1175, .06, .1); },
    bad: () => note(170, 0, .25, 'sawtooth', .14, 80),
    tap: () => note(520, 0, .05, 'triangle', .2),
    count: () => note(440, 0, .12, 'triangle', .3),
    go: () => note(880, 0, .35, 'triangle', .3),
    end: () => [659, 523, 392].forEach((f, i) => note(f, i * .1, .14)),
    win: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, i * .11, .16)),
    whoosh: () => note(300, 0, .12, 'triangle', .15, 900),
    door: i => note([523, 659, 784, 988][i], 0, .3, 'triangle', .3)
  };
  // 짧은 뽕짝풍 반복 (직접 만든 8박 가락)
  const tune = [57, 64, 60, 64, 62, 59, 55, 59], bass = [45, 52, 45, 52, 43, 50, 43, 50], hz = m => 440 * 2 ** ((m - 69) / 12);
  return {
    fx, wake,
    play() { this.stop(); let i = 0; beat = setInterval(() => { note(hz(bass[i % 8]), 0, .14, 'triangle', .16); if (i % 16 !== 7) note(hz(tune[(i * (i & 8 ? 3 : 1)) % 8] + 12), .0, .1, 'square', .035); i++; }, 170); },
    stop() { clearInterval(beat); beat = null; },
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem('bsh-mute', on ? '0' : '1'); } catch {} return on; }
  };
})();
let hush = false; // 시범 중에는 진동 없음
const buzz = ms => { if (hush) return; try { navigator.vibrate?.(ms); } catch {} };
