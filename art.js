// 입주민 캐릭터 8명과 공용 그림. 모두 이 게임을 위해 새로 그린 SVG.
const NAMES = () => T(['두부', '고무장갑', '선풍기', '밥솥', '화분', '슬리퍼', '주전자', '휴지'], ['Tofu', 'Rubber glove', 'Fan', 'Rice cooker', 'Plant pot', 'Slipper', 'Kettle', 'Toilet roll']);
const TINT = ['#fff6df', '#ff6f91', '#58b7e8', '#ff5a3c', '#e08a4b', '#7d6be0', '#ffc928', '#ffffff'];
const INK = '#1d2433';

const face = (x, y, mood) => {
  const eye = mood === 'win' ? `<path d="M${x - 15} ${y}q5-8 10 0M${x + 5} ${y}q5-8 10 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`
    : mood === 'lose' ? `<path d="M${x - 15} ${y - 4}l9 7m0-7l-9 7M${x + 6} ${y - 4}l9 7m0-7l-9 7" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
    : `<circle cx="${x - 10}" cy="${y}" r="4.6" fill="${INK}"/><circle cx="${x + 10}" cy="${y}" r="4.6" fill="${INK}"/><circle cx="${x - 8.5}" cy="${y - 1.7}" r="1.5" fill="#fff"/><circle cx="${x + 11.5}" cy="${y - 1.7}" r="1.5" fill="#fff"/>`;
  const mouth = mood === 'win' ? `<path d="M${x - 8} ${y + 7}h16q-1 11-8 11t-8-11z" fill="#a3203a"/>`
    : mood === 'lose' ? `<path d="M${x - 7} ${y + 14}q7-8 14 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M${x - 5} ${y + 9}q5 5 10 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  return `${eye}${mouth}<ellipse cx="${x - 18}" cy="${y + 8}" rx="4.5" ry="3" fill="#ff7d7d" opacity=".55"/><ellipse cx="${x + 18}" cy="${y + 8}" rx="4.5" ry="3" fill="#ff7d7d" opacity=".55"/>`;
};
const legs = (a, b, y) => `<path d="M${a} ${y}v${91 - y}q0 4-7 4M${b} ${y}v${91 - y}q0 4 7 4" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const S3 = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;

const BODY = [
  m => legs(38, 62, 78) + `<path d="M18 34l10-10h60l-8 10z" fill="#fff" ${S3}/><path d="M80 34l8-10v44l-8 12z" fill="#e6d3a8" ${S3}/><rect x="18" y="34" width="62" height="46" rx="3" fill="#fff6df" ${S3}/>` + face(49, 53, m),
  m => legs(42, 60, 80) + `<path d="M30 82V52L20 40q-5-8 2-11 5-2 10 5l3 4V14q0-6 5.500-6t5.500 6v14V9q0-6 5.500-6T57 9v19V13q0-6 5.500-6T68 13v18-9q0-5 5-5t5 5v32l-6 14v14z" fill="#ff6f91" ${S3}/><path d="M27 74h48v10H27z" fill="#ffd0dc" ${S3}/>` + face(52, 50, m),
  m => legs(42, 58, 82) + `<path d="M45 66h10v14H45z" fill="#dfe8ee" ${S3}/><rect x="28" y="78" width="44" height="9" rx="4" fill="#dfe8ee" ${S3}/><circle cx="50" cy="38" r="33" fill="#e9f8ff" ${S3}/><g fill="#58b7e8"><path d="M50 38q-20-8-14-26 16-2 14 26zM50 38q20-8 26 8-9 15-26-8zM50 38q-2 20-20 18-6-15 20-18z"/></g><circle cx="50" cy="38" r="24" fill="#bfe8fb" ${S3}/>` + face(50, 35, m),
  m => legs(38, 62, 80) + `<path d="M40 16q10-10 20 0" fill="none" ${S3}/><path d="M16 40q4-24 34-24t34 24z" fill="#ff8a70" ${S3}/><path d="M14 40h72v26q0 16-16 16H30q-16 0-16-16z" fill="#ff5a3c" ${S3}/><rect x="28" y="44" width="44" height="32" rx="12" fill="#ffe9df"/>` + face(50, 55, m),
  m => legs(40, 60, 80) + `<path d="M50 40V16" ${S3}/><path d="M50 26Q28 28 24 8q22-2 26 18zM50 20Q56 2 78 6 74 26 50 26z" fill="#2fae66" ${S3}/><path d="M24 46h52l-7 36H31z" fill="#e08a4b" ${S3}/><path d="M19 38h62v12H19z" fill="#f2a266" ${S3}/>` + face(50, 61, m),
  m => legs(40, 60, 78) + `<path d="M22 52Q20 14 50 12t28 40q-2 32-28 32T22 52z" fill="#b8adff" ${S3}/><path d="M18 58q2-28 32-28t32 28q-14 9-32 9t-32-9z" fill="#7d6be0" ${S3}/><path d="M28 72q22 8 44 0" stroke="#7d6be0" stroke-width="3" fill="none"/>` + face(50, 46, m),
  m => legs(38, 60, 80) + `<path d="M26 30q24-34 48 0" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="50" cy="24" r="5" fill="${INK}"/><path d="M76 50l16-14 5 6-16 24z" fill="#ffc928" ${S3}/><path d="M18 78Q14 32 50 30t32 48q-32 9-64 0z" fill="#ffc928" ${S3}/><path d="M26 62q0-18 10-24" stroke="#fff0a8" stroke-width="4" fill="none" stroke-linecap="round"/>` + face(50, 56, m),
  m => legs(38, 60, 80) + `<path d="M74 28h12v50l-6-5-6 6z" fill="#eef1f6" ${S3}/><path d="M22 26v52q28 12 54 0V26z" fill="#fff" ${S3}/><ellipse cx="49" cy="26" rx="27" ry="12" fill="#f3f5f9" ${S3}/><ellipse cx="49" cy="26" rx="10" ry="4.500" fill="#b98a5e" ${S3}/>` + face(49, 54, m)
];
const who = (ch, mood = 'ok') => BODY[ch](mood);
const whoSvg = (ch, mood) => `<svg viewBox="0 0 100 100" aria-hidden="true">${who(ch, mood)}</svg>`;

// 첫 화면 옥상
const ROOF = `<svg class="roof" viewBox="0 0 400 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b5e"/><stop offset="1" stop-color="#ffc27a"/></linearGradient></defs>
<rect x="-300" width="1000" height="380" fill="url(#sky)"/><circle cx="318" cy="150" r="44" fill="#fff1b8"/>
<g fill="#ef7d62"><path d="M-300 230h340v-70h60v90h40v-60h70v50h60v-90h64v70h366v160h-1000z"/></g>
<g fill="#ffe08a"><path d="M52 176h10v12H52zM76 176h10v12H76zM52 202h10v12H52zM154 206h10v10h-10zM182 206h10v10h-10zM284 168h10v12h-10zM310 168h10v12h-10zM310 194h10v12h-10z"/></g>
<path d="M-300 268h1000v112h-1000z" fill="#12835a"/><path d="M-300 268h1000v14h-1000z" fill="#0b6444"/><path d="M-300 254h1000v15h-1000z" fill="#e9ded0" ${S3}/>
<path d="M24 268V160M376 268V152" stroke="${INK}" stroke-width="6"/><path d="M24 168Q200 206 376 160" fill="none" stroke="${INK}" stroke-width="2.500"/>
<g ${S3}><path d="M64 175l46 8-3 44-46-8z" fill="#fff"/><path d="M124 184l22 2 3 12 5-1 2-11 20 1-3 46-18 0-2-20-6 20-21-2z" fill="#4a7bd9"/><path d="M196 188h50v34q-25 9-50 0z" fill="#ffd23f"/><path d="M266 184l40-6 10 14-11 6 2 22-34 4-2-23-11-2z" fill="#ff8fab"/></g>
<g><path d="M330 268v-20M372 268v-20" stroke="${INK}" stroke-width="5"/><path d="M322 214h60v36h-60z" fill="#ffd23f" ${S3}/><path d="M318 214q34-22 68 0z" fill="#ffb800" ${S3}/></g>
<g transform="translate(2 268) scale(.86)" class="hop a">${who(3)}</g><g transform="translate(76 284) scale(.9)" class="hop b">${who(1, 'win')}</g><g transform="translate(158 270) scale(1)" class="hop c">${who(0)}</g><g transform="translate(246 286) scale(.88)" class="hop a">${who(2, 'win')}</g><g transform="translate(316 272) scale(.86)" class="hop b">${who(4)}</g>
</svg>`;
