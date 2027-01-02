// 화면과 방 진행. 방장 폰이 심판을 보고, 방장이 사라지면 남은 사람 중 한 명이 이어받는다.
{
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = (a, k, v) => { try { if (v === undefined) return a().getItem(k); a().setItem(k, v); } catch { return null; } };
const LS = () => localStorage, SS = () => sessionStorage;
const MAX = 8, INTRO = 10, SHOW = 7000, GONE = 9000, POINTS = [10, 7, 5, 4, 3, 2, 1, 1];
const LETTERS = 'ABCDEFGHJKMNPRSTUVWXYZ', okCode = c => new RegExp(`^[${LETTERS}]{4}$`).test(c);
const now = () => Date.now();

const me = { id: store(SS, 'bsh-id') || Math.random().toString(36).slice(2, 12), name: store(LS, 'bsh-name') || '', ch: +(store(LS, 'bsh-ch') ?? Math.floor(Math.random() * 8)) || 0, r: -1, s: 0, f: false, tn: 0 }; // tn: 팀 바꾸기를 누른 횟수
store(SS, 'bsh-id', me.id);

let S = null;            // 방 상태 (방장이 만든 최신본)
let host = false, solo = false, net = null, code = '', seen = {}, phaseAt = 0, heardAt = 0, joinAt = 0, sentAt = 0, dirty = false, run = null, played = -1, drawn = '';

const toast = t => { const n = $('#toast'); n.textContent = t; n.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => n.classList.remove('on'), 2200); };
const rngFrom = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const key = () => S.match * 100 + S.round;
const game = () => GAMES[S.order[S.round]];
const roundNo = () => T(`${S.round + 1} / ${S.order.length}판`, `Round ${S.round + 1} of ${S.order.length}`);
const teamName = t => T(`${101 + t}동`, `Block ${101 + t}`);
const sides = () => [...Array(S.teams).keys()], sizes = ps => sides().map(t => ps.filter(p => p.tm === t).length), least = n => n.indexOf(Math.min(...n)); // least: 인원이 가장 적은 팀
const LEVEL = () => T(['순한 봇', '보통 봇', '매운 봇'], ['Easy bots', 'Normal bots', 'Tough bots']);
// 팀 점수는 팀원 점수의 합. 인원이 다르면 평균을 내서 많은 쪽 인원수에 맞춘다.
const teamPts = (ps, f) => { const side = sides().map(t => ps.filter(p => p.tm === t)), most = Math.max(...side.map(s => s.length)); return side.map(s => s.length ? Math.round(s.reduce((n, p) => n + f(p), 0) / s.length * most) : 0); };
const points = val => Object.fromEntries(S.in.map(id => [id, val(id) > 0 ? POINTS[S.in.filter(o => val(o) > val(id)).length] * (S.round === S.order.length - 1 ? 2 : 1) : 0]));
const mine = () => S?.players.find(p => p.id === me.id);

