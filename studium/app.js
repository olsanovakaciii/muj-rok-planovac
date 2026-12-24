// Studijní portál – logika. Stav P se ukládá do localStorage 'studium' a do Supabase (tabulka studium).
// Do P.sum se zapisuje souhrn (zkoušky, dnešní plán, plán na 3 týdny, série), který čte plánovač.
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [a, b, c] = s.slice(0, 10).split('-').map(Number); return new Date(a, b - 1, c); };
const addD = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const between = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const T = () => ymd(new Date());
const uid = () => Math.random().toString(36).slice(2, 9);
const dny = n => n === 1 ? 'den' : n >= 2 && n <= 4 ? 'dny' : 'dní';
const ukol = n => n === 1 ? 'úkol' : n >= 2 && n <= 4 ? 'úkoly' : 'úkolů';
const fmtD = s => parse(s).toLocaleDateString('cs-CZ', { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' });
const hm = d => d.getHours() + ':' + pad(d.getMinutes());
const pick = a => a[Math.floor(Math.random() * a.length)];
const g = (f, m, n) => Prefs.g(f, m, n);
const say = l => Prefs.sayBtn(l);

/* ---------- stav ---------- */
const FRESH = () => ({ done: {}, exam: {}, own: [], cards: {}, checks: {}, open: {}, passed: {}, me: null, set: {}, stamps: {}, badges: {}, quotes: [], stat: {}, en: {}, low: {}, park: [], next: null, ms: {}, dayDone: {} });
let P = FRESH();
try { const l = localStorage.getItem('studium'); if (l) P = Object.assign(P, JSON.parse(l)); } catch (e) {}
Prefs.use(() => P);
const SET = () => Object.assign({}, Prefs.DEF, P.set || {});
const ST = () => P.stat || (P.stat = {});
const inc = (k, n = 1) => { ST()[k] = (ST()[k] || 0) + n; };
function save() {
  P.sum = summary();
  Cloud.save();
  try { localStorage.setItem('studium', JSON.stringify(P)); } catch (e) {}
}

/* ---------- předměty ---------- */
const BUILT = [window.SUBJ_TP, window.SUBJ_UDS, window.SUBJ_UVP, window.SUBJ_OSP, window.SUBJ_LE, window.SUBJ_RP, window.SUBJ_MUDN].filter(Boolean);
const COL = { rp: 'var(--rp)', mudn: 'var(--mudn)', tp: 'var(--tp)', uvp: 'var(--uvp)', osp: 'var(--osp)', le: 'var(--le)', uds: 'var(--uds)' };
function subjects() {
  return [...BUILT.map(s => ({ ...s, exam: P.exam[s.id] || s.exam, built: !!(s.chapters && s.chapters.length) })),
          ...P.own.map(o => ({ ...o, chapters: [], built: false }))];
}
const subj = id => subjects().find(s => s.id === id);
const col = s => COL[s.id] || 'var(--own)';
const isOwn = s => P.own.some(o => o.id === s.id);
const passed = s => (P.passed || (P.passed = {}))[s.id];
const rank = s => passed(s) ? 2 : s.exam && between(T(), s.exam) < 0 ? 1 : 0;
const sorted = () => [...subjects()].sort((a, b) => rank(a) - rank(b) || (a.exam || '9').localeCompare(b.exam || '9'));
/* plán jen pro předměty s nahraným materiálem: u výtahů podle sylabu (ai) čekáme na podklady */
const planned = s => s.built && !s.ai;
function items(s) {
  const m = {};
  (s.chapters || []).forEach(c => c.items.forEach(i => m[i.id] = { ...i, ch: c }));
  Object.entries(s.extra || {}).forEach(([k, v]) => m[k] = { id: k, ...v });
  (s.exams || []).forEach(x => m[x.id] = { id: x.id, k: 'x', min: x.min || s.examMin || 15, p: x.src, ...x });
  return m;
}
function order(s) {
  const o = s.planOrder ? [...s.planOrder] : s.fixedPlan ? [...new Set(Object.values(s.fixedPlan).flat())] : (s.chapters || []).flatMap(c => c.items.map(i => i.id));
  const last = s.lastDay || ['rano'];
  return o.filter(id => !last.includes(id));
}
const key = (s, id) => s.id + ':' + id;
const isDone = (s, id) => !!P.done[key(s, id)];
function nextIn(s, id) {
  const o = (s.chapters || []).flatMap(c => c.items.map(i => i.id)), i = o.indexOf(id);
  return [...o.slice(i + 1), ...o.slice(0, i)].find(x => !isDone(s, x));
}

/* Plán: zbylé úkoly se rozpočítají rovnoměrně do dnů před zkouškou. Den zkoušky = ranní opakování.
   „Dnes mám málo sil“: dnes jen 2 úkoly, zbytek se rozloží do dalších dnů. */
function plan(s) {
  if (!s.exam || !planned(s)) return { days: {}, left: 0, all: 0 };
  const t = T();
  if (passed(s)) { const o = order(s); return { days: {}, left: o.filter(id => !isDone(s, id)).length, all: o.length, past: true }; }
  const ex = s.exam.slice(0, 10), d = between(t, ex), M = items(s);
  const ord = order(s).filter(id => M[id]);
  const doneToday = ord.filter(id => P.done[key(s, id)] === t);
  const rest = ord.filter(id => !isDone(s, id));
  const days = {};
  if (d < 0) return { days, left: rest.length, all: ord.length, past: true };
  if (d === 0) { days[t] = [...doneToday, ...(s.lastDay || ['rano']).filter(id => M[id])]; return { days, left: rest.length, all: ord.length }; }
  let n = Math.ceil((rest.length + doneToday.length) / d);
  if (P.low[t] && d > 1) n = Math.min(n, doneToday.length + 2);
  days[t] = [...doneToday, ...rest.slice(0, Math.max(0, n - doneToday.length))];
  let i = Math.max(0, n - doneToday.length);
  const per = Math.ceil((rest.length - i) / Math.max(1, d - 1));
  for (let k = 1; k < d; k++) { days[addD(t, k)] = rest.slice(i, i + per); i += per; }
  days[ex] = (s.lastDay || ['rano']).filter(id => M[id]);
  return { days, left: rest.length, all: ord.length };
}
function todayList() {
  const t = T(), out = [];
  subjects().filter(planned).sort((a, b) => (a.exam || '').localeCompare(b.exam || '')).forEach(s => {
    const M = items(s); (plan(s).days[t] || []).forEach(id => M[id] && out.push({ s, it: M[id] }));
  });
  return out;
}
let HM = false;
/* první nehotová část předmětu s nejbližší zkouškou (jen návrh, ne plán) */
function nextBit() {
  const s = sorted().find(x => x.exam && !passed(x) && x.built && between(T(), x.exam) >= 0); if (!s) return null;
  for (const c of s.chapters) for (const it of c.items) if (!isDone(s, it.id)) return { s, it };
  return null;
}
const leftToday = () => todayList().filter(x => !isDone(x.s, x.it.id));
function progress(s) {
  const o = (s.chapters || []).flatMap(c => c.items.map(i => i.id));
  return { d: o.filter(id => isDone(s, id)).length, n: o.length };
}
function streak() {
  const d = P.stamps || {}; let n = 0, t = T();
  if (!d[t]) t = addD(t, -1);
  while (d[t]) { n++; t = addD(t, -1); }
  return n;
}
function summary() {
  const t = T(), exams = [], pl = {}, today = [];
  subjects().forEach(s => {
    if (s.exam && !passed(s)) exams.push({ id: s.id, n: s.name, d: s.exam, kind: s.kind || 'zkouška', room: s.room || '' });
    if (!planned(s)) return;
    const M = items(s), p = plan(s);
    Object.entries(p.days).forEach(([d, ids]) => {
      if (between(t, d) > 21) return;
      const left = ids.filter(id => !isDone(s, id) || d === t);
      const x = pl[d] || (pl[d] = { n: 0, min: 0 });
      x.n += left.length; x.min += left.reduce((a, id) => a + (M[id]?.min || 0), 0);
    });
  });
  todayList().forEach(({ s, it }) => today.push({ t: it.t, s: s.short || s.name, min: it.min || 0, done: isDone(s, it.id), h: '#studium/u/' + s.id + '/' + encodeURIComponent(it.id) }));
  const nb = nextBit(), nx = nb && { t: nb.it.t, s: nb.s.short || nb.s.name, min: nb.it.min || 10, h: '#studium/u/' + nb.s.id + '/' + encodeURIComponent(nb.it.id) };
  return { exams, nx, plan: pl, today, streak: streak(), stamp: (P.stamps || {})[t] || 0, en: (P.en || {})[t] ?? null, low: !!(P.low || {})[t], at: Date.now() };
}

/* ---------- zvuky: jemný tón a šum na soustředění (Web Audio, funguje offline) ---------- */
let AC = null;
const ac = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
function chime(n = 1) {
  if (!SET().sound) return;
  try { const c = ac(); for (let k = 0; k < n; k++) { const o = c.createOscillator(), v = c.createGain(), t0 = c.currentTime + k * .35; o.type = 'sine'; o.frequency.value = 660 + k * 220; v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(.12, t0 + .03); v.gain.exponentialRampToValueAtTime(.0001, t0 + 1.1); o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + 1.2); } } catch (e) {}
}
const vib = ms => { if (SET().vib) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
const NOISES = { '': 'Ticho', brown: 'Hnědý šum', rain: 'Déšť', cafe: 'Kavárna' };
const NZ = { kind: '', nodes: [], iv: 0 };
function noise(kind) {
  NZ.nodes.forEach(n => { try { n.stop ? n.stop() : n.disconnect(); } catch (e) {} }); NZ.nodes = []; clearInterval(NZ.iv); NZ.kind = kind || '';
  if (!kind) return;
  const c = ac(); c.resume && c.resume();
  const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  let last = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'rain') { b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * .1848) * .16; }
    else { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
  }
  const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
  const gain = c.createGain(); gain.gain.value = (+SET().vol || .4) * (kind === 'rain' ? .7 : .9);
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'rain' ? 5000 : kind === 'cafe' ? 900 : 1200;
  src.connect(f).connect(gain).connect(c.destination); src.start(); NZ.nodes.push(src, gain);
  if (kind === 'rain') NZ.iv = setInterval(() => { if (Math.random() < .5) blip(2500 + Math.random() * 2500, .015, .05); }, 120);
  if (kind === 'cafe') {
    const m = c.createBufferSource(); m.buffer = buf; m.loop = true; m.playbackRate.value = .7;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 450; bp.Q.value = 1.2;
    const mg = c.createGain(); mg.gain.value = (+SET().vol || .4) * .5;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .25; lg.gain.value = (+SET().vol || .4) * .25; lfo.connect(lg).connect(mg.gain); lfo.start();
    m.connect(bp).connect(mg).connect(c.destination); m.start(); NZ.nodes.push(m, lfo, mg);
    NZ.iv = setInterval(() => { if (Math.random() < .12) blip(1800 + Math.random() * 1600, .03, .5); }, 700);
  }
}
function blip(fr, vol, dur) {
  try { const c = ac(), o = c.createOscillator(), v = c.createGain(), t0 = c.currentTime; o.frequency.value = fr; v.gain.setValueAtTime(vol * (+SET().vol || .4) * 2, t0); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + dur + .05); } catch (e) {}
}
const noiseSel = id => `<label class="mute">🎧 Zvuk <select class="f sm" id="${id}">${Object.entries(NOISES).map(([k, v]) => `<option value="${k}" ${NZ.kind === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;

/* ---------- časovač: ubývající kruh, upozornění 2 minuty před koncem, pauzy, pojistka proti hyperfokusu ---------- */
let TM = null, SESS = null;
const PAUSE_IDEAS = ['Pusť si jednu oblíbenou písničku a klidně si zatancuj.', 'Protáhni se: ruce nahoru, ramena dolů, pár kroužků hlavou.', 'Podívej se chvíli z okna do dálky. Oči si odpočinou.', 'Napij se vody.', 'Zavři oči a minutu jen pomalu dýchej.', 'Projdi se po bytě, klidně jen tam a zpátky.', 'Otevři okno a nadýchej se čerstvého vzduchu.', 'Zalij kytku nebo uklid jednu malou věc ze stolu.'];
function timerStart(min, label, kind = 'work', ctx) {
  TM = { end: Date.now() + min * 60e3, total: min * 60e3, label, kind, paused: 0, warned: false, ctx };
  const now = Date.now();
  if (kind === 'pause') { if (SESS) { SESS.lastBreak = now + min * 60e3; SESS.bAsk = 0; if (min >= 10) { SESS.start = now + min * 60e3; SESS.hAsk = 0; } } inc('breaks'); save(); }
  else { if (!SESS) SESS = { start: now, lastBreak: now, act: now }; SESS.act = now; }
  timerDraw();
}
const tmLeft = () => TM ? (TM.paused || Math.max(0, TM.end - Date.now())) : 0;
const mmss = ms => { const s = Math.ceil(ms / 1000); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
function ring(size) {
  const f = TM ? tmLeft() / TM.total : 1, r = 44, C = 2 * Math.PI * r;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="ring" aria-hidden="true"><circle cx="50" cy="50" r="${r}" class="rb"/><circle cx="50" cy="50" r="${r}" class="rf ${TM && TM.kind === 'pause' ? 'pz' : ''}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}" transform="rotate(-90 50 50)"/></svg>`;
}
function timerDraw() {
  const el = $('timer'), big = $('bigT');
  if (big) big.innerHTML = TM ? `${ring(220)}<div class="bt"><b>${mmss(tmLeft())}</b><small>${esc(TM.label)}</small></div>` : `${ring(220)}<div class="bt"><b>–:–</b><small>vyber délku</small></div>`;
  if (big && $('fP')) $('fP').textContent = TM && !TM.paused ? '❚❚ Pozastavit' : '▶ Pokračovat';
  if (!TM || document.documentElement.classList.contains('focusing')) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `${ring(54)}<div><b>${mmss(tmLeft())}</b><small>${esc(TM.label)}${tmLeft() <= 120e3 && TM.total > 240e3 ? ' · ještě chvilka' : ''}</small></div>
   <button id="tmP" aria-label="${TM.paused ? 'Pokračovat' : 'Pozastavit'}">${TM.paused ? '▶' : '❚❚'}</button><button id="tmK" aria-label="Napadlo mě – zapsat myšlenku">💭</button><button id="tmX" aria-label="Zavřít časovač">✕</button>`;
  $('tmP').onclick = tmToggle; $('tmK').onclick = park; $('tmX').onclick = () => { TM = null; timerDraw(); };
}
function tmToggle() { if (!TM) return; if (TM.paused) { TM.end = Date.now() + TM.paused; TM.paused = 0; } else TM.paused = Math.max(1, TM.end - Date.now()); timerDraw(); }
setInterval(() => {
  if (TM && !TM.paused) {
    const l = tmLeft();
    if (SESS && TM.kind !== 'pause') SESS.act = Date.now();
    if (l <= 120e3 && !TM.warned && TM.total > 240e3) { TM.warned = true; chime(1); vib(150); toast(TM.kind === 'pause' ? 'Ještě 2 minuty pauzy.' : 'Ještě 2 minuty. Pak bude pauza.'); }
    if (l <= 0) timerEnd();
    timerDraw();
  }
  sessCheck();
}, 1000);
function timerEnd() {
  const t = TM; TM = null; timerDraw(); chime(2); vib([200, 100, 200]);
  if (t.kind === 'pause') return modal(`<h2>Pauza skončila</h2><p>Jdeme na další kousek? Klidně pomalu.</p><div class="row"><button class="abtn" data-x="1">Jdu dál</button></div>`);
  if (t.kind === 'two') {
    inc('two'); stamp(1); save(); const nb = checkBadges();
    return modal(`<h2>Dvě minuty hotové 🎉</h2><p>Začít bylo to nejtěžší a to máš za sebou. Chceš pokračovat?</p>${badgeHtml(nb)}
      <div class="row"><button class="abtn" id="m10">Ještě 10 minut</button><button class="abtn ghost" data-x="1">Pro teď stačí – i tohle se počítá</button></div>`, () => { $('m10').onclick = () => { closeModal(); timerStart(10, t.label, 'work', t.ctx); }; });
  }
  modal(`<h2>Blok je hotový</h2><p>Teď je dobrá chvíle na pauzu.</p><p class="hint">Nápad na pauzu: ${esc(pick(PAUSE_IDEAS))}</p>
    <div class="row"><button class="abtn" id="mP">☕ Pauza 5 minut</button><button class="abtn ghost" data-x="1">Teď ne</button></div>`, () => { $('mP').onclick = () => { closeModal(); timerStart(5, 'Pauza', 'pause'); }; });
}
function sessCheck() {
  if (!SESS) return; const now = Date.now(), S = SET();
  if ((!TM || TM.paused) && now - SESS.act > 20 * 60e3) { SESS = null; return; }
  if (TM && TM.kind === 'pause') return;
  if ($('mdl').open) return;
  if (+S.hyper && !SESS.hAsk && now - SESS.start >= S.hyper * 60e3) {
    SESS.hAsk = now;
    return modal(`<h2>Malá pojistka 🛟</h2><p>Učíš se už ${S.hyper} minut v kuse. To je super soustředění. Tělo ale potřebuje taky něco:</p>
      <ul class="ex"><li>napít se,</li><li>najíst se,</li><li>protáhnout se a dojít si na záchod.</li></ul>
      <div class="row"><button class="abtn" id="mP">Pauza 10 minut</button><button class="abtn ghost" data-x="1">Vím, ještě chvíli</button></div>`, () => { $('mP').onclick = () => { closeModal(); timerStart(10, 'Pauza', 'pause'); }; });
  }
  if (+S.brk && !SESS.bAsk && now - SESS.lastBreak >= S.brk * 60e3) {
    SESS.bAsk = now;
    modal(`<h2>Čas na pauzu?</h2><p>Učíš se ${S.brk} minut bez přestávky. Krátká pauza pomůže, aby se ti to v hlavě usadilo.</p><p class="hint">Nápad: ${esc(pick(PAUSE_IDEAS))}</p>
      <div class="row"><button class="abtn" id="mP">☕ Pauza 5 minut</button><button class="abtn ghost" id="mL">Za 10 minut</button></div>`, () => {
      $('mP').onclick = () => { closeModal(); timerStart(5, 'Pauza', 'pause'); };
      $('mL').onclick = () => { closeModal(); if (SESS) { SESS.lastBreak = Date.now() - (S.brk - 10) * 60e3; SESS.bAsk = 0; } };
    });
  }
}

/* ---------- dialogy, toast, konfety ---------- */
function modal(html, bind) {
  const d = $('mdl'); d.innerHTML = html + '<form method="dialog" class="aclose"><button class="alink" aria-label="Zavřít">Zavřít</button></form>';
  d.querySelectorAll('[data-x]').forEach(b => b.onclick = closeModal);
  if (!d.open) d.showModal(); bind && bind(d);
}
const closeModal = () => { const d = $('mdl'); if (d.open) d.close(); };
let tT;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('show'), Math.max(3800, msg.length * 60)); }
function confetti() {
  const S = SET(); if (S.calm || !S.motion) return;
  const c = $('confetti'), cols = ['#a3165f', '#2f5f98', '#f2c14e', '#2f7d5b', '#7a3e9d', '#e4572e'];
  for (let i = 0; i < 70; i++) { const e = document.createElement('i'); e.style.left = Math.random() * 100 + 'vw'; e.style.background = cols[i % cols.length]; e.style.animationDelay = Math.random() * .8 + 's'; c.append(e); }
  setTimeout(() => c.replaceChildren(), 3500);
}

/* ---------- odměny: pochvala, razítka dnů, série, odznaky, sbírka hlášek ---------- */
const PRAISE = ['Hotovo. Jedeš podle plánu.', 'Další část za tebou. Super.', 'Tohle už máš v hlavě.', 'Krok za krokem. Přesně tak.', 'Výborně. Dej si chvilku, pak dál.', 'Dobrá práce. Plán drží.', 'Odškrtnuto. Každý kousek se počítá.'];
const FACTS = {
  rp: ['Zákon dvanácti desek se římské děti učily zpaměti. Cicero vzpomíná, že ho ve škole odříkával jako básničku.', 'Justiniánova komise sestavila Digesta za pouhé tři roky (530–533). Prošla přitom asi 2000 knih.', 'Gaiovy Instituce se ztratily a znovu je našel až roku 1816 Niebuhr ve Veroně, schované pod jiným textem (palimpsest).', 'Slovo kandidát je z latinského candidus = zářivě bílý. Uchazeči o úřad nosili vybělenou tógu.', 'Ulpián je nejcitovanější autor Digest: tvoří asi třetinu celého textu.'],
  mudn: ['Masaryk byl prezidentem zvolen čtyřikrát: 1918, 1920, 1927 a 1934. Ústava pro něj udělala výjimku.', 'Recepční norma byla první zákon republiky, a přesto má číslo 11. Číslo 1 dostala publikační norma.', 'Vlajka s modrým klínem je až z roku 1920.', 'O jednu pomlčku v názvu státu se v roce 1990 hádal parlament celé týdny. Proto „pomlčková válka“.', 'Hácha byl před prezidentstvím uznávaný soudce: první prezident Nejvyššího správního soudu.'],
  tp: ['Hans Kelsen, autor ryzí nauky právní, se narodil roku 1881 v Praze.', 'Slovo norma pochází z latiny: norma byla tesařská úhelnice, nástroj na pravý úhel.', 'Montesquieu vydal Ducha zákonů roku 1748 anonymně v Ženevě.', 'H. L. A. Hart v knize Pojem práva (1961) rozlišil primární a sekundární pravidla. Mezi sekundární patří pravidlo uznání.'],
  uvp: ['Ústava ČR byla přijata 16. prosince 1992 a účinná je od 1. ledna 1993.', 'Ústavní soud sídlí v Brně, v budově bývalého Moravského zemského sněmu.', 'Nejvyšší správní soud předpokládala Ústava od roku 1993, fungovat ale začal až v roce 2003.', 'Listina základních práv a svobod vyšla jako ústavní zákon č. 23/1991 Sb. a později se stala součástí ústavního pořádku ČR.'],
  osp: ['Občanský zákoník č. 89/2012 Sb. platí od 1. ledna 2014 a má 3081 paragrafů.', 'Podle § 494 NOZ živé zvíře není věc. Předpisy o věcech se na něj použijí jen přiměřeně.', 'Obecný zákoník občanský (ABGB) z roku 1811 platil v českých zemích až do roku 1950.', '§ 3 NOZ začíná větou: „Soukromé právo chrání důstojnost a svobodu člověka i jeho přirozené právo brát se o vlastní štěstí…“']
};
const fact = s => pick(FACTS[s?.id] || FACTS.tp);
const CHARS = [
  { e: '🚓', n: 'Jake Peralta', f: 'Brooklyn 99', q: 'Cool cool cool cool cool. No doubt no doubt.', cz: 'Zkouška? Cool cool cool, no doubt. Ty to dáš.' },
  { e: '💅', n: 'Elle Woods', f: 'Pravá blondýnka', q: "What, like it's hard?", cz: 'Co, to je snad těžký? Přesně tak to dneska zvládneš i ty.' },
  { e: '🎓', n: 'Elle Woods', f: 'Pravá blondýnka', q: 'You must always have faith in yourself.', cz: 'Věř si. Plán máš, kroky máš, zvládneš to.' },
  { e: '💼', n: 'Harvey Specter', f: 'Kravaťáci (Suits)', q: "I don't get lucky. I make my own luck.", cz: 'Štěstí nečekej, udělej si ho. Jedna část a jsi zase o kus blíž.' },
  { e: '📇', n: 'Donna Paulsen', f: 'Kravaťáci (Suits)', q: "I'm Donna. I know everything.", cz: 'Po téhle hře to o sobě budeš moct říct taky.' },
  { e: '🎖️', n: 'Kapitán Raymond Holt', f: 'Brooklyn 99', q: 'Hot damn!', cz: 'Kapitán Holt by tvé tempo ocenil. Velmi formálně, ale ocenil.' },
  { e: '🥛', n: 'Terry Jeffords', f: 'Brooklyn 99', q: 'Terry loves yogurt.', cz: 'Terry miluje jogurt, ty splněné úkoly. Každý máme svoje.' },
  { e: '📚', n: 'Amy Santiago', f: 'Brooklyn 99', q: "Why is everyone laughing? I can be a badass.", cz: 'Amy by si na zkoušku udělala šanon. Ty máš plán po dnech. Badass.' },
  { e: '🏍️', n: 'Rosa Diaz', f: 'Brooklyn 99', q: "Plans are plans. I'm a badass, not an anarchist.", cz: 'Plán je plán. Dneska ho splníš.' },
  { e: '🎯', n: 'Seeley Booth', f: 'Sběratelé kostí (Bones)', q: "Brains and beauty. You're the whole package, Temperance.", cz: 'Mozek i krása. Přesně jako ty 😉' },
  { e: '🦴', n: 'Dr. Temperance Brennan', f: 'Sběratelé kostí (Bones)', q: "I don't know what that means.", cz: 'Neznámý pojem? Brennan by ho prozkoumala do poslední kůstky. Ty taky.' },
  { e: '🫖', n: 'Patrick Jane', f: 'Mentalista', q: "There's no such thing as psychics.", cz: 'Žádné jasnovidectví, jen pozornost a opakování. Přesně jako u zkoušky.' },
  { e: '🔍', n: 'Sherlock Holmes', f: 'A. C. Doyle, Znamení čtyř', q: 'When you have eliminated the impossible, whatever remains, however improbable, must be the truth.', cz: 'U testových otázek to platí taky: vyřaď nemožné, zbude správná odpověď.' },
  { e: '🎩', n: 'Sherlock Holmes doktoru Watsonovi', f: 'A. C. Doyle, Skandál v Čechách', q: 'You see, but you do not observe.', cz: 'Nečti jen očima, všímej si. Čísla předpisů a data jsou stopy.' },
  { e: '⚖️', n: 'Ruth Bader Ginsburg', f: 'soudkyně Nejvyššího soudu USA', q: 'Real change, enduring change, happens one step at a time.', cz: 'Skutečná změna přichází krok za krokem. Stejně jako učení.' },
  { e: '🐦', n: 'Atticus Finch', f: 'Harper Lee, Jako zabít ptáčka', q: 'You never really understand a person until you consider things from his point of view.', cz: 'Dobrý právník se umí podívat na věc očima druhé strany.' },
  { e: '🧠', n: 'Myšlenky zločince: citát na úvod', f: 'Seneca, Listy Luciliovi', q: 'Non quia difficilia sunt non audemus, sed quia non audemus, difficilia sunt.', cz: 'Neodvažujeme se ne proto, že je to těžké. Je to těžké, protože se neodvažujeme.' },
  { e: '🧠', n: 'Myšlenky zločince: citát na úvod', f: 'Ulpianus, D 1.1.10.1', q: 'Honeste vivere, alterum non laedere, suum cuique tribuere.', cz: 'Žít čestně, nikomu neškodit, každému dát, co mu patří. Tři pravidla práva podle Ulpiána.' },
  { e: '🧠', n: 'Myšlenky zločince: citát na úvod', f: 'Friedrich Nietzsche, Mimo dobro a zlo', q: 'He who fights with monsters should look to it that he himself does not become a monster.', cz: 'Kdo bojuje s příšerami (a s paragrafy), ať si dá pauzu dřív, než se z něj stane příšera.' }
];
if (!P.quotes || !P.quotes.length) P.quotes = [0, 1, 3];
function unlock() {
  const locked = CHARS.map((c, i) => i).filter(i => !P.quotes.includes(i));
  if (!locked.length) return null; const i = pick(locked); P.quotes.push(i); return i;
}
function quoteCard(i, extra) {
  const c = CHARS[i]; if (!c) return '';
  return `<div class="card quote" data-read><div class="qe" aria-hidden="true">${c.e}</div><div><p class="qq2">„${esc(c.q)}“</p><p class="mute" style="margin:2px 0 8px">— ${esc(c.n)}, ${esc(c.f)}</p><p style="margin:0">${esc(c.cz)}</p>${extra || ''}</div>${say('Přečíst hlášku')}</div>`;
}
const BADGES = [
  ['prvni', '🌱', 'První krok', 'První splněný úkol nebo dohraná hra', () => (ST().tasks || 0) + (ST().games || 0) + (ST().two || 0) >= 1],
  ['two', '⏱️', 'Jen 2 minuty', 'Začít bylo to nejtěžší', () => ST().two >= 1],
  ['kap', '📗', 'Celá kapitola', 'Dokončená celá kapitola', () => ST().chap >= 1],
  ['den', '🏅', 'Splněný den', 'Celý denní plán hotový', () => ST().days >= 1],
  ['s3', '🔥', '3 dny v řadě', 'Tři studijní dny za sebou', () => streak() >= 3],
  ['s7', '🌟', 'Celý týden', 'Sedm studijních dní za sebou', () => streak() >= 7],
  ['hry10', '🎮', 'Hráč/ka', '10 dohraných her', () => ST().games >= 10],
  ['bez', '🎯', 'Bez chyby', 'Kvíz nebo spojovačka bez chyby', () => ST().perfect >= 1],
  ['k50', '🗂️', '50 kartiček', 'Padesát kartiček na „umím“', () => ST().cards >= 50],
  ['fokus', '🧘', 'Fokus', 'První blok ve fokus režimu', () => ST().focus >= 1],
  ['pauzy', '☕', 'Pauzy beru vážně', 'Pět dodržených pauz', () => ST().breaks >= 5],
  ['malo', '🔋', 'I s málo silami', 'Něco hotového i v den s málo energie', () => ST().lowDone >= 1],
  ['video', '🎬', 'Kino', 'Dokoukaná kapitola jako video', () => ST().video >= 1],
  ['sbirka', '💬', 'Sbírka hlášek', 'Odemčeno 10 hlášek postav', () => P.quotes.length >= 10],
  ['splneno', '🏆', 'Předmět splněn', 'První splněný předmět', () => Object.keys(P.passed || {}).length >= 1]
];
const bName = b => b[0] === 'hry10' ? g('Hráčka', 'Hráč', 'Hráč/ka') : b[2];
function checkBadges() {
  const nb = []; P.badges = P.badges || {};
  BADGES.forEach(b => { if (!P.badges[b[0]] && b[4]()) { P.badges[b[0]] = T(); nb.push(b); } });
  if (nb.length) save();
  return nb;
}
const badgeHtml = nb => nb.length ? `<div class="badges">${nb.map(b => `<span class="badge on"><b>${b[1]}</b>Nový odznak: ${esc(bName(b))}</span>`).join('')}</div>` : '';
function stamp(lv) { const t = T(); P.stamps = P.stamps || {}; P.stamps[t] = Math.max(P.stamps[t] || 0, lv); }
const reward = () => { const r = SET().rew || []; return r.length ? `<p class="hint">🎁 Odměna z tvého menu: <b>${esc(pick(r))}</b></p>` : ''; };
function celebrate(emoji, title, text, s, qi, nb) {
  confetti(); setTimeout(confetti, 600); chime(2);
  const J = SET().jokes;
  modal(`<div class="cel" aria-hidden="true">${emoji}</div><h2>${esc(title)}</h2><p>${esc(text)}</p>${badgeHtml(nb || [])}
    ${J && qi != null ? quoteCard(qi, '<p class="tag" style="margin-top:8px">Nová hláška ve sbírce</p>') : ''}
    ${s ? `<p class="mute" data-read>${g('Věděla jsi?', 'Věděl jsi?', 'Zajímavost:')} ${esc(fact(s))}${say()}</p>` : ''}${reward()}
    <div class="row"><button class="abtn" data-x="1">Jupí, jedu dál</button></div>`);
}
function onTaskDone(s, id) {
  inc('tasks'); if (P.low[T()]) inc('lowDone'); stamp(1);
  const it = items(s)[id]; let big = null;
  if (it?.ch && it.ch.items.every(i => isDone(s, i.id))) { inc('chap'); big = ['📗', 'Kapitola ' + it.ch.n + ' je hotová!', it.ch.t]; }
  const L = todayList();
  if (L.length && L.every(x => isDone(x.s, x.it.id)) && !P.dayDone[T()]) {
    P.dayDone[T()] = 1; inc('days'); stamp(2);
    big = ['🏅', 'Dnešní plán je splněný!', 'Dostáváš razítko dne.' + (streak() > 1 ? ' Studijní dny v řadě: ' + streak() + ' 🔥' : '')];
  }
  const qi = big || ST().tasks % 3 === 0 ? unlock() : null;
  save(); const nb = checkBadges();
  if (big) celebrate(big[0], big[1], big[2], s, qi, nb);
  else { chime(1); toast(pick(PRAISE) + (qi != null && SET().jokes ? ' 💬 Nová hláška: ' + CHARS[qi].n : '') + (nb.length ? ' Nový odznak: ' + bName(nb[0]) + ' ' + nb[0][1] : '')); }
}
/* konec hry – volá hry.js; vrací kartičku s hláškou a novými odznaky */
function gameEnd(kind, info, toastOnly) {
  if (kind === 'video') inc('video'); else inc('games');
  if ((kind === 'kviz' && info.ok === info.n) || (kind === 'spoj' && info.err === 0)) inc('perfect');
  stamp(1); const qi = unlock(); save(); const nb = checkBadges(); chime(1);
  if (toastOnly) { toast(pick(PRAISE) + (nb.length ? ' Nový odznak: ' + bName(nb[0]) + ' ' + nb[0][1] : '')); if (kind === 'video') confetti(); return ''; }
  if (info && (info.rec || (kind === 'spoj' && info.err === 0) || (kind === 'kviz' && info.ok === info.n))) confetti();
  const J = SET().jokes, show = qi != null ? qi : pick(P.quotes);
  return `<div style="margin:16px 0">${badgeHtml(nb)}${J ? quoteCard(show, qi != null ? '<p class="tag" style="margin-top:8px">Nová hláška ve sbírce</p>' : '') : ''}</div>`;
}

/* ---------- parkoviště myšlenek ---------- */
function park() {
  modal(`<h2>💭 Napadlo mě…</h2><p class="mute">Zapiš to a pusť z hlavy. Uloží se do Poznámek v plánovači (kategorie Nápady), vrátíš se k tomu později.</p>
    <form class="aform" id="pkF"><input id="pkI" placeholder="Např. napsat Báře kvůli skriptům" required aria-label="Myšlenka"><button class="abtn">Odložit na později</button></form>`, () => {
    $('pkI').focus();
    $('pkF').onsubmit = e => { e.preventDefault(); P.park = P.park || []; P.park.push({ id: 'pk' + uid(), t: $('pkI').value.trim(), at: Date.now() }); P.park = P.park.slice(-50); save(); closeModal(); toast('Odloženo. Teď zpátky k úkolu.'); const pl = $('fPark'); if (pl) pl.innerHTML = parkList(); };
  });
}
const parkList = () => { const L = (P.park || []).filter(p => SESS && p.at >= SESS.start - 6e4); return L.length ? '<p class="mute">Odložené myšlenky:</p><ul class="ex">' + L.map(p => `<li>${esc(p.t)}</li>`).join('') + '</ul>' : ''; };

/* ---------- směrování ---------- */
const app = $('app');
const TABS = { domu: 'domu', rocnik: 'rocnik', zimni: 'rocnik', p: 'rocnik', u: 'rocnik', hry: 'hry', h: 'hry', k: 'hry', odmeny: 'odmeny', nastaveni: 'nastaveni' };
function render() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'domu';
  const [r, a, b] = h.split('/');
  if (!P.me && r !== 'vitej') { location.replace('#vitej'); return; }
  document.querySelectorAll('.tabs a').forEach(x => x.classList.toggle('on', x.dataset.r === TABS[r]));
  document.documentElement.classList.toggle('focusing', r === 'fokus');
  $('lostB').textContent = g('Jsem ztracená', 'Jsem ztracený', 'Nevím kudy kam');
  window.Hry && Hry.stop();
  if (r === 'h' && window.Hry && Hry.route(a, b, h.split('/')[3])) {}
  else if (r === 'vitej') viewWelcome(+a || 1);
  else if (r === 'p' && subj(a)) viewSubj(subj(a));
  else if (r === 'u' && subj(a)) viewItem(subj(a), b);
  else if (r === 'rocnik') viewYear();
  else if (r === 'zimni' || r === 'predmety') viewSemester();
  else if (r === 'hry' || r === 'karticky') viewGames();
  else if (r === 'k' && subj(a)) viewCards(subj(a));
  else if (r === 'odmeny') viewRewards();
  else if (r === 'nastaveni') viewSettings();
  else if (r === 'fokus') viewFocus(subj(a), b);
  else viewHome();
  timerDraw();
}
function route() { render(); scrollTo(0, 0); }
/* překreslení na místě – po odškrtnutí stránka nikam neskáče */
function rerender() {
  const y = scrollY, a = document.activeElement, sel = a && (a.dataset.done ? `[data-done="${CSS.escape(a.dataset.done)}"]` : a.dataset.chk ? `[data-chk="${CSS.escape(a.dataset.chk)}"]` : a.dataset.ms ? `[data-ms="${CSS.escape(a.dataset.ms)}"]` : '');
  render(); scrollTo(0, y);
  if (sel) { const el = app.querySelector(sel); el && el.focus({ preventScroll: true }); }
}
addEventListener('hashchange', route);

/* ---------- společné kousky ---------- */
function countdown(s) {
  if (passed(s)) return '<span class="tag done">Splněno ✓</span>';
  if (!s.exam) return '<span class="mute">Termín zatím není</span>';
  const n = between(T(), s.exam);
  if (n < 0) return '<span class="mute">Proběhlo – otevři a označ, jak to dopadlo</span>';
  if (SET().calm) return n === 0 ? '<b>Dnes</b>' : '';
  return n === 0 ? '<b>Dnes!</b>' : `<b>za ${n} ${dny(n)}</b>`;
}
function subjCard(s) {
  const p = progress(s), pc = p.n ? Math.round(p.d / p.n * 100) : 0;
  return `<a class="card tab tile ${passed(s) ? 'passed' : ''}" style="--c:${col(s)}" href="#p/${s.id}">
    <span class="tag c" style="--c:${col(s)}">${esc(s.kind || 'zkouška')}</span>
    <h2 style="margin-top:8px">${esc(s.name)}</h2>
    <p style="margin:0 0 10px">${s.exam ? fmtD(s.exam) + ' · ' : ''}${countdown(s)}</p>
    ${s.built ? `<div class="bar" style="--c:${col(s)}"><i style="width:${pc}%"></i></div><p class="mute" style="margin:6px 0 0">Hotovo ${p.d} z ${p.n} úkolů${s.ai ? ' · čeká na tvoje materiály' : ''}</p>` : `<p class="mute" style="margin:0">${s.wait ? esc(s.wait) : 'Zatím jen termín – podklady k učení nemám'}</p>`}
  </a>`;
}
function itemRow(s, it) {
  const d = isDone(s, it.id);
  return `<li class="${d ? 'done' : ''}"><button class="chk ${d ? 'on' : ''}" data-done="${s.id}|${esc(it.id)}" aria-pressed="${d}" aria-label="${d ? 'Hotovo – zrušit' : 'Označit jako hotové'}: ${esc(it.t)}"></button>
   <a href="#u/${s.id}/${encodeURIComponent(it.id)}"><b>${esc(it.t)}</b><br><span class="mute">${esc(s.short || s.name)}${it.p ? ' · ' + esc(it.p) : ''} · ${it.min || 0} min</span></a></li>`;
}
const crumbs = L => `<nav class="crumbs" aria-label="Kde jsem">${L.map(([t, h], i) => (i ? '<span aria-hidden="true">›</span>' : '') + (h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`)).join('')}</nav>`;
const BAT = n => '▮'.repeat(n) + '▯'.repeat(5 - n);

/* ---------- uvítání a profil ---------- */
function viewWelcome(step) {
  const m = P.me || {}, S = SET();
  if (step === 1) {
    app.innerHTML = `<div class="welcome card"><span class="tag">Krok 1 ze 3</span><h1>Ahoj! Vítej ve svém studiu.</h1>
      <p>Tady se učíš, procvičuješ a sbíráš razítka. Nejdřív se představ – podle toho ti budu psát.</p>
      <form class="aform" id="wF">
        <label class="fld"><span>Jméno</span><input class="f" id="wN" value="${esc(m.name || '')}" placeholder="Kateřina" required autocomplete="given-name"></label>
        <label class="fld"><span>Jak ti mám říkat? <small class="mute">(oslovení, např. Káťo)</small></span><input class="f" id="wC" value="${esc(m.call || '')}" placeholder="Káťo"></label>
        <fieldset class="fld"><legend>Jak o tobě mám psát?</legend><div class="seg3">
          ${[['f', 'Žena', 'zvládla jsi'], ['m', 'Muž', 'zvládl jsi'], ['n', 'Nechci uvádět', 'máš hotovo']].map(([v, t, ex]) => `<label class="opt2"><input type="radio" name="wG" value="${v}" ${(m.g || 'f') === v ? 'checked' : ''}><b>${t}</b><small>„${ex}“</small></label>`).join('')}
        </div></fieldset>
        <button class="abtn">Pokračovat</button></form></div>`;
    $('wF').onsubmit = e => { e.preventDefault(); P.me = { name: $('wN').value.trim(), call: $('wC').value.trim(), g: (document.querySelector('[name=wG]:checked') || {}).value || 'f' }; save(); location.hash = '#vitej/2'; };
    return;
  }
  if (step === 2) {
    app.innerHTML = `<div class="welcome card"><span class="tag">Krok 2 ze 3</span><h1>Jak se ti nejlíp čte?</h1>
      <p>Zapni, co ti sedí. Všechno jde kdykoli změnit v Nastavení, i do detailu.</p>
      <div class="tgl-list">${tgl('dys', 'Písmo pro dyslexii', 'Písmo Lexend, větší mezery a řádkování, krémové pozadí', S.font === Prefs.DYS.font)}
      ${tgl('fsBig', 'Větší písmo', 'O čtvrtinu větší text', +S.fs >= 1.2)}
      ${tgl('calm', 'Klidný režim', 'Bez konfet, animací a odpočtů, tlumené barvy', S.calm)}
      ${tgl('hc', 'Vysoký kontrast', 'Černá na bílé, výrazné okraje', S.hc)}
      ${tgl('cb', 'Jiné barvy pro správně a špatně', 'Správně/špatně modře a oranžově, vždy i se značkou ✓ ✗', S.cb)}</div>
      <h2 style="margin-top:18px">Barevná paleta</h2>${themePick(S)}
      <div class="row" style="margin-top:18px"><a class="btn" href="#vitej/1">← Zpět</a><a class="btn p" href="#vitej/3">Pokračovat</a></div></div>`;
    bindSettings();
    return;
  }
  const user = Cloud.user && Cloud.user();
  app.innerHTML = `<div class="welcome card"><span class="tag">Krok 3 ze 3</span><h1>Účet</h1>
    <p>S účtem máš plánovač i studium stejné v mobilu i v počítači. Bez účtu se všechno ukládá jen v tomhle prohlížeči.</p>
    ${user ? `<p class="hint">Jsi ${g('přihlášená', 'přihlášený', 'přihlášen/a')} jako <b>${esc(user.email)}</b>. Data se synchronizují.</p>` : `<div class="row"><button class="abtn" id="wAcc">Vytvořit účet nebo se přihlásit</button></div>`}
    <div class="row" style="margin-top:18px"><a class="btn" href="#vitej/2">← Zpět</a><a class="btn p" href="#domu">${user ? 'Hotovo, jdeme na to' : 'Teď ne, pokračovat'}</a></div></div>`;
  if ($('wAcc')) $('wAcc').onclick = () => Cloud.show();
}

/* ---------- domů ---------- */
function viewHome() {
  const t = T(), hr = new Date().getHours(), c = Prefs.call(), S = SET();
  const L = todayList(), left = leftToday(), en = P.en[t];
  const hi = (hr < 10 ? 'Dobré ráno' : hr < 18 ? 'Ahoj' : 'Dobrý večer') + (c ? ', ' + esc(c) : '') + '.';
  // H: předvídatelný den – pořadí a časy
  let clock = new Date(), k = 0;
  const day = L.map(x => { if (isDone(x.s, x.it.id)) return { x, at: null }; const at = new Date(clock); clock = new Date(clock.getTime() + (x.it.min || 10) * 60e3); if (++k % 2 === 0) clock = new Date(clock.getTime() + 5 * 60e3); return { x, at }; });
  const soon = subjects().filter(s => s.exam && !passed(s) && between(t, s.exam) >= 0 && between(t, s.exam) <= 7);
  // E: vyber si ze dvou / C: jen 2 minuty
  const now = left.length ? (S.two && left.length >= 2 ? `<div class="now col"><div class="t"><span>Na co máš teď chuť? Vyber si jedno.</span></div><div class="two">${left.slice(0, 2).map(x => choice(x)).join('')}</div></div>` : `<div class="now">${choiceBody(left[0])}</div>`)
    : !L.length && nextBit() ? `<div class="now">${choiceBody(nextBit()).replace('Co mám dělat teď', 'Můžeš začít tady')}</div>`
    : `<div class="now"><div class="t"><b>${L.length ? 'Dnešek je hotový 🎉' : 'Dnes žádné učení v plánu'}</b><span>${L.length ? 'Všechno splněno. Odpočiň si.' : planWaitTxt()}</span></div><a class="btn p" href="#hry">🎮 Zahrát si</a></div>`;
  const days14 = [...Array(14)].map((_, i) => addD(t, i - 13));
  app.innerHTML = `
  <h1>${hi} Co dneska?</h1>
  <p class="sub">${new Date().toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' })} · Jeden krok po druhém.</p>
  ${P.next ? `<div class="card nextc" data-read><span class="tag">Příště začni tady</span><p class="big2">${esc(P.next.t)}</p><p class="mute" style="margin:0 0 10px">Zapsáno ${new Date(P.next.at).toLocaleDateString('cs-CZ')}${P.next.s && subj(P.next.s) ? ' · ' + esc(subj(P.next.s).short || subj(P.next.s).name) : ''}</p>
    <div class="row">${P.next.s && P.next.id ? `<a class="btn p s" href="#u/${P.next.s}/${encodeURIComponent(P.next.id)}">Pokračovat →</a>` : ''}<button class="btn s" id="nxDel">Hotovo, smazat</button>${say()}</div></div>` : ''}
  ${now}
  <div class="card" style="margin-top:16px"><h2>Zkoušky</h2><ul class="list">${sorted().filter(x => x.exam && !passed(x) && between(t, x.exam) >= 0).map(x => `<li><a href="#p/${x.id}"><b>${esc(x.short || x.name)}</b><br><span class="mute">${fmtD(x.exam)}${x.exam.length > 10 ? ' v ' + x.exam.slice(11, 16) : ''}</span></a><b>${between(t, x.exam) ? between(t, x.exam) + ' ' + dny(between(t, x.exam)) : 'dnes'}</b></li>`).join('') || '<li class="mute">Žádná zkouška před tebou není.</li>'}</ul></div>
  <details class="viac" id="hMore" ${HM ? 'open' : ''}><summary>Ukázat víc: energie, fokus, razítka</summary>
  ${en == null ? `<div class="card en"><h2>Kolik máš dnes energie?</h2><p class="mute" style="margin-top:0">Podle toho ti upravím plán. Žádná odpověď není špatně.</p>
    <div class="bats">${[1, 2, 3, 4, 5].map(n => `<button class="bat" data-en="${n}" aria-label="Energie ${n} z 5"><span>${BAT(n)}</span><small>${['skoro nic', 'málo', 'tak akorát', 'dobře', 'hodně'][n - 1]}</small></button>`).join('')}</div></div>`
    : `<p class="mute enl">Energie dnes: <span class="batx">${BAT(en)}</span> ${P.low[t] ? '· plán je zmenšený na 2 malé věci' : ''} <button class="alink" data-en="0">změnit</button></p>`}
  <div class="row quick">
   <a class="btn" href="#fokus">🎯 Fokus režim</a>
   <button class="btn" id="two2">⏱ Začnu jen na 2 minuty</button>
   <button class="btn ${P.low[t] ? 'p' : ''}" id="lowB" aria-pressed="${!!P.low[t]}">🔋 ${P.low[t] ? 'Málo sil – zapnuto' : 'Dnes mám málo sil'}</button>
  </div>
  <div class="grid" style="margin-top:16px">
   <div class="card"><h2>Co tě dnes čeká</h2>
    ${L.length ? `<ol class="day">${day.map(({ x, at }) => `<li class="${at ? '' : 'done'}"><time>${at ? hm(at) : '✓'}</time><span><b>${esc(x.it.t)}</b><br><span class="mute">${esc(x.s.short)} · ${x.it.min || 0} min</span></span></li>`).join('')}</ol><p class="mute">Časy jsou orientační, počítám od teď a s pauzou po každých dvou úkolech.</p>` : '<p class="mute" style="margin:0">Žádné úkoly. Den je volný.</p>'}
    ${soon.length ? `<p style="margin:12px 0 0"><b>Tento týden:</b> ${soon.map(s => `${esc(s.short || s.name)} – ${fmtD(s.exam)}${s.exam.length > 10 ? ' ' + s.exam.slice(11, 16) : ''}`).join(', ')}</p>` : ''}
   </div>
   <a class="card tile" href="#odmeny"><h2>Razítka a série</h2>
    <div class="stamps">${days14.map(d => `<span class="st ${P.stamps[d] === 2 ? 'g' : P.stamps[d] ? 'on' : ''} ${d === t ? 'today' : ''}" title="${fmtD(d)}">${P.stamps[d] === 2 ? '🏅' : P.stamps[d] ? '✓' : ''}</span>`).join('')}</div>
    <p style="margin:10px 0 0">${streak() ? `Studijní dny v řadě: <b>${streak()}</b> 🔥` : 'Dnes můžeš začít novou sérii.'} · Odznaky: <b>${Object.keys(P.badges || {}).length}</b> z ${BADGES.length} · Hlášky: <b>${P.quotes.length}</b> z ${CHARS.length}</p></a>
  </div>
  <h2 class="sec">Moje studium</h2>
  <div class="grid tiles">
   <a class="card tile" href="#rocnik"><h3>📚 1. ročník</h3><p class="mute">Zimní semestr: ${subjects().filter(s => !passed(s)).length} předmětů. Letní přijde po zkouškovém.</p></a>
   <a class="card tile" href="#hry"><h3>🎮 Hry</h3><p class="mute">Videa kapitol, kvízy, rychlovka, pexeso, kartičky a hlášky postav.</p></a>
   <a class="card tile" href="#odmeny"><h3>🏅 Odměny</h3><p class="mute">Razítka, odznaky, sbírka hlášek a tvoje menu odměn.</p></a>
   <a class="card tile" href="#nastaveni"><h3>⚙️ Nastavení</h3><p class="mute">Profil, barvy, písmo pro dyslexii, klidný režim, zvuky, pauzy.</p></a>
  </div></details>`;
  $('hMore').ontoggle = e => { HM = e.target.open; };
  if ($('nxDel')) $('nxDel').onclick = () => { P.next = null; save(); rerender(); };
  app.querySelectorAll('[data-en]').forEach(b => b.onclick = () => {
    const n = +b.dataset.en; if (!n) { delete P.en[t]; rerender(); return; }
    P.en[t] = n; if (n <= 2) P.low[t] = 1; else delete P.low[t]; save(); rerender();
    toast(n <= 2 ? 'Rozumím. Dnes jen dvě malé věci, zbytek se rozloží do dalších dnů. I to se počítá.' : n >= 4 ? 'Super! Ale nepřeháněj to, pauzy platí i dnes.' : 'Dobře. Jedeme v klidu podle plánu.');
  });
  $('lowB').onclick = () => { if (P.low[t]) delete P.low[t]; else P.low[t] = 1; save(); rerender(); toast(P.low[t] ? 'Dnes jen 2 malé věci. Zbytek se bez výčitek přesune.' : 'Plán je zase normální.'); };
  $('two2').onclick = () => { const x = left[0]; timerStart(2, x ? x.it.t : 'Jen 2 minuty', 'two', x && { s: x.s.id, id: x.it.id }); if (x) location.hash = '#u/' + x.s.id + '/' + encodeURIComponent(x.it.id); };
}
function planWaitTxt() {
  const w = subjects().filter(s => s.ai && s.exam && !passed(s) && between(T(), s.exam) >= 0);
  return w.length ? 'Plán učení začne, až nahraješ materiály k předmětům (' + w.map(s => s.short || s.name).join(', ') + '). Zatím si můžeš hrát a procvičovat.' : 'Odpočiň si, nebo si zahraj.';
}
function choiceBody(x) {
  return `<div class="t"><span>Co mám dělat teď</span><b>${esc(x.it.t)}</b><span>${esc(x.s.short)} · ${x.it.min || 0} min${x.it.p ? ' · ' + esc(x.it.p) : ''}</span></div>
    <a class="btn p" href="#u/${x.s.id}/${encodeURIComponent(x.it.id)}">Začít</a><a class="btn" href="#fokus/${x.s.id}/${encodeURIComponent(x.it.id)}">🎯 Ve fokusu</a>`;
}
const choice = x => `<a class="ch" href="#u/${x.s.id}/${encodeURIComponent(x.it.id)}"><b>${esc(x.it.t)}</b><span>${esc(x.s.short)} · ${x.it.min || 0} min</span></a>`;

/* ---------- 1. ročník a semestry ---------- */
function viewYear() {
  const S = subjects(), act = S.filter(s => !passed(s));
  const nx = act.filter(s => s.exam && between(T(), s.exam) >= 0).sort((a, b) => a.exam.localeCompare(b.exam))[0];
  app.innerHTML = `${crumbs([['Domů', '#domu'], ['1. ročník']])}<h1>1. ročník</h1><p class="sub">Právnická fakulta UP v Olomouci · 2026/27</p>
  <div class="grid tiles">
   <a class="card tile sem" href="#zimni"><span class="tag">teď</span><h2>❄️ Zimní semestr</h2><p class="mute">${S.length} předmětů${nx ? ' · nejbližší: ' + esc(nx.short || nx.name) + ' ' + fmtD(nx.exam) : ''}</p></a>
   <div class="card tile off" aria-disabled="true"><span class="tag">zamčeno</span><h2>🌱 Letní semestr</h2><p class="mute">Začíná 15. 2. Otevře se po zkouškovém.</p></div>
  </div>`;
}
function viewSemester() {
  app.innerHTML = `${crumbs([['Domů', '#domu'], ['1. ročník', '#rocnik'], ['Zimní semestr']])}<h1>Zimní semestr</h1><p class="sub">Termíny zkoušek se samy ukážou v kalendáři plánovače.</p>
  <div class="grid">${sorted().map(subjCard).join('')}
   <form class="card" id="ownF"><h2>Přidat předmět</h2>
    <p class="mute" style="margin-top:0">Pro předměty bez připraveného materiálu – hlídá jen termín.</p>
    <div class="aform"><input class="f" id="oN" placeholder="Název (např. Ústavní právo)" required aria-label="Název předmětu">
    <select class="f" id="oK" aria-label="Druh"><option>zkouška</option><option>zápočet</option><option>test</option></select>
    <input class="f" id="oD" type="datetime-local" required aria-label="Datum a čas">
    <button class="abtn">Přidat</button></div></form>
  </div>`;
  $('ownF').onsubmit = e => { e.preventDefault(); P.own.push({ id: 'o' + uid(), name: $('oN').value.trim(), short: $('oN').value.trim(), kind: $('oK').value, exam: $('oD').value }); save(); rerender(); };
}

const CES = ['#2f8fd8', '#5fa832', '#e0812a', '#25a489', '#d23b52', '#8a4bd0', '#d8a013', '#d6489a', '#2c5fc4'];
function cesta(s) {
  const L = [...s.chapters.map(c => ({ id: c.id, n: c.n, t: c.t, d: c.items.filter(i => isDone(s, i.id)).length, m: c.items.length })), { n: '🏆', t: s.kind === 'zápočet' ? 'Zápočet' : 'Zkouška', end: 1 }];
  return `<div class="cesta">${L.map((x, i) => `<div class="ces ${i % 2 ? 'r' : ''}" style="--c:${x.end ? '#7a1a43' : CES[i % CES.length]}">${x.end ? '' : `<svg viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true"><path d="${i % 2 ? 'M10 0L0 10' : 'M0 0L10 10'}" stroke="var(--c)" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`}<button type="button" ${x.end ? 'disabled' : `data-ces="ch-${esc(x.id)}"`} class="${x.m && x.d === x.m ? 'ok' : ''}" aria-label="${esc(x.t)}">${x.m && x.d === x.m ? '✓' : esc(x.n)}</button><p><span>${esc(x.t)}</span><small>${x.end ? (s.exam ? fmtD(s.exam) : '') : x.d + ' z ' + x.m + ' hotovo'}</small></p></div>`).join('')}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ces]'), h = b && $(b.dataset.ces); if (h) scrollTo({ top: h.getBoundingClientRect().top + scrollY - 90, behavior: SET().motion && !SET().calm ? 'smooth' : 'auto' }); });
function viewSubj(s) {
  const p = plan(s), t = T();
  const chs = (s.chapters || []).map(c => { const d = c.items.filter(i => isDone(s, i.id)).length;
    return `<h3 class="chap" id="ch-${esc(c.id)}">${esc(c.n)}. ${esc(c.t)} <span class="mute">${esc(c.p || '')} · ${d}/${c.items.length}</span>${c.items.some(i => i.ex && i.ex.length) ? ` <a class="btn s" href="#h/${s.id}/video/${c.id}">▶ Jako video</a>` : ''}</h3>
     <ul class="list">${c.items.map(it => itemRow(s, { ...it, ch: c })).join('')}</ul>`; }).join('');
  const M = items(s), exs = (s.exams || []).map(x => itemRow(s, M[x.id])).join('');
  const checks = (s.checks || []).map((c, i) => { const on = P.checks[s.id]?.[i]; return `<li class="${on ? 'done' : ''}"><button class="chk ${on ? 'on' : ''}" data-chk="${s.id}|${i}" aria-pressed="${!!on}" aria-label="Umím: ${esc(c)}"></button><b style="font-weight:400">${esc(c)}</b></li>`; }).join('');
  const nextDays = Object.entries(p.days).filter(([d]) => d >= t).slice(0, 7);
  app.innerHTML = `${crumbs([['1. ročník', '#rocnik'], ['Zimní semestr', '#zimni'], [s.short || s.name]])}
  <span class="tag c" style="--c:${col(s)}">${esc(s.kind || 'zkouška')}</span>
  <h1 style="margin-top:8px">${esc(s.name)}</h1>
  <p class="sub">${s.exam ? fmtD(s.exam) + (s.exam.length > 10 ? ' v ' + s.exam.slice(11, 16) : '') + (s.room ? ', ' + esc(s.room) : '') + ' · ' : ''}${countdown(s)}</p>
  ${s.ai ? `<p class="hint">Tohle je zatím jen výtah k tématům podle sylabu ze STAGu. Plán učení nedělám, dokud mi nepošleš materiály (skripta, prezentace, poznámky). Můžeš si ale procházet témata a hrát.</p>` : ''}
  <div class="grid">
   <div class="card"><h2>Termín</h2>
    ${passed(s) ? `<p><span class="tag done">Splněno ✓</span> <span class="mute">${fmtD(passed(s))}</span></p><button type="button" class="alink" id="undo">${g('Klikla jsem omylem', 'Klikl jsem omylem', 'Omylem')} – vrátit</button>` : `<div class="row" style="margin-bottom:10px"><button type="button" class="abtn" id="pass">✓ Předmět splněn</button></div>`}
    <form class="aform" id="exF" ${passed(s) ? 'hidden' : ''}><input class="f" type="datetime-local" id="exD" value="${esc((s.exam || '').slice(0, 16))}" aria-label="Datum a čas zkoušky">
    <div class="row"><button class="abtn">Uložit termín</button>${!isOwn(s) && P.exam[s.id] ? '<button type="button" class="abtn ghost" id="exR">Původní</button>' : ''}${isOwn(s) ? '<button type="button" class="abtn ghost" id="ownDel">Smazat předmět</button>' : ''}</div></form>
    ${s.pass ? `<p class="mute">${esc(s.pass)}</p>` : ''}
   </div>
   ${s.built ? `<div class="card"><h2>${planned(s) ? 'Plán na další dny' : 'Procvičování'}</h2>${planned(s) ? (nextDays.length ? '<ul class="list">' + nextDays.map(([d, ids]) => `<li><b style="flex:1;font-weight:500">${d === t ? 'Dnes' : fmtD(d)}</b><span class="mute">${ids.length} ${ukol(ids.length)} · ${ids.reduce((a, id) => a + (M[id]?.min || 0), 0)} min</span></li>`).join('') + '</ul>' : '<p class="mute">Zkouška už proběhla nebo je splněno.</p>') : '<p class="mute" style="margin-top:0">Hry fungují už teď. Plán přijde s materiály.</p>'}
     <div class="row" style="margin-top:10px"><a class="btn p s" href="#h/${s.id}">🎮 Procvičit</a><a class="btn s" href="#k/${s.id}">Kartičky</a></div></div>` : ''}
   ${s.links?.length ? `<div class="card"><h2>Materiály</h2><ul class="list">${s.links.map(l => `<li><a href="${esc(l.u)}" target="_blank" rel="noopener"><b>${esc(l.t)}</b></a></li>`).join('')}</ul>${s.material ? `<p class="mute">Učíš se z: ${esc(s.material)}</p>` : ''}</div>` : ''}
  </div>
  ${chs ? `<div class="card" style="margin-top:16px"><h2>Moje cesta</h2>${cesta(s)}</div><div class="card" style="margin-top:16px"><h2>Kapitoly</h2>${chs}</div>` : ''}
  ${exs ? `<div class="card" style="margin-top:16px"><h2>Cvičné ${s.kind === 'zápočet' ? 'zápočty' : 'zkoušky'}</h2><ul class="list">${exs}</ul></div>` : ''}
  ${checks ? `<div class="card" style="margin-top:16px"><h2>Než půjdeš ke zkoušce</h2><ul class="list">${checks}</ul></div>` : ''}`;
  if ($('pass')) $('pass').onclick = () => { P.passed[s.id] = T(); save(); const nb = checkBadges(); celebrate('🏆', s.name + ': splněno!', 'Gratuluju! Tohle je velká věc.', s, unlock(), nb); save(); rerender(); };
  if ($('undo')) $('undo').onclick = () => { delete P.passed[s.id]; save(); rerender(); };
  $('exF').onsubmit = e => { e.preventDefault(); const v = $('exD').value; if (!v) return; delete P.passed[s.id]; if (isOwn(s)) P.own.find(o => o.id === s.id).exam = v; else P.exam[s.id] = v; save(); rerender(); toast('Termín uložen.'); };
  if ($('exR')) $('exR').onclick = () => { delete P.exam[s.id]; save(); rerender(); };
  if ($('ownDel')) $('ownDel').onclick = () => { if (confirm('Smazat předmět ' + s.name + '?')) { P.own = P.own.filter(o => o.id !== s.id); save(); location.hash = '#zimni'; } };
}

/* ---------- úkol: mikrokroky, předčítání, fokus, „příště začni tady“ ---------- */
function steps(s, it) {
  if (it.steps) return it.steps;
  const L = [it.p ? 'Připrav si materiál: ' + it.p : 'Připrav si materiál a vodu', 'Spusť časovač na ' + (it.min || 10) + ' minut'];
  if (it.task) L.push('Přečti si zadání (klidně nahlas 🔊)');
  if (it.ex?.length) L.push('Projdi body „Co si zapamatovat“ (' + it.ex.length + ')');
  if (it.q?.length) L.push('Odpověz na ' + it.q.length + ' ' + (it.q.length < 5 ? 'otázky' : 'otázek') + ' – nejdřív ' + g('sama', 'sám', 'bez nápovědy') + ', pak si odpověď ukaž');
  L.push('Klikni na Hotovo 🎉');
  return L;
}
function viewItem(s, id) {
  const it = items(s)[id];
  if (!it) { location.hash = '#p/' + s.id; return; }
  const d = isDone(s, id), K = key(s, id), MS = P.ms[K] || {}, stp = steps(s, it), msd = stp.filter((x, i) => MS[i]).length;
  const qa = (it.q || []).map((q, i) => {
    const pair = Array.isArray(q) ? q : [q, it.s?.[i]];
    const o = P.open[K + i];
    return `<div class="q" data-read><b>${i + 1}.</b> ${esc(pair[0]).replace(/\n/g, '<br>')}${say('Přečíst otázku')}
      ${pair[1] ? (o ? `<div class="a" data-read>${esc(pair[1]).replace(/\n/g, '<br>')}${say('Přečíst odpověď')}</div>` : `<div class="row" style="margin-top:8px"><button class="btn s" data-open="${esc(K + i)}">Ukázat odpověď</button></div>`) : ''}</div>`;
  }).join('');
  const nt = P.next && P.next.s === s.id && P.next.id === id ? P.next.t : '';
  app.innerHTML = `<div class="item" style="--c:${col(s)}">${crumbs([['Zimní semestr', '#zimni'], [s.short || s.name, '#p/' + s.id], [it.t]])}
  <span class="tag c" style="--c:${col(s)}">${esc({ b: 'čtení + kvíz', z: 'zkus ' + g('sama', 'sám', 'to'), x: 'cvičná zkouška', r: 'opakování' }[it.k] || 'úkol')}</span>
  <h1 style="margin-top:8px">${esc(it.t)}</h1>
  <p class="sub">${it.ch ? 'Kapitola ' + esc(it.ch.n) + ' · ' : ''}${esc(it.p || '')} · ${it.min || 0} min</p>
  <div class="row"><button class="btn p" id="go">▶ Časovač ${it.min || 10} min</button><a class="btn" href="#fokus/${s.id}/${encodeURIComponent(id)}">🎯 Fokus</a><button class="btn" id="two">⏱ Jen 2 minuty</button>
   <button class="btn" data-done="${s.id}|${esc(id)}" aria-pressed="${d}">${d ? '✓ Hotovo (zrušit)' : 'Hotovo'}</button></div>
  <details class="card ms" ${msd < stp.length && !d ? 'open' : ''}><summary><b>Mikrokroky</b> <span class="mute">${msd} z ${stp.length}</span></summary>
   <ul class="list">${stp.map((x, i) => `<li class="${MS[i] ? 'done' : ''}"><button class="chk ${MS[i] ? 'on' : ''}" data-ms="${esc(K)}|${i}" aria-pressed="${!!MS[i]}" aria-label="Krok ${i + 1}: ${esc(x)}"></button><b style="font-weight:400">${esc(x)}</b></li>`).join('')}</ul></details>
  ${it.task ? `<div class="task" data-read>${esc(it.task)}${say('Přečíst zadání')}</div>` : ''}
  ${it.src && it.k === 'x' ? `<p class="mute">${esc(it.src)}</p>` : ''}
  ${it.lat ? `<div class="lat" data-read>${esc(it.lat)}${say()}</div>` : ''}${it.cz ? `<p data-read>${esc(it.cz)}${say()}</p>` : ''}
  ${it.ex?.length ? `<div class="card" style="margin:16px 0" data-read><h2>Co si zapamatovat ${say('Přečíst body')}</h2><ul class="ex">${it.ex.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
  ${qa ? `<div class="card" style="margin:16px 0"><h2>${it.k === 'x' ? 'Otázky' : 'Kvíz'}</h2><p class="mute" style="margin-top:0">Nejdřív odpověz nahlas nebo na papír, pak si odpověď zkontroluj.</p>${qa}</div>` : ''}
  <form class="card nextf" id="nxF"><label class="fld"><span>📌 Příště začni tady <small class="mute">– jedna věta, kde budeš pokračovat</small></span>
   <input class="f" id="nxI" value="${esc(nt)}" placeholder="Např. od otázky 3, str. 41"></label><button class="btn s">Uložit</button></form>
  <div class="row" style="margin-top:16px"><button class="btn p" data-done="${s.id}|${esc(id)}" data-next="1">${d ? 'Další úkol →' : 'Hotovo, další →'}</button></div></div>`;
  $('go').onclick = () => timerStart(it.min || 10, it.t, 'work', { s: s.id, id });
  $('two').onclick = () => timerStart(2, it.t, 'two', { s: s.id, id });
  $('nxF').onsubmit = e => { e.preventDefault(); const v = $('nxI').value.trim(); P.next = v ? { t: v, s: s.id, id, at: Date.now() } : null; save(); toast(v ? 'Uloženo. Příště to uvidíš hned na začátku.' : 'Smazáno.'); };
}

/* ---------- fokus režim ---------- */
const BUDDY = ['Učím se s tebou. Jsem tady.', 'Pořád tu jsem. Jedeme dál.', 'Jeden krok po druhém.', 'Nemusí to být dokonalé. Stačí pokračovat.', 'Klidně se napij. Počkám.'];
function viewFocus(s, id) {
  const it = s && items(s)[id], S = SET();
  const tl = it ? it.t : (P.focusT || '');
  app.innerHTML = `<div class="focus">
   <div class="row" style="justify-content:space-between"><span class="tag">🎯 Fokus režim</span><button class="btn s" id="fX">Odejít z fokusu</button></div>
   ${it ? `<h1 data-read>${esc(it.t)}${say()}</h1><p class="sub">${esc(s.short || s.name)}${it.p ? ' · ' + esc(it.p) : ''}</p>${it.task ? `<div class="task" data-read>${esc(it.task)}${say('Přečíst zadání')}</div>` : ''}`
     : `<h1>Na čem teď pracuješ?</h1><input class="f wide" id="fT" value="${esc(tl)}" placeholder="Např. čtení skript str. 20–30" aria-label="Na čem pracuješ">`}
   <div class="fgrid">
    <div class="bigt" id="bigT"></div>
    <div>
     ${TM ? `<div class="row"><button class="btn p" id="fP"></button><button class="btn" id="fS">Ukončit blok</button></div>`
       : `<p class="mute" style="margin:0 0 8px">Jak dlouhý blok?</p><div class="row">${[2, 10, 15, 25, 40].map(m => `<button class="btn ${m === (it?.min || 25) ? 'p' : ''}" data-fm="${m}">${m === 2 ? 'Jen 2 min' : m + ' min'}</button>`).join('')}</div>`}
     <div class="row" style="margin-top:14px">${noiseSel('fN')}<label class="mute">hlasitost <input type="range" id="fV" min="0.05" max="1" step="0.05" value="${S.vol}"></label></div>
     <div class="row" style="margin-top:14px"><button class="btn" id="fK">💭 Napadlo mě…</button>${it ? `<button class="btn p" data-done="${s.id}|${esc(id)}" data-next="1">${isDone(s, id) ? '✓ Hotovo' : 'Hotovo'}</button>` : ''}</div>
     <div id="fPark">${parkList()}</div>
    </div>
   </div>
   ${S.buddy ? `<div class="buddy" aria-live="polite"><svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true"><g class="br"><circle cx="60" cy="24" r="13" fill="var(--acc)"/><path d="M38 70c0-16 10-28 22-28s22 12 22 28z" fill="var(--acc)" opacity=".8"/></g><rect x="20" y="62" width="80" height="6" rx="3" fill="var(--ink)" opacity=".5"/><rect x="46" y="52" width="28" height="12" rx="2" fill="#fff" stroke="var(--ink)"/></svg>
     <p id="bTx">${pick(BUDDY)}</p></div>` : ''}
  </div>`;
  timerDraw();
  inc('focusVisit', 0);
  $('fX').onclick = () => modal(`<h2>Odcházíš z fokusu</h2><form class="aform" id="lvF"><label class="fld"><span>📌 Kde budeš příště pokračovat? <small class="mute">(nepovinné)</small></span><input class="f" id="lvI" placeholder="Např. str. 34, otázka 2"></label>
     <div class="row"><button class="abtn">Uložit a odejít</button><button type="button" class="abtn ghost" id="lvN">Jen odejít</button></div></form>`, () => {
    const go = () => { closeModal(); location.hash = it ? '#u/' + s.id + '/' + encodeURIComponent(id) : '#domu'; };
    $('lvF').onsubmit = e => { e.preventDefault(); const v = $('lvI').value.trim(); if (v) { P.next = { t: v, s: it ? s.id : null, id: it ? id : null, at: Date.now() }; save(); } go(); };
    $('lvN').onclick = go;
  });
  app.querySelectorAll('[data-fm]').forEach(b => b.onclick = () => {
    const m = +b.dataset.fm, lab = it ? it.t : ($('fT').value.trim() || 'Fokus');
    if (!it) P.focusT = $('fT').value.trim();
    timerStart(m, lab, m === 2 ? 'two' : 'work', it && { s: s.id, id }); inc('focus'); save(); checkBadges().forEach(b => toast('Nový odznak: ' + bName(b) + ' ' + b[1]));
    if (S.noise && !NZ.kind) noise(S.noise);
    rerender();
  });
  if ($('fP')) $('fP').onclick = tmToggle;
  if ($('fS')) $('fS').onclick = () => { TM = null; rerender(); };
  $('fN').onchange = e => noise(e.target.value);
  $('fV').oninput = e => { P.set.vol = +e.target.value; save(); if (NZ.kind) noise(NZ.kind); };
  $('fK').onclick = park;
}
setInterval(() => { const b = $('bTx'); if (b) b.textContent = pick(BUDDY); }, 10 * 60e3);

/* ---------- hry ---------- */
let QI = 0;
function viewGames() {
  const S = subjects().filter(s => s.built), J = SET().jokes, Q = P.quotes;
  QI = Math.min(QI, Q.length - 1);
  app.innerHTML = `${crumbs([['Domů', '#domu'], ['Hry']])}<h1>🎮 Hry</h1><p class="sub">Opakování, které baví. Stačí pár minut, třeba v pauze.</p>
  ${J ? `<div id="qSlot">${quoteCard(Q[QI])}</div><div class="row" style="margin:10px 0 24px"><button class="btn" id="qP">← Předchozí</button><button class="btn p" id="qN">Další hláška →</button><span class="mute">Sbírka: ${Q.length} z ${CHARS.length} · další se odemykají za úkoly a hry</span></div>` : ''}
  <div class="grid">${S.map(s => { const A = window.Hry ? Hry.acts(s) : [];
    return `<a class="card tab tile" style="--c:${col(s)}" href="#h/${s.id}"><h2>${esc(s.name)}</h2><p class="mute" style="margin:0">${A.map(a => a[1].replace(/^[^\wÁ-ž]+ ?/, '')).join(' · ')}</p></a>`; }).join('')}</div>`;
  if (J) { const mv = d => { QI = (QI + d + Q.length) % Q.length; $('qSlot').innerHTML = quoteCard(Q[QI]); }; $('qP').onclick = () => mv(-1); $('qN').onclick = () => mv(1); }
}

/* ---------- odměny ---------- */
function viewRewards() {
  const t = T(), S = SET();
  const days = [...Array(35)].map((_, i) => addD(t, i - 34));
  app.innerHTML = `${crumbs([['Domů', '#domu'], ['Odměny']])}<h1>🏅 Odměny</h1><p class="sub">Razítko dostaneš za každý den, kdy uděláš aspoň jednu věc. 🏅 = celý denní plán.</p>
  <div class="grid">
   <div class="card"><h2>Razítka dnů</h2><div class="stamps big">${days.map(d => `<span class="st ${P.stamps[d] === 2 ? 'g' : P.stamps[d] ? 'on' : ''} ${d === t ? 'today' : ''}" title="${fmtD(d)}">${P.stamps[d] === 2 ? '🏅' : P.stamps[d] ? '✓' : parse(d).getDate()}</span>`).join('')}</div>
    <p style="margin:12px 0 0">Studijní dny v řadě: <b>${streak()}</b> 🔥 · Celkem razítek: <b>${Object.keys(P.stamps).length}</b></p></div>
   <div class="card"><h2>🎁 Moje menu odměn</h2><p class="mute" style="margin-top:0">Po splněném dni nebo kapitole ti jednu nabídnu.</p>
    <ul class="list">${(S.rew || []).map((r, i) => `<li><span style="flex:1">${esc(r)}</span><button class="alink" data-rdel="${i}" aria-label="Smazat ${esc(r)}">✕</button></li>`).join('')}</ul>
    <form class="row" id="rwF" style="margin-top:8px"><input class="f" id="rwI" placeholder="Např. vana s knížkou" aria-label="Nová odměna" style="flex:1"><button class="btn s">Přidat</button></form></div>
  </div>
  <h2 class="sec">Odznaky</h2>
  <div class="badges grid3">${BADGES.map(b => { const on = P.badges[b[0]]; return `<div class="badge ${on ? 'on' : ''}"><b aria-hidden="true">${on ? b[1] : '🔒'}</b><span><strong>${esc(bName(b))}</strong><br><small>${esc(b[3])}${on ? ' · ' + fmtD(on) : ''}</small></span></div>`; }).join('')}</div>
  <h2 class="sec">Sbírka hlášek (${P.quotes.length} z ${CHARS.length})</h2>
  ${S.jokes ? `<div class="grid">${CHARS.map((c, i) => P.quotes.includes(i) ? quoteCard(i) : `<div class="card quote off"><div class="qe">🔒</div><div><p class="mute" style="margin:0">Zatím zamčeno. Odemkne se za splněný úkol nebo dohranou hru.</p></div></div>`).join('')}</div>` : '<p class="mute">Hlášky máš vypnuté v Nastavení.</p>'}`;
  app.querySelectorAll('[data-rdel]').forEach(b => b.onclick = () => { const r = [...SET().rew]; r.splice(+b.dataset.rdel, 1); P.set.rew = r; save(); rerender(); });
  $('rwF').onsubmit = e => { e.preventDefault(); const v = $('rwI').value.trim(); if (!v) return; P.set.rew = [...(SET().rew || []), v]; save(); rerender(); };
}

/* ---------- nastavení ---------- */
const THEMES = { papir: ['Papír', '#f8f2e7', '#a3165f'], salvej: ['Šalvěj', '#eef2ea', '#3d6b4f'], levandule: ['Levandule', '#f2effa', '#6a4fb0'], more: ['Moře', '#eaf2f6', '#1f5f8b'], noc: ['Noc (tmavý)', '#1d1a22', '#f08cc0'] };
const BGS = { '': 'Podle palety', krem: 'Krémová', broskev: 'Broskvová', modra: 'Světle modrá', zelena: 'Světle zelená', seda: 'Šedá' };
const tgl = (k, t, d, on) => `<label class="tgl"><input type="checkbox" data-set="${k}" ${on ? 'checked' : ''}><span class="sw" aria-hidden="true"></span><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></label>`;
const themePick = S => `<div class="themes">${Object.entries(THEMES).map(([k, [n, bg, a]]) => `<label class="th"><input type="radio" name="theme" data-set="theme" value="${k}" ${S.theme === k ? 'checked' : ''}><span style="background:${bg};color:${a}"><i style="background:${a}"></i>${n}</span></label>`).join('')}</div>`;
const rng = (k, t, min, max, st, v, fmt) => `<label class="rng"><span>${t} <output id="o_${k}">${fmt(v)}</output></span><input type="range" data-set="${k}" min="${min}" max="${max}" step="${st}" value="${v}" data-fmt="${k}"></label>`;
const FMT = { fs: v => Math.round(v * 100) + ' %', lh: v => +v ? String(v).replace('.', ',') : 'výchozí', ls: v => +v ? String(v).replace('.', ',') + ' em' : 'výchozí', ws: v => +v ? String(v).replace('.', ',') + ' em' : 'výchozí', mw: v => +v ? v + ' znaků' : 'bez omezení', vol: v => Math.round(v * 100) + ' %', rate: v => String(v).replace('.', ',') + '×' };
function viewSettings() {
  const S = SET(), m = P.me || {}, user = Cloud.user && Cloud.user();
  const voices = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^cs/i.test(v.lang));
  const dys = S.font === Prefs.DYS.font && +S.ls > 0;
  app.innerHTML = `${crumbs([['Domů', '#domu'], ['Nastavení']])}<h1>⚙️ Nastavení</h1><p class="sub">Všechno se ukládá hned. S účtem se nastavení přenáší i do mobilu.</p>
  <div class="grid set">
   <section class="card"><h2>👤 Profil</h2>
    <label class="fld"><span>Jméno</span><input class="f" data-me="name" value="${esc(m.name || '')}"></label>
    <label class="fld"><span>Jak ti mám říkat? <small class="mute">(oslovení)</small></span><input class="f" data-me="call" value="${esc(m.call || '')}"></label>
    <fieldset class="fld"><legend>Jak o tobě mám psát?</legend><div class="seg3">${[['f', 'Žena'], ['m', 'Muž'], ['n', 'Nechci uvádět']].map(([v, t]) => `<label class="opt2"><input type="radio" name="sg" data-me="g" value="${v}" ${(m.g || 'f') === v ? 'checked' : ''}><b>${t}</b></label>`).join('')}</div></fieldset>
    <h3>Účet</h3><p class="mute" style="margin-top:0">${user ? g('Přihlášená', 'Přihlášený', 'Přihlášení') + ': ' + esc(user.email) : 'Nejsi ' + g('přihlášená', 'přihlášený', 'přihlášen/a') + ' – data jsou jen v tomhle prohlížeči.'}</p>
    <button class="abtn" id="sAcc">${user ? 'Účet a synchronizace' : 'Vytvořit účet / přihlásit se'}</button>
   </section>
   <section class="card"><h2>🎨 Barvy</h2><p class="mute" style="margin-top:0">Barevná paleta</p>${themePick(S)}
    <div class="tgl-list" style="margin-top:12px">${tgl('hc', 'Vysoký kontrast', 'Černá na bílé, silné okraje. Pomáhá i při horším zraku.', S.hc)}
    ${tgl('cb', 'Jiné barvy pro správně a špatně', 'Správně/špatně modře a oranžově místo zelené a červené, vždy i se značkou ✓ ✗', S.cb)}</div>
   </section>
   <section class="card"><h2>🔤 Čtení a písmo</h2>
    <div class="tgl-list">${tgl('dys', 'Písmo pro dyslexii', 'Jedním klepnutím: písmo Lexend (navržené pro snazší čtení), větší mezery a řádkování, kratší řádky, krémové pozadí', dys)}</div>
    <details class="adv" ${S.font || +S.fs !== 1 || +S.lh || S.bg ? 'open' : ''}><summary>Pokročilé nastavení</summary>
     <label class="fld"><span>Písmo</span><select class="f" data-set="font">${Object.entries(Prefs.FONTS).map(([k, v]) => `<option value="${k}" ${S.font === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
     ${rng('fs', 'Velikost písma', 0.9, 1.5, 0.05, S.fs, FMT.fs)}
     ${rng('lh', 'Řádkování', 0, 2.4, 0.1, S.lh, FMT.lh)}
     ${rng('ls', 'Mezery mezi písmeny', 0, 0.15, 0.01, S.ls, FMT.ls)}
     ${rng('ws', 'Mezery mezi slovy', 0, 0.4, 0.02, S.ws, FMT.ws)}
     ${rng('mw', 'Délka řádku', 0, 90, 5, S.mw, FMT.mw)}
     ${tgl('bold', 'Silnější písmo', '', S.bold)}
     <label class="fld"><span>Barva pozadí</span><select class="f" data-set="bg">${Object.entries(BGS).map(([k, v]) => `<option value="${k}" ${S.bg === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
     <p class="sample" data-read>Ukázka: Právní norma je obecně závazné pravidlo chování, které stanoví nebo uznává stát a jehož dodržování je vynutitelné státní mocí.${say()}</p>
     <button class="btn s" id="sRst">Vrátit čtení na výchozí</button>
    </details>
   </section>
   <section class="card"><h2>🔊 Předčítání</h2><p class="mute" style="margin-top:0">Tlačítko 🔊 je u úkolů, otázek, odpovědí, kartiček i hlášek.</p>
    ${rng('rate', 'Rychlost čtení', 0.6, 1.8, 0.1, S.rate, FMT.rate)}
    <label class="fld"><span>Hlas</span><select class="f" data-set="voice"><option value="">Automaticky (čeština)</option>${voices.map(v => `<option ${S.voice === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
    <button class="btn s say-test" id="sSay">🔊 Vyzkoušet</button>
   </section>
   <section class="card"><h2>🧘 Soustředění a smysly</h2><div class="tgl-list">
    ${tgl('calm', 'Klidný režim', 'Bez konfet, animací a odpočtů dní, tlumené barvy', S.calm)}
    ${tgl('motion', 'Pohyb a animace', 'Vypni, pokud tě pohyb na obrazovce ruší', S.motion)}
    ${tgl('sound', 'Zvuky', 'Jemný tón na konci bloku a 2 minuty před koncem', S.sound)}
    ${tgl('vib', 'Vibrace', 'Na mobilu při konci bloku', S.vib)}
    ${tgl('jokes', 'Hlášky postav a vtipy', 'Když vypneš, texty budou jen věcné a jednoznačné', S.jokes)}
    ${tgl('two', 'Vyber si ze dvou', 'Místo jednoho úkolu nabídnu dva na výběr', S.two)}
    ${tgl('buddy', 'Parťák ve fokusu', 'Tichá postavička, jako by se někdo učil s tebou', S.buddy)}</div>
    <label class="fld"><span>Zvuk na soustředění ve fokusu</span><select class="f" data-set="noise">${Object.entries(NOISES).map(([k, v]) => `<option value="${k}" ${S.noise === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    ${rng('vol', 'Hlasitost', 0.05, 1, 0.05, S.vol, FMT.vol)}
    <button class="btn s" id="sNz">${NZ.kind ? '■ Zastavit zvuk' : '▶ Vyzkoušet zvuk'}</button>
   </section>
   <section class="card"><h2>☕ Pauzy</h2>
    <label class="fld"><span>Připomenout pauzu po</span><select class="f" data-set="brk">${[0, 15, 20, 25, 30, 45, 60].map(v => `<option value="${v}" ${+S.brk === v ? 'selected' : ''}>${v ? v + ' minutách' : 'nepřipomínat'}</option>`).join('')}</select></label>
    <label class="fld"><span>Pojistka proti hyperfokusu (napít, najíst, protáhnout)</span><select class="f" data-set="hyper">${[0, 60, 90, 120, 150].map(v => `<option value="${v}" ${+S.hyper === v ? 'selected' : ''}>${v ? 'po ' + v + ' minutách' : 'vypnuto'}</option>`).join('')}</select></label>
   </section>
   <section class="card"><h2>📅 Data zkoušek</h2><p class="mute" style="margin-top:0">Nastavíš je na stránce předmětu.</p><div class="row">${subjects().map(s => `<a class="btn s" href="#p/${s.id}">${esc(s.short || s.name)}</a>`).join('')}</div>
    <h3>Začít znovu</h3><p class="mute" style="margin-top:0">Smaže odškrtnutí, razítka a výsledky. Profil a nastavení zůstanou.</p><button class="btn s" id="sReset">Smazat můj postup</button></section>
  </div>`;
  bindSettings();
  app.querySelectorAll('[data-me]').forEach(el => el.onchange = () => { P.me = Object.assign({}, P.me, { [el.dataset.me]: el.value.trim() }); save(); toast('Uloženo.'); if (el.dataset.me === 'g') rerender(); });
  $('sAcc').onclick = () => Cloud.show();
  $('sRst').onclick = () => { ['font', 'fs', 'lh', 'ls', 'ws', 'mw', 'bold', 'bg'].forEach(k => delete P.set[k]); save(); Prefs.apply(SET()); rerender(); };
  $('sSay').onclick = e => Prefs.say('Ahoj' + (Prefs.call() ? ', ' + Prefs.call() : '') + '. Takhle ti budu předčítat.', e.currentTarget);
  $('sNz').onclick = () => { noise(NZ.kind ? '' : (SET().noise || 'brown')); rerender(); };
  $('sReset').onclick = () => { if (!confirm('Opravdu smazat postup? Profil a nastavení zůstanou.')) return; const k = FRESH(); ['done', 'cards', 'checks', 'open', 'stamps', 'badges', 'stat', 'ms', 'dayDone', 'en', 'low'].forEach(x => P[x] = k[x]); P.quotes = [0, 1, 3]; save(); rerender(); toast('Postup smazán.'); };
}
function bindSettings() {
  app.querySelectorAll('[data-set]').forEach(el => {
    const k = el.dataset.set;
    const ev = el.type === 'range' ? 'input' : 'change';
    el.addEventListener(ev, () => {
      P.set = P.set || {};
      const v = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
      if (k === 'dys') { if (v) Object.assign(P.set, Prefs.DYS); else ['font', 'ls', 'ws', 'lh', 'mw', 'bg'].forEach(x => delete P.set[x]); }
      else if (k === 'fsBig') P.set.fs = v ? 1.25 : 1;
      else P.set[k] = ['brk', 'hyper'].includes(k) ? +v : v;
      if (k === 'hc' && v) P.set.theme = P.set.theme || 'papir';
      Prefs.apply(SET());
      if (el.type === 'range') { const o = $('o_' + k); if (o) o.textContent = FMT[k](v); clearTimeout(bindSettings.t); bindSettings.t = setTimeout(save, 400); if (k === 'vol' && NZ.kind) noise(NZ.kind); return; }
      save();
      if (['dys', 'font', 'bg', 'calm', 'jokes', 'noise'].includes(k)) rerender();
    });
  });
}

/* ---------- kartičky ---------- */
function deck(s) {
  const out = [];
  (s.chapters || []).forEach(c => (c.cards || []).forEach((x, i) => out.push({ k: c.id + '.' + i, f: x[0], b: x[1], g: c.t })));
  if (s.id === 'rp' && window.RP_LAT) window.RP_LAT.forEach((x, i) => out.push({ k: 'lat' + i, f: x[1], b: x[2], g: 'Latina · ' + x[0] }));
  return out;
}
let CARD = null;
function viewCards(s) {
  const D = deck(s), L = P.cards[s.id] || (P.cards[s.id] = {});
  const todo = D.filter(x => (L[x.k] || 0) < 2).sort((a, b) => (L[a.k] || 0) - (L[b.k] || 0));
  if (!CARD || CARD.s !== s.id || !todo.find(x => x.k === CARD.k)) CARD = todo[0] ? { s: s.id, k: todo[0].k, back: false } : null;
  const c = CARD && D.find(x => x.k === CARD.k);
  app.innerHTML = `${crumbs([['Hry', '#hry'], [s.short || s.name, '#h/' + s.id], ['Kartičky']])}<h1>Kartičky</h1>
  <p class="sub">Zbývá ${todo.length} z ${D.length}. Kartička je „umím“, když ji dvakrát za sebou dáš.</p>
  ${c ? `<div class="fc" style="--c:${col(s)}"><p class="mute" style="text-align:center">${esc(c.g)}</p>
    <button class="card ${CARD.back ? 'back' : ''}" id="flip">${CARD.back ? c.b : esc(c.f)}<span class="hint">${CARD.back ? 'odpověď' : 'klepni pro otočení'}</span></button>
    <div class="row" style="justify-content:center;margin-top:12px">${Prefs.sayBtn('Přečíst kartičku').replace('class="say"', `class="say" data-text="${esc((CARD.back ? c.b : c.f).replace(/<[^>]+>/g, ''))}"`)}
    ${CARD.back ? `<button class="btn" data-cv="0">Ještě ne</button><button class="btn p" data-cv="1">Umím</button>` : ''}</div></div>`
    : `<div class="now"><div class="t"><b>Všechno umíš 🎉</b><span>Kartičky z tohohle předmětu máš hotové.</span></div><button class="btn" id="reset">Začít znovu</button></div>`}`;
  if ($('flip')) $('flip').onclick = () => { CARD.back = !CARD.back; viewCards(s); };
  if ($('reset')) $('reset').onclick = () => { P.cards[s.id] = {}; save(); viewCards(s); };
  document.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => {
    const ok = b.dataset.cv === '1';
    L[c.k] = ok ? (L[c.k] || 0) + 1 : 0;
    if (ok && L[c.k] === 2) inc('cards');
    const rest = todo.filter(x => x.k !== c.k || !ok || L[c.k] < 2);
    const others = rest.filter(x => x.k !== c.k);
    CARD = others.length ? { s: s.id, k: others[Math.floor(Math.random() * Math.min(5, others.length))].k, back: false } : rest.length ? { s: s.id, k: rest[0].k, back: false } : null;
    if (!CARD) gameEnd('karticky', {}, true);
    save(); viewCards(s);
  });
}

/* ---------- kliky ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.done) {
    const [sid, id] = D.done.split('|'), s = subj(sid), k = key(s, id);
    if (D.next) {
      const was = !!P.done[k]; if (!was) P.done[k] = T(); save(); if (!was) onTaskDone(s, id);
      const n = leftToday()[0], nx = n ? null : nextIn(s, id);
      location.hash = n ? '#u/' + n.s.id + '/' + encodeURIComponent(n.it.id) : nx ? '#u/' + s.id + '/' + encodeURIComponent(nx) : '#p/' + s.id;
      return;
    }
    if (P.done[k]) delete P.done[k]; else { P.done[k] = T(); onTaskDone(s, id); }
    save(); rerender();
  } else if (D.chk) {
    const [sid, i] = D.chk.split('|'); const m = P.checks[sid] || (P.checks[sid] = {}); m[i] = !m[i]; save(); rerender();
  } else if (D.ms) {
    const [k, i] = D.ms.split('|'); const m = P.ms[k] || (P.ms[k] = {}); m[i] = !m[i]; save(); rerender();
  } else if (D.open) { P.open[D.open] = 1; rerender(); }
});

/* Jsem ztracená */
$('lostB').onclick = () => {
  const n = leftToday()[0];
  modal(`<h2>To je v pořádku.</h2>
   <p class="calm">Nadechni se. Nemusíš teď zvládnout všechno – jen jednu malou věc.</p>
   <div class="breath" aria-hidden="true"></div>
   ${n ? `<p>Tvůj jeden krok: <b>${esc(n.it.t)}</b><br><span class="mute">${esc(n.s.short)} · ${n.it.min || 0} minut</span></p>
   <div class="row"><a class="abtn" href="#u/${n.s.id}/${encodeURIComponent(n.it.id)}" data-x="1">Udělám jen tohle</a><button class="abtn ghost" id="l2">Jen 2 minuty</button></div>`
   : `<p>Teď nemáš nic naplánovaného. Dej si vodu a chvilku odpočinku, nebo si zahraj krátkou hru.</p><div class="row"><a class="abtn" href="#hry" data-x="1">🎮 Krátká hra</a><button class="abtn ghost" id="l5">Pauza 5 minut</button></div>`}`, () => {
    if ($('l2')) $('l2').onclick = () => { closeModal(); timerStart(2, n.it.t, 'two', { s: n.s.id, id: n.it.id }); location.hash = '#u/' + n.s.id + '/' + encodeURIComponent(n.it.id); };
    if ($('l5')) $('l5').onclick = () => { closeModal(); timerStart(5, 'Pauza', 'pause'); };
  });
};

/* účet */
Cloud.init({ table: 'studium', get: () => P, status: t => { $('accL').textContent = /Synchronizováno/.test(t) ? 'Synchronizováno' : 'Účet'; $('accB').title = t; },
  set: R => { const me = P.me, st = P.set; P = Object.assign(FRESH(), R); if (!P.me && me) P.me = me; if ((!P.set || !Object.keys(P.set).length) && st) P.set = st; if (!P.quotes || !P.quotes.length) P.quotes = [0, 1, 3]; try { localStorage.setItem('studium', JSON.stringify(P)); } catch (e) {} Prefs.apply(SET()); rerender(); } });
$('accB').onclick = () => Cloud.show();

window.Hry && Hry.init({ app, esc, subj, subjects, items, col, save, timerStart, end: gameEnd, sayBtn: say, g, set: SET, setRate: r => { P.set.rate = r; save(); }, get P() { return P; } });
/* plánovač ve stejném okně mění nastavení a profil → převzít, ať je další uložení nepřepíše */
addEventListener('storage', e => {
  if (e.key !== 'studium' || !e.newValue) return;
  let n; try { n = JSON.parse(e.newValue); } catch (x) { return; }
  if ((n.ts || 0) > (P.ts || 0)) P = Object.assign(FRESH(), n); else { P.set = n.set || {}; if (n.me) P.me = n.me; }
  Prefs.apply(SET()); if (!app.contains(document.activeElement)) rerender();
});
Prefs.apply(SET());
P.sum = summary(); try { localStorage.setItem('studium', JSON.stringify(P)); } catch (e) {}
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { if (/nastaveni/.test(location.hash)) rerender(); };
route();
}
