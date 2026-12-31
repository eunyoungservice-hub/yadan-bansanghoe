// 미니게임 9~20
{
const { el, put, txt, pop, bg, down, up, drag, swap, hit } = KIT;
const int = (g, n) => Math.floor(g.rng() * n);

const ramen = g => {
  bg(g, `<rect width="360" height="520" fill="#ffcf5c"/><path d="M0 440h360v80H0z" fill="#d9542f" ${S3}/><path d="M250 0h34v96h-34z" fill="#b9c3d4" ${S3}/><path d="M200 60h84v30h-54v30h-30z" fill="#b9c3d4" ${S3}/>`);
  const water = el(g, ''), pot = el(g, `<path d="M90 190v230q0 16 16 16h148q16 0 16-16V190" fill="none" stroke="${INK}" stroke-width="7"/><path d="M90 230H52v40h38M270 230h38v40h-38" fill="none" stroke="${INK}" stroke-width="9"/>`), line = el(g, ''), say = el(g, '');
  let n = -1, lv = 0, want, speed, pour = false, rest = true, total = 0;
  const next = () => { if (++n >= 5) return g.done(); lv = 0; want = 70 + g.rng() * 130; speed = [95, 130, 170, 215, 265][n]; rest = false; line.innerHTML = `<path d="M96 ${430 - want}h168" stroke="#e8404a" stroke-width="5" stroke-dasharray="12 7"/>`; say.innerHTML = txt(60, 60, `${n + 1} / 5`, 28); };
  next(); g.peek = () => ({ lv, want, rest });
  down(g, () => { if (!rest) pour = true; });
  const stop = () => { if (!pour) return; pour = false; if (rest) return; rest = true; const d = Math.abs(lv - want), p = Math.max(0, Math.round(100 - d * 2.5)); total += p; g.score(total); g.fx(p > 55 ? 'ok' : 'bad'); pop(g, 180, 200, p > 92 ? T('물 조절 달인! +', 'Master! +') + p : '+' + p, p > 55); g.at(.7, next); };
  up(g, stop);
  g.loop((t, dt) => {
    if (pour && !rest) { lv += speed * dt; if (lv > 232) { pour = false; rest = true; g.fx('bad'); buzz(150); pop(g, 180, 190, T('넘쳤다!', 'Overflow!'), false); g.at(.8, next); } }
    water.innerHTML = `${pour ? `<path d="M206 118h18v${312 - lv}h-18z" fill="#8fd6ff"/>` : ''}<path d="M94 ${430 - lv}q43 -${pour ? 9 : 3} 86 0t86 0V432H94z" fill="#58b7e8"/>${lv > 25 ? `<path d="M130 ${440 - lv}q12-10 24 0t24 0 24 0 24 0" fill="none" stroke="#ffe08a" stroke-width="8"/>` : ''}`;
  });
};

const egg = g => {
  bg(g, `<rect width="360" height="520" fill="#8fc7b5"/><path d="M14 20h332v480H14z" fill="#39405a" ${S3}/>`);
  let score = 0; const pans = [0, 1, 2, 3].map(i => { const x = 98 + (i % 2) * 164, y = 140 + Math.floor(i / 2) * 235; return { x, y, n: el(g, ''), t0: 0, need: 1, wait: 0 }; });
  const lay = p => { p.t0 = g.t() + .15 + g.rng() * .6; p.need = 1.7 + g.rng() * 2.2; p.wait = 0; };
  pans.forEach(lay); g.peek = () => pans.map(p => ({ x: p.x, y: p.y, q: p.wait ? 0 : (g.t() - p.t0) / p.need }));
  down(g, q => { const p = pans.find(p => Math.hypot(p.x - q[0], p.y - q[1]) < 80); if (!p || p.wait) return; const c = (g.t() - p.t0) / p.need; if (c < 0) return;
    const ok = c >= .62 && c < 1; score = Math.max(0, score + (ok ? 3 : c < .62 ? -1 : 0)); g.score(score); g.fx(ok ? 'ok' : 'bad'); pop(g, p.x, p.y - 30, ok ? '+3' : c < .62 ? T('덜 익었어', 'Raw!') : T('숯이 됐네', 'Charcoal'), ok); p.wait = 1; g.at(ok ? .15 : .5, () => lay(p)); });
  g.loop(t => pans.forEach(p => {
    const c = (t - p.t0) / p.need, st = c < .62 ? 0 : c < 1 ? 1 : 2, w = 62;
    p.n.innerHTML = `<g transform="translate(${p.x} ${p.y})"><path d="M-9 60h18v52H-9z" fill="#7a4a2b" ${S3}/><circle r="70" fill="#20263a" ${S3}/><circle r="60" fill="#4a5168"/>${c > 0 && !p.wait ? `<g transform="scale(${Math.min(1, c * 8 + .3)})"><path d="M-46-8q-6-34 24-38 16-12 34 2 34-2 36 26 8 22-10 34-8 24-36 22-32 10-42-14-14-14-6-32z" fill="${['#f4f8ff', '#ffefc0', '#4b3a35'][st]}" stroke="${['#d6dfec', '#f0a500', '#191315'][st]}" stroke-width="${st === 1 ? 8 : 3}"/><circle r="17" fill="${['#ffd23f', '#ff9d1c', '#2a1d1b'][st]}"/></g>${st === 1 ? '<path d="M-30-66v-14M0-72v-16M30-66v-14" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/>' : st === 2 ? '<path d="M-20-50q-12-16 0-30M14-50q-12-16 0-30" stroke="#b9c3d4" stroke-width="7" fill="none" stroke-linecap="round"/>' : ''}` : ''}</g>`;
  }));
};

const odd = g => {
  bg(g, `<rect width="360" height="520" fill="#ff9eb5"/><path d="M14 14h332v492H14z" fill="#fff" ${S3}/>`);
  const face = el(g, ''); let n = 0, cells = [], pick, busy = 0;
  const next = () => { const [c, r] = [[3, 3], [3, 4], [4, 4], [4, 5], [5, 6], [5, 7]][Math.min(5, Math.floor(n / 2))], k = int(g, 8), m = swap(['ok', 'win', 'lose'], g.rng), w = 320 / c, h = 480 / r, s = Math.min(w, h) * .94; pick = int(g, c * r);
    cells = Array.from({ length: c * r }, (_, i) => [20 + (i % c) * w, 20 + Math.floor(i / c) * h, w, h]);
    face.innerHTML = cells.map(([x, y], i) => `<g transform="translate(${x + (w - s) / 2} ${y + (h - s) / 2}) scale(${s / 100})">${who(k, i === pick ? m[1] : m[0])}</g>`).join(''); };
  next(); g.peek = () => cells[pick];
  down(g, p => { if (g.t() < busy) return; const i = cells.findIndex(c => hit(p, ...c)); if (i < 0) return; const c = cells[i]; if (i === pick) { g.score(++n); g.fx('ok'); pop(g, c[0] + c[2] / 2, c[1] + c[3] / 2, T('너구나!', 'Got you!')); busy = g.t() + .15; next(); } else { g.fx('bad'); buzz(120); busy = g.t() + .7; pop(g, c[0] + c[2] / 2, c[1] + c[3] / 2, T('저 아닌데요', 'Not me'), false); } });
};

const sockArt = ([a, b, k]) => `<path d="M-20-44h34v46l22 18q12 14-2 26-14 8-26-2L-20 18z" fill="${a}" ${S3}/><path d="M-20-44h34v13h-34z" fill="${b}" ${S3}/>${k === 0 ? `<path d="M-18-16h30M-18-2h30M-14 14h28" stroke="${b}" stroke-width="6"/>` : k === 1 ? `<circle cx="-8" cy="-14" r="5" fill="${b}"/><circle cx="6" cy="-2" r="5" fill="${b}"/><circle cx="-8" cy="10" r="5" fill="${b}"/><circle cx="16" cy="24" r="5" fill="${b}"/>` : `<path d="M-3 12q-22-14-10-24 7-4 10 4 3-8 10-4 12 10-10 24z" fill="${b}"/>`}`;
const sock = g => {
  const C = ['#ff6f91', '#2b7de0', '#2fae66', '#ffd23f', '#7d6be0', '#ffffff'];
  bg(g, `<rect width="360" height="520" fill="#a5dff2"/><path d="M0 170h360v350H0z" fill="#e8b777" ${S3}/><path d="M0 60h360" stroke="${INK}" stroke-width="3"/>`);
  const box = el(g, ''); let n = 0, pick, opts, busy = 0;
  const next = () => {
    const a = int(g, 6), b = (a + 1 + int(g, 5)) % 6, k = int(g, 3), all = [];
    for (let i = 0; i < 6; i++) { if (i !== a && i !== b) all.push([i, b, k], [a, i, k]); } for (let j = 0; j < 3; j++) if (j !== k) all.push([a, b, j]); all.push([b, a, k]);
    opts = swap([[a, b, k], ...swap(all, g.rng).slice(0, 8)], g.rng); pick = opts.findIndex(o => o[0] === a && o[1] === b && o[2] === k); const art = o => sockArt([C[o[0]], C[o[1]], o[2]]);
    box.innerHTML = `<g transform="translate(180 105) scale(1.2)"><path d="M-10-58h12v22h-12z" fill="#c98d50" ${S3}/>${art([a, b, k])}</g>` + opts.map((o, i) => `<g transform="translate(${64 + (i % 3) * 114} ${232 + Math.floor(i / 3) * 112})">${art(o)}</g>`).join('');
  };
  next(); const at = i => [8 + (i % 3) * 114, 176 + Math.floor(i / 3) * 112, 113, 111]; g.peek = () => at(pick);
  down(g, p => { if (g.t() < busy) return; const i = opts.findIndex((_, i) => hit(p, ...at(i))); if (i < 0) return; const c = at(i); if (i === pick) { g.score(++n); g.fx('ok'); pop(g, 180, 190, T('짝꿍!', 'A pair!')); next(); } else { g.fx('bad'); buzz(100); busy = g.t() + .6; pop(g, c[0] + 56, c[1] + 50, T('짝짝이', 'Mismatch'), false); } });
};

const laundry = g => {
  bg(g, `<rect width="360" height="520" fill="#9ad8f7"/><path d="M0 28q180 34 360 0" fill="none" ${S3}/><path d="M0 470h360v50H0z" fill="#12835a" ${S3}/>`);
  const ART = [`<path d="M-26-20l14-8h24l14 8-6 14-8-4v32h-24v-32l-8 4z" fill="#ff8fab" ${S3}/>`, `<path d="M-18-26h36l5 50H5L0-4l-5 28h-18z" fill="#4a7bd9" ${S3}/>`, `<path d="M-22-22h44v44h-44z" fill="#ffd23f" ${S3}/><path d="M-22-8h44M-22 6h44" stroke="#fff" stroke-width="5"/>`, `<path d="M-16-2q-10 22 16 22T16-2Q14-14 0-26-14-14-16-2z" fill="#fff" ${S3}/><path d="M-6 4q6 8 12 0" stroke="#7a8b99" stroke-width="5" fill="none"/>`];
  const basket = el(g, `<path d="M-50-16H50l-10 46h-80z" fill="#d59a5c" ${S3}/><path d="M-45 0h90M-42 14h84M-22-16l4 46M0-16v46M22-16l-4 46" stroke="#8a5a2b" stroke-width="3"/>`), hero = el(g, who(g.ch));
  let x = 180, want = 180, score = 0, next = .3; const items = [];
  down(g, p => want = p[0]); drag(g, p => want = p[0]); g.peek = () => items.filter(i => i.k < 3 && i.y < 400).sort((a, b) => b.y - a.y)[0]?.x;
  g.loop((t, dt) => {
    x += (Math.max(50, Math.min(310, want)) - x) * Math.min(1, dt * 16); put(basket, x, 420); put(hero, x - 32, 432, 'scale(.64)');
    if (t > next) { next = t + Math.max(.26, .62 - t * .025); const k = g.rng() < .24 ? 3 : int(g, 3); items.push({ k, x: 36 + g.rng() * 288, y: 10, v: 170 + t * 13 + g.rng() * 60, s: g.rng() * 6, n: el(g, ART[k]) }); }
    for (let i = items.length; i--;) { const m = items[i]; m.y += m.v * dt; put(m.n, m.x + Math.sin(t * 4 + m.s) * (m.k < 3 ? 12 : 0), m.y, `rotate(${m.k < 3 ? Math.sin(t * 5 + m.s) * 18 : 0})`);
      if (m.y > 400 && m.y < 442 && Math.abs(m.x - x) < 56) { const ok = m.k < 3; score = Math.max(0, score + (ok ? 1 : -2)); g.score(score); g.fx(ok ? 'ok' : 'bad'); if (!ok) { buzz(150); pop(g, x, 380, T('새똥! -2', 'Bird poop! -2'), false); } m.n.remove(); items.splice(i, 1); }
      else if (m.y > 540) { m.n.remove(); items.splice(i, 1); } }
  });
};

const stairs = g => {
  bg(g, `<rect width="360" height="520" fill="#ffb27a"/><circle cx="70" cy="90" r="40" fill="#fff1b8"/><path d="M180 470v50" stroke="#fff" stroke-width="4" opacity=".5"/>${txt(60, 500, '◀', 46, '#fff')}${txt(300, 500, '▶', 46, '#fff')}`);
  const way = Array.from({ length: 400 }, () => g.rng() < .5 ? -1 : 1), xs = [0]; way.forEach((d, i) => xs.push(xs[i] + d)); let n = 0, cam = 0, cx = 0, busy = 0;
  const world = el(g, ''), hero = el(g, who(g.ch)); let drawn = -1;
  const draw = () => { if (drawn === n) return; drawn = n; let s = ''; for (let i = Math.max(0, n - 4); i < n + 11; i++) s += `<path d="M${xs[i] * 50 - 33} ${-i * 42}h66v20h-66z" fill="${i === n + 1 ? '#ffd23f' : i % 10 === 0 && i ? '#ff6f91' : '#fff'}" ${S3}/>${i % 10 === 0 && i ? txt(xs[i] * 50, -i * 42 + 16, T(i + '층', i), 16, '#fff') : ''}`; world.innerHTML = s; };
  g.peek = () => way[n];
  down(g, p => { if (g.t() < busy) return; const d = p[0] < 180 ? -1 : 1; if (d === way[n]) { n++; g.score(n); g.fx('tap'); draw(); } else { g.fx('bad'); buzz(150); busy = g.t() + .8; pop(g, 180, 260, T('헛디뎠다', 'Missed a step'), false); hero.innerHTML = who(g.ch, 'lose'); g.at(.8, () => hero.innerHTML = who(g.ch)); } });
  draw(); g.loop((t, dt) => { cam += (n - cam) * Math.min(1, dt * 18); cx += (xs[n] - cx) * Math.min(1, dt * 18); put(world, 180 - cx * 50, 400 + cam * 42); put(hero, 142, 400 - 74 - (n - cam) * 10, `scale(.76) rotate(${t < busy ? Math.sin(t * 40) * 14 : 0} 50 90)`); });
};

const seat = g => {
  bg(g, `<rect width="360" height="520" fill="#2b7de0"/><path d="M16 60h328v446H16z" fill="#dfe8ee" ${S3}/>${txt(180, 42, T('마을버스 9번', 'Local bus 9'), 28, '#fff')}`);
  const at = i => [30 + (i % 3) * 102, 74 + Math.floor(i / 3) * 108]; const nodes = Array.from({ length: 12 }, () => el(g, '')), ppl = nodes.map(() => int(g, 8));
  const draw = (i, k, mood) => { const [x, y] = at(i); nodes[i].innerHTML = `<path d="M${x} ${y + 14}q0-14 14-14h68q14 0 14 14v76h-96z" fill="${k === null ? '#ffd23f' : '#7d6be0'}" ${S3}/>${k === null ? txt(x + 48, y + 60, T('빈자리', 'FREE'), 24) : `<g transform="translate(${x + 8} ${y + 6}) scale(.8)">${who(k, mood)}</g>`}`; };
  ppl.forEach((k, i) => draw(i, k)); let score = 0, open = null, n = 0, busy = 0;
  const free = () => { let i; do i = int(g, 12); while (i === g.last); g.last = i; const life = Math.max(.6, 1.25 - n * .045), id = ++n; open = { i, t: g.t(), life, id }; draw(i, null); g.at(life, () => { if (open?.id === id) { open = null; draw(i, ppl[i] = (ppl[i] + 3) % 8, 'win'); g.fx('tap'); g.at(.25 + g.rng() * .5, free); } }); };
  g.at(.5, free); g.peek = () => open && at(open.i);
  down(g, p => { if (g.t() < busy) return; const i = nodes.findIndex((_, i) => hit(p, ...at(i), 100, 104)); if (i < 0) return; const [x, y] = at(i);
    if (open?.i === i) { const v = 5 + Math.round(10 * Math.max(0, 1 - (g.t() - open.t) / open.life)); score += v; g.score(score); g.fx('ok'); buzz(20); pop(g, x + 48, y + 40, '+' + v); open = null; draw(i, ppl[i] = g.ch, 'win'); g.at(.2 + g.rng() * .5, free); }
    else { score = Math.max(0, score - 3); g.score(score); g.fx('bad'); buzz(100); busy = g.t() + .3; pop(g, x + 48, y + 40, T('사람 있어요 -3', 'Taken! -3'), false); } });
};

const antenna = g => {
  bg(g, `<rect width="360" height="520" fill="#f2b05e"/><path d="M0 420h360v100H0z" fill="#a8623a" ${S3}/>`);
  const rod = el(g, ''); bg(g, `<path d="M36 170h288v238H36z" fill="#7a4a2b" ${S3}/><path d="M54 188h206v200H54z" fill="#20263a" ${S3}/><circle cx="292" cy="230" r="17" fill="#ffd23f" ${S3}/><circle cx="292" cy="282" r="17" fill="#dfe8ee" ${S3}/><path d="M276 330h32M276 344h32M276 358h32" stroke="${INK}" stroke-width="4"/>`);
  const pic = el(g, ''), snow = el(g, ''), bar = el(g, ''); bg(g, txt(180, 474, T('◀ 밀어서 안테나 돌리기 ▶', '◀ Slide to turn it ▶'), 23, '#fff'));
  let a = 0, want, n = 0, held = 0, tick = 0, from = null, k; const next = () => { let w; do w = -75 + g.rng() * 150; while (Math.abs(w - a) < 28); want = w; k = int(g, 8); held = 0; pic.innerHTML = `<path d="M54 188h206v200H54z" fill="${TINT[(k + 2) % 8]}"/><g transform="translate(82 212) scale(1.5)">${who(k, 'win')}</g>`; };
  next(); down(g, p => from = p[0]); up(g, () => from = null); drag(g, p => { if (from === null) return; a = Math.max(-80, Math.min(80, a + (p[0] - from) * .55)); from = p[0]; }); g.peek = () => ({ a, want });
  g.loop((t, dt) => {
    const d = Math.abs(a - want), noise = Math.min(1, Math.max(0, (d - 4) / 38)); rod.innerHTML = `<g transform="rotate(${a} 180 172)"><path d="M180 172V52" ${S3} stroke-width="7"/><circle cx="180" cy="48" r="11" fill="#e8404a" ${S3}/></g>`;
    if (t > tick) { tick = t + .07; let s = `<path d="M54 188h206v200H54z" fill="#59627a" opacity="${noise * .93}"/>`; for (let i = 0; i < 44 * noise; i++) s += `<rect x="${54 + Math.random() * 170}" y="${188 + Math.random() * 194}" width="${8 + Math.random() * 28}" height="5" fill="${Math.random() < .5 ? '#fff' : '#20263a'}"/>`; snow.innerHTML = s; }
    held = d < 6 ? held + dt : 0; bar.innerHTML = held ? `<path d="M54 380h${Math.min(1, held / .4) * 206}v8H54z" fill="#ffd23f"/>` : '';
    if (held > .4) { g.score(++n); g.fx('ok'); pop(g, 158, 280, T('나온다!', 'Clear!')); next(); }
  });
};

const clap = g => {
  bg(g, `<rect width="360" height="520" fill="#7d3fb0"/><path d="M0 0h360L250 300H110z" fill="#ffd23f" opacity=".28"/><path d="M0 400h360v120H0z" fill="#e8404a" ${S3}/><path d="M0 340h360v60H0z" fill="#fff" ${S3}/><circle cx="84" cy="370" r="34" fill="#ffd23f" ${S3}/>`);
  const hero = el(g, who(g.ch)), lane = el(g, ''); const notes = []; let t0 = 1.7; while (t0 < 14.4) { notes.push({ t: t0, n: el(g, `<circle r="20" fill="#ff6f91" ${S3}/><path d="M-8 6V-6q0-4 4-4t4 4v-3q0-4 4-4t4 4v13q0 8-8 8t-8-8z" fill="#ffd9b8" stroke="${INK}" stroke-width="2"/>`, lane) }); t0 += .34 * (t0 > 5 && g.rng() < .4 ? 1 : g.rng() < .25 ? 3 : 2); }
  let score = 0, wave = -9; g.peek = () => notes.find(n => !n.hit && n.t > g.t() - .1)?.t - g.t();
  down(g, () => { const t = g.t(), n = notes.filter(n => !n.hit && !n.gone).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0], d = n ? Math.abs(n.t - t) : 9; wave = t; if (d < .19) { const v = d < .065 ? 10 : d < .12 ? 7 : 4; n.hit = 1; n.n.remove(); score += v; g.fx('tap'); pop(g, 84, 330, v === 10 ? T('짝!', 'Clap!') : '+' + v); } else { score = Math.max(0, score - 2); g.fx('bad'); pop(g, 84, 330, T('헛박수', 'Off beat'), false); } g.score(score); });
  g.loop(t => { put(hero, 105, 130 - Math.abs(Math.sin(t * Math.PI / .68)) * 14, `scale(${t - wave < .12 ? 1.62 : 1.5})`); notes.forEach(n => { if (n.hit || n.gone) return; const x = 84 + (n.t - t) * 190; put(n.n, x, 370); n.n.style.display = x > 400 ? 'none' : ''; if (x < -30) { n.gone = 1; n.n.remove(); } }); });
};

