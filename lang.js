// 언어. 폰마다 따로 고르고, 방에는 점수와 이름만 오가므로 한 방에서 섞어 써도 된다.
let lang = 'ko';
try { lang = localStorage.getItem('bsh-lang') || (/^ko\b/i.test(navigator.language) ? 'ko' : 'en'); } catch { lang = /^ko\b/i.test(navigator.language) ? 'ko' : 'en'; }
if (lang !== 'ko') lang = 'en';
const T = (ko, en) => lang === 'ko' ? ko : en;
const applyLang = () => { document.documentElement.lang = lang; document.title = T('야단법석 반상회', 'Rowdy Residents'); };
const switchLang = () => { lang = T('en', 'ko'); try { localStorage.setItem('bsh-lang', lang); } catch {} applyLang(); };
applyLang();
