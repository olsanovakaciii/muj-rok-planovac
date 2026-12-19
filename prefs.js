// Sdílené osobní nastavení pro plánovač i studijní portál: profil (jméno, oslovení, rod),
// písmo pro dyslexii a pokročilé úpravy čtení, kontrast, jiné barvy pro správně/špatně, pohyb, předčítání.
// Data leží ve stavu portálu (localStorage 'studium' → me, set), synchronizují se s ním.
(() => {
  const base = document.currentScript.src.replace(/prefs\.js.*$/, '');
  const ff = (n, f, w, r) => `@font-face{font-family:"${n}";src:url(${base}fonts/${f}-${w}-normal.woff2) format("woff2");font-weight:${w};font-display:swap${r ? ';unicode-range:' + r : ''}}`;
  const LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
  const EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
  let css = '';
  [400, 700].forEach(w => {
    css += ff('OpenDyslexic', 'opendyslexic-latin', w);
    css += ff('Lexend', 'lexend-latin', w, LAT) + ff('Lexend', 'lexend-latin-ext', w, EXT);
    css += ff('Atkinson Hyperlegible', 'atkinson-hyperlegible-latin', w, LAT) + ff('Atkinson Hyperlegible', 'atkinson-hyperlegible-latin-ext', w, EXT);
  });
  css += `
html[data-font] body,html[data-font] body :not(svg):not(svg *){font-family:var(--ff),system-ui,sans-serif!important}
html.zoom body{zoom:var(--fs)}
html.lsp body *{letter-spacing:var(--ls)!important;word-spacing:var(--ws)!important}html.lsp body :is(h1,h2,.big,.big2,.qq2){letter-spacing:0!important}
html.lhs body :is(p,li,label,dd,td,.task,.q,.opt,.mt,blockquote,.story p,.t span,small){line-height:var(--lh)!important}
html.mw body :is(p,li,.task,.q,.story){max-width:var(--mw)}
html.bold body{font-weight:500}html.bold body :is(p,li,span,label,small){font-weight:500}
html.nomo *,html.nomo *::before,html.nomo *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
.say{display:inline-grid;place-items:center;width:34px;height:34px;min-width:34px;border-radius:50%;border:1.5px solid currentColor;opacity:.75;font-size:15px;line-height:1;vertical-align:middle;margin-left:6px;background:transparent;color:inherit;cursor:pointer}
.say:hover,.say.on{opacity:1}.say.on{background:currentColor}.say.on::after{content:"■";color:#fff;font-size:12px}.say.on span{display:none}
`;
  document.head.insertAdjacentHTML('beforeend', '<style id="prefsCss">' + css + '</style>');

  const DEF = { font: '', fs: 1, lh: 0, ls: 0, ws: 0, mw: 0, bold: false, theme: 'papir', bg: '', hc: false, cb: false, calm: false,
    motion: true, sound: true, vib: true, jokes: true, rate: 1, voice: '', brk: 25, hyper: 90, two: true, buddy: true, noise: '', vol: 0.4,
    rew: ['Čaj nebo kakao v klidu', 'Jedna epizoda seriálu', 'Procházka venku', 'Oblíbená písnička nahlas', '15 minut jen pro sebe'] };
  const DYS = { font: 'lex', ls: 0.02, ws: 0.08, lh: 1.7, mw: 68, bg: 'krem' };
  const FONTS = { '': 'Výchozí (Outfit)', od: 'OpenDyslexic', lex: 'Lexend', atk: 'Atkinson Hyperlegible' };
  const FF = { od: 'OpenDyslexic', lex: 'Lexend', atk: '"Atkinson Hyperlegible"' };

  function read() { try { return JSON.parse(localStorage.getItem('studium') || '{}'); } catch (e) { return {}; } }
  let SRC = null; // portál si sem dá funkci, která vrací svůj živý stav
  const st = () => (SRC ? SRC() : read());
  const set = () => Object.assign({}, DEF, st().set || {});
  const me = () => st().me || null;

  function apply(s) {
    s = s || set();
    const h = document.documentElement, c = h.classList;
    if (s.font && FF[s.font]) { h.dataset.font = s.font; h.style.setProperty('--ff', FF[s.font]); } else delete h.dataset.font;
    c.toggle('zoom', +s.fs !== 1); h.style.setProperty('--fs', s.fs);
    c.toggle('lsp', !!(+s.ls || +s.ws)); h.style.setProperty('--ls', (+s.ls || 0) + 'em'); h.style.setProperty('--ws', (+s.ws || 0) + 'em');
    c.toggle('lhs', !!+s.lh); h.style.setProperty('--lh', s.lh || 1.55);
    c.toggle('mw', !!+s.mw); h.style.setProperty('--mw', (+s.mw || 0) + 'ch');
    c.toggle('bold', !!s.bold); c.toggle('hc', !!s.hc); c.toggle('cb', !!s.cb); c.toggle('calm', !!s.calm);
    c.toggle('nomo', !s.motion || !!s.calm);
    h.dataset.theme = s.hc ? 'hc' : (s.theme || 'papir');
    if (s.bg) h.dataset.bg = s.bg; else delete h.dataset.bg;
  }

  /* rod: g('ženský', 'mužský', 'neutrální') */
  function g(f, m, n) { const x = (me() || {}).g; return x === 'm' ? m : x === 'n' ? (n ?? f + '/' + m) : f; }
  const call = () => { const m = me() || {}; return m.call || m.name || ''; };

  /* předčítání */
  let SAY = null;
  function say(text, btn, onEnd) {
    const ss = window.speechSynthesis;
    if (SAY) { const was = SAY.btn; stopSay(); if (btn && was === btn) return; }
    if (!ss) { alert('Tento prohlížeč neumí předčítat.'); return; }
    const S = set(), u = new SpeechSynthesisUtterance(String(text).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    u.lang = 'cs-CZ'; u.rate = +S.rate || 1;
    const vs = ss.getVoices(), v = vs.find(x => x.name === S.voice) || vs.find(x => /^cs/i.test(x.lang)); if (v) u.voice = v;
    SAY = { btn }; if (btn) btn.classList.add('on');
    u.onend = u.onerror = () => { if (SAY && SAY.btn === btn) { btn && btn.classList.remove('on'); SAY = null; onEnd && onEnd(); } };
    ss.cancel(); ss.speak(u);
  }
  function stopSay() { if (SAY && SAY.btn) SAY.btn.classList.remove('on'); SAY = null; try { speechSynthesis.cancel(); } catch (e) {} }
  const sayBtn = (lbl) => `<button type="button" class="say" aria-label="${lbl || 'Přečíst nahlas'}" title="${lbl || 'Přečíst nahlas'}"><span aria-hidden="true">🔊</span></button>`;
  // tlačítko .say přečte nejbližší blok s atributem data-read (bez textu tlačítek)
  document.addEventListener('click', e => {
    const b = e.target.closest('.say'); if (!b) return; e.preventDefault();
    const box = b.dataset.text ? null : (b.closest('[data-read]') || b.parentElement);
    let t = b.dataset.text;
    if (!t && box) { const c = box.cloneNode(true); c.querySelectorAll('button,.say,[data-noread]').forEach(x => x.remove()); t = c.innerText || c.textContent; }
    say(t, b);
  });
  addEventListener('hashchange', stopSay);

  window.Prefs = { DEF, DYS, FONTS, set, me, apply, g, call, say, stopSay, sayBtn, use: f => { SRC = f; } };
  apply();
  addEventListener('storage', e => { if (e.key === 'studium') apply(); });
})();