const half = g => {
  bg(g, `<rect width="360" height="520" fill="#fff0c9"/><path d="M0 120h360v300H0z" fill="#c98d50" ${S3}/><path d="M0 170h360M0 260h360M0 350h360" stroke="#b1773d" stroke-width="4"/>`);
  const food = el(g, ''), knife = el(g, `<path d="M0 96v330" stroke="#fff" stroke-width="3" stroke-dasharray="9 7"/><path d="M-10 20h20v52h-20z" fill="#7a4a2b" ${S3}/><path d="M-10 72h20v54L-10 146z" fill="#dfe8ee" ${S3}/>`), say = el(g, ''); let n = -1, H, x = 60, total = 0, rest = true, aim = false; const N = 56, W = 5;
  const next = () => { if (++n >= 5) return g.done(); const a = g.rng() * 6, b = g.rng() * 6, tilt = (g.rng() - .5) * 1.3, f = 1.5 + g.rng() * 2.5; H = Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return Math.max(10, (62 + 34 * Math.sin(u * f * 3 + a) + 16 * Math.sin(u * 13 + b) + 70 * tilt * (u - .5)) * Math.min(1, Math.sqrt(Math.min(u, 1 - u) * 9) + .12)); });
    const top = H.map((h, i) => `${40 + i * W + 2.5} ${270 - h}`), bot = H.map((h, i) => `${40 + i * W + 2.5} ${270 + h}`).reverse(); food.innerHTML = [`<path d="M${top.join('L')}L${bot.join('L')}z" fill="#e2574c" ${S3}/><path d="M${H.map((h, i) => `${40 + i * W + 2.5} ${270 - h * .72}`).join('L')}L${H.map((h, i) => `${40 + i * W + 2.5} ${270 + h * .72}`).reverse().join('L')}z" fill="#ffd77a"/>${[9, 18, 27, 36, 46].map(i => `<circle cx="${40 + i * W}" cy="${270 + Math.sin(i * 2) * H[i] * .35}" r="9" fill="#c8302f"/>`).join('')}`].join(''); say.innerHTML = txt(290, 60, `${n + 1} / 5`, 28) + txt(180, 470, T('정확히 반으로! 손 떼면 싹둑', 'Slide, then let go to cut'), 23); rest = false; };
  const area = x => { let s = 0; H.forEach((h, i) => s += h * Math.max(0, Math.min(1, (x - 40 - i * W) / W))); return s / H.reduce((a, b) => a + b); };
  next(); const mv = p => { if (!rest && aim) x = Math.max(44, Math.min(316, p[0])); }; down(g, p => { aim = true; mv(p); }); drag(g, mv); g.peek = () => { let q = 40; while (area(q) < .5) q++; return q; };
  up(g, () => { if (rest || !aim) return; aim = false; rest = true; const a = Math.round(area(x) * 100), p = Math.max(0, Math.round(100 - Math.abs(area(x) - .5) * 700)); total += p; g.score(total); g.fx(p > 60 ? 'ok' : 'bad'); buzz(30); pop(g, 180, 200, `${a} : ${100 - a}`, p > 60); g.at(.95, next); });
  g.loop(() => put(knife, x, rest ? 24 : 0));
};

