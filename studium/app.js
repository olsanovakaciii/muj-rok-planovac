// Studijní portál – logika. Stav P se ukládá do localStorage 'studium' a do Supabase (tabulka studium).
// Do P.sum se zapisuje souhrn (zkoušky, dnešní plán, plán na 3 týdny), který čte plánovač.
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
const fmtD = s => parse(s).toLocaleDateString('cs-CZ', { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' });

/* ---------- stav ---------- */
let P = { done: {}, exam: {}, own: [], cards: {}, checks: {}, open: {}, passed: {} };
try { const l = localStorage.getItem('studium'); if (l) P = Object.assign(P, JSON.parse(l)); } catch (e) {}
function save() {
  P.sum = summary();
  Cloud.save();
  try { localStorage.setItem('studium', JSON.stringify(P)); } catch (e) {}
}

/* ---------- předměty ---------- */
const BUILT = [window.SUBJ_TP, window.SUBJ_UVP, window.SUBJ_OSP, window.SUBJ_UDS, window.SUBJ_RP, window.SUBJ_MUDN].filter(Boolean);
const COL = { rp: 'var(--rp)', mudn: 'var(--mudn)', tp: 'var(--tp)', uvp: 'var(--uvp)', osp: 'var(--osp)' };
function subjects() {
  return [...BUILT.map(s => ({ ...s, exam: P.exam[s.id] || s.exam, built: !!(s.chapters && s.chapters.length) })),
          ...P.own.map(o => ({ ...o, chapters: [], built: false }))];
}
const subj = id => subjects().find(s => s.id === id);
const col = s => COL[s.id] || 'var(--own)';
const isOwn = s => P.own.some(o => o.id === s.id);
const rank = s => passed(s) ? 2 : s.exam && between(T(), s.exam) < 0 ? 1 : 0;
const sorted = () => [...subjects()].sort((a, b) => rank(a) - rank(b) || (a.exam || '9').localeCompare(b.exam || '9'));
function items(s) {
  const m = {};
  (s.chapters || []).forEach(c => c.items.forEach(i => m[i.id] = { ...i, ch: c }));
  Object.entries(s.extra || {}).forEach(([k, v]) => m[k] = { id: k, ...v });
  (s.exams || []).forEach(x => m[x.id] = { id: x.id, k: 'x', min: x.min || s.examMin || 15, p: x.src, ...x });
  return m;
}
function order(s) {
  const o = s.planOrder ? [...s.planOrder] : [...new Set(Object.values(s.fixedPlan || {}).flat())];
  const last = s.lastDay || ['rano'];
  return o.filter(id => !last.includes(id));
}
const key = (s, id) => s.id + ':' + id;
const isDone = (s, id) => !!P.done[key(s, id)];
const passed = s => (P.passed || (P.passed = {}))[s.id];

/* Plán: zbylé úkoly se rozpočítají rovnoměrně do dnů před zkouškou. Den zkoušky = ranní opakování. */
function plan(s) {
  if (!s.exam || !s.built) return { days: {}, left: 0, all: 0 };
  const t = T();
  if (passed(s)) { const o = order(s); return { days: {}, left: o.filter(id => !isDone(s, id)).length, all: o.length, past: true }; }
  const ex = s.exam.slice(0, 10), d = between(t, ex), M = items(s);
  const ord = order(s).filter(id => M[id]);
  const doneToday = ord.filter(id => P.done[key(s, id)] === t);
  const rest = ord.filter(id => !isDone(s, id));
  const days = {};
  if (d < 0) return { days, left: rest.length, all: ord.length, past: true };
  if (d === 0) { days[t] = [...doneToday, ...(s.lastDay || ['rano']).filter(id => M[id])]; return { days, left: rest.length, all: ord.length }; }
  const n = Math.ceil((rest.length + doneToday.length) / d);
  days[t] = [...doneToday, ...rest.slice(0, Math.max(0, n - doneToday.length))];
  let i = Math.max(0, n - doneToday.length);
  const per = Math.ceil((rest.length - i) / Math.max(1, d - 1));
  for (let k = 1; k < d; k++) { days[addD(t, k)] = rest.slice(i, i + per); i += per; }
  days[ex] = (s.lastDay || ['rano']).filter(id => M[id]);
  return { days, left: rest.length, all: ord.length };
}
function todayList() {
  const t = T(), out = [];
  subjects().filter(s => s.built).sort((a, b) => (a.exam || '').localeCompare(b.exam || '')).forEach(s => {
    const M = items(s); (plan(s).days[t] || []).forEach(id => M[id] && out.push({ s, it: M[id] }));
  });
  return out;
}
function nextUp() { return todayList().find(x => !isDone(x.s, x.it.id)); }

function summary() {
  const t = T(), exams = [], pl = {}, today = [];
  subjects().forEach(s => {
    if (s.exam && !passed(s)) exams.push({ n: s.name, d: s.exam, kind: s.kind || 'zkouška', room: s.room || '' });
    if (!s.built) return;
    const M = items(s), p = plan(s);
    Object.entries(p.days).forEach(([d, ids]) => {
      if (between(t, d) > 21) return;
      const left = ids.filter(id => !isDone(s, id) || d === t);
      const x = pl[d] || (pl[d] = { n: 0, min: 0 });
      x.n += left.length; x.min += left.reduce((a, id) => a + (M[id]?.min || 0), 0);
    });
  });
  todayList().forEach(({ s, it }) => today.push({ t: it.t, s: s.short || s.name, min: it.min || 0, done: isDone(s, it.id) }));
  return { exams, plan: pl, today, at: Date.now() };
}

/* ---------- časovač ---------- */
let TM = null;
function timerStart(min, label) {
  clearInterval(TM?.iv);
  TM = { end: Date.now() + min * 60e3, label, paused: 0 };
  TM.iv = setInterval(timerDraw, 1000); timerDraw();
}
function timerDraw() {
  const el = $('timer');
  if (!TM) { el.hidden = true; return; }
  const left = Math.max(0, Math.round(((TM.paused || TM.end) - (TM.paused ? 0 : Date.now())) / 1000));
  const sec = TM.paused ? Math.round(TM.paused / 1000) : left;
  el.hidden = false;
  el.innerHTML = `<div><b>${pad(Math.floor(sec / 60))}:${pad(sec % 60)}</b><small>${esc(TM.label)}</small></div>
   <button id="tmP" aria-label="${TM.paused ? 'Pokračovat' : 'Pozastavit'}">${TM.paused ? '▶' : '❚❚'}</button><button id="tmX" aria-label="Zavřít časovač">✕</button>`;
  $('tmP').onclick = () => { if (TM.paused) { TM.end = Date.now() + TM.paused; TM.paused = 0; } else TM.paused = TM.end - Date.now(); timerDraw(); };
  $('tmX').onclick = () => { clearInterval(TM.iv); TM = null; timerDraw(); };
  if (!TM.paused && left === 0) {
    clearInterval(TM.iv);
    const brk = /Pauza/.test(TM.label);
    el.innerHTML = `<div><b>${brk ? 'Konec pauzy' : 'Hotovo!'}</b><small>${brk ? 'Jdeme na další kousek.' : 'Dej si 5 minut pauzu.'}</small></div>
      ${brk ? '' : '<button id="tmB" aria-label="Pauza 5 minut">☕</button>'}<button id="tmX" aria-label="Zavřít">✕</button>`;
    $('tmX').onclick = () => { TM = null; timerDraw(); };
    if (!brk) $('tmB').onclick = () => timerStart(5, 'Pauza');
    try { navigator.vibrate && navigator.vibrate(300); } catch (e) {}
  }
}

/* ---------- obrazovky ---------- */
const app = $('app');
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'dnes';
  const [r, a, b] = h.split('/');
  document.querySelectorAll('.tabs a').forEach(x => x.classList.toggle('on', x.dataset.r === (r === 'p' || r === 'u' ? 'predmety' : r === 'k' || r === 'h' ? 'karticky' : r)));
  window.Hry && Hry.stop();
  if (r === 'h' && window.Hry && Hry.route(a, b, h.split('/')[3])) {}
  else if (r === 'p' && subj(a)) viewSubj(subj(a));
  else if (r === 'u' && subj(a)) viewItem(subj(a), b);
  else if (r === 'predmety') viewSubjects();
  else if (r === 'karticky') viewDecks();
  else if (r === 'k' && subj(a)) viewCards(subj(a));
  else viewToday();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);

function countdown(s) {
  if (passed(s)) return '<span class="tag done">Splněno ✓</span>';
  if (!s.exam) return '<span class="mute">Termín zatím není</span>';
  const n = between(T(), s.exam);
  return n < 0 ? '<span class="mute">Proběhlo – otevři a označ, jak to dopadlo</span>' : n === 0 ? '<b>Dnes!</b>' : `<b>za ${n} ${dny(n)}</b>`;
}
function subjCard(s) {
  const p = plan(s), pc = p.all ? Math.round((p.all - p.left) / p.all * 100) : 0;
  return `<a class="card tab ${passed(s) ? 'passed' : ''}" style="--c:${col(s)};display:block;color:inherit;text-decoration:none" href="#p/${s.id}">
    <span class="tag c" style="--c:${col(s)}">${esc(s.kind || 'zkouška')}</span>
    <h2 style="margin-top:8px">${esc(s.name)}</h2>
    <p style="margin:0 0 10px">${s.exam ? fmtD(s.exam) + ' · ' : ''}${countdown(s)}</p>
    ${s.built ? `<div class="bar" style="--c:${col(s)}"><i style="width:${pc}%"></i></div><p class="mute" style="margin:6px 0 0">Hotovo ${p.all - p.left} z ${p.all} úkolů</p>` : '<p class="mute" style="margin:0">Zatím jen termín – podklady k učení nemám</p>'}
  </a>`;
}
function itemRow(s, it) {
  const d = isDone(s, it.id);
  return `<li class="${d ? 'done' : ''}"><button class="chk ${d ? 'on' : ''}" data-done="${s.id}|${esc(it.id)}" aria-label="${d ? 'Označit jako neudělané' : 'Hotovo'}: ${esc(it.t)}"></button>
   <a href="#u/${s.id}/${encodeURIComponent(it.id)}"><b>${esc(it.t)}</b><br><span class="mute">${esc(s.short || s.name)}${it.p ? ' · ' + esc(it.p) : ''} · ${it.min || 0} min</span></a></li>`;
}

function viewToday() {
  const hr = new Date().getHours(), L = todayList(), nx = nextUp();
  const left = L.filter(x => !isDone(x.s, x.it.id)), min = left.reduce((a, x) => a + (x.it.min || 0), 0);
  app.innerHTML = `
  <h1>${hr < 10 ? 'Dobré ráno' : hr < 18 ? 'Ahoj' : 'Dobrý večer'}, jdeme na to</h1>
  <p class="sub">${new Date().toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' })} · ${L.length ? `dnes zbývá ${left.length} ${left.length === 1 ? 'úkol' : left.length < 5 ? 'úkoly' : 'úkolů'}, asi ${min} min` : 'dnes nemáš naplánované učení'}</p>
  ${nx ? `<div class="now"><div class="t"><span>Co mám dělat teď</span><b>${esc(nx.it.t)}</b><span>${esc(nx.s.short)} · ${nx.it.min || 0} min${nx.it.p ? ' · ' + esc(nx.it.p) : ''}</span></div>
    <a class="btn p" href="#u/${nx.s.id}/${encodeURIComponent(nx.it.id)}">Začít</a></div>` : L.length ? `<div class="now"><div class="t"><b>Dnešek je hotový 🎉</b><span>Všechno splněno. Odpočiň si.</span></div></div>` : ''}
  <div class="grid">
   <div class="card" style="grid-column:1/-1"><h2>Dnešní plán</h2>
    ${L.length ? '<ul class="list">' + L.map(x => itemRow(x.s, x.it)).join('') + '</ul>' : '<p class="mute">Žádný předmět nemá zkoušku v budoucnu. V části <a href="#predmety">Předměty</a> si nastav termíny a plán se sám rozpočítá do dnů.</p>'}
   </div>
   ${sorted().map(subjCard).join('')}
  </div>`;
}

function viewSubjects() {
  app.innerHTML = `<h1>Předměty</h1><p class="sub">Termíny zkoušek se samy ukážou v kalendáři plánovače.</p>
  <div class="grid">${sorted().map(subjCard).join('')}
   <form class="card" id="ownF"><h2>Přidat předmět</h2>
    <p class="mute" style="margin-top:0">Pro předměty bez připraveného materiálu – hlídá jen termín.</p>
    <div class="aform"><input class="f" id="oN" placeholder="Název (např. Ústavní právo)" required aria-label="Název předmětu">
    <select class="f" id="oK" aria-label="Druh"><option>zkouška</option><option>zápočet</option><option>test</option></select>
    <input class="f" id="oD" type="datetime-local" required aria-label="Datum a čas">
    <button class="abtn">Přidat</button></div></form>
  </div>`;
  $('ownF').onsubmit = e => { e.preventDefault(); P.own.push({ id: 'o' + uid(), name: $('oN').value.trim(), short: $('oN').value.trim(), kind: $('oK').value, exam: $('oD').value }); save(); route(); };
}

function viewSubj(s) {
  const p = plan(s), t = T();
  const chs = (s.chapters || []).map(c => `<h3 class="chap">${esc(c.n)}. ${esc(c.t)} <span class="mute">${esc(c.p || '')}</span></h3>
     <ul class="list">${c.items.map(it => itemRow(s, { ...it, ch: c })).join('')}</ul>`).join('');
  const M = items(s), exs = (s.exams || []).map(x => itemRow(s, M[x.id])).join('');
  const checks = (s.checks || []).map((c, i) => { const on = P.checks[s.id]?.[i]; return `<li class="${on ? 'done' : ''}"><button class="chk ${on ? 'on' : ''}" data-chk="${s.id}|${i}" aria-label="Umím: ${esc(c)}"></button><b style="font-weight:400">${esc(c)}</b></li>`; }).join('');
  const nextDays = Object.entries(p.days).filter(([d]) => d >= t).slice(0, 7);
  app.innerHTML = `<p><a href="#predmety">← Předměty</a></p>
  <span class="tag c" style="--c:${col(s)}">${esc(s.kind || 'zkouška')}</span>
  <h1 style="margin-top:8px">${esc(s.name)}</h1>
  <p class="sub">${s.exam ? fmtD(s.exam) + (s.exam.length > 10 ? ' v ' + s.exam.slice(11, 16) : '') + (s.room ? ', ' + esc(s.room) : '') + ' · ' : ''}${countdown(s)}</p>
  ${s.ai ? '<p class="hint">Výtah k tématům připravil Claude podle sylabu ze STAGu. Je to pomůcka na opakování – když se něco liší od skript nebo přednášky, platí skripta.</p>' : ''}
  <div class="grid">
   <div class="card"><h2>Termín</h2>
    ${passed(s) ? `<p><span class="tag done">Splněno ✓</span> <span class="mute">${fmtD(passed(s))}</span></p>` : `<div class="row" style="margin-bottom:10px"><button type="button" class="abtn" id="pass">✓ Předmět splněn</button></div>`}
    ${passed(s) ? `<button type="button" class="alink" id="undo">Klikla jsem omylem – vrátit</button>` : ''}
    <form class="aform" id="exF" ${passed(s) ? 'hidden' : ''}><input class="f" type="datetime-local" id="exD" value="${esc((s.exam || '').slice(0, 16))}" aria-label="Datum a čas zkoušky">
    <div class="row"><button class="abtn">Uložit termín</button>${!isOwn(s) && P.exam[s.id] ? '<button type="button" class="abtn ghost" id="exR">Původní</button>' : ''}${isOwn(s) ? '<button type="button" class="abtn ghost" id="ownDel">Smazat předmět</button>' : ''}</div></form>
    ${s.pass ? `<p class="mute">${esc(s.pass)}</p>` : ''}
   </div>
   ${s.built ? `<div class="card"><h2>Plán na další dny</h2>${nextDays.length ? '<ul class="list">' + nextDays.map(([d, ids]) => `<li><b style="flex:1;font-weight:500">${d === t ? 'Dnes' : fmtD(d)}</b><span class="mute">${ids.length} úkolů · ${ids.reduce((a, id) => a + (M[id]?.min || 0), 0)} min</span></li>`).join('') + '</ul>' : '<p class="mute">Zkouška už proběhla. Nastav nový termín a plán se znovu rozpočítá.</p>'}
     <div class="row" style="margin-top:10px"><a class="btn p s" href="#h/${s.id}">Procvičit</a><a class="btn s" href="#k/${s.id}">Kartičky</a></div></div>` : ''}
   ${s.links?.length ? `<div class="card"><h2>Materiály</h2><ul class="list">${s.links.map(l => `<li><a href="${esc(l.u)}" target="_blank" rel="noopener"><b>${esc(l.t)}</b></a></li>`).join('')}</ul>${s.material ? `<p class="mute">Učíš se z: ${esc(s.material)}</p>` : ''}</div>` : ''}
  </div>
  ${chs ? `<div class="card" style="margin-top:16px"><h2>Kapitoly</h2>${chs}</div>` : ''}
  ${exs ? `<div class="card" style="margin-top:16px"><h2>Cvičné ${s.kind === 'zápočet' ? 'zápočty' : 'zkoušky'}</h2><ul class="list">${exs}</ul></div>` : ''}
  ${checks ? `<div class="card" style="margin-top:16px"><h2>Než půjdeš ke zkoušce</h2><ul class="list">${checks}</ul></div>` : ''}`;
  if ($('pass')) $('pass').onclick = () => { P.passed[s.id] = T(); save(); route(); };
  if ($('undo')) $('undo').onclick = () => { delete P.passed[s.id]; save(); route(); };
  $('exF').onsubmit = e => { e.preventDefault(); const v = $('exD').value; if (!v) return; delete P.passed[s.id]; if (isOwn(s)) P.own.find(o => o.id === s.id).exam = v; else P.exam[s.id] = v; save(); route(); };
  if ($('exR')) $('exR').onclick = () => { delete P.exam[s.id]; save(); route(); };
  if ($('ownDel')) $('ownDel').onclick = () => { if (confirm('Smazat předmět ' + s.name + '?')) { P.own = P.own.filter(o => o.id !== s.id); save(); location.hash = '#predmety'; } };
}

function viewItem(s, id) {
  const it = items(s)[id];
  if (!it) { location.hash = '#p/' + s.id; return; }
  const d = isDone(s, id);
  const qa = (it.q || []).map((q, i) => {
    const pair = Array.isArray(q) ? q : [q, it.s?.[i]];
    const o = P.open[key(s, id) + i];
    return `<div class="q"><b>${i + 1}.</b> ${esc(pair[0]).replace(/\n/g, '<br>')}
      ${pair[1] ? (o ? `<div class="a">${esc(pair[1]).replace(/\n/g, '<br>')}</div>` : `<div class="row" style="margin-top:8px"><button class="btn s" data-open="${esc(key(s, id) + i)}">Ukázat odpověď</button></div>`) : ''}</div>`;
  }).join('');
  app.innerHTML = `<div class="item" style="--c:${col(s)}"><p><a href="#p/${s.id}">← ${esc(s.name)}</a></p>
  <span class="tag c" style="--c:${col(s)}">${esc({ b: 'čtení + kvíz', z: 'zkus sama', x: 'cvičná zkouška', r: 'opakování' }[it.k] || 'úkol')}</span>
  <h1 style="margin-top:8px">${esc(it.t)}</h1>
  <p class="sub">${it.ch ? 'Kapitola ' + esc(it.ch.n) + ' · ' : ''}${esc(it.p || '')} · ${it.min || 0} min</p>
  <div class="row"><button class="btn p" id="go">▶ Spustit časovač ${it.min || 10} min</button>
   <button class="btn" data-done="${s.id}|${esc(id)}">${d ? '✓ Hotovo (zrušit)' : 'Hotovo'}</button></div>
  ${it.task ? `<div class="task">${esc(it.task)}</div>` : ''}
  ${it.src && it.k === 'x' ? `<p class="mute">${esc(it.src)}</p>` : ''}
  ${it.lat ? `<div class="lat">${esc(it.lat)}</div>` : ''}${it.cz ? `<p>${esc(it.cz)}</p>` : ''}
  ${it.ex?.length ? `<div class="card" style="margin:16px 0"><h2>Co si zapamatovat</h2><ul class="ex">${it.ex.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
  ${qa ? `<div class="card" style="margin:16px 0"><h2>${it.k === 'x' ? 'Otázky' : 'Kvíz'}</h2><p class="mute" style="margin-top:0">Nejdřív odpověz nahlas nebo na papír, pak si odpověď zkontroluj.</p>${qa}</div>` : ''}
  <div class="row" style="margin-top:16px"><button class="btn p" data-done="${s.id}|${esc(id)}" data-next="1">${d ? 'Další úkol →' : 'Hotovo, další →'}</button></div></div>`;
  $('go').onclick = () => timerStart(it.min || 10, it.t);
}

/* kartičky */
function deck(s) {
  const out = [];
  (s.chapters || []).forEach(c => (c.cards || []).forEach((x, i) => out.push({ k: c.id + '.' + i, f: x[0], b: x[1], g: c.t })));
  if (s.id === 'rp' && window.RP_LAT) window.RP_LAT.forEach((x, i) => out.push({ k: 'lat' + i, f: x[1], b: x[2], g: 'Latina · ' + x[0] }));
  return out;
}
function viewDecks() {
  const S = subjects().filter(s => deck(s).length);
  app.innerHTML = `<h1>Procvičit</h1><p class="sub">Kvízy, kartičky, spojovačky, mapy, příběhy a cvičné zkoušky. Vyber předmět.</p>
  <div class="grid">${S.map(s => { const D = deck(s), k = D.filter(x => (P.cards[s.id]?.[x.k] || 0) >= 2).length, A = window.Hry ? Hry.acts(s) : [];
    return `<div class="card tab" style="--c:${col(s)}"><h2>${esc(s.name)}</h2><p class="mute" style="margin:0 0 8px">Kartičky: umíš ${k} z ${D.length}</p><div class="bar" style="--c:${col(s)}"><i style="width:${Math.round(k / D.length * 100)}%"></i></div>
      <div class="row" style="margin-top:12px">${A.map(([g, t]) => `<a class="btn s" href="${g === 'karticky' ? '#k/' + s.id : '#h/' + s.id + '/' + g}">${t}</a>`).join('')}</div></div>`; }).join('')}</div>`;
}
let CARD = null;
function viewCards(s) {
  const D = deck(s), L = P.cards[s.id] || (P.cards[s.id] = {});
  const todo = D.filter(x => (L[x.k] || 0) < 2).sort((a, b) => (L[a.k] || 0) - (L[b.k] || 0));
  if (!CARD || CARD.s !== s.id || !todo.find(x => x.k === CARD.k)) CARD = todo[0] ? { s: s.id, k: todo[0].k, back: false } : null;
  const c = CARD && D.find(x => x.k === CARD.k);
  app.innerHTML = `<p><a href="#h/${s.id}">← Procvičit: ${esc(s.name)}</a></p><h1>Kartičky</h1>
  <p class="sub">Zbývá ${todo.length} z ${D.length}. Kartička je „umím“, když ji dvakrát za sebou dáš.</p>
  ${c ? `<div class="fc" style="--c:${col(s)}"><p class="mute" style="text-align:center">${esc(c.g)}</p>
    <button class="card ${CARD.back ? 'back' : ''}" id="flip">${CARD.back ? c.b : esc(c.f)}<span class="hint">${CARD.back ? 'odpověď' : 'klepni pro otočení'}</span></button>
    ${CARD.back ? `<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" data-cv="0">Ještě ne</button><button class="btn p" data-cv="1">Umím</button></div>` : ''}</div>`
    : `<div class="now"><div class="t"><b>Všechno umíš 🎉</b><span>Kartičky z tohohle předmětu máš hotové.</span></div><button class="btn" id="reset">Začít znovu</button></div>`}`;
  if ($('flip')) $('flip').onclick = () => { CARD.back = !CARD.back; viewCards(s); };
  if ($('reset')) $('reset').onclick = () => { P.cards[s.id] = {}; save(); viewCards(s); };
  document.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => {
    L[c.k] = b.dataset.cv === '1' ? (L[c.k] || 0) + 1 : 0; save();
    const rest = todo.filter(x => x.k !== c.k); CARD = rest.length ? { s: s.id, k: rest[Math.floor(Math.random() * Math.min(5, rest.length))].k, back: false } : null;
    if (b.dataset.cv !== '1' && rest.length) { /* neznámou kartičku vrátíme o kus dál */ }
    viewCards(s);
  });
}

/* ---------- kliky ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.done) {
    const [sid, id] = D.done.split('|'), s = subj(sid), k = key(s, id);
    if (D.next) { if (!P.done[k]) P.done[k] = T(); save(); const n = nextUp(); location.hash = n ? '#u/' + n.s.id + '/' + encodeURIComponent(n.it.id) : '#dnes'; return; }
    if (P.done[k]) delete P.done[k]; else P.done[k] = T();
    save(); route();
  } else if (D.chk) {
    const [sid, i] = D.chk.split('|'); const m = P.checks[sid] || (P.checks[sid] = {}); m[i] = !m[i]; save(); route();
  } else if (D.open) { P.open[D.open] = 1; route(); }
});

/* Jsem ztracená */
$('lostB').onclick = () => {
  const n = nextUp(), dl = $('lost');
  dl.innerHTML = `<h2>To je v pořádku.</h2>
   <p class="calm">Nadechni se. Nemusíš teď zvládnout všechno – jen jednu malou věc.</p>
   ${n ? `<p>Tvůj jeden krok: <b>${esc(n.it.t)}</b><br><span class="mute">${esc(n.s.short)} · ${n.it.min || 0} minut</span></p>
   <div class="row"><a class="abtn" style="text-decoration:none;display:inline-flex;align-items:center" href="#u/${n.s.id}/${encodeURIComponent(n.it.id)}" id="lostGo">Udělám jen tohle</a><button class="abtn ghost" id="lostX">Zavřít</button></div>`
   : `<p>Na dnešek nemáš nic dalšího. Dej si vodu a chvilku odpočinku.</p><div class="row"><button class="abtn ghost" id="lostX">Zavřít</button></div>`}`;
  dl.showModal();
  $('lostX').onclick = () => dl.close();
  if ($('lostGo')) $('lostGo').onclick = () => dl.close();
};

/* účet */
Cloud.init({ table: 'studium', get: () => P, status: t => { $('accL').textContent = /Synchronizováno/.test(t) ? 'Synchronizováno' : 'Účet'; $('accB').title = t; },
  set: R => { P = Object.assign({ done: {}, exam: {}, own: [], cards: {}, checks: {}, open: {}, passed: {} }, R); try { localStorage.setItem('studium', JSON.stringify(P)); } catch (e) {} route(); } });
$('accB').onclick = () => Cloud.show();

window.Hry && Hry.init({ app, esc, subj, subjects, items, col, save, timerStart, get P() { return P; } });
P.sum = summary(); try { localStorage.setItem('studium', JSON.stringify(P)); } catch (e) {}
route();
}
