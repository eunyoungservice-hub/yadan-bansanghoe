// 실시간 연결. 공개 MQTT 중계 서버 두 곳에 동시에 붙어서, 한 곳이 죽어도 게임이 이어진다.
// 라이브러리 없이 필요한 MQTT 3.1.1 기능(접속, 구독, 발행, 핑)만 구현했다.
{
const BROKERS = window.BROKERS_OVERRIDE || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const enc = new TextEncoder(), dec = new TextDecoder();
const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
const packet = (head, body) => {
  let n = body.length; const len = [];
  do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; len.push(d); } while (n);
  return new Uint8Array([head, ...len, ...body]);
};

class Link {
  constructor(url, topic, onMsg, onChange) {
    Object.assign(this, { url, topic, onMsg, onChange, up: false, dead: false, wait: 1000 });
    this.open();
  }
  open() {
    clearTimeout(this.retry);
    if (this.dead) return;
    let ws;
    try { ws = new WebSocket(this.url, 'mqtt'); } catch { return this.again(); }
    this.ws = ws; ws.binaryType = 'arraybuffer';
    let buf = new Uint8Array(0);
    const giveUp = setTimeout(() => { if (!this.up) this.drop(ws); }, 8000);
    ws.onopen = () => {
      const id = 'bsh' + Math.random().toString(36).slice(2, 14);
      ws.send(packet(0x10, [...str('MQTT'), 4, 2, 0, 30, ...str(id)]));
    };
    ws.onmessage = e => {
      if (ws !== this.ws) return;
      this.heard = Date.now();
      const more = new Uint8Array(e.data), all = new Uint8Array(buf.length + more.length);
      all.set(buf); all.set(more, buf.length); buf = all;
      for (;;) {
        let i = 1, len = 0, mul = 1, b;
        do { if (i >= buf.length) return; b = buf[i++]; len += (b & 127) * mul; mul *= 128; } while (b & 128 && i < 5);
        if (buf.length < i + len) return;
        const type = buf[0] >> 4, body = buf.slice(i, i + len);
        buf = buf.slice(i + len);
        if (type === 2) {
          if (body[1] !== 0) return this.drop(ws);
          ws.send(packet(0x82, [0, 1, ...str(this.topic), 0]));
        } else if (type === 9) {
          clearTimeout(giveUp);
          this.up = true; this.wait = 1000; this.onChange();
          this.ping = setInterval(() => {
            if (Date.now() - this.heard > 25000) return this.drop(ws);
            if (ws.readyState === 1) ws.send(new Uint8Array([0xc0, 0]));
          }, 10000);
        } else if (type === 3) {
          const tl = body[0] << 8 | body[1];
          if (body.length > 12000) continue;
          try { this.onMsg(JSON.parse(dec.decode(body.slice(2 + tl)))); } catch (err) { console.warn('bad message', err); }
        }
      }
    };
    ws.onclose = ws.onerror = () => { clearTimeout(giveUp); this.drop(ws); };
  }
  drop(ws) {
    if (ws !== this.ws) return;
    this.ws = null; clearInterval(this.ping);
    try { ws.close(); } catch {}
    if (this.up) { this.up = false; this.onChange(); }
    this.again();
  }
  again() { if (!this.dead) { this.retry = setTimeout(() => this.open(), this.wait); this.wait = Math.min(this.wait * 1.6, 8000); } }
  send(text) { if (this.up && this.ws?.readyState === 1) this.ws.send(packet(0x30, [...str(this.topic), ...enc.encode(text)])); }
  close() { this.dead = true; clearTimeout(this.retry); clearInterval(this.ping); const w = this.ws; this.ws = null; this.up = false; try { w?.close(); } catch {} }
}

// 같은 방 사람 모두가 한 채널을 쓴다. 두 서버로 똑같이 보내고, 받을 때 중복을 버린다.
window.openRoom = (code, me, onMsg, onChange) => {
  const seen = {}; let n = 0;
  const take = m => {
    if (!m || typeof m !== 'object' || typeof m.from !== 'string' || typeof m.n !== 'number' || m.from === me) return;
    if (seen[m.from] >= m.n) return;
    seen[m.from] = m.n; onMsg(m);
  };
  const links = BROKERS.map(u => new Link(u, 'yadan-bansanghoe/v1/' + code, take, () => onChange(links.some(l => l.up))));
  return {
    send(m) { n = Math.max(n + 1, Date.now()); const t = JSON.stringify({ ...m, from: me, n }); links.forEach(l => l.send(t)); },
    wake() { links.forEach(l => { if (!l.up) { l.wait = 1000; l.open(); } }); },
    get up() { return links.some(l => l.up); },
    close() { links.forEach(l => l.close()); }
  };
};
}