const change = g => {
  const V = [500, 100, 50, 10], at = [[95, 300], [265, 300], [95, 440], [265, 440]], R = [66, 58, 52, 46];
  bg(g, `<rect width="360" height="520" fill="#ff7b54"/><path d="M40 22h280v170H40z" fill="#fff" ${S3}/><path d="M40 22h280v36H40z" fill="#2fae66" ${S3}/>${txt(180, 50, T('딱 맞게 내 주세요', 'Exact change, please'), 23, '#fff')}` + V.map((v, i) => `<circle cx="${at[i][0]}" cy="${at[i][1]}" r="${R[i]}" fill="${i === 3 ? '#d98a56' : i === 2 ? '#e6c24a' : '#dfe8ee'}" ${S3}/><circle cx="${at[i][0]}" cy="${at[i][1]}" r="${R[i] - 9}" fill="none" stroke="${INK}" stroke-width="2" opacity=".4"/>${txt(at[i][0], at[i][1] + 14, v, 38)}`).join(''));
  const say = el(g, ''); let n = 0, want, sum = 0, busy = 0; const draw = () => say.innerHTML = txt(180, 118, want.toLocaleString(), 54) + txt(180, 172, sum ? sum.toLocaleString() : '0', 34, '#1f9d6b');
  const next = () => { sum = 0; const m = n < 2 ? [1, 3, 1, 0] : n < 5 ? [1, 4, 1, 3] : [2, 4, 1, 4]; want = m.reduce((s, k, i) => s + V[i] * int(g, k + 1), 0) || 160; draw(); }; next(); g.peek = () => { const l = want - sum, i = V.findIndex(v => v <= l); return at[i]; };
  down(g, p => { if (g.t() < busy) return; const i = at.findIndex((a, i) => Math.hypot(a[0] - p[0], a[1] - p[1]) < R[i] + 6); if (i < 0) return; sum += V[i]; draw(); if (sum === want) { g.score(++n); g.fx('ok'); pop(g, 180, 232, T('감사합니다!', 'Thank you!')); busy = g.t() + .2; g.at(.2, next); } else if (sum > want) { g.fx('bad'); buzz(120); pop(g, 180, 232, T('너무 많아요', 'Too much'), false); sum = 0; busy = g.t() + .5; g.at(.5, draw); } else g.fx('tap'); });
};

