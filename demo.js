// 게임 시작 전 시범. 진짜 게임을 작은 화면에서 손가락이 대신 해 보인다.
// 각 항목: [손동작 이름, (g, 손, 기억) => 매 순간 할 일]. g.peek()은 게임이 알려 주는 현재 상황.
const MOVES = { tap: ['톡톡 치기', 'Tap'], hold: ['꾹 눌렀다 떼기', 'Hold and let go'], slide: ['누른 채 밀기', 'Press and slide'], flick: ['휙 밀기', 'Flick'], shake: ['위아래로 비비기', 'Rub up and down'], spin: ['빙글빙글 돌리기', 'Spin'], pull: ['당겼다 놓기', 'Pull and let go'], two: ['불기와 묶기 버튼', 'Blow, then Tie'] };
const DEMO = (() => {
  const box = (every, dx = 0, dy = 0) => (g, h) => { const a = g.peek(); if (a && h.every(every)) h.tap(a[0] + (a[2] ? a[2] / 2 : dx), a[1] + (a[3] ? a[3] / 2 : dy)); };
  return [
    ['flick', (g, h, m) => { const q = g.peek(); if (m.go) { m.k += .12; h.move(180 + m.go[0] * m.k, 215 + m.go[1] * m.k); if (m.k >= 1) { h.release(); m.go = null; } } else if (!q.busy && h.every(.75)) { m.go = [[-75, 0], [75, 0], [0, 75]][q.bin]; m.k = 0; h.press(180, 215); } }],
    ['tap', (g, h) => { const a = g.peek(); if (a[1] < 280 && h.every(.65)) h.tap(a[0], a[1]); }],
    ['tap', (g, h) => { const q = g.peek(); if (!q.stopped && g.t() > .8 && Math.abs(q.f - q.target) < .25 && h.every(.5)) h.tap(290, 350); }],
    ['tap', (g, h) => { const q = g.peek(); if (!q.fall && g.t() > .5 && Math.abs(q.x - q.top) < 8 && h.every(.4)) h.tap(180, 330); }],
    ['shake', (g, h, m) => { if (!m.on) { m.on = 1; h.press(230, 270); } h.move(230, 270 + 75 * Math.sin(g.t() * 15)); }],
    ['tap', (g, h) => { const a = g.peek(); if (a && h.every(.42)) h.tap(a[0], a[1]); }],
    ['tap', (g, h) => { const a = g.peek(); if (g.t() > .5 && h.every(.5)) h.tap(a[0], a[1]); }],
    ['hold', (g, h, m) => { const go = g.peek() === 0; if (go && !m.on) { m.on = 1; h.press(280, 440); } if (!go && m.on) { m.on = 0; h.release(); } }],
    ['hold', (g, h, m) => { const q = g.peek(); if (q.rest) m.on = 0; else if (!m.on && q.lv < 5 && g.t() > .5) { m.on = 1; h.press(300, 330); } else if (m.on && q.lv >= q.want - 4) { m.on = 0; h.release(); } }],
    ['tap', (g, h) => { const p = g.peek().find(p => p.q > .7 && p.q < .95); if (p && h.every(.35)) h.tap(p.x, p.y); }],
    ['tap', box(1.1)], ['tap', box(1.2)],
    ['slide', (g, h, m) => { const x = g.peek() ?? 180; if (!m.on) { m.on = 1; m.x = 180; h.press(180, 450); } m.x += (x - m.x) * .1; h.move(m.x, 450); }],
    ['tap', (g, h) => { if (g.t() > .5 && h.every(.42)) h.tap(g.peek() < 0 ? 60 : 300, 440); }],
    ['tap', (g, h, m) => { const p = g.peek(); if (!p) m.t = 0; else if (!m.t) m.t = g.t(); else if (g.t() - m.t > .35 && h.every(.3)) h.tap(p[0] + 48, p[1] + 60); }],
    ['slide', (g, h, m) => { const q = g.peek(), d = q.want - q.a; if (!m.on) { if (!h.every(.6)) return; m.on = 1; m.x = d > 0 ? 80 : 280; h.press(m.x, 470); } if (Math.abs(d) > 2.5) { m.x += Math.sign(d) * Math.min(3, Math.abs(d)); if (m.x > 330 || m.x < 30) { h.release(); m.on = 0; } else h.move(m.x, 470); } }],
    ['tap', (g, h) => { if (g.peek() < .03 && h.every(.15)) h.tap(220, 430); }],
    ['slide', (g, h, m) => { const x = g.peek(); if (m.n === x) { if (h.every(1.4)) m.n = 0; return; } if (!m.on) { m.on = 1; m.x = 60; h.press(60, 330); } m.x += Math.min(2, Math.max(0, x - m.x)); h.move(m.x, 330); if (x - m.x < .5) { h.release(); m.on = 0; m.n = x; h.every(0); } }],
    ['tap', (g, h) => { const a = g.peek(); if (a && g.t() > .6 && h.every(.5)) h.tap(a[0], a[1]); }],
    ['two', (g, h) => { const q = g.peek(); if (h.every(.33)) q.n >= Math.min(6, q.cap - 1) ? h.tap(285, 465) : h.tap(118, 465); }],
    ['spin', (g, h, m) => { m.a = (m.a ?? -1.5) + .1; const x = 180 + 104 * Math.cos(m.a), y = 290 + 104 * Math.sin(m.a); if (!m.on) { m.on = 1; h.press(x, y); } else h.move(x, y); }],
    ['slide', (g, h, m) => { if (!m.on) { m.on = 1; h.press(180, 470); } h.move(g.peek(), 470); }],
    ['pull', (g, h, m) => { const q = g.peek(); if (m.on) { m.k += 1.6; h.move(180, 385 + Math.min(m.k, q.need)); if (m.k > q.need + 25) { h.release(); m.on = 0; h.every(0); } } else if (!q.rest && h.every(1.7)) { m.on = 1; m.k = 0; h.press(180, 385); } }],
    ['tap', box(.45, 33, 40)],
    ['tap', (g, h, m) => { const c = g.peek(); if (c && !c.bad && g.t() - c.t > .4 && h.every(.4)) h.tap(180, 300); }],
    ['tap', (g, h) => { if (g.t() > .8 && h.every(1.3)) h.tap(270, g.peek() ? 460 : 200); }],
    ['tap', (g, h, m) => { const a = g.peek(); if (!a) m.t = 0; else if (!m.t) m.t = g.t(); else if (g.t() - m.t > .5 && h.every(.4)) h.tap(a[0], a[1]); }],
    ['tap', (g, h) => { const a = g.peek(); if (a && h.every(.5)) h.tap(a[0], a[1] - 40); }],
    ['tap', (g, h) => { const q = g.peek(); if (q.ground && q.left < .2) h.tap(180, 470); }],
    ['hold', (g, h, m) => { const q = g.peek(); if (q.to === undefined) return; const go = q.y + q.v * .15 > q.to; if (go && !m.on) { m.on = 1; h.press(270, 430); } if (!go && m.on) { m.on = 0; h.release(); } }],
    ['tap', box(.3)], ['tap', box(1.1, 40, 50)]
  ];
})();
const HAND = `<g><circle class="ring" r="30" fill="#ffd23f" opacity="0"/><path d="M-9 62V6q0-9 9-9t9 9v26l25 5q12 3 10 16l-5 34q-2 9-11 9H-2q-8 0-13-7l-20-29q-5-8 2-13t14 1z" fill="#fff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/></g>`;
const makeHand = (root, clock) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.innerHTML = HAND; n.style.pointerEvents = 'none';
  let x = 250, y = 420, tx = x, ty = y, on = false, lit = 0, last = 0; const ring = n.querySelector('.ring');
  const ev = (t, px, py) => { const m = root.getScreenCTM(); if (!m) return; const p = new DOMPoint(px, py).matrixTransform(m); root.dispatchEvent(new PointerEvent(t, { clientX: p.x, clientY: p.y, pointerId: 77, bubbles: true, cancelable: true })); };
  const h = {
    press(px, py) { tx = px; ty = py; on = true; lit = clock(); ev('pointerdown', px, py); }, move(px, py) { tx = px; ty = py; if (on) ev('pointermove', px, py); }, release() { on = false; ev('pointerup', tx, ty); }, tap(px, py) { h.press(px, py); h.release(); },
    every(s) { if (clock() - last < s) return false; last = clock(); return true; },
    draw() { root.append(n); x += (tx - x) * .45; y += (ty - y) * .45; const hot = on || clock() - lit < .16; n.setAttribute('transform', `translate(${x} ${y}) scale(${hot ? 1.05 : 1.25}) rotate(-12)`); ring.setAttribute('opacity', hot ? .75 : 0); }
  }; return h;
};
