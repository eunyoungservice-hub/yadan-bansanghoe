// 첫 미니게임 8개와 공용 도구(KIT). 나머지는 games2.js, games3.js 가 GAMES 에 더한다.
// 모두 360x520 좌표의 SVG 위에서 돌아간다.
// start(g): g.root(SVG), g.rng(모두에게 같은 난수), g.score(값), g.loop(fn(초, 간격)), g.at(초, fn), g.fx, g.pos(event)
// 점수는 항상 "지금까지의 총점"이다. bot은 연습 상대가 낼 만한 점수.
const KIT = {};
const GAMES = (() => {
const X = 180, NS = 'http://www.w3.org/2000/svg';
const el = (g, html, parent) => { const n = document.createElementNS(NS, 'g'); n.innerHTML = html; (parent || g.root).append(n); return n; };
const put = (n, x, y, more = '') => n.setAttribute('transform', `translate(${x} ${y}) ${more}`);
const txt = (x, y, s, size = 30, fill = INK, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;
const pop = (g, x, y, s, good = true) => {
  const n = el(g, txt(0, 0, s, 34, good ? '#fff' : '#ffd9d9', `stroke="${good ? INK : '#c81e3a'}" stroke-width="7" paint-order="stroke"`));
  const t0 = performance.now(); n.style.pointerEvents = 'none';
  const step = () => { const t = (performance.now() - t0) / 600; if (t > 1 || !n.isConnected) return n.remove(); put(n, x, y - t * 46); n.style.opacity = 1 - t * t; requestAnimationFrame(step); };
  step();
};
const bg = (g, a) => el(g, a);
const down = (g, fn) => g.root.addEventListener('pointerdown', e => { e.preventDefault(); if (g.live()) fn(g.pos(e), e); });

const up = (g, fn) => ['pointerup', 'pointercancel'].forEach(k => g.root.addEventListener(k, e => { if (g.live()) fn(g.pos(e)); }));
const drag = (g, fn) => g.root.addEventListener('pointermove', e => { if (g.live()) fn(g.pos(e)); });
const swap = (arr, rng) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const hit = (p, x, y, w, h) => p[0] >= x && p[0] <= x + w && p[1] >= y && p[1] <= y + h;
Object.assign(KIT, { el, put, txt, pop, bg, down, up, drag, swap, hit });

const TRASH = [
  [0, `<path d="M-34-20h68v44h-68z" fill="#c98d50" ${S3}/><path d="M-34-20l12-14h68l-12 14zM34-20l12-14v44l-12 14z" fill="#e2ad70" ${S3}/><path d="M-6-20h12v16H-6z" fill="#f6e2b0"/>`],
  [0, `<path d="M-36-26h64v54h-64z" fill="#f4f4ee" ${S3}/><path d="M-28-16h48M-28 0h20M-28 9h20M-28 18h20" stroke="${INK}" stroke-width="4"/><path d="M-2-4h22v24H-2z" fill="#9aa3b5"/><path d="M28-18h8v46h-64" fill="none" ${S3}/>`],
  [0, `<path d="M-24-32h40l12 12v54h-52z" fill="#fff" ${S3}/><path d="M-14-8h32M-14 4h32M-14 16h20" stroke="#58b7e8" stroke-width="4"/>`],
  [1, `<path d="M-9-40h18v18q12 8 12 20v32q0 6-6 6h-30q-6 0-6-6V-2q0-12 12-20z" fill="#2fae66" ${S3}/><path d="M-21 4h42v18h-42z" fill="#fff6df" ${S3}/>`],
  [1, `<path d="M-22-28h44v56h-44z" fill="#ff5a3c" ${S3}/><ellipse cy="-28" rx="22" ry="7" fill="#dfe8ee" ${S3}/><path d="M-22-4q22 16 44 0v14q-22 16-44 0z" fill="#fff"/>`],
  [1, `<path d="M-20-30h40l-5 62h-30z" fill="#bfe8fb" ${S3}/><path d="M-25-36h50v9h-50z" fill="#fff" ${S3}/><path d="M5-36l10-18" stroke="#ff6f91" stroke-width="6"/>`],
  [2, `<path d="M-6-34q-4 22-32 34 22 12 34-6 2 26-4 38 22-10 16-40 12 16 30 10-22-14-30-38z" fill="#ffd23f" ${S3}/>`],
  [2, `<path d="M-26 0h44M-14-12v24M-2-12v24M10-10v20" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-26 0h44M-14-12v24M-2-12v24M10-10v20" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M16-14l22 14-22 14q-8-14 0-28z" fill="#fff" ${S3}/><path d="M-26 0l-14-12v24z" fill="#fff" ${S3}/>`],
  [2, `<path d="M-14-34h28q-10 34 0 66h-28q10-32 0-66z" fill="#fff6df" ${S3}/><path d="M-16-36q16-12 32 0v10q-16-6-32 0zM-16 36q16 10 32 0V26q-16 6-32 0z" fill="#e8404a" ${S3}/>`]
];

const trash = g => {
  bg(g, `<rect width="360" height="520" fill="#7ed0c0"/><path d="M0 330h360v190H0z" fill="#53a894"/><path d="M0 330h360" ${S3}/>
  <g transform="translate(46 250)"><path d="M-40-46h80v92h-80z" fill="#3f86e0" ${S3}/><path d="M-46-58h92v14h-92z" fill="#2b66b8" ${S3}/>${txt(0, 10, T('종이', 'Paper'), T(26, 21), '#fff')}</g>
  <g transform="translate(314 250)"><path d="M-40-46h80v92h-80z" fill="#ffd23f" ${S3}/><path d="M-46-58h92v14h-92z" fill="#e0a800" ${S3}/>${txt(0, 10, T('캔·병', 'Cans'), 24)}</g>
  <g transform="translate(180 448)"><path d="M-62-30h124v62h-124z" fill="#ff7b54" ${S3}/><path d="M-70-42h140v14h-140z" fill="#d4522e" ${S3}/>${txt(0, 12, T('음식물', 'Food'), 26, '#fff')}</g>
  <path d="M112 250h-22m8-9l-9 9 9 9M248 250h22m-8-9l9 9-9 9M180 338v28m-9-9l9 9 9-9" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);
  let score = 0, item, from = null, off = [0, 0], fly = null, lock = 0; g.peek = () => ({ bin: item.bin, busy: !!fly });
  const next = () => { const k = TRASH[Math.floor(g.rng() * TRASH.length)]; item?.n.remove(); item = { bin: k[0], n: el(g, `<ellipse cy="46" rx="34" ry="6" opacity=".2"/><g transform="scale(1.25)">${k[1]}</g>`), born: g.t() }; off = [0, 0]; };
  next();
  down(g, p => { if (!fly && g.t() > lock) from = p; });
  g.root.addEventListener('pointermove', e => { if (from) { const p = g.pos(e); off = [p[0] - from[0], p[1] - from[1]]; if (Math.hypot(...off) > 58) toss(); } });
  g.root.addEventListener('pointerup', () => { if (from) { if (Math.hypot(...off) > 26) toss(); else off = [0, 0]; } from = null; });
  g.root.addEventListener('pointercancel', () => { from = null; off = [0, 0]; });
  const toss = () => {
    from = null; if (fly || !g.live()) return;
    const [x, y] = off, bin = Math.abs(x) > y ? (x < 0 ? 0 : 1) : 2;
    fly = { bin, t: g.t(), x, y };
    const good = bin === item.bin; score = Math.max(0, score + (good ? 1 : -1)); g.score(score);
    const at = [[46, 200], [314, 200], [180, 400]][bin];
    pop(g, ...at, good ? '+1' : T('땡!', 'Nope!'), good); g.fx(good ? 'ok' : 'bad'); if (!good) { buzz(120); lock = g.t() + .5; }
  };
  g.loop(t => {
    if (fly) { const q = Math.min(1, (t - fly.t) / .14), at = [[-134, 40], [134, 40], [0, 230]][fly.bin]; put(item.n, X + fly.x + (at[0] - fly.x) * q, 210 + fly.y + (at[1] - fly.y) * q, `scale(${1 - q * .6})`); if (q === 1) { fly = null; next(); } }
    else { const b = Math.min(1, (t - item.born) / .12); put(item.n, X + off[0], 210 + off[1], `scale(${b}) rotate(${off[0] / 5})`); }
  });
};

const mosq = g => {
  bg(g, `<rect width="360" height="520" fill="#3c3a78"/><path d="M40 40h120v110H40z" fill="#26264f" ${S3}/><circle cx="124" cy="78" r="20" fill="#fff1b8"/><path d="M100 40v110M40 95h120" ${S3}/><path d="M0 400h360v120H0z" fill="#ff8fab" ${S3}/><path d="M0 440q60-24 120 0t120 0 120 0M0 480q60-24 120 0t120 0 120 0" fill="none" stroke="#ffc3d2" stroke-width="9"/><rect x="90" y="330" width="180" height="84" rx="30" fill="#fff" ${S3}/>`);
  const sleeper = el(g, who(g.ch)); put(sleeper, 118, 286, 'scale(1.24)');
  bg(g, `<path d="M0 412h360v108H0z" fill="#ff8fab"/><path d="M0 412h360" ${S3}/><path d="M0 452q60-24 120 0t120 0 120 0M0 492q60-24 120 0t120 0 120 0" fill="none" stroke="#ffc3d2" stroke-width="9"/>`);
  let score = 0; const all = []; g.peek = () => { const m = all.reduce((a, b) => a.y < b.y ? a : b); return [m.x, m.y]; };
  const born = m => { m.a = g.rng() * 6.3; m.sx = .7 + g.rng() * 1.3; m.sy = .9 + g.rng() * 1.4; m.cx = 90 + g.rng() * 180; m.cy = 120 + g.rng() * 130; m.r = 50 + g.rng() * 45; m.t = g.t(); };
  for (let i = 0; i < 5; i++) { const m = { n: el(g, `<g class="wing"><ellipse cx="-9" cy="-13" rx="7" ry="15" fill="#e9f8ff" opacity=".85" transform="rotate(-28)"/><ellipse cx="9" cy="-13" rx="7" ry="15" fill="#e9f8ff" opacity=".85" transform="rotate(28)"/></g><path d="M-8 12l-9 13M0 14v15M8 12l9 13" stroke="#fff" stroke-width="2.500"/><ellipse rx="10" ry="16" fill="${INK}" stroke="#fff" stroke-width="2.500"/><path d="M-9 3h18M-8 9h16" stroke="#8d92a8" stroke-width="3"/><circle cy="-15" r="8" fill="${INK}" stroke="#fff" stroke-width="2.500"/><circle cx="-3" cy="-16" r="2.500" fill="#ff5a3c"/><circle cx="4" cy="-16" r="2.500" fill="#ff5a3c"/>`) }; born(m); all.push(m); }
  down(g, p => {
    const hit = all.map(m => [Math.hypot(m.x - p[0], m.y - p[1]), m]).sort((a, b) => a[0] - b[0])[0];
    if (hit[0] < 40) { score++; g.score(score); pop(g, hit[1].x, hit[1].y, T('찰싹!', 'Swat!')); g.fx('ok'); buzz(25); born(hit[1]); }
    else if (p[0] > 118 && p[0] < 242 && p[1] > 290 && p[1] < 412) { score = Math.max(0, score - 2); g.score(score); pop(g, 180, 300, T('아야! -2', 'Ouch! -2'), false); g.fx('bad'); buzz(150); sleeper.innerHTML = who(g.ch, 'lose'); g.at(.5, () => sleeper.innerHTML = who(g.ch)); }
    else { const n = el(g, `<circle r="22" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/>`); put(n, ...p); g.at(.15, () => n.remove()); }
  });
  g.loop(t => all.forEach(m => {
    const u = t * (1.1 + t / 22) + m.a, grow = Math.min(1, (t - m.t) / .25);
    m.x = Math.max(24, Math.min(336, m.cx + Math.sin(u * m.sx * 1.6) * m.r + Math.sin(u * 5) * 9)); m.y = Math.max(34, m.cy + Math.cos(u * m.sy * 1.5) * m.r * 1.15);
    put(m.n, m.x, m.y, `scale(${grow * 1.1}) rotate(${Math.cos(u * 3) * 16})`);
  }));
};

const elev = g => {
  const H = 26, yOf = f => 482 - f * H;
  let s = `<rect width="360" height="520" fill="#f7b267"/><rect x="112" y="${yOf(16)}" width="120" height="${H * 16 + 12}" fill="#4a5168" ${S3}/>`;
  for (let f = 1; f <= 15; f++) s += `<path d="M112 ${yOf(f) + H / 2}h120" stroke="#69718c" stroke-width="2"/>${txt(92, yOf(f) + 8, f, 18)}`;
  bg(g, s + `<rect x="250" y="60" width="98" height="118" rx="12" fill="${INK}"/>${txt(299, 88, T('내릴 층', 'Go to'), 18, '#fff')}`);
  const goal = el(g, ''), mark = el(g, `<path d="M112 -13h120v26h-120z" fill="#ffd23f"/><path d="M240 0l16-10v20z" fill="#e8404a"/>`);
  const cab = el(g, `<path d="M-54-22h108v44h-108z" fill="#dfe8ee" ${S3}/><path d="M0-22v44" stroke="${INK}" stroke-width="2"/><g transform="translate(-20 -21) scale(.4)">${who(g.ch)}</g>`);
  const say = el(g, txt(299, 240, T('톡 쳐서', 'Tap to'), 20) + txt(299, 266, T('멈춰요', 'stop'), 20));
  let round = -1, total = 0, target, base, dir, speed, t0, stopped = true, f = 1; g.peek = () => ({ f, target, stopped });
  const next = () => {
    if (++round >= 4) return g.done();
    target = 3 + Math.floor(g.rng() * 11); speed = [6, 8.5, 11, 14][round]; base = g.rng() * 28; t0 = g.t(); stopped = false;
    goal.innerHTML = txt(299, 150, target, 58, '#ffd23f'); put(mark, 0, yOf(target)); say.innerHTML = txt(299, 250, `${round + 1} / 4`, 26);
  };
  next();
  down(g, () => {
    if (stopped) return; stopped = true;
    const d = Math.abs(f - target), pts = Math.max(0, Math.round(100 - d * 22)); total += pts; g.score(total);
    pop(g, 172, yOf(f), pts > 94 ? T('딱!', 'Perfect!') : pts > 60 ? T('아깝다', 'So close') : T('여긴 어디', 'Where am I'), pts > 60); g.fx(pts > 60 ? 'ok' : 'bad'); buzz(40);
    say.innerHTML = txt(299, 250, '+' + pts, 32); g.at(.75, next);
  });
  g.loop(t => { if (!stopped) { const u = (base + (t - t0) * speed) % 28; f = 1 + (u < 14 ? u : 28 - u); } put(cab, 172, yOf(f)); });
};

const stack = g => {
  bg(g, `<rect width="360" height="520" fill="#9ad8f7"/><path d="M0 0h70v520H0zM290 0h70v520h-70z" fill="#f2977f"/>${[60, 160, 260, 360].map(y => `<path d="M16 ${y}h38v52H16zM306 ${y}h38v52h-38z" fill="#ffe9a8" ${S3}/>`).join('')}`);
  const world = el(g, `<path d="M0 470h360v600H0z" fill="#6b7288" ${S3}/><path d="M110 452h140v18H110z" fill="#ffd23f" ${S3}/>`), arm = el(g, '');
  const cols = ['#d59a5c', '#e8b777', '#c98148'], W = 92, HH = 40;
  const box = i => `<path d="M${-W / 2}-20h${W}v40h${-W}z" fill="${cols[i % 3]}" ${S3}/><path d="M-8-20h16v40H-8z" fill="#f8e6b8"/>${i % 4 === 3 ? `<g transform="translate(18 -14) scale(.27)">${who(Math.floor(i / 4) % 8)}</g>` : `<path d="M20 4h16M20 11h11" stroke="${INK}" stroke-width="3"/>`}`;
  let n = 0, score = 0, top = X, cam = 0, fall = null, wait = 0, phase = g.rng() * 6, x = X; const piled = []; g.peek = () => ({ x, top, fall });
  const ready = () => { arm.innerHTML = `<path d="M0-90v66" stroke="${INK}" stroke-width="4"/>${box(n)}`; };
  ready();
  down(g, () => { if (fall || g.t() < wait) return; fall = { x, y: 90, v: 120, n: el(g, box(n), world) }; arm.style.display = 'none'; });
  g.loop((t, dt) => {
    x = X + Math.sin(t * (2.1 + n * .13) + phase) * 112; put(arm, x, 90);
    cam += (Math.max(0, n - 4) * HH - cam) * Math.min(1, dt * 8); put(world, 0, cam);
    if (fall) {
      fall.v += 2600 * dt; fall.y += fall.v * dt; const land = 432 - n * HH + cam;
      if (!fall.miss && fall.y >= land) {
        const d = fall.x - top;
        if (Math.abs(d) < W * .56) {
          const good = Math.abs(d) < 9; score += good ? 15 : 10; g.score(score); pop(g, 180, land - 30, good ? T('칼각! +15', 'Perfect! +15') : '+10'); g.fx('ok'); buzz(20);
          if (good) fall.x = top; put(fall.n, fall.x, 432 - n * HH); piled.push(fall.n); top = fall.x; n++; fall = null; wait = t + .1; arm.style.display = ''; ready(); return;
        }
        fall.miss = Math.sign(d) || 1; g.fx('bad'); buzz(150); pop(g, 180, land - 30, T('와르르', 'Crash!'), false);
      }
      if (fall.miss) fall.x += fall.miss * 260 * dt;
      put(fall.n, fall.x, fall.y - cam, fall.miss ? `rotate(${(fall.y - land) * fall.miss})` : '');
      if (fall.y > 600) {
        fall.n.remove(); fall = null; wait = t + .35; arm.style.display = '';
        for (let k = 0; k < 2 && n > 0; k++) { piled.pop().remove(); n--; } // 놓치면 위에서 두 개가 같이 무너진다
        const last = piled.at(-1); top = last ? +/translate\(([-\d.]+)/.exec(last.getAttribute('transform'))[1] : X; ready();
      }
    }
  });
};

const dust = g => {
  bg(g, `<rect width="360" height="520" fill="#8fd6ff"/><circle cx="300" cy="66" r="34" fill="#fff1b8"/><path d="M0 390h360v130H0z" fill="#f2977f" ${S3}/><path d="M0 376h360v22H0z" fill="#fff" ${S3}/>`);
  const puffs = el(g, ''), quilt = el(g, ''), hero = el(g, who(g.ch)); 
  const stuff = T(['양말', '리모컨', '오백 원', '삼겹살', '고지서', '옆집 고양이', '작년의 나'], ['A sock', 'The remote', 'Loose change', 'Pork belly', 'Unpaid bills', 'Not my cat', 'Last year’s me']);
  let n = 0, last = null, dirn = 0, far = 0, sway = 0, target = 0, down1 = false;
  const shake = p => {
    n++; g.score(n); if (n % 3 === 0) g.fx('whoosh'); buzz(8);
    const d = el(g, `<circle r="${10 + Math.random() * 14}" fill="#c9b79c" opacity=".8"/>`, puffs), x = 70 + Math.random() * 220, y = 250 + Math.random() * 90, t0 = g.t(), vx = Math.random() * 160 - 80;
    flying.push({ d, x, y, vx, vy: -60, t0, life: .7 });
    if (n % 12 === 0) { const w = stuff[(n / 12 - 1) % stuff.length], q = el(g, txt(0, 0, w + '!', 32, '#fff', `stroke="${INK}" stroke-width="7" paint-order="stroke"`)); flying.push({ d: q, x: 180, y: 260, vx: Math.random() * 120 - 60, vy: -330, t0, life: 1.1 }); g.fx('ok'); }
  };
  const flying = [];
  down(g, p => { last = p[1]; far = 0; dirn = 0; down1 = true; });
  addEventListener('pointerup', g.off = () => down1 = false);
  g.root.addEventListener('pointermove', e => {
    if (!down1 || !g.live()) return; const y = g.pos(e)[1], d = y - last; last = y; if (!d) return;
    if (Math.sign(d) !== dirn) { dirn = Math.sign(d); far = 0; } const was = far; far += Math.abs(d);
    target = Math.max(-1, Math.min(1, target + d / 60)); if (was < 45 && far >= 45) shake();
  });
  g.loop((t, dt) => {
    sway += (target - sway) * Math.min(1, dt * 22); const a = sway * 58;
    quilt.innerHTML = `<path d="M52 ${170 + a}q64 ${-a * .9} 128 0t128 0l10 ${168 - a * .7}q-74 ${a * .9 + 16} -148 0t-138 0z" fill="#ff6f91" ${S3}/>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${100 + (i % 3) * 80}" cy="${218 + a * .6 + Math.floor(i / 3) * 62 - (i > 2 ? a * .5 : 0)}" r="15" fill="${i % 2 ? '#ffd23f' : '#fff'}"/>`).join('')}`;
    put(hero, 134, 78 + a * .5, 'scale(.95)');
    for (let i = flying.length; i--;) { const p = flying[i], q = (t - p.t0) / p.life; if (q > 1) { p.d.remove(); flying.splice(i, 1); continue; } p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; put(p.d, p.x, p.y); p.d.style.opacity = 1 - q * q; }
  });
};

const bell = g => {
  bg(g, `<rect width="360" height="520" fill="#d9ccff"/><path d="M0 478h360v42H0z" fill="#8a78c9" ${S3}/>`);
  const C = ['#e8404a', '#2b7de0', '#f0a500', '#1f9d6b'], face4 = [2, 5, 6, 4], doors = [], rect = i => [22 + (i % 2) * 166, 62 + Math.floor(i / 2) * 208];
  for (let i = 0; i < 4; i++) { const [x, y] = rect(i); const n = el(g, `<path d="M0 0h150v192H0z" fill="${C[i]}" ${S3}/><path d="M14 14h122v74H14zM14 102h122v76H14z" fill="#fff" opacity=".18"/><circle cx="128" cy="98" r="8" fill="#ffd23f" ${S3}/>${txt(75, 58, (i < 2 ? 200 : 100) + 1 + i % 2 + T('호', ''), 26, '#fff')}`); put(n, x, y); const o = el(g, `<path d="M0 0h150v192H0z" fill="#fff1b8" ${S3}/><g transform="translate(18 58) scale(1.14)">${who(face4[i], 'win')}</g>`); put(o, x, y); o.style.display = 'none'; doors.push(o); }
  const say = el(g, ''), tell = s => say.innerHTML = txt(180, 42, s, 27);
  let seq = [], len = 3, at = 0, open = false, total = 0, turn = 0; g.peek = () => { if (!open) return null; const [x, y] = rect(seq[at]); return [x + 75, y + 100]; };
  const flash = (i, ms) => { doors[i].style.display = ''; g.fx('door', i); g.at(ms, () => doors[i].style.display = 'none'); };
  const show = () => { open = false; tell(T('잘 보세요', 'Watch closely')); const my = ++turn, gap = Math.max(.3, .52 - len * .03); seq.forEach((d, k) => g.at(.35 + k * gap, () => my === turn && flash(d, gap * .65))); g.at(.35 + seq.length * gap, () => { if (my === turn) { open = true; at = 0; tell(T('똑같이 눌러요!', 'Your turn, same order!')); } }); };
  const make = () => { seq = Array.from({ length: len }, () => Math.floor(g.rng() * 4)); show(); };
  make();
  down(g, p => {
    if (!open) return; const i = [0, 1, 2, 3].find(i => { const [x, y] = rect(i); return p[0] > x && p[0] < x + 150 && p[1] > y && p[1] < y + 192; }); if (i == null) return;
    if (i === seq[at]) { total++; g.score(total); flash(i, .16); if (++at === seq.length) { open = false; tell(T('딩동댕!', 'Ding dong!')); g.fx('ok'); len++; g.at(.4, make); } }
    else { open = false; tell(T('그 집 아니에요', 'Wrong door')); g.fx('bad'); buzz(150); g.at(.6, show); }
  });
};

const code = g => {
  bg(g, `<rect width="360" height="520" fill="#ff8a70"/><rect x="38" y="16" width="284" height="492" rx="26" fill="#39405a" ${S3}/><rect x="60" y="36" width="240" height="96" rx="12" fill="#c8f2d4" ${S3}/>`);
  const lcd = el(g, ''), keys = el(g, ''); let want, order, at = 0, total = 0, stun = 0; g.peek = () => { const [x, y] = cell(order.indexOf(want[Math.min(at, 3)])); return [x + 37, y + 40]; };
  const cell = k => [62 + (k % 3) * 80, 148 + Math.floor(k / 3) * 88];
  const draw = () => {
    lcd.innerHTML = want.map((d, i) => txt(93 + i * 58, 103, d, 58, i < at ? '#1f9d6b' : INK, i < at ? 'opacity=".35"' : '')).join('') + (at < 4 ? `<path d="M${72 + at * 58} 118h42" stroke="#e8404a" stroke-width="6"/>` : '');
  };
  const next = () => {
    want = Array.from({ length: 4 }, () => Math.floor(g.rng() * 10)); order = [1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, null];
    const d = [...Array(10).keys()]; for (let i = 9; i; i--) { const j = Math.floor(g.rng() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    let k = 0; order = order.map(v => v === null ? null : d[k++]); at = 0;
    keys.innerHTML = order.map((v, k) => { if (v === null) return ''; const [x, y] = cell(k); return `<g id="k${v}"><rect x="${x}" y="${y}" width="74" height="80" rx="14" fill="#fff" ${S3}/>${txt(x + 37, y + 55, v, 42)}</g>`; }).join(''); draw();
  };
  next();
  down(g, p => {
    if (g.t() < stun) return; const k = order.findIndex((v, k) => { const [x, y] = cell(k); return v !== null && p[0] > x - 3 && p[0] < x + 77 && p[1] > y - 4 && p[1] < y + 84; }); if (k < 0) return;
    const r = keys.querySelector(`#k${order[k]} rect`), good = order[k] === want[at]; r.setAttribute('fill', good ? '#ffd23f' : '#ff4d5e'); g.at(.13, () => r.setAttribute('fill', '#fff'));
    if (good) { total++; g.fx('tap'); if (++at === 4) { total += 2; pop(g, 180, 110, T('철컥! +2', 'Click! +2')); g.fx('ok'); g.at(.18, next); stun = g.t() + .18; } g.score(total); draw(); }
    else { g.fx('bad'); buzz(120); stun = g.t() + .45; pop(g, 180, 110, T('삐빅', 'Beep!'), false); }
  });
};

const sneak = g => {
  const hall = el(g, ''); hall.innerHTML = `<rect width="360" height="520" fill="#2d2b55"/><path d="M0 400h360v120H0z" fill="#4c4a86"/><path d="M0 400h360" ${S3}/>`;
  const wall = el(g, Array.from({ length: 8 }, (_, i) => `<g transform="translate(${i * 130} 0)"><path d="M20 250h66v150H20z" fill="${['#e8404a', '#2b7de0'][i % 2]}" ${S3}/><circle cx="76" cy="330" r="4" fill="#ffd23f"/>${txt(53, 285, 101 + i % 2 + T('호', ''), 18, '#fff')}</g>`).join(''));
  bg(g, `<path d="M90 36h180v150H90z" fill="#ffe08a" ${S3}/><path d="M76 24h208v16H76z" fill="#e8404a" ${S3}/>${txt(180, 212, T('경비실', 'Guard'), 24, '#fff')}`);
  const guard = el(g, ''), beam = el(g, `<path d="M120 186h120l120 334H0z" fill="#fff1b8" opacity=".35"/>`), hero = el(g, who(g.ch)), say = el(g, '');
  const cap = (eyes) => `<path d="M130 186q0-30 50-30t50 30z" fill="#2b66b8" ${S3}/><circle cx="180" cy="122" r="42" fill="#ffd9b8" ${S3}/><path d="M136 106q4-42 44-42t44 42z" fill="#2b66b8" ${S3}/><path d="M130 106h100v9H130z" fill="${INK}"/>${eyes === 0 ? `<path d="M156 128q6 6 12 0M192 128q6 6 12 0" fill="none" ${S3}/><text x="222" y="78" font-size="24" fill="${INK}">z</text><text x="238" y="60" font-size="17" fill="${INK}">z</text>` : eyes === 1 ? `<path d="M154 128h16M190 128h16" ${S3}/>${txt(238, 84, '?', 34)}` : `<circle cx="163" cy="128" r="10" fill="#fff" ${S3}/><circle cx="197" cy="128" r="10" fill="#fff" ${S3}/><circle cx="163" cy="130" r="4" fill="${INK}"/><circle cx="197" cy="130" r="4" fill="${INK}"/>`}<path d="M166 148q14-9 28 0t-14 4-14-4" fill="${INK}"/>`;
  const plan = []; let t = .9 + g.rng(); while (t < 30) { const warn = .32 + g.rng() * .4, look = .7 + g.rng() * 1.1; plan.push([t, t + warn, t + warn + look]); t += warn + look + .8 + g.rng() * 1.9; }
  let held = false, dist = 0, state = -1, walk = 0, caught = 0; g.peek = () => state;
  down(g, () => held = true); const up = () => held = false; ['pointerup', 'pointercancel', 'blur'].forEach(k => addEventListener(k, up)); g.off = () => ['pointerup', 'pointercancel', 'blur'].forEach(k => removeEventListener(k, up));
  g.loop((t, dt) => {
    const p = plan.find(p => t < p[2]), s = t < p[0] ? 0 : t < p[1] ? 1 : 2;
    if (s !== state) { state = s; guard.innerHTML = cap(s); beam.style.display = s === 2 ? '' : 'none'; if (s === 1) g.fx('tap'); }
    if (held && t > caught && g.live()) {
      if (s === 2 && t > p[1] + .16) { dist = Math.max(0, dist - 12); caught = t + 1; g.score(Math.round(dist)); g.fx('bad'); buzz(200); pop(g, 180, 330, T('거기 누구요!', 'Who goes there!'), false); hero.innerHTML = who(g.ch, 'lose'); g.at(1, () => hero.innerHTML = who(g.ch)); }
      else if (s !== 2) { dist += 9 * dt; walk += dt; g.score(Math.round(dist)); }
    }
    put(hero, 130, 352 - Math.abs(Math.sin(walk * 11)) * 13, `rotate(${Math.sin(walk * 11) * 6} 50 90)`);
    put(wall, -((dist * 16) % 260) - 130, 0);
    say.innerHTML = txt(180, 496, t < caught ? T('들켰다! -12m', 'Busted! -12m') : held ? T('살금살금…', 'Tiptoe…') : T('꾹 누르면 걸어요', 'Hold to walk'), 24, '#fff');
  });
};

const P = v => v + T('점', ' pts');
return [
  { get name() { return T('분리수거 대란', 'Trash Panic'); }, get order() { return T('맞는 통으로 휙!', 'Flick it to the right bin!'); }, get how() { return T('물건을 왼쪽, 오른쪽, 아래로 밀어 버려요. 틀리면 1점 깎여요.', 'Flick each item left, right or down. A wrong bin costs 1 point.'); }, dur: 14, bot: 17, unit: v => v + T('개', ' sorted'), start: trash },
  { get name() { return T('모기와의 전쟁', 'Mosquito War'); }, get order() { return T('얼굴 말고 모기만!', 'Bugs only, not the face!'); }, get how() { return T('모기를 톡 쳐요. 자는 얼굴을 때리면 2점 깎여요.', 'Tap the mosquitoes. Slapping the sleeping face costs 2 points.'); }, dur: 14, bot: 18, unit: v => v + T('마리', ' swatted'), start: mosq },
  { get name() { return T('몇 층 가세요', 'Which Floor?'); }, get order() { return T('딱 맞춰 세워!', 'Stop it right there!'); }, get how() { return T('노란 층에 왔을 때 화면을 쳐요. 네 번, 점점 빨라져요.', 'Tap when you reach the yellow floor. Four tries, faster each time.'); }, dur: 16, bot: 285, unit: P, start: elev },
  { get name() { return T('택배 탑 쌓기', 'Parcel Tower'); }, get order() { return T('흔들려도 쌓아!', 'Stack it anyway!'); }, get how() { return T('화면을 치면 상자가 떨어져요. 빗나가면 위의 두 개가 무너져요.', 'Tap to drop a box. Miss, and the top two fall off.'); }, dur: 16, bot: 110, unit: P, start: stack },
  { get name() { return T('이불 털기', 'Blanket Shake'); }, get order() { return T('미친 듯이 털어!', 'Shake it like mad!'); }, get how() { return T('손가락을 대고 위아래로 빠르게 흔들어요.', 'Keep your finger down and rub up and down, fast.'); }, dur: 10, bot: 48, unit: v => v + T('번', ' shakes'), start: dust },
  { get name() { return T('초인종 기억력', 'Doorbell Memory'); }, get order() { return T('열린 순서대로!', 'Same order!'); }, get how() { return T('문이 열린 순서를 외웠다가 똑같이 눌러요. 갈수록 길어져요.', 'Remember which doors open, then tap them in that order. It keeps getting longer.'); }, dur: 20, bot: 15, unit: v => v + T('집', ' doors'), start: bell },
  { get name() { return T('비밀번호가 뭐였지', 'What Was the Code?'); }, get order() { return T('숫자가 도망간다!', 'The numbers moved!'); }, get how() { return T('위에 나온 번호를 눌러요. 문이 열릴 때마다 숫자 자리가 바뀌어요.', 'Type the code at the top. The keys shuffle every time the door opens.'); }, dur: 15, bot: 23, unit: P, start: code },
  { get name() { return T('살금살금 귀가', 'Sneaking Home'); }, get order() { return T('들키지 마!', 'Don’t get caught!'); }, get how() { return T('꾹 누르면 걷고 떼면 멈춰요. 경비 아저씨가 눈을 뜨면 멈춰야 해요.', 'Hold to walk, let go to stop. Freeze when the guard opens his eyes.'); }, dur: 16, bot: 62, unit: v => v + 'm', start: sneak }
];
})();