const balloon = g => {
  bg(g, `<rect width="360" height="520" fill="#8fd6ff"/><path d="M0 400h360v120H0z" fill="#12835a" ${S3}/><rect x="20" y="420" width="196" height="80" rx="18" fill="#ffd23f" ${S3}/>${txt(118, 472, T('후우!', 'Blow!'), 38)}<rect x="230" y="420" width="110" height="80" rx="18" fill="#fff" ${S3}/>${txt(285, 471, T('묶기', 'Tie'), 32)}`);
  const b = el(g, ''), hero = el(g, who(g.ch)), say = el(g, ''); put(hero, 40, 300); let n = 0, cap, total = 0, r = 10, busy = 0, k = 0; const COL = ['#e8404a', '#ff6f91', '#7d6be0', '#ff9d1c', '#2fae66'];
  const next = () => { n = 0; cap = 4 + int(g, 15); k++; }; next(); const val = () => n * (n + 1) / 2; g.peek = () => ({ n, cap });
  down(g, p => { if (g.t() < busy || p[1] < 405) return; if (p[0] < 223) { n++; g.fx('tap'); buzz(10); if (n >= cap) { g.fx('bad'); buzz(200); pop(g, 210, 210, T('빵!!', 'BANG!!'), false); busy = g.t() + .7; next(); } } else if (n) { total += val(); g.score(total); g.fx('ok'); pop(g, 210, 190, '+' + val()); busy = g.t() + .25; next(); } });
  g.loop((t, dt) => { r += (14 + n * 7.5 - r) * Math.min(1, dt * 16); const sh = n > 9 ? Math.sin(t * 50) * (n - 9) * .5 : 0; b.innerHTML = `<g transform="translate(${200 + sh} ${330 - r})"><path d="M0 ${r}l-9 12h18z" fill="${COL[k % 5]}" ${S3}/><ellipse rx="${r * .92}" ry="${r}" fill="${COL[k % 5]}" ${S3}/><ellipse cx="${-r * .35}" cy="${-r * .4}" rx="${r * .16}" ry="${r * .26}" fill="#fff" opacity=".6"/></g>`; say.innerHTML = txt(180, 44, n ? T('지금 묶으면 +', 'Tie now: +') + val() : T('욕심내면 터져요', 'Get greedy and it pops'), 27); });
};