// ---------- 방장 ----------
const lastLen = () => { const n = +store(LS, 'bsh-len'); return Number.isInteger(n) && n >= 1 && n <= GAMES.length ? n : 10; };
const setLen = n => { S.len = Math.max(1, Math.min(GAMES.length, n)); store(LS, 'bsh-len', S.len); push(true); render(); };
// 32개를 섞어 뽑되, 이 폰에서 최근에 나온 게임은 뒤로 미룬다. 한 번 모일 때 같은 게임은 두 번 나오지 않는다.
const draw = n => {
  let past = []; try { past = JSON.parse(store(LS, 'bsh-past')) || []; } catch {} if (!Array.isArray(past)) past = []; past = past.filter(i => GAMES[i]);
  const fresh = shuffle([...GAMES.keys()].filter(i => !past.includes(i))), pick = shuffle([...fresh, ...past].slice(0, n));
  store(LS, 'bsh-past', JSON.stringify([...past.filter(i => !pick.includes(i)), ...pick].slice(-GAMES.length + 8))); return pick;
};
// 대기실 설정: team 팀전, teams 팀 수(2~4), fill 8명까지 봇으로 채우기, bots 봇 수, lv 봇 실력
const lastSet = () => { let v = {}; try { v = JSON.parse(store(LS, 'bsh-set')) || {}; } catch {} return { team: v.team === true, teams: [2, 3, 4].includes(v.teams) ? v.teams : 2, fill: v.fill === true, bots: Number.isInteger(v.bots) && v.bots >= 0 && v.bots < MAX ? v.bots : 0, lv: [0, 1, 2].includes(v.lv) ? v.lv : 1 }; };
const change = o => { if (!host || S.phase !== 'lobby') return; Object.assign(S, o); store(LS, 'bsh-set', JSON.stringify({ team: S.team, teams: S.teams, fill: S.fill, bots: S.bots, lv: S.lv })); syncBots(); push(true); render(); };
const BOTS = () => T(['옆집 형', '302호', '통장님', '윗집 꼬마', '부녀회장', '택배 기사', '세탁소', '경비실'], ['Next door', 'Flat 302', 'The mayor', 'Upstairs', 'Auntie Kim', 'Courier', 'Laundry', 'Guard']);
// 사람 수에 맞춰 봇을 넣고 빼고, 팀마다 인원이 비슷해지게 봇의 팀을 정한다. 바뀐 게 있으면 true
const syncBots = () => {
  const before = JSON.stringify(S.players), people = S.players.filter(p => !p.bot), crew = S.players.filter(p => p.bot), want = Math.min(MAX - people.length, S.fill ? MAX : S.bots);
  crew.length = Math.min(crew.length, want);
  while (crew.length < want) { const i = [...Array(MAX).keys()].find(i => !crew.some(b => b.id === 'bot' + i)); crew.push({ id: 'bot' + i, name: BOTS()[i], ch: 0, pts: 0, on: true, bot: true, tm: 0, tn: 0 }); }
  for (const p of people) if (p.tm >= S.teams) { p.tm = -1; p.tm = least(sizes(people)); } // 팀 수가 줄었을 때
  const used = people.map(p => p.ch), n = sizes(people);
  for (const b of crew) { if (used.includes(b.ch)) b.ch = [...Array(8).keys()].find(c => !used.includes(c)) ?? b.ch; used.push(b.ch); b.tm = least(n); n[b.tm]++; }
  S.players = [...people, ...crew]; return before !== JSON.stringify(S.players);
};
const mixTeams = () => { shuffle(S.players.filter(p => !p.bot)).forEach((p, i) => p.tm = i % S.teams); change({}); };
const skill = id => { let h = S.seed; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return [.3, .5, .85][S.lv] + rngFrom(h)() * [.4, .6, .6][S.lv]; }; // 방장이 바뀌어도 같은 값
const ready = () => S.players.filter(p => p.on).length > 1 && (!S.team || sizes(S.players.filter(p => p.on)).every(n => n));
const fresh = () => ({ epoch: 1, host: me.id, phase: 'lobby', ...lastSet(), len: lastLen(), match: 1, round: 0, order: [], seed: 0, players: [], in: [], live: {}, fin: {}, gain: {} });
const push = force => {
  if (!host || solo || !net) return; const t = now();
  if (!force && t - sentAt < 250) { dirty = true; return; }
  sentAt = t; dirty = false; net.send({ t: 'state', S: { ...S, el: t - phaseAt } });
};
const setPhase = p => { S.phase = p; phaseAt = now(); push(true); render(); };
const freeCh = (want, id) => { const used = S.players.filter(p => p.id !== id && !(p.bot && S.phase === 'lobby')).map(p => p.ch); return used.includes(want) ? [...Array(8).keys()].find(c => !used.includes(c)) ?? want : want; };
const cleanUp = m => ({ id: String(m.from).slice(0, 16), name: (typeof m.name === 'string' ? m.name.trim().slice(0, 10) : '') || '이웃', ch: Number.isInteger(m.ch) && m.ch >= 0 && m.ch < 8 ? m.ch : 0, r: m.r, s: Number.isFinite(m.s) ? Math.max(0, Math.min(99999, m.s)) : 0, f: m.f === true, tn: Number.isInteger(m.tn) ? m.tn : 0 });

const takeStatus = u => { // 참가자 한 명의 현재 상태를 반영
  let p = S.players.find(p => p.id === u.id), changed = false;
  if (!p) {
    const back = S.players.find(p => !p.on && !p.bot && p.name === u.name);
    if (back) { for (const k of ['live', 'fin', 'gain']) if (back.id in S[k]) { S[k][u.id] = S[k][back.id]; delete S[k][back.id]; } S.in = S.in.map(i => i === back.id ? u.id : i); back.id = u.id; back.tn = u.tn; p = back; }
    else {
      let old = null; // 자리가 없으면 봇이 비켜 주고, 게임 중이면 그 봇의 점수와 팀을 이어받는다
      if (S.players.length >= MAX) { let i = S.players.findIndex(p => p.bot); if (i < 0 && S.phase === 'lobby') i = S.players.findIndex(p => !p.on); if (i < 0) return; [old] = S.players.splice(i, 1); S.in = S.in.filter(id => id !== old.id); }
      const n = sizes(S.players.filter(p => !(p.bot && S.phase === 'lobby'))), keep = old?.bot && S.phase !== 'lobby';
      p = { id: u.id, name: u.name, ch: freeCh(u.ch, u.id), pts: keep ? old.pts : 0, on: true, tm: keep ? old.tm : least(n), tn: u.tn }; S.players.push(p);
    }
    changed = true;
  }
  seen[u.id] = now();
  if (!p.on) { p.on = true; changed = true; }
  if (p.name !== u.name) { p.name = u.name; changed = true; }
  if (p.ch !== u.ch && S.phase === 'lobby') { const c = freeCh(u.ch, u.id); if (c === u.ch) { p.ch = c; changed = true; } }
  if (p.tn !== u.tn) { if (S.phase === 'lobby') p.tm = (((p.tm + u.tn - p.tn) % S.teams) + S.teams) % S.teams; p.tn = u.tn; changed = true; }
  if (S.phase === 'lobby' && syncBots()) changed = true;
  if (S.phase === 'play' && u.r === key() && S.in.includes(u.id)) {
    if (S.live[u.id] !== u.s) { S.live[u.id] = u.s; changed = true; }
    if (u.f && !S.fin[u.id]) { S.fin[u.id] = 1; changed = true; }
  }
  if (changed) { push(); render(); }
};
const beginMatch = () => {
  S.match++; S.round = 0; S.order = draw(S.len); S.players = S.players.filter(p => p.on); S.players.forEach(p => p.pts = 0); beginRound();
};
const beginRound = () => { S.seed = Math.floor(Math.random() * 2 ** 31); S.live = {}; S.fin = {}; S.gain = {}; S.in = S.players.filter(p => p.on).map(p => p.id); setPhase('play'); };
const settle = () => {
  S.gain = points(id => S.live[id] || 0);
  for (const p of S.players) p.pts += S.gain[p.id] || 0;
  setPhase('result');
};
const judge = () => {
  const t = now(); let changed = false;
  for (const p of S.players) {
    if (p.bot || p.id === me.id) continue;
    if (p.on && t - (seen[p.id] || 0) > GONE) { p.on = false; changed = true; }
  }
  if (S.phase === 'lobby') { const k = S.players.filter(p => p.on || t - (seen[p.id] || 0) < 20000); if (k.length !== S.players.length) { S.players = k; changed = true; } if (syncBots()) changed = true; }
  if (S.phase === 'play') {
    const el = (t - phaseAt) / 1000 - INTRO, G = game();
    const alone = el > 0 && S.in.every(id => { const p = S.players.find(p => p.id === id); return !p || p.bot || !p.on || S.fin[id]; }); // 사람이 다 끝나면 봇도 바로 끝낸다
    for (const p of S.players) if (p.bot) { const q = alone ? 1 : Math.max(0, Math.min(1, el / G.dur)), v = Math.round(G.bot * skill(p.id) * q); if (S.live[p.id] !== v) { S.live[p.id] = v; changed = true; } if (q === 1) S.fin[p.id] = 1; }
    const wait = S.in.filter(id => S.players.find(p => p.id === id)?.on && !S.fin[id]);
    if (!wait.length && el > 0 || el > G.dur + 4.5) return settle();
  } else if (S.phase === 'result' && t - phaseAt > SHOW) {
    if (S.round + 1 < S.order.length) { S.round++; return beginRound(); }
    return setPhase('final');
  }
  if (changed) { push(); render(); } else if (dirty || t - sentAt > 2000) push();
};
const takeOver = () => {
  const old = S.host; host = true; S.epoch++; S.host = me.id; const t = now();
  S.players.forEach(p => { seen[p.id] = t; if (p.id === old) p.on = false; });
  takeStatus({ ...me }); push(true); render(); toast(T('방장이 바뀌었어요', 'The host has changed'));
};

