// 미니게임 21~32
{
const { el, put, txt, pop, bg, down, up, drag, swap, hit, D, pts } = KIT;
const int = (g, n) => Math.floor(g.rng() * n);

const faucet = g => {
  bg(g, `<rect width="360" height="520" fill="#6cc5d9"/><path d="M0 0h360v520H0z" fill="none"/>${Array.from({ length: 30 }, (_, i) => `<rect x="${(i % 5) * 74 - 4}" y="${Math.floor(i / 5) * 90 - 6}" width="70" height="86" rx="5" fill="#7fd3e4"/>`).join('')}<path d="M150 0h60v210h-60z" fill="#b9c3d4" ${S3}/>`);
  const water = el(g, ''), wheel = el(g, `<circle r="104" fill="none" stroke="${INK}" stroke-width="34"/><circle r="104" fill="none" stroke="#e8404a" stroke-width="26"/><path d="M-96 0H96M0-96V96" stroke="${INK}" stroke-width="28"/><path d="M-96 0H96M0-96V96" stroke="#e8404a" stroke-width="20"/><circle r="32" fill="#ffd23f" ${S3}/><circle cy="-104" r="13" fill="#fff" ${S3}/>`), tip = el(g, '');
  let last = null, rot = 0, n = 0; const ang = p => Math.hypot(p[0] - 180, p[1] - 290) < 22 ? null : Math.atan2(p[1] - 290, p[0] - 180);
  down(g, p => last = ang(p)); up(g, () => last = null);
  drag(g, p => { const a = ang(p); if (a === null || last === null) { last = a; return; } let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last = a; if (d <= 0 || d > 2) return; rot += d; const v = Math.floor(rot / (2 * Math.PI)); if (v > n) { n = v; g.score(n); g.fx('tap'); buzz(12); if (n % 10 === 0) { pop(g, 180, 130, T('어? 또 새네', 'It leaks again?!'), false); g.fx('bad'); } } });
  g.loop(t => { put(wheel, 180, 290, `rotate(${rot * 57.3})`); const w = 60 - (n % 10) * 5.5; water.innerHTML = `<path d="M${180 - w / 2} 200q${Math.sin(t * 20) * 6} 160 0 320h${w}q${Math.sin(t * 23) * 6}-160 0-320z" fill="#2b7de0" opacity=".8"/>`; tip.innerHTML = n < 2 ? txt(180, 480, T('↻ 빙글빙글 돌려요', '↻ Spin it round'), 28, '#fff', `stroke="${INK}" stroke-width="6" paint-order="stroke"`) : ''; });
};

const alley = g => {
  bg(g, `<rect width="360" height="520" fill="#e88d67"/>`); const road = el(g, ''), hero = el(g, `<ellipse cx="50" cy="96" rx="38" ry="9" opacity=".25"/><path d="M14 78h66l8 14H8z" fill="#2b7de0" ${S3}/><g transform="translate(8 -6) scale(.84)">${who(g.ch)}</g><circle cx="20" cy="94" r="9" fill="${INK}"/><circle cx="76" cy="94" r="9" fill="${INK}"/>`), say = el(g, '');
  const a = g.rng() * 6, b = g.rng() * 6; const cx = d => 180 + Math.min(1, d / 30) * (74 * Math.sin(d * .055 + a) + 44 * Math.sin(d * .13 + b)), hw = d => Math.max(40, 82 - d * .13); let d = 0, x = cx(0), want = x, off = false;
  down(g, p => want = p[0]); drag(g, p => want = p[0]); g.peek = () => cx(d + 1);
  g.loop((t, dt) => {
    x += (want - x) * Math.min(1, dt * 11); const out = Math.abs(x - cx(d)) > hw(d) + 4; if (out && !off) { g.fx('bad'); buzz(80); } off = out; d += dt * (out ? 4 : 14 + t * .9); g.score(Math.floor(d));
    const L = [], R = [], M = []; for (let y = -20; y <= 540; y += 20) { const q = d + (400 - y) / 11; L.push(`${cx(q) - hw(q)} ${y}`); R.unshift(`${cx(q) + hw(q)} ${y}`); M.push(`${cx(q)} ${y}`); }
    road.innerHTML = `<path d="M${L.join('L')}L${R.join('L')}z" fill="#59627a" ${S3}/><path d="M${M.join('L')}" fill="none" stroke="#ffd23f" stroke-width="5" stroke-dasharray="22 20" stroke-dashoffset="${-(d * 11) % 42}"/>`;
    put(hero, x - 34, 346 + (out ? Math.sin(t * 60) * 4 : 0), `scale(.68) rotate(${(want - x) * .2} 50 50)`); say.innerHTML = out ? txt(180, 60, T('길로 돌아와!', 'Back on the road!'), 30, '#fff', `stroke="${INK}" stroke-width="7" paint-order="stroke"`) : '';
  });
};

const cart = g => {
  bg(g, `<rect width="360" height="520" fill="#dfe8ee"/>${Array.from({ length: 24 }, (_, i) => (i + Math.floor(i / 4)) % 2 ? '' : `<rect x="${(i % 4) * 90}" y="${Math.floor(i / 4) * 90}" width="90" height="90" fill="#cfdbe6"/>`).join('')}<path d="M0 0h54v520H0zM306 0h54v520h-54z" fill="#2fae66" ${S3}/>`);
  const zone = el(g, ''), pull = el(g, ''), c = el(g, `<path d="M-30-34h60l-7 50h-46z" fill="#ffd23f" ${S3}/><g transform="translate(-26 -56) scale(.52)">${who(g.ch)}</g><path d="M-28-14h56M-25 2h50" stroke="${INK}" stroke-width="3"/><circle cx="-16" cy="24" r="7" fill="${INK}"/><circle cx="16" cy="24" r="7" fill="${INK}"/>`), say = el(g, '');
  let n = -1, y = 380, goal, from = null, pw = 0, go = null, total = 0, rest = true; const reach = p => 340 * p ** 1.4;
  const next = () => { if (++n >= 5) return g.done(); y = 380; goal = 60 + g.rng() * 215; go = null; pw = 0; rest = false; zone.innerHTML = `<path d="M54 ${goal - 26}h252v52H54z" fill="#ff6f91"/><path d="M54 ${goal - 7}h252v14H54z" fill="#fff"/>`; say.innerHTML = txt(180, 505, T('아래로 당겼다가 놓기', 'Pull down, then let go'), 22); }; next(); g.peek = () => ({ rest, need: ((380 - goal) / 340) ** (1 / 1.4) * 120 });
  down(g, p => { if (!rest && !go) from = p[1]; }); drag(g, p => { if (from !== null) pw = Math.max(0, Math.min(1, (p[1] - from) / 120)); });
  up(g, () => { if (from === null) return; from = null; if (pw < .06) { pw = 0; return; } go = { t: g.t(), d: reach(pw), T: .55 + pw * .75 }; g.fx('whoosh'); });
  g.loop(t => {
    if (go && !rest) { const q = Math.min(1, (t - go.t) / go.T); y = 380 - go.d * (1 - (1 - q) ** 2); if (q === 1) { rest = true; const e = Math.abs(y - goal), p = Math.max(0, Math.round(105 - e * 1.3)); const v = Math.min(100, p); total += v; g.score(total); g.fx(v > 60 ? 'ok' : 'bad'); pop(g, 180, y - 30, '+' + v, v > 60); g.at(.55, next); } }
    pull.innerHTML = from !== null && pw ? `<path d="M180 390v${pw * 90}" stroke="#e8404a" stroke-width="16" stroke-linecap="round"/>${txt(258, 420, Math.round(pw * 100), 34, '#e8404a')}` : ''; put(c, 180, y + (from !== null ? pw * 26 : 0));
  });
};

const lights = g => {
  bg(g, `<rect width="360" height="520" fill="#1f2350"/><circle cx="316" cy="36" r="20" fill="#fff1b8"/><path d="M20 64h320v456H20z" fill="#8d5a78" ${S3}/><path d="M8 48h344v20H8z" fill="#6b4059" ${S3}/>`);
  const at = i => [36 + (i % 4) * 74, 82 + Math.floor(i / 4) * 86], W = Array.from({ length: 20 }, (_, i) => ({ on: false, n: el(g, ''), k: i % 8 })); let score = 0, next = 0;
  const draw = i => { const [x, y] = at(i), w = W[i]; w.n.innerHTML = `<rect x="${x}" y="${y}" width="66" height="70" fill="${w.on ? '#ffe36e' : '#2c2f5e'}" ${S3}/>${w.on ? `<g transform="translate(${x + 12} ${y + 24}) scale(.44)">${who(w.k)}</g>` : `<path d="M${x + 33} ${y}v70M${x} ${y + 35}h66" stroke="${INK}" stroke-width="3"/>`}`; };
  const light = () => { const off = W.map((w, i) => i).filter(i => !W[i].on); if (!off.length) return; const i = off[int(g, off.length)]; W[i].on = true; draw(i); }; W.forEach((_, i) => draw(i)); for (let i = 0; i < 6; i++) light(); g.peek = () => { const i = W.findIndex(w => w.on); return i < 0 ? null : at(i); };
  down(g, p => { const i = W.findIndex((_, i) => { const [x, y] = at(i); return hit(p, x - 4, y - 7, 74, 85); }); if (i < 0) return; const w = W[i]; w.on = !w.on; draw(i); score = Math.max(0, score + (w.on ? -1 : 1)); g.score(score); if (w.on) { g.fx('bad'); pop(g, at(i)[0] + 33, at(i)[1] + 30, T('왜 켜요! -1', 'Why?! -1'), false); } else { g.fx('tap'); buzz(10); } });
  g.loop(t => { if (t > next || W.filter(w => w.on).length < 3) { next = t + Math.max(.16, .42 - t * .02); light(); } });
};

const peep = g => {
  bg(g, `<rect width="360" height="520" fill="#7a4a2b"/><path d="M24 20h312v480H24z" fill="#8d5835" ${S3}/><circle cx="180" cy="220" r="152" fill="#ffd23f" ${S3}/><circle cx="180" cy="220" r="134" fill="#cfe9f2" ${S3}/>`);
  const v = el(g, ''), say = el(g, txt(180, 440, T('이웃이면 톡! 열어 줘요', 'Neighbour? Tap to open'), 25, '#fff')); let score = 0, cur = null, n = 0;
  const come = () => { const bad = g.rng() < .38, k = int(g, 8), life = Math.max(.55, 1.15 - n * .04), id = ++n; cur = { bad, id, t: g.t() }; v.innerHTML = `<g transform="translate(88 126) scale(1.84)">${who(k)}${bad ? `<path d="M22 ${[45, 42, 27, 47, 53, 38, 48, 46][k]}h54v13q-12 8-24 0h-6q-12 8-24 0z" fill="${INK}"/><path d="M20 24q30-34 60 0z" fill="#39405a" ${S3}/><path d="M10 22h80v8H10z" fill="#39405a" ${S3}/>` : ''}</g>`; g.at(life, () => { if (cur?.id === id) away(); }); };
  const away = () => { cur = null; v.innerHTML = ''; g.at(.18 + g.rng() * .4, come); }; g.at(.4, come); g.peek = () => cur;
  down(g, () => { if (!cur) return; const ok = !cur.bad; score = Math.max(0, score + (ok ? 2 : -3)); g.score(score); g.fx(ok ? 'ok' : 'bad'); buzz(ok ? 15 : 150); pop(g, 180, 415, ok ? T('어서 와요! +2', 'Come in! +2') : T('안 사요! -3', 'Not buying! -3'), ok); away(); });
};

const cheap = g => {
  bg(g, `<rect width="360" height="520" fill="#fff0c9"/><path d="M0 0h360v260H0z" fill="#ff8a70"/><path d="M0 260h360v260H0z" fill="#58b7e8"/><path d="M0 260h360" ${S3}/>`); const box = el(g, ''); let n = 0, k = 0, low, busy = 0;
  const next = () => {
    k++; const lv = Math.min(3, Math.floor(k / 3)), mk = () => { if (lv === 0) { const v = (3 + int(g, 60)) * 10; return [v, v.toLocaleString()]; } const a = 2 + int(g, 3 + lv * 2), b = (lv < 2 ? 1 + int(g, 9) : 5 + int(g, 20)) * (lv < 2 ? 100 : 10); return [a * b, `${b.toLocaleString()} × ${a}`]; };
    let a = mk(), b = mk(); for (let i = 0; i < 60 && (a[0] === b[0] || Math.abs(a[0] - b[0]) > Math.max(a[0], b[0]) * .5); i++) b = mk(); if (a[0] === b[0]) b = [a[0] + 10, (a[0] + 10).toLocaleString()]; low = a[0] < b[0] ? 0 : 1;
    box.innerHTML = [a, b].map((v, i) => `<g transform="translate(0 ${i * 260})"><path d="M44 54h272v152H44z" fill="#fff" ${S3}/>${[0, 1, 2, 3].map(j => `<path d="M${44 + j * 68} 30h68v34q-34 18-68 0z" fill="${j % 2 ? '#fff' : i ? '#2b66b8' : '#e8404a'}" ${S3}/>`).join('')}${txt(180, 158, v[1], v[1].length > 7 ? 46 : 58)}</g>`).join('');
  }; next(); g.peek = () => low;
  down(g, p => { if (g.t() < busy) return; const i = p[1] < 260 ? 0 : 1; if (i === low) { g.score(++n); g.fx('ok'); pop(g, 180, 275, T('알뜰해!', 'Bargain!')); busy = g.t() + .12; } else { n = Math.max(0, n - 1); g.score(n); g.fx('bad'); buzz(130); pop(g, 180, 275, T('바가지! -1', 'Ripped off! -1'), false); busy = g.t() + .6; } next(); });
};

const pigeon = (x, y, f) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-22 4q0-20 20-20 4-14 14-12 10 2 8 14l8 4-8 3q0 16-18 17-16 0-20-4l-14 6z" fill="#8d97ad" ${S3}/><path d="M-14 0q10-8 18 2-8 10-18-2z" fill="#6b7288"/><circle cx="12" cy="-20" r="2.5" fill="${INK}"/><path d="M-4 10v8M4 10v8" stroke="#ff7b54" stroke-width="3"/></g>`;
const count = g => {
  bg(g, `<rect width="360" height="520" fill="#ffd9a0"/><path d="M26 0v330M334 0v330" stroke="#7a4a2b" stroke-width="13"/>${[80, 160, 240, 320].map(y => `<path d="M0 ${y - 8}q180 22 360 0" fill="none" ${S3}/>`).join('')}<path d="M0 372h360v148H0z" fill="#59627a" ${S3}/>`);
  const birds = el(g, ''), keys = el(g, ''), say = el(g, ''); let n = 0, score = 0, m, opts, open = 0;
  const next = () => { m = 3 + Math.min(9, n) + int(g, 3); n++; const spots = swap(Array.from({ length: 24 }, (_, i) => i), g.rng).slice(0, m); birds.innerHTML = spots.map(s => pigeon(62 + (s % 6) * 47, [80, 160, 240, 320][Math.floor(s / 6)] - 10, g.rng() < .5 ? 1 : -1)).join(''); keys.innerHTML = ''; say.innerHTML = txt(180, 456, T('몇 마리?', 'How many?'), 36, '#fff'); opts = null;
    const o = int(g, 4); g.at(.55 + m * .06, () => { birds.innerHTML = ''; g.fx('whoosh'); say.innerHTML = ''; opts = [0, 1, 2, 3].map(i => m - o + i); open = g.t(); keys.innerHTML = opts.map((v, i) => `<rect x="${14 + i * 85}" y="400" width="77" height="92" rx="14" fill="#fff" ${S3}/>${txt(52 + i * 85, 462, v, 44)}`).join(''); }); };
  next(); g.peek = () => opts && [52 + opts.indexOf(m) * 85, 445];
  down(g, p => { if (!opts || p[1] < 390) return; const i = Math.max(0, Math.min(3, Math.floor((p[0] - 10) / 85))), ok = opts[i] === m; if (ok) { const v = 10 + Math.max(0, Math.round(5 - (g.t() - open) * 3)); score += v; g.score(score); } opts = null; g.fx(ok ? 'ok' : 'bad'); if (!ok) buzz(120); pop(g, 180, 250, ok ? T('정답!', 'Correct!') : T(`땡! ${m}마리`, `Nope, ${m}`), ok); g.at(.45, next); });
};

const pots = g => {
  bg(g, `<rect width="360" height="520" fill="#bfe8fb"/><path d="M0 0h360v30H0z" fill="#fff" ${S3}/><path d="M0 262h360v18H0zM0 500h360v20H0z" fill="#c98d50" ${S3}/>`); const at = i => [95 + (i % 2) * 170, 262 + Math.floor(i / 2) * 238];
  const P = [0, 1, 2, 3].map(i => ({ w: 60 + g.rng() * 30, v: 9 + g.rng() * 11, n: el(g, ''), a: g.rng() * 6 })); let s = 0, turn = 2.5; g.peek = () => { const i = P.map((p, i) => [p.w, i]).sort((a, b) => a[0] - b[0])[0]; return i[0] < 68 ? at(i[1]) : null; };
  down(g, p => { const i = P.findIndex((_, i) => { const [x, y] = at(i); return hit(p, x - 82, y - 225, 164, 228); }); if (i < 0) return; const q = P[i], [x, y] = at(i); q.w += 26; if (q.w > 104) { q.w = 100; s = Math.max(0, s - 3); g.fx('bad'); buzz(80); pop(g, x, y - 100, T('홍수! -3', 'Flood! -3'), false); } else { g.fx('tap'); pop(g, x, y - 140, T('쪼르륵', 'Glug')); } });
  g.loop((t, dt) => {
    if (t > turn) { turn = t + 2.2; P.forEach(p => p.v = 9 + t * 1.5 + g.rng() * 16); }
    P.forEach((p, i) => { p.w = Math.max(0, p.w - p.v * dt); const ok = p.w > 25; if (ok) s += dt * 2.5; const [x, y] = at(i), c = p.w <= 0 ? '#a08a5a' : ok ? '#2fae66' : '#b6b34a', b = ok ? Math.sin(t * 2 + p.a) * 4 : 46;
      p.n.innerHTML = `<g transform="translate(${x} ${y})"><g transform="rotate(${b} 0 -60)"><path d="M0-58v-74" ${S3} stroke-width="5"/><path d="M0-84q-46 2-48-34 42 0 48 34zM0-100q44-2 48-36-42-2-48 36z" fill="${c}" ${S3}/><circle cy="-140" r="17" fill="${ok ? '#ff6f91' : c}" ${S3}/></g><path d="M-44-64h88l-10 62h-68z" fill="#e08a4b" ${S3}/><path d="M56-150h16V-2H56z" fill="#fff" ${S3}/><path d="M58 ${-4 - p.w * 1.44}h12V-4H58z" fill="${ok ? '#2b7de0' : '#e8404a'}"/><path d="M52-40h24" stroke="#e8404a" stroke-width="3"/></g>`; }); g.score(Math.floor(s));
  });
};

const rope = g => {
  bg(g, `<rect width="360" height="520" fill="#ffa07a"/><path d="M0 390h360v130H0z" fill="#e0c08c" ${S3}/><path d="M0 330h110v60H0zM250 300h110v90H250z" fill="#d9542f" ${S3}/>`);
  const back = el(g, ''), L = el(g, who((g.ch + 2) % 8)), R = el(g, who((g.ch + 5) % 8)), hero = el(g, who(g.ch)), front = el(g, ''), say = el(g, ''); put(L, 0, 352, 'scale(.8)'); put(R, 280, 352, 'scale(.8)');
  let ph = .15, per = 1.15, n = 0, best = 0, jump = -9, trip = 0; const J = .44, h = t => { const q = (t - jump) / J; return q > 0 && q < 1 ? 4 * q * (1 - q) * 74 : 0; }; down(g, () => { const t = g.t(); if (t > trip && t - jump > J) { jump = t; g.fx('tap'); } }); g.peek = () => ({ left: (1 - ph) * per, ground: g.t() - jump > J && g.t() > trip });
  g.loop((t, dt) => {
    if (t > trip) { ph += dt / per; if (ph >= 1) { ph -= 1; if (h(t) > 16) { n++; g.score(n); g.fx('whoosh'); per = Math.max(.56, per * .955); } else { trip = t + .9; ph = .15; per = Math.min(1.1, per * 1.25); g.fx('bad'); buzz(200); pop(g, 180, 260, T('철퍼덕', 'Splat'), false); hero.innerHTML = who(g.ch, 'lose'); g.at(.9, () => hero.innerHTML = who(g.ch)); } } }
    const a = ph * 2 * Math.PI, y = 400 + Math.cos(a) * 150, p = `<path d="M56 398Q180 ${y + (y - 398) * .25} 304 398" fill="none" stroke="#2b7de0" stroke-width="8" stroke-linecap="round"/>`, f = Math.sin(a) < 0; front.innerHTML = f ? '' : p; back.innerHTML = f ? p : '';
    put(hero, 125, 385 - h(t), `scale(1.1) rotate(${t < trip ? 80 : 0} 50 60)`); if (n < 1) say.innerHTML = txt(180, 60, T('줄이 바닥에 닿기 직전에 톡', 'Tap just before the rope lands'), 22); else say.innerHTML = '';
  });
};

const kite = g => {
  bg(g, `<rect width="360" height="520" fill="#79c9f2"/><circle cx="300" cy="70" r="34" fill="#fff1b8"/>`); const cl = el(g, [0, 1, 2, 3].map(i => `<path d="M${i * 180} ${90 + (i % 2) * 190}q6-26 34-20 18-24 42 0 30-2 28 22z" fill="#fff" opacity=".85"/>`).join('')); bg(g, `<path d="M0 480h360v40H0z" fill="#12835a" ${S3}/>`); const str = el(g, ''), items = el(g, ''), k = el(g, `<path d="M-28-34h56v68h-56z" fill="#ffd23f" ${S3}/><path d="M-28-34L28 34M28-34L-28 34" stroke="${INK}" stroke-width="2"/><circle r="13" fill="#79c9f2" ${S3}/><path d="M-28-34h56v13h-56z" fill="#7d6be0" ${S3}/><path d="M-20 34q-8 20 0 34M20 34q8 20 0 34" fill="none" stroke="#e8404a" stroke-width="5"/>`);
  let y = 260, v = 0, hold = false, score = 0; const all = []; let tx = .6, gy = 260, i = 0; while (tx < 17) { gy = Math.max(70, Math.min(420, gy + (g.rng() - .5) * 190)); all.push({ t: tx + 1.2, y: gy, bad: false }); if (i++ % 4 === 3) all.push({ t: tx + 1.2, y: gy + (gy > 245 ? -150 : 150), bad: true }); tx += .42; }
  all.forEach(o => { o.n = el(g, o.bad ? `<path d="M-26 0q12-22 24-6Q10-22 28-4 14 0 0 14-12 4-26 0z" fill="${INK}"/><circle cx="2" cy="0" r="3" fill="#ffd23f"/>` : `<path d="M0-19l6 12 13 2-10 9 3 13-12-7-12 7 3-13-10-9 13-2z" fill="#ffd23f" ${S3}/>`, items); o.n.style.display = 'none'; }); down(g, () => hold = true); up(g, () => hold = false); g.peek = () => ({ y, v, to: all.find(o => !o.bad && !o.got && 100 + (o.t - g.t()) * 210 > 92)?.y });
  g.loop((t, dt) => {
    v += (hold ? -900 : 760) * dt; v = Math.max(-330, Math.min(330, v)); y += v * dt; if (y < 40) { y = 40; v = 0; } if (y > 450) { y = 450; v = 0; } put(k, 100, y, `rotate(${v * .06})`); str.innerHTML = `<path d="M100 ${y + 30}Q60 ${y + 130} -10 500" fill="none" stroke="${INK}" stroke-width="2"/>`; put(cl, -(t * 40) % 360, 0);
    all.forEach(o => { if (o.got) return; const x = 100 + (o.t - t) * 210; if (x > 390) return; o.n.style.display = ''; put(o.n, x, o.y); if (x < -30) { o.got = 1; o.n.remove(); } else if (Math.abs(x - 100) < 36 && Math.abs(o.y - y) < (o.bad ? 38 : 50)) { o.got = 1; o.n.remove(); score = Math.max(0, score + (o.bad ? -2 : 1)); g.score(score); g.fx(o.bad ? 'bad' : 'ok'); if (o.bad) { buzz(130); pop(g, 130, y, T('까악! -2', 'Caw! -2'), false); } } });
  });
};

const bubble = g => {
  bg(g, `<rect width="360" height="520" fill="#d59a5c"/><path d="M12 12h336v496H12z" fill="#cfeef8" ${S3}/>`); const at = i => [54 + (i % 5) * 63, 56 + Math.floor(i / 5) * 68]; let B = [], n = 0, sheet = 0; const box = el(g, '');
  const art = (i, on) => { const [x, y] = at(i); return on ? `<circle cx="${x}" cy="${y}" r="27" fill="#9adcf0" ${S3}/><ellipse cx="${x - 8}" cy="${y - 10}" rx="9" ry="6" fill="#fff"/>` : `<circle cx="${x}" cy="${y}" r="24" fill="#b7e2ef" stroke="#7fb9cb" stroke-width="3"/><path d="M${x - 11} ${y - 5}l9 7-5 9M${x + 10} ${y - 8}l-7 9 8 7" stroke="#7fb9cb" stroke-width="3" fill="none"/>`; };
  const next = () => { box.innerHTML = ''; B = Array.from({ length: 35 }, (_, i) => { const on = g.rng() < .55; return { on, n: el(g, art(i, on), box) }; }); if (!B.some(b => b.on)) next(); }; next(); g.peek = () => { const i = B.findIndex(b => b.on); return at(i); };
  down(g, p => { const i = B.findIndex((b, i) => b.on && Math.hypot(at(i)[0] - p[0], at(i)[1] - p[1]) < 35); if (i < 0) return; B[i].on = false; B[i].n.innerHTML = art(i, false); g.score(++n); g.fx('tap'); buzz(12); if (!B.some(b => b.on)) { pop(g, 180, 250, T('한 장 끝!', 'Sheet done!')); g.fx('ok'); sheet++; next(); } });
};

const shadow = g => {
  bg(g, `<rect width="360" height="520" fill="#ffb347"/><path d="M50 16h260v256H50z" fill="#fff6df" ${S3}/><path d="M38 8h284v18H38z" fill="#7a4a2b" ${S3}/><path d="M0 296h360v224H0z" fill="#d9542f" ${S3}/>`); const sh = el(g, ''), op = el(g, ''); let n = 0, opts, k, busy = 0; const at = i => [14 + i % 4 * 84, 306 + Math.floor(i / 4) * 104];
  op.innerHTML = Array.from({ length: 8 }, (_, i) => { const [x, y] = at(i); return `<rect x="${x}" y="${y}" width="80" height="98" rx="12" fill="#fff" ${S3}/><g transform="translate(${x + 4} ${y + 12}) scale(.72)">${who(i)}</g>`; }).join('');
  const next = () => { let q; do q = int(g, 8); while (q === k); k = q; const r = n < 3 ? 0 : g.rng() * 360, f = g.rng() < .5 ? -1 : 1, z = n > 8 ? 1.35 : 1.9; sh.innerHTML = `<g style="filter:brightness(0)" transform="translate(180 148) rotate(${r}) scale(${z * f} ${z}) translate(-50 -50)">${who(k)}</g>`; }; next(); g.peek = () => at(k);
  down(g, p => { if (g.t() < busy) return; const i = Array.from({ length: 8 }, (_, i) => i).find(i => hit(p, ...at(i), 82, 102)); if (i === undefined) return; if (i === k) { g.score(++n); g.fx('ok'); pop(g, 180, 292, T('들켰다!', 'Spotted!')); next(); } else { g.fx('bad'); buzz(120); busy = g.t() + .7; pop(g, 180, 292, T('아닌데?', 'Wrong!'), false); } });
};

GAMES.push(
  D(['수도꼭지 잠가', '빙글빙글 돌려!', '빨간 손잡이에 손가락을 대고 시계 방향으로 계속 돌려요.'], ['Shut the Valve', 'Spin it, spin it!', 'Put a finger on the red wheel and keep turning clockwise.'], 11, 20, v => v + T('바퀴', ' turns'), faucet),
  D(['골목길 배달', '길에서 벗어나지 마!', '화면을 좌우로 밀어 운전해요. 길을 벗어나면 느려져요.'], ['Alley Delivery', 'Stay on the road!', 'Slide left and right to steer. Off the road you slow right down.'], 16, 215, v => v + 'm', alley),
  D(['카트 밀기', '분홍 줄에 딱!', '아래로 당겼다가 놓으면 카트가 미끄러져요. 흰 줄에 세워요. 다섯 번이에요.'], ['Cart Slide', 'Stop on the pink!', 'Pull down and let go to slide the cart. Aim for the white line. Five tries.'], 20, 320, pts, cart),
  D(['불 끄고 다녀', '전기세 나간다!', '불 켜진 창문을 쳐서 꺼요. 꺼진 창문을 치면 켜져서 1점 깎여요.'], ['Lights Out, Please', 'Think of the bill!', 'Tap lit windows to turn them off. Tapping a dark one costs 1 point.'], 13, 42, v => v + T('칸', ' off'), lights),
  D(['누구세요?', '수상하면 열지 마!', '이웃이 보이면 화면을 쳐요. 모자와 선글라스 쓴 사람은 3점 깎여요.'], ['Who Is It?', 'Don’t let strangers in!', 'Tap when you see a neighbour. Hat and sunglasses? Leave it, or lose 3.'], 16, 17, pts, peep),
  D(['싼 집 고르기', '더 싼 쪽!', '두 가게 중에 값이 더 싼 쪽을 쳐요. 곱셈도 나와요. 틀리면 1점 깎여요.'], ['Bargain Hunter', 'Tap the cheaper one!', 'Pick the shop with the lower total. Watch out for multiplication. Wrong costs 1.'], 16, 9, v => v + T('번', ' bargains'), cheap),
  D(['비둘기 세기', '날아가기 전에!', '전깃줄의 비둘기가 금방 날아가요. 몇 마리였는지 골라요.'], ['Pigeon Count', 'Before they fly off!', 'The pigeons leave quickly. Pick how many there were.'], 19, 68, pts, count),
  D(['화분 네 개 살리기', '골고루 물 줘!', '물이 빨간 선 밑으로 가면 시들어요. 화분을 쳐서 물을 줘요. 넘치면 3점 깎여요.'], ['Keep Four Alive', 'Water them all!', 'Below the red line they wilt. Tap a pot to water it. Overflowing costs 3.'], 16, 125, pts, pots),
  D(['골목 줄넘기', '하나, 둘, 폴짝!', '줄이 발밑에 오기 직전에 화면을 쳐요. 점점 빨라져요.'], ['Alley Jump Rope', 'And, jump!', 'Tap just before the rope reaches your feet. It keeps speeding up.'], 16, 13, v => v + T('번', ' jumps'), rope),
  D(['옥상 연날리기', '별은 먹고 까마귀는 피해!', '누르면 올라가고 떼면 내려가요. 까마귀에 부딪히면 2점 깎여요.'], ['Rooftop Kite', 'Stars yes, crows no!', 'Hold to rise, let go to sink. Hitting a crow costs 2.'], 16, 22, v => v + T('개', ' stars'), kite),
  D(['뽁뽁이 터뜨리기', '남김없이 터뜨려!', '안 터진 뽁뽁이만 골라 쳐요. 두 손 다 써도 돼요.'], ['Bubble Wrap', 'Pop every last one!', 'Tap the bubbles that are still full. Use both hands.'], 11, 40, v => v + T('개', ' pops'), bubble),
  D(['그림자는 누구', '누구 그림자야?', '창문에 비친 그림자의 주인을 아래에서 골라요. 나중엔 뒤집혀 나와요.'], ['Whose Shadow?', 'Who is that?', 'Pick who the shadow in the window belongs to. Later they come upside down.'], 14, 12, v => v + T('명', ' spotted'), shadow)
);
}
