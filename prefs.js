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
  [['Great Vibes', 'great-vibes', 400, 'normal', '400'], ['Playfair Display', 'playfair-display', 600, 'normal', '500 700'], ['Playfair Display', 'playfair-display', 500, 'italic', '500'], ['Archivo', 'archivo', 700, 'normal', '600 800'], ['Inter', 'inter', 400, 'normal', '400'], ['Inter', 'inter', 600, 'normal', '500 700']].forEach(([n, f, w, st, rw]) => [['latin', LAT], ['latin-ext', EXT]].forEach(([k, r]) => {
    css += `@font-face{font-family:"${n}";src:url(${base}fonts/${f}-${k}-${w}-${st}.woff2) format("woff2");font-weight:${rw};font-style:${st};font-display:swap;unicode-range:${r}}`;
  }));
  css += `
html[data-font] body,html[data-font] body :not(svg):not(svg *){font-family:var(--ff),system-ui,sans-serif!important}
html.zoom body{zoom:var(--fs)}
html.lsp body *{letter-spacing:var(--ls)!important;word-spacing:var(--ws)!important}html.lsp body :is(h1,h2,.big,.big2,.qq2){letter-spacing:0!important}
html.lhs body :is(p,li,label,dd,td,.task,.q,.opt,.mt,blockquote,.story p,.t span,small){line-height:var(--lh)!important}
html.mw body :is(p,li,.task,.q,.story){max-width:var(--mw)}
html.bold body{font-weight:500}html.bold body :is(p,li,span,label,small){font-weight:500}
html.nomo *,html.nomo *::before,html.nomo *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
.pp{display:flex;flex-direction:column;gap:6px}.pp h3{margin:18px 0 4px;font-size:17px}.pp h3:first-child{margin-top:0}
.pp-f{display:flex;flex-direction:column;gap:6px;margin:4px 0 8px}.pp-f>span{font-weight:500}.pp-f small{opacity:.7;font-weight:400}
.pp input:not([type]),.pp select{min-height:44px;padding:8px 14px;border-radius:12px;border:1.5px solid var(--line,#ccc);background:var(--field,#fff);color:inherit;font:inherit}
.pp-seg{display:flex;flex-wrap:wrap;gap:8px}.pp-seg label{position:relative}.pp-seg input{position:absolute;opacity:0}.pp-seg span{display:block;padding:10px 16px;border-radius:12px;border:1.5px solid var(--line,#ccc);cursor:pointer}
.pp-seg input:checked+span{border-color:var(--hot,#a3165f);box-shadow:0 0 0 3px color-mix(in srgb,var(--hot,#a3165f) 25%,transparent);font-weight:600}.pp-seg input:focus-visible+span{outline:2px solid var(--hot,#a3165f)}
.pp-t{display:flex;gap:12px;align-items:flex-start;padding:8px 0;cursor:pointer;position:relative}.pp-t input{position:absolute;opacity:0;width:1px;height:1px}
.pp-sw{flex:none;width:46px;height:28px;border-radius:99px;background:color-mix(in srgb,currentColor 22%,transparent);position:relative;margin-top:2px}
.pp-sw::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
.pp-t input:checked+.pp-sw{background:var(--hot,#a3165f)}.pp-t input:checked+.pp-sw::after{transform:translateX(18px)}.pp-t input:focus-visible+.pp-sw{outline:2px solid var(--hot,#a3165f);outline-offset:2px}
.pp-t small{display:block;opacity:.72;font-size:14px}
.pp details{margin:4px 0;padding:8px 0;border-top:1px dashed var(--line,#ccc);border-bottom:1px dashed var(--line,#ccc)}.pp summary{cursor:pointer;font-weight:600;min-height:36px}
.pp-r{display:flex;flex-direction:column;gap:4px;margin:10px 0}.pp-r span{display:flex;justify-content:space-between}.pp-r output{opacity:.7}.pp-r input{accent-color:var(--hot,#a3165f);width:100%}
.pp-b{min-height:40px;padding:6px 16px;border-radius:99px;border:1.5px solid currentColor;margin-top:6px}.pp-note{opacity:.8;font-size:14px;margin-top:14px}
.say{display:inline-grid;place-items:center;width:34px;height:34px;min-width:34px;border-radius:50%;border:1.5px solid currentColor;opacity:.75;font-size:15px;line-height:1;vertical-align:middle;margin-left:6px;background:transparent;color:inherit;cursor:pointer}
.say:hover,.say.on{opacity:1}.say.on{background:currentColor}.say.on::after{content:"■";color:#fff;font-size:12px}.say.on span{display:none}
`;
  document.head.insertAdjacentHTML('beforeend', '<style id="prefsCss">' + css + '</style>');

  const DEF = { font: '', fs: 1, lh: 0, ls: 0, ws: 0, mw: 0, bold: false, look: 'klid', theme: 'papir', bg: '', hc: false, cb: false, calm: false,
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
    h.dataset.look = s.look === 'ozdobny' ? 'ozdobny' : 'klid';
    const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = h.dataset.look === 'klid' ? '#ffffff' : '#fbeff4';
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


  /* panel nastavení pro plánovač (portál má vlastní, podrobnější) */
  let PEND = { set: {}, me: null }, syncT = 0;
  function update(sp, mp) {
    const s = read(); s.set = Object.assign({}, s.set || {}, sp || {});
    Object.keys(s.set).forEach(k => s.set[k] === undefined && delete s.set[k]);
    if (mp) s.me = Object.assign({}, s.me || {}, mp);
    try { localStorage.setItem('studium', JSON.stringify(s)); } catch (e) {}
    apply();
    Object.assign(PEND.set, sp || {}); if (mp) PEND.me = Object.assign(PEND.me || {}, mp);
    clearTimeout(syncT); syncT = setTimeout(() => { const p = PEND; PEND = { set: {}, me: null }; window.Prefs.onSync && window.Prefs.onSync(p); }, 900);
  }
  const E = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TG = (k, t, d, on) => `<label class="pp-t"><input type="checkbox" data-pp="${k}" ${on ? 'checked' : ''}><span class="pp-sw" aria-hidden="true"></span><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></label>`;
  const FM = { fs: v => Math.round(v * 100) + ' %', lh: v => +v ? String(v).replace('.', ',') : 'výchozí', ls: v => +v ? String(v).replace('.', ',') + ' em' : 'výchozí', ws: v => +v ? String(v).replace('.', ',') + ' em' : 'výchozí', mw: v => +v ? v + ' znaků' : 'bez omezení' };
  const RG = (k, t, a, b, st, v) => `<label class="pp-r"><span>${t} <output data-o="${k}">${FM[k](v)}</output></span><input type="range" data-pp="${k}" min="${a}" max="${b}" step="${st}" value="${v}"></label>`;
  function panel(el, portalUrl) {
    const S = set(), m = me() || {}, dys = S.font === DYS.font && +S.ls > 0;
    el.innerHTML = `<div class="pp">
      <h3>👤 Profil</h3>
      <label class="pp-f"><span>Jméno</span><input data-me="name" value="${E(m.name)}"></label>
      <label class="pp-f"><span>Jak ti mám říkat? <small>(oslovení)</small></span><input data-me="call" value="${E(m.call)}"></label>
      <div class="pp-f"><span>Jak o tobě mám psát?</span><div class="pp-seg">${[['f', 'Žena'], ['m', 'Muž'], ['n', 'Nechci uvádět']].map(([v, t]) => `<label><input type="radio" name="ppg" data-me="g" value="${v}" ${(m.g || 'f') === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></div>
      <h3>🔤 Čtení a písmo</h3>
      ${TG('dys', 'Písmo pro dyslexii', 'Jedním klepnutím: písmo Lexend, větší mezery a řádkování, kratší řádky', dys)}
      <details ${S.font || +S.fs !== 1 || +S.lh ? 'open' : ''}><summary>Pokročilé nastavení</summary>
       <label class="pp-f"><span>Písmo</span><select data-pp="font">${Object.entries(FONTS).map(([k, v]) => `<option value="${k}" ${S.font === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
       ${RG('fs', 'Velikost písma', .9, 1.5, .05, S.fs)}${RG('lh', 'Řádkování', 0, 2.4, .1, S.lh)}${RG('ls', 'Mezery mezi písmeny', 0, .15, .01, S.ls)}${RG('ws', 'Mezery mezi slovy', 0, .4, .02, S.ws)}${RG('mw', 'Délka řádku', 0, 90, 5, S.mw)}
       ${TG('bold', 'Silnější písmo', '', S.bold)}
       <button type="button" class="pp-b" data-ppreset="1">Vrátit čtení na výchozí</button>
      </details>
      <h3>🎨 Zobrazení</h3>
      <label class="pp-f"><span>Vzhled</span><select data-pp="look"><option value="klid" ${S.look !== 'ozdobny' ? 'selected' : ''}>Klidný (bílá a modrá)</option><option value="ozdobny" ${S.look === 'ozdobny' ? 'selected' : ''}>Ozdobný (růžová a složky se vzory)</option></select></label>
      ${TG('hc', 'Vysoký kontrast', 'Výrazné okraje a tmavší text', S.hc)}
      ${TG('cb', 'Jiné barvy pro správně a špatně', 'Modrá a oranžová místo zelené a červené, vždy i se značkou ✓ ✗', S.cb)}
      ${TG('calm', 'Klidný režim', 'Bez animací a odpočtů, tlumené barvy', S.calm)}
      ${TG('motion', 'Pohyb a animace', 'Vypni, pokud tě pohyb na obrazovce ruší', S.motion)}
      ${portalUrl ? `<p class="pp-note">Další nastavení (barevná paleta portálu, zvuky, pauzy, hlášky, předčítání) najdeš ve <a href="${portalUrl}">studijním portálu → Nastavení</a>.</p>` : ''}
    </div>`;
    el.querySelectorAll('[data-me]').forEach(i => i.onchange = () => update(null, { [i.dataset.me]: i.value.trim() }));
    el.querySelectorAll('[data-pp]').forEach(i => i.addEventListener(i.type === 'range' ? 'input' : 'change', () => {
      const k = i.dataset.pp, v = i.type === 'checkbox' ? i.checked : i.type === 'range' ? +i.value : i.value;
      if (k === 'dys') { update(v ? DYS : { font: undefined, ls: undefined, ws: undefined, lh: undefined, mw: undefined, bg: undefined }); panel(el, portalUrl); return; }
      update({ [k]: v });
      if (i.type === 'range') { const o = el.querySelector(`[data-o="${k}"]`); if (o) o.textContent = FM[k](v); } else if (k === 'font') panel(el, portalUrl);
    }));
    el.querySelector('[data-ppreset]').onclick = () => { update({ font: undefined, fs: undefined, lh: undefined, ls: undefined, ws: undefined, mw: undefined, bold: undefined, bg: undefined }); panel(el, portalUrl); };
  }
  window.Prefs = { DEF, DYS, FONTS, set, me, apply, g, call, say, stopSay, sayBtn, update, panel, onSync: null, use: f => { SRC = f; } };
  apply();
  addEventListener('storage', e => { if (e.key === 'studium') apply(); });
})();