// ---------- 참가자 ----------
const validState = s => s && typeof s === 'object' && Array.isArray(s.players) && s.players.length <= MAX && s.players.every(p => p && typeof p.id === 'string' && typeof p.name === 'string' && Number.isInteger(p.ch) && p.ch >= 0 && p.ch < 8 && Number.isFinite(p.pts) && Number.isInteger(p.tm) && p.tm >= 0 && p.tm < s.teams && Number.isInteger(p.tn))
  && [2, 3, 4].includes(s.teams) && typeof s.team === 'boolean' && typeof s.fill === 'boolean' && Number.isInteger(s.bots) && [0, 1, 2].includes(s.lv)
  && ['lobby', 'play', 'result', 'final'].includes(s.phase) && Array.isArray(s.order) && s.order.every(i => GAMES[i]) && (s.phase === 'lobby' || Number.isInteger(s.round) && s.order[s.round] !== undefined) && Array.isArray(s.in) && Number.isInteger(s.epoch) && Number.isInteger(s.match) && Number.isFinite(s.seed) && Number.isFinite(s.el)
  && ['live', 'fin', 'gain'].every(k => s[k] && typeof s[k] === 'object' && Object.values(s[k]).every(Number.isFinite)) && Number.isInteger(s.len) && s.len >= 1 && s.len <= GAMES.length && typeof s.host === 'string';
const heard = m => {
  if (m.t === 'state') {
    const s = m.S; if (!validState(s)) return;
    if (S && (s.epoch < S.epoch || s.epoch === S.epoch && S.host !== s.host && S.host < s.host)) { if (host) push(true); return; }
    if (host) { host = false; if (s.host !== me.id) toast(T('다른 분이 방장을 맡고 있어요', 'Someone else is hosting now')); }
    phaseAt = now() - s.el; heardAt = now(); S = s; delete S.el;
    const p = mine(); if (p && S.phase === 'lobby' && !me.pickAt) me.ch = p.ch;
    if (me.pickAt && now() - me.pickAt > 2500) me.pickAt = 0;
    render();
  } else if (m.t === 'me' && host) takeStatus(cleanUp(m));
  else if (m.t === 'bye') {
    if (host) { delete seen[m.from]; const p = S.players.find(p => p.id === m.from); if (p) { p.on = false; if (S.phase === 'lobby') S.players = S.players.filter(q => q !== p); push(true); render(); } }
    else if (S && S.host === m.from) heardAt = now() - (S.phase === 'lobby' ? 45000 : GONE); // 줄 선 순서대로 이어받는다
  }
};
let toldAt = 0;
const tell = () => { toldAt = now(); if (host) takeStatus({ ...me }); else net?.send({ t: 'me', name: me.name, ch: me.ch, r: me.r, s: me.s, f: me.f, tn: me.tn }); };