const D = (ko, en, dur, bot, unit, start) => ({ get name() { return T(ko[0], en[0]); }, get order() { return T(ko[1], en[1]); }, get how() { return T(ko[2], en[2]); }, dur, bot, unit, start });
KIT.D = D; KIT.pts = v => v + T('점', ' pts');
GAMES.push(
  D(['라면 물 맞추기', '딱 선까지만!', '꾹 누르면 물이 나와요. 빨간 선에서 손을 떼요. 다섯 번이에요.'], ['Ramen Water', 'Right up to the line!', 'Hold to pour, let go at the red line. Five pots.'], 17, 300, KIT.pts, ramen),
  D(['계란 프라이 장인', '노릇할 때 톡!', '노랗게 익은 계란만 쳐요. 덜 익은 걸 건드리면 1점 깎여요.'], ['Fried Egg Master', 'Grab it when golden!', 'Tap eggs only when golden. Touching a raw one costs 1 point.'], 15, 30, KIT.pts, egg),
  D(['혼자 딴 표정', '표정 다른 한 명!', '모두 같은 얼굴인데 한 명만 표정이 달라요. 찾아서 쳐요.'], ['Odd Face Out', 'Who looks different?', 'Everyone wears the same face except one. Tap the odd one.'], 15, 9, v => v + T('명', ' found'), odd),
  D(['양말 짝 찾기', '똑같은 양말 어디!', '위에 걸린 양말과 색과 무늬가 똑같은 양말을 골라요.'], ['Sock Match', 'Find its twin!', 'Pick the sock with the same colours and pattern as the one on the line.'], 14, 9, v => v + T('켤레', ' pairs'), sock),
  D(['빨래 걷어!', '새똥은 피해!', '바구니를 좌우로 밀어 떨어지는 빨래를 받아요. 새똥은 2점 깎여요.'], ['Save the Laundry', 'Dodge the bird poop!', 'Slide the basket to catch laundry. Bird poop costs 2 points.'], 15, 19, v => v + T('벌', ' caught'), laundry),
  D(['엘리베이터 고장', '계단으로 뛰어!', '다음 노란 계단이 있는 쪽을 쳐요. 왼쪽 아니면 오른쪽!'], ['Lift Out of Order', 'Take the stairs!', 'Tap the side where the next yellow step is: left or right.'], 13, 38, v => v + T('칸', ' steps'), stairs),
  D(['마을버스 빈자리', '자리 났다!', '노란 빈자리를 빨리 쳐요. 사람 있는 자리를 치면 3점 깎여요.'], ['Bus Seat Grab', 'A seat is free!', 'Tap the yellow seat fast. Tapping a person costs 3 points.'], 15, 95, KIT.pts, seat),
  D(['안테나 돌려 봐', '나온다, 나온다!', '화면을 좌우로 밀어 안테나를 돌려요. 화면이 맑아지면 잠깐 멈춰요.'], ['Fix the Antenna', 'Almost got a picture!', 'Slide to turn the antenna. Hold still when the picture clears.'], 16, 7, v => v + T('채널', ' channels'), antenna),
  D(['노래자랑 박수', '박자 맞춰 짝!', '손바닥이 노란 원에 겹칠 때 화면을 쳐요.'], ['Clap Along', 'Clap on the beat!', 'Tap when a hand reaches the yellow circle.'], 15, 130, KIT.pts, clap),
  D(['반반 나누기', '싸우지 말고 반!', '칼을 좌우로 밀고 손을 떼면 잘려요. 양쪽 크기가 같아야 해요.'], ['Fair Share', 'Cut it in half!', 'Slide the knife and let go to cut. Both sides should be the same size.'], 20, 330, KIT.pts, half),
  D(['잔돈 주세요', '딱 맞게 세!', '동전을 쳐서 위에 적힌 금액을 정확히 만들어요. 넘으면 처음부터.'], ['Exact Change', 'Count it out!', 'Tap coins to make the exact amount. Go over and you start again.'], 17, 8, v => v + T('명', ' served'), change),
  D(['풍선 욕심', '터지기 전에 묶어!', '불수록 점수가 커져요. 언제 터질지 몰라요. 묶어야 내 점수!'], ['Balloon Greed', 'Tie it before it pops!', 'Every puff is worth more, but it may pop. Only tied balloons count.'], 15, 105, KIT.pts, balloon)
);
}