let tickAt = now();
setInterval(() => {
  const nap = now() - tickAt; tickAt = now();
  if (nap > 3000) { heardAt += nap; for (const id in seen) seen[id] += nap; } // 폰이 잠들었다 깬 시간은 남의 부재로 치지 않는다
  if (host && S) judge();
  else if (net) {
    const t = now();
    if (t - toldAt > (S ? 2500 : 1000) && net.up) tell();
    if (S && !document.hidden) {
      const line = S.players.filter(p => p.on && !p.bot && p.id !== S.host).findIndex(p => p.id === me.id);
      if (line >= 0 && net.up && t - heardAt > (S.phase === 'lobby' ? 45000 : GONE) + line * 3000) takeOver();
    }
    if (!S && t - joinAt > 6000) render();
  }
}, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { net?.wake(); if (!host && net?.up) tell(); keepAwake(); } });
addEventListener('pagehide', () => net?.send({ t: 'bye' }));
let lock; const keepAwake = async () => { try { if (S && !document.hidden) lock = await navigator.wakeLock?.request('screen'); } catch {} };

const saveName = () => { const v = $('#name')?.value.trim().slice(0, 10); if (!v) { $('#name')?.focus(); toast(T('이름부터 적어 주세요', 'Enter a nickname first')); return false; } me.name = v; store(LS, 'bsh-name', v); return true; };
const connect = c => { code = c; net = openRoom(c, me.id, heard, up => { if (up) { if (host) push(true); else tell(); } render(); }); try { history.replaceState(null, '', '#' + c); } catch {} };
const enter = c => { if (!okCode(c)) return toast(T('방 코드는 영어 네 글자예요', 'A room code is four letters')); if (!saveName()) return; Object.assign(me, { r: -1, s: 0, f: false }); joinAt = now(); played = -1; connect(c); keepAwake(); render(); };
const create = () => { if (!saveName()) return; host = true; S = fresh(); played = -1; phaseAt = now(); connect(Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('')); takeStatus({ ...me }); keepAwake(); render(); };
const practice = () => {
  me.name = $('#name')?.value.trim().slice(0, 10) || me.name || T('나', 'Me'); host = solo = true; S = fresh(); played = -1; Object.assign(S, { len: 8, team: false, fill: false, bots: 3, lv: 1 }); takeStatus({ ...me }); beginMatch();
};
const leave = () => { net?.send({ t: 'bye' }); net?.close(); net = null; run?.stop(); run = null; S = null; host = solo = false; code = ''; Sound.stop(); try { history.replaceState(null, '', location.pathname + location.search); } catch {} try { lock?.release(); } catch {} drawn = ''; render(); };
const share = async () => {
  const url = location.href.split('#')[0] + '#' + code;
  try { if (navigator.share) return await navigator.share({ title: document.title, text: T('반상회 열렸어요. 방 코드 ', 'The residents are meeting! Room code ') + code, url }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast(T('초대 링크를 복사했어요', 'Invite link copied')); } catch { toast(T(`방 코드 ${code}를 알려 주세요`, `Tell them the room code: ${code}`)); }
};

// ---------- 화면 ----------
const show = html => { if (html !== drawn) { drawn = html; app.innerHTML = html; } };
// claude.ai 안에서 열면 외부 연결이 막혀 있어 혼자 연습만 보여 준다
const PREVIEW = !!window.claude || self !== top;
const homeView = () => { if (PREVIEW) return `<header class="home">${ROOF}<h1>${T('야단법석<br>반상회', 'Rowdy<br>Residents')}</h1></header><form class="form" id="home"><label for="name">${T('이웃들이 부를 이름', 'Your nickname')}<input id="name" maxlength="10" autocomplete="off" value="${esc(me.name)}" placeholder="${T('열 글자까지', 'Up to 10 letters')}"></label><button type="button" class="main" data-do="solo">${T('혼자 연습하기', 'Practice alone')}</button><p class="note">${T('여기는 맛보기 판이에요. 친구와 하는 방은 정식 주소에서 열려요.', 'This is a taster. Rooms with friends open at the full address.')}</p></form>`; const c = location.hash.slice(1).toUpperCase(), invited = okCode(c); return `<header class="home">${ROOF}<h1>${T('야단법석<br>반상회', 'Rowdy<br>Residents')}</h1></header>
<form class="form" id="home"><label for="name">${T('이웃들이 부를 이름', 'Your nickname')}<input id="name" maxlength="10" autocomplete="off" value="${esc(me.name)}" placeholder="${T('열 글자까지', 'Up to 10 letters')}"></label>
${invited ? `<button class="main" data-do="invited">${T(`${c} 방에 들어가기`, `Join room ${c}`)}</button><button type="button" data-do="create">${T('새 방 만들기', 'Create a new room')}</button>` : `<button type="button" class="main" data-do="create">${T('방 만들기', 'Create a room')}</button><div class="row"><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="${T('방 코드', 'Room code')}" placeholder="${T('방 코드', 'Code')}"><button data-do="join">${T('들어가기', 'Join')}</button></div>`}
<button type="button" class="plain" data-do="solo">${T('혼자 연습하기', 'Practice alone')}</button></form>`; };
const mins = () => Math.max(1, Math.round(S.len * 32 / 60));
const seatView = (p, flip) => `<li class="${p.on ? '' : 'off'}">${flip ? `<button data-flip="${esc(p.id)}" aria-label="${T('다음 팀으로 옮기기', 'Move to the next team')}"` : '<i'} style="background:${TINT[(p.ch + 3) % 8]}">${whoSvg(p.ch)}</${flip ? 'button' : 'i'}><span class="${p.id === me.id ? 'me' : ''}">${esc(p.name)}</span>${p.id === S.host ? T(' (방장)', ' (host)') : p.bot ? T(' (봇)', ' (bot)') : ''}</li>`;
const teamsView = () => `<div class="teams ${S.teams > 2 ? 'many' : ''}">${sides().map(t => { const ps = S.players.filter(p => p.tm === t); return `<section class="t${t}"><h3>${teamName(t)} <small>${T(ps.length + '명', ps.length)}</small></h3><ul class="people">${ps.map(p => seatView(p, host && !p.bot && p.id !== me.id)).join('')}</ul></section>`; }).join('')}</div>
<div class="row two"><button data-do="turn">${T(`${teamName(((mine()?.tm || 0) + 1) % S.teams)}으로 이사`, `Move to ${teamName(((mine()?.tm || 0) + 1) % S.teams)}`)}</button>${host ? `<button data-do="mix">${T('팀 섞기', 'Shuffle teams')}</button>` : ''}</div>`;
const hostView = () => { const n = S.players.filter(p => p.bot).length, people = S.players.length - n; return `<div class="seg duo" role="group" aria-label="${T('경기 방식', 'Mode')}"><button data-team="0" class="${S.team ? '' : 'sel'}">${T('개인전', 'Solo')}</button><button data-team="1" class="${S.team ? 'sel' : ''}">${T('팀전', 'Teams')}</button></div>
${S.team ? `<div class="seg tri" role="group" aria-label="${T('팀 수', 'Number of teams')}">${[2, 3, 4].map(n => `<button data-teams="${n}" class="${S.teams === n ? 'sel' : ''}">${T(`${n}팀`, `${n} teams`)}</button>`).join('')}</div>` : ''}
<div class="seg" role="group" aria-label="${T('봇', 'Bots')}"><button data-bots="-1" aria-label="${T('봇 줄이기', 'One bot fewer')}" ${n ? '' : 'disabled'}>−</button><p><b>${T(`봇 ${n}명`, n === 1 ? '1 bot' : `${n} bots`)}</b> ${T(`모두 ${S.players.length}명`, `${S.players.length} players in all`)}</p><button data-bots="1" aria-label="${T('봇 늘리기', 'One more bot')}" ${people + n >= MAX ? 'disabled' : ''}>+</button><button data-fill="1" class="wide ${S.fill ? 'sel' : ''}" aria-pressed="${S.fill}">${T('빈자리는 봇으로, 늘 8명', 'Fill with bots to 8')}</button></div>
${n ? `<div class="seg tri" role="group" aria-label="${T('봇 실력', 'Bot skill')}">${LEVEL().map((v, i) => `<button data-lv="${i}" class="${S.lv === i ? 'sel' : ''}">${v}</button>`).join('')}</div>` : ''}`; };
const lobbyView = () => {
  const on = S.players.filter(p => p.on).length, can = ready(), qr = qrcode(0, 'M'); qr.addData(location.href.split('#')[0] + '#' + code); qr.make();
  const n = qr.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `<div class="top slim"><h2 style="font-size:28px">${T('반상회 대기실', 'Lobby')}</h2></div>
<section class="sign"><div>${T('방 코드', 'Room code')}<div class="big">${code}</div></div><svg viewBox="-1 -1 ${n + 2} ${n + 2}" role="img" aria-label="${T('입장 QR 코드', 'QR code to join')}"><path d="${d}" fill="#1d2433"/></svg></section>
${S.team ? teamsView() : `<ul class="people">${Array.from({ length: MAX }, (_, i) => { const p = S.players[i]; return p ? seatView(p) : `<li class="none"><i></i>${T('빈집', 'Empty')}</li>`; }).join('')}</ul>`}
<div class="pick" role="group" aria-label="${T('내 캐릭터 고르기', 'Pick your character')}">${NAMES().map((nm, i) => `<button data-ch="${i}" class="${mine()?.ch === i ? 'sel' : ''}" aria-label="${nm}" ${S.players.some(p => p.ch === i && p.id !== me.id && !p.bot) ? 'disabled' : ''}>${whoSvg(i)}</button>`).join('')}</div>
<div class="foot"><button data-do="share">${T('초대 링크 보내기', 'Send invite link')}</button>
${host ? `${hostView()}<div class="seg" role="group" aria-label="${T('몇 판', 'Rounds')}"><button data-step="-1" aria-label="${T('한 판 줄이기', 'One fewer')}" ${S.len <= 1 ? 'disabled' : ''}>−</button><p><b>${T(`${S.len}판`, S.len === 1 ? '1 round' : `${S.len} rounds`)}</b> ${T(`약 ${mins()}분`, `about ${mins()} min`)}</p><button data-step="1" aria-label="${T('한 판 늘리기', 'One more')}" ${S.len >= GAMES.length ? 'disabled' : ''}>+</button>${[5, 8, 10, 12, 16].map(n => `<button data-len="${n}" class="${S.len === n ? 'sel' : ''}">${n}</button>`).join('')}</div><button class="main go" data-do="start" ${can ? '' : 'disabled'}>${on < 2 ? T('친구나 봇이 한 명 필요해요', 'Add a friend or a bot') : !can ? T('팀마다 한 명은 있어야 해요', 'Every team needs a player') : T(`${on}명이서 시작`, `Start with ${on}`)}</button>` : `<p class="note">${T(`${S.team ? S.teams + '팀 팀전' : '개인전'} ${S.len}판 승부. 방장이 시작하면 바로 시작돼요.`, `${S.team ? S.teams + ' teams' : 'Solo'}, ${S.len} rounds. It begins as soon as the host starts.`)}</p>`}
${net?.up ? '' : `<p class="note">${T('연결하는 중… 오래 걸리면 다른 와이파이나 데이터로 바꿔 보세요.', 'Connecting… If this takes long, try other Wi-Fi or mobile data.')}</p>`}<button class="plain" data-do="leave">${T('나가기', 'Leave')}</button></div>`;
};
const ranked = (a, f) => { const s = [...a].sort((x, y) => f(y) - f(x)); return s.map(p => [1 + s.filter(q => f(q) > f(p)).length, p]); };
const versus = v => `<div class="versus">${v.map((n, t) => `<span class="t${t}">${teamName(t)}<b>${n}</b></span>`).join('')}</div>`;
const resultView = () => {
  const last = S.round === S.order.length - 1, G = game(), sum = S.team && teamPts(S.players, p => p.pts);
  return `<div class="top"><p>${roundNo()}${last ? T(' · 점수 두 배', ' · double points') : ''}</p><h2 style="font-size:34px">${G.name}</h2></div>
${S.team ? versus(teamPts(S.players.filter(p => S.in.includes(p.id)), p => S.gain[p.id] || 0)) : ''}<ol class="list ${S.team ? 'sides' : ''}">${ranked(S.players.filter(p => S.in.includes(p.id)), p => S.live[p.id] || 0).map(([r, p], i, a) => `<li class="t${p.tm}" style="animation-delay:${i * 70}ms"><span class="big">${r}</span>${whoSvg(p.ch, r === 1 ? 'win' : i === a.length - 1 ? 'lose' : 'ok')}<span><span class="${p.id === me.id ? 'me' : ''}">${esc(p.name)}</span><small>${G.unit(S.live[p.id] || 0)}</small></span><span class="big">+${S.gain[p.id] || 0}</span></li>`).join('')}</ol>
<p class="note">${T('지금까지', 'So far:')} ${S.team ? sum.map((v, t) => `${teamName(t)} ${v}`).join(', ') : ranked(S.players, p => p.pts).slice(0, 3).map(([r, p]) => `${T(r + '등', '#' + r)} ${esc(p.name)} ${p.pts}`).join(', ')}</p>
<div class="foot"><p class="note">${last ? S.team ? T('곧 이긴 동을 발표해요', 'The winning block is next') : T('곧 동대표를 발표해요', 'Crowning the Block Captain next') : S.round === S.order.length - 2 ? T('다음은 막판, 점수 두 배', 'Last round next, double points') : T('잠시 뒤 다음 판', 'Next round in a moment')}</p></div>`;
};
const finalView = () => {
  const a = ranked(S.players, p => p.pts), win = a.filter(([r]) => r === 1).map(([, p]) => p), low = a.at(-1)[1];
  const sum = S.team && teamPts(S.players, p => p.pts), top = S.team && sides().filter(t => sum[t] === Math.max(...sum)), tie = S.team && top.length === S.teams;
  const head = S.team ? `<div class="crown team">${tie ? `<p>${T('이럴 수가', 'Unbelievable')}</p><h2>${T('비겼어요', 'It’s a tie')}</h2>` : `<p>${T('올해의 으뜸 동', 'Block of the year')}</p><h2>${top.map(teamName).join(', ')}</h2>`}<div class="gang">${S.players.filter(p => top.includes(p.tm)).map(p => whoSvg(p.ch, 'win')).join('')}</div></div>${versus(sum)}` : '';
  return `${head || `<div class="crown"><p>${T('올해의 동대표', 'Block Captain of the year')}</p><h2>${win.map(p => esc(p.name)).join(', ')}</h2>${whoSvg(win[0].ch, 'win')}</div>`}
<ol class="list ${S.team ? 'sides' : ''}">${a.map(([r, p], i) => `<li class="t${p.tm}" style="animation-delay:${i * 70}ms"><span class="big">${r}</span>${whoSvg(p.ch, r === 1 ? 'win' : 'ok')}<span><span class="${p.id === me.id ? 'me' : ''}">${esc(p.name)}</span>${S.team && r === 1 ? `<small>${T('최고의 이웃', 'Best neighbour')}</small>` : a.length > 1 && p === low && r > 1 ? `<small>${T('계단 청소 당번', 'Mops the stairs')}</small>` : ''}</span><span class="big">${p.pts}</span></li>`).join('')}</ol>
<div class="foot">${host ? `<button class="main" data-do="${solo ? 'again' : 'lobby'}">${T('한 번 더 모이기', 'Play again')}</button>` : `<p class="note">${T('방장이 다시 모으면 대기실로 가요.', 'The host can bring everyone back to the lobby.')}</p>`}<button class="plain" data-do="leave">${T('나가기', 'Leave')}</button></div>`;
};
const render = () => {
  const playing = S?.phase === 'play' && run && !run.over; document.body.classList.toggle('playing', !!playing);
  if (!S) return show(net ? `<div class="intro"><div class="hero">${whoSvg(me.ch)}</div><p>${T(`${code} 방 문을 두드리는 중…`, `Knocking on room ${code}…`)}</p>${now() - joinAt > 6000 ? `<p>${net.up ? T('아직 대답이 없어요. 코드가 맞는지 보고, 방장에게 게임 화면을 열어 달라고 해주세요.', 'No answer yet. Check the code, and ask the host to keep the game open on screen.') : T('연결이 안 돼요. 다른 와이파이나 데이터로 바꿔 보세요.', 'Can’t connect. Try other Wi-Fi or mobile data.')}</p>` : ''}<button data-do="leave">${T('그만두기', 'Cancel')}</button></div>` : homeView());
  if (S.phase !== 'play' && run) { run.stop(); run = null; document.body.classList.remove('playing'); drawn = ''; }
  if (S.phase !== 'play' || !S.in.includes(me.id)) Sound.stop();
  if (S.phase === 'lobby') { if (!mine() && S.players.filter(p => !p.bot && p.on).length >= MAX) { leave(); return toast(T('방이 꽉 찼어요. 최대 8명이에요', 'The room is full (8 players max)')); } return show(lobbyView()); }
  if (S.phase === 'result') { if (render.k !== 'r' + key()) { render.k = 'r' + key(); const tp = S.team && teamPts(S.players.filter(p => S.in.includes(p.id)), p => S.gain[p.id] || 0), my = mine()?.tm; Sound.fx[(S.team ? tp[my] === Math.max(...tp) : S.gain[me.id] >= 7) ? 'win' : 'end'](); } return show(resultView()); }
  if (S.phase === 'final') { if (render.k !== 'f' + S.match) { render.k = 'f' + S.match; Sound.fx.win(); } return show(finalView()); }
  if (S.in.includes(me.id) && played !== key() && now() - phaseAt < 3000) { run?.stop(); played = key(); return startRound(); }
  if (!run || run.k !== key()) return show(`<div class="intro"><div class="hero">${whoSvg(me.ch)}</div><p>${T(`지금 「${game().name}」 하는 중이에요.<br>다음 판부터 같이 해요!`, `“${game().name}” is on right now.<br>You’re in from the next round!`)}</p></div>`);
  drawRace();
};
const drawRace = () => {
  const n = $('.race'); if (!n || !S) return;
  const h = ranked(S.players.filter(p => S.in.includes(p.id)), p => p.id === me.id ? me.s : S.live[p.id] || 0).map(([, p]) => `<span class="${p.id === me.id ? 'mine' : ''} ${S.team ? 't' + p.tm : ''}">${whoSvg(p.ch)}${p.id === me.id ? me.s : S.live[p.id] || 0}</span>`).join('');
  if (n.dataset.h !== h) { n.dataset.h = h; n.innerHTML = h; }
  const tug = $('.tug'); if (!tug) return; // 지금 순위로 끝나면 팀이 얻을 점수
  const g = points(id => id === me.id ? me.s : S.live[id] || 0), a = teamPts(S.players.filter(p => S.in.includes(p.id)), p => g[p.id]), all = a.reduce((x, y) => x + y, 0), v = a.map((n, t) => `<b class="t${t}" style="flex-grow:${all ? n / all * 2 + .15 : 1}">${S.teams > 2 ? '' : teamName(t) + ' '}${n}</b>`).join('');
  if (tug.dataset.v !== v) { tug.dataset.v = v; tug.innerHTML = v; }
};

// ---------- 한 판 ----------
// 게임 하나를 SVG 위에서 돌린다. 진짜 판과 시범이 같이 쓴다.
const runGame = (G, root, seed, { fx, onScore, onStep, onDone }) => {
  let loops = [], due = [], prev = 0, raf = 0, off = null, dead = false, score = 0; const t0 = performance.now();
  const g = { root, rng: rngFrom(seed), ch: mine()?.ch ?? me.ch, t: () => (performance.now() - t0) / 1000, live: () => !dead, loop: f => loops.push(f), at: (s, f) => due.push([g.t() + s, f]), fx, done: () => onDone(), set off(f) { off = f; },
    score(v) { if (!dead && v !== score) onScore(score = v); },
    pos(e) { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(root.getScreenCTM().inverse()); return [p.x, p.y]; } };
  G.start(g);
  const step = () => {
    if (dead) return; const t = g.t(), dt = Math.min(.05, t - prev); prev = t;
    const q = due.filter(d => d[0] <= t); due = due.filter(d => d[0] > t); q.forEach(d => { if (!dead) d[1](); }); if (dead) return;
    loops.forEach(f => f(t, dt)); onStep(t); if (!dead) raf = requestAnimationFrame(step);
  };
  return { g, step, stop() { dead = true; cancelAnimationFrame(raf); off?.(); } };
};
const startRound = () => {
  const G = game(), k = key(), t0 = performance.now(), timers = []; let ready = false, demo = null, real = null;
  Object.assign(me, { r: k, s: 0, f: false }); drawn = '';
  const endDemo = () => { demo?.stop(); demo = null; hush = false; };
  const r = run = { k, over: false, stop() { r.over = true; endDemo(); real?.stop(); timers.forEach(clearTimeout); clearInterval(clock); } };
  document.body.classList.add('playing');
  const [move, pilot] = DEMO[GAMES.indexOf(G)];
  app.innerHTML = `<div class="intro"><p class="rd">${roundNo()}${S.round === S.order.length - 1 ? T(' · 막판은 두 배', ' · last one counts double') : ''}<br>${G.name}${S.team ? ` <b class="t${mine()?.tm}">${T(`우리는 ${teamName(mine()?.tm)}`, `You’re ${teamName(mine()?.tm)}`)}</b>` : ''}</p><h2>${G.order}</h2><div class="show"><svg id="demo" viewBox="0 0 360 520" aria-hidden="true"></svg><div class="n"></div></div><div class="how"><b>${T('시범', 'Demo')} · ${T(...MOVES[move])}</b><p>${G.how}</p></div></div>`;
  [0, 1, 2].forEach(i => timers.push(setTimeout(() => { const n = $('.show .n'); if (n) { n.textContent = 3 - i; n.classList.add('on'); } Sound.fx.count(); }, (INTRO - 3 + i) * 1000)));
  try { // 시범이 잘못돼도 본 게임은 시작돼야 한다
    hush = true; const root = $('#demo'), mem = {}; let hand;
    demo = runGame(G, root, 7, { fx() {}, onScore() {}, onDone() {}, onStep: () => { pilot(demo.g, hand, mem); hand.draw(); } }); hand = makeHand(root, demo.g.t); demo.step();
  } catch (e) { console.error('demo', e); endDemo(); }
  const finish = () => { if (r.over) return; me.f = true; r.stop(); Sound.stop(); Sound.fx.end(); document.body.classList.remove('playing'); app.innerHTML = `<div class="intro"><h2>${T('그만!', 'Stop!')}</h2><div class="hero">${whoSvg(mine()?.ch ?? me.ch, 'win')}</div><p>${G.unit(me.s)}<br>${T('다른 이웃을 기다리는 중…', 'Waiting for the others…')}</p></div>`; drawn = ''; tell(); };
  const begin = () => {
    endDemo(); ready = true;
    app.innerHTML = `<div class="hud"><b>0</b><div class="bar"><i></i></div></div>${S.team ? '<div class="tug"></div>' : ''}<div class="race"></div><svg id="stage" viewBox="0 0 360 520" role="application" aria-label="${G.name}"></svg>`;
    const root = $('#stage'), num = $('.hud b'), bar = $('.bar'), fill = $('.bar i'); Sound.fx.go(); Sound.play();
    let last = 0, late = 0;
    root.addEventListener('pointerdown', e => { try { root.setPointerCapture(e.pointerId); } catch {} });
    root.addEventListener('contextmenu', e => e.preventDefault());
    real = runGame(G, root, S.seed, { fx: (n, ...a) => Sound.fx[n](...a), onDone: finish,
      onScore(v) { me.s = v; num.textContent = v; drawRace(); const t = now(); clearTimeout(late); if (t - last > 400) { last = t; tell(); } else timers.push(late = setTimeout(() => { last = now(); tell(); }, 400)); },
      onStep(t) { const left = Math.max(0, 1 - t / G.dur); fill.style.transform = `scaleX(${left})`; bar.classList.toggle('low', left * G.dur < 4); if (t >= G.dur) finish(); } });
    if (window.TEST) window.G = real.g;
    drawRace(); real.step();
  };
  const clock = setInterval(() => { const t = (performance.now() - t0) / 1000; if (!ready && t >= INTRO) begin(); else if (ready && t >= INTRO + G.dur + .5) finish(); }, 50);
};

// ---------- 입력 ----------
app.addEventListener('submit', e => { e.preventDefault(); const c = location.hash.slice(1).toUpperCase(); PREVIEW ? practice() : enter(okCode(c) ? c : ($('#code')?.value || '').trim().toUpperCase()); });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; Sound.fx.tap();
  if (b.dataset.ch) { me.ch = +b.dataset.ch; me.pickAt = now(); store(LS, 'bsh-ch', me.ch); tell(); return; }
  if (b.dataset.flip) { const p = host && S.players.find(p => p.id === b.dataset.flip); if (p) { p.tm = (p.tm + 1) % S.teams; change({}); } return; }
  if (b.dataset.team) return change({ team: b.dataset.team === '1' });
  if (b.dataset.teams) return change({ teams: +b.dataset.teams });
  if (b.dataset.bots) return change({ fill: false, bots: Math.max(0, Math.min(MAX - 1, S.players.filter(p => p.bot).length + +b.dataset.bots)) });
  if (b.dataset.fill) return change({ fill: !S.fill, bots: 0 });
  if (b.dataset.lv) return change({ lv: +b.dataset.lv });
  if (b.dataset.len) return setLen(+b.dataset.len);
  if (b.dataset.step) return setLen(S.len + +b.dataset.step);
  ({ create, solo: practice, leave, share, start: () => host && ready() && beginMatch(), again: () => beginMatch(), mix: () => host && mixTeams(), turn: () => { me.tn++; tell(); }, lobby: () => { S.players = S.players.filter(p => p.on); S.phase = 'lobby'; syncBots(); setPhase('lobby'); } })[b.dataset.do]?.();
});
addEventListener('hashchange', () => { if (!net && !S) { drawn = ''; render(); } });
const speaker = () => $('#mute').innerHTML = `<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z" fill="#1d2433"/>${Sound.on ? '<path d="M16 8q3 4 0 8M19 5q5 7 0 14" fill="none" stroke="#1d2433" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 9l6 6m0-6l-6 6" stroke="#e8404a" stroke-width="2.500" stroke-linecap="round"/>'}</svg>`;
$('#mute').addEventListener('click', () => { Sound.toggle(); speaker(); });
const flag = () => { $('#lang').textContent = T('English', '한국어'); $('#mute').setAttribute('aria-label', T('소리 켜기/끄기', 'Sound on/off')); };
$('#lang').addEventListener('click', () => { const v = $('#name')?.value, c = $('#code')?.value; switchLang(); flag(); render(); if (v !== undefined && $('#name')) $('#name').value = v; if (c && $('#code')) $('#code').value = c; });
speaker(); flag(); render();
}
