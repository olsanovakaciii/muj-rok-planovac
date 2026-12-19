// Studijní portál – procvičování (krok 2): kvíz, spojovačky, časová osa, lidé, mapy, příběhy,
// čísla předpisů, citace, poslech a cvičné zkoušky s časomírou. Volá se z app.js přes Hry.route().
window.Hry = (() => {
  let A; // pomocníci z app.js: {app, esc, subj, items, col, save, P, timerStart}
  const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const pick = (a, n) => shuf(a).slice(0, n);
  const nl = s => A.esc(s).replace(/\n/g, '<br>');
  const back = (s, t) => `<p><a href="#h/${s.id}">← ${A.esc(t || 'Procvičit: ' + s.name)}</a></p>`;
  const head = (s, h, sub) => `${back(s)}<h1>${h}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}`;
  const score = (ok, n) => `<span class="tag">${ok} / ${n}</span>`;

  /* ---------- přehled aktivit ---------- */
  function acts(s) {
    const M = window.SUBJ_MUDN && s.id === 'mudn', R = s.id === 'rp', L = [];
    const qn = qpool(s).length, mn = (s.chapters || []).filter(c => c.match && c.match.length >= 3).length;
    const vn = (s.chapters || []).filter(c => c.items.some(i => i.ex && i.ex.length)).length;
    if (vn) L.push(['video', '▶ Kapitoly jako video', `${vn} kapitol – snímky jdou samy a čtou se nahlas`]);
    if (qn) L.push(['kviz', 'Kvíz', `${qn} otázek z celého předmětu, 10 náhodně`]);
    if (rpool(s).length >= 6) L.push(['rych', '⚡ Rychlovka 60 s', `kolik trefíš za minutu? rekord: ${A.P.best?.[s.id + ':rych'] || 0}`]);
    if (mpool(s).length >= 6) L.push(['pex', '🧩 Pexeso', 'otáčej karty a hledej dvojice']);
    L.push(['karticky', 'Kartičky', 'otoč, řekni, označ jestli umíš']);
    if (mn) L.push(['spoj', 'Spojovačky', `${mn} kapitol – spoj pojem s vysvětlením`]);
    if (s.exams?.length) L.push(['zk', 'Cvičné ' + (s.kind === 'zápočet' ? 'zápočty' : 'zkoušky'), `${s.exams.length}× nanečisto s časomírou`]);
    if (M) {
      L.push(['osa', 'Časová osa', `${s.bigTime.length} letopočtů – prohlížej a řaď`]);
      L.push(['lide', 'Prezidenti a lidé', 'kdo je kdo, s fotkami']);
      if (window.CZ_MAPY) L.push(['mapy', 'Mapy v čase', 'jak se měnilo území, od Velké Moravy po dnešek']);
      if (window.MUDN_PRIBEHY) L.push(['pribehy', 'Kapitoly jako příběhy', 'čti nebo poslouchej – jen fakta z materiálu']);
      if (window.MUDN_CIS) L.push(['cisla', 'Čísla předpisů', 'poznej zákon podle čísla, poznej ústavu']);
    }
    if (R) {
      if (window.RP_CIT) L.push(['citace', 'Citace pramenů', 'jak se čte D 1.1.1.pr. – a procvičení']);
      if (window.RP_AUDIO) L.push(['poslech', 'Poslech', 'kapitoly předčítané nahlas']);
    }
    return L;
  }
  function hub(s) {
    A.app.innerHTML = `<p><a href="#hry">← Hry</a></p><span class="tag c" style="--c:${A.col(s)}">${A.esc(s.kind)}</span>
     <h1 style="margin-top:8px">Procvičit: ${A.esc(s.name)}</h1><p class="sub">Vyber si, na co máš zrovna hlavu. Stačí 5 minut.</p>
     <div class="grid">${acts(s).map(([k, t, d]) => `<a class="card tab act" style="--c:${A.col(s)}" href="${k === 'karticky' ? '#k/' + s.id : '#h/' + s.id + '/' + k}"><h2>${t}</h2><p class="mute" style="margin:0">${d}</p></a>`).join('')}</div>`;
  }
  function all() {
    const S = A.subjects().filter(s => s.built);
    return S.map(s => ({ s, n: acts(s).length }));
  }

  /* ---------- otázka s výběrem ---------- */
  function mcq(box, o) {
    const opts = shuf([o.right, ...pick([...new Set(o.wrong.filter(w => w && w !== o.right))], 3)]);
    box.innerHTML = `<div class="card qz"><div class="row" style="justify-content:space-between"><span class="mute">${o.top || ''}</span>${o.sc || ''}</div>
      ${o.img ? `<img src="${o.img}" alt="" class="por">` : ''}<p class="qq">${o.q}</p>
      <div class="opts">${opts.map((x, i) => `<button class="opt" data-i="${i}">${A.esc(x)}</button>`).join('')}</div><div class="fb" role="status"></div></div>`;
    const bs = [...box.querySelectorAll('.opt')];
    bs.forEach(b => b.onclick = () => {
      if (box.dataset.done === '1') return; box.dataset.done = '1';
      const good = opts[+b.dataset.i] === o.right;
      bs.forEach(x => { if (opts[+x.dataset.i] === o.right) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); x.disabled = true; });
      box.querySelector('.fb').innerHTML = `<p><b>${good ? '✓ Přesně tak!' : 'Správně je: ' + A.esc(o.right)}</b>${o.why ? '<br><span class="mute">' + A.esc(o.why) + '</span>' : ''}</p><button class="btn p" id="nx">Další</button>`;
      box.querySelector('#nx').onclick = () => { box.dataset.done = ''; o.next(good); };
      box.querySelector('#nx').focus();
    });
  }

  /* ---------- kvíz z otázek u úkolů ---------- */
  function qpool(s) {
    const out = [];
    (s.chapters || []).forEach(c => c.items.forEach(it => (it.q || []).forEach(q => Array.isArray(q) && q[1] && out.push({ q: q[0], a: q[1], c: c.n + '. ' + c.t }))));
    return out;
  }
  function kviz(s) {
    const Q = pick(qpool(s), 10); let i = 0, ok = 0, open = false; const miss = [];
    const draw = () => {
      if (i >= Q.length) {
        A.app.innerHTML = head(s, 'Kvíz hotový', '') + `<div class="now"><div class="t"><b>${A.g('Věděla jsi', 'Věděl jsi', 'Správně')} ${ok} z ${Q.length}</b><span>${ok >= 8 ? 'Skvělé, tohle umíš.' : ok >= 5 ? 'Dobrý základ. Projdi si, co nevyšlo.' : 'V pohodě – teď víš, na co se podívat.'}</span></div><button class="btn p" id="again">Znovu</button></div>${A.end('kviz', { ok, n: Q.length })}
        ${miss.length ? `<div class="card"><h2>Na tohle se podívej</h2>${miss.map(x => `<div class="q"><b>${nl(x.q)}</b><div class="a">${nl(x.a)}</div><span class="mute">kap. ${A.esc(x.c)}</span></div>`).join('')}</div>` : ''}`;
        $('again').onclick = () => kviz(s);
        return;
      }
      const x = Q[i];
      A.app.innerHTML = head(s, 'Kvíz', 'Odpověz nahlas nebo na papír, pak si odpověď ukaž a poctivě se ohodnoť.') +
        `<div class="card qz"><div class="row" style="justify-content:space-between"><span class="mute">Otázka ${i + 1} z ${Q.length} · kap. ${A.esc(x.c)}</span>${score(ok, i)}</div>
        <p class="qq" data-read>${nl(x.q)}${A.sayBtn()}</p>${open ? `<div class="q" data-read><div class="a" style="margin:0;padding:0;border:0">${nl(x.a)}</div>${A.sayBtn('Přečíst odpověď')}</div>
        <div class="row"><button class="btn" id="no">${A.g('Nevěděla', 'Nevěděl', 'Nevím')}${A.g(' jsem', ' jsem', '')}</button><button class="btn p" id="yes">${A.g('Věděla jsem', 'Věděl jsem', 'Vím')}</button></div>` : '<button class="btn p" id="show">Ukázat odpověď</button>'}</div>`;
      if (open) { $('yes').onclick = () => { ok++; i++; open = false; draw(); }; $('no').onclick = () => { miss.push(x); i++; open = false; draw(); }; }
      else $('show').onclick = () => { open = true; draw(); };
    };
    draw();
  }
  const $ = id => document.getElementById(id);

  /* ---------- spojovačky ---------- */
  function spoj(s, ch) {
    const CH = (s.chapters || []).filter(c => c.match && c.match.length >= 3);
    const c = CH.find(x => x.id === ch);
    if (!c) {
      A.app.innerHTML = head(s, 'Spojovačky', 'Vyber kapitolu. Klepni na pojem vlevo a pak na to, co k němu patří vpravo.') +
        `<div class="grid">${CH.map(x => { const b = A.P.best?.[s.id + ':sp:' + x.id]; return `<a class="card tab act" style="--c:${A.col(s)}" href="#h/${s.id}/spoj/${x.id}"><h2>${A.esc(x.n)}. ${A.esc(x.t)}</h2><p class="mute" style="margin:0">${x.match.length} dvojic${b != null ? ' · nejlépe ' + b + ' chyb' : ''}</p></a>`; }).join('')}</div>`;
      return;
    }
    const P = pick(c.match, 6), L = shuf(P.map((p, i) => ({ t: p[0], i }))), R = shuf(P.map((p, i) => ({ t: p[1], i })));
    let sel = null, done = 0, err = 0;
    A.app.innerHTML = `${back(s, 'Spojovačky')}<h1>${A.esc(c.n)}. ${A.esc(c.t)}</h1><p class="sub" id="spS">Chyby: 0</p>
      <div class="match"><div>${L.map(x => `<button class="mt" data-l="${x.i}">${A.esc(x.t)}</button>`).join('')}</div><div>${R.map(x => `<button class="mt" data-r="${x.i}">${A.esc(x.t)}</button>`).join('')}</div></div><div id="spE"></div>`;
    A.app.querySelectorAll('.mt').forEach(b => b.onclick = () => {
      if (b.classList.contains('ok')) return;
      if (b.dataset.l != null) { A.app.querySelectorAll('[data-l]').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b; return; }
      if (!sel) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); return; }
      if (sel.dataset.l === b.dataset.r) { sel.classList.add('ok'); b.classList.add('ok'); sel.classList.remove('sel'); sel = null; done++; }
      else { err++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); }
      $('spS').textContent = 'Chyby: ' + err;
      if (done === P.length) {
        const k = s.id + ':sp:' + c.id; A.P.best = A.P.best || {}; if (A.P.best[k] == null || err < A.P.best[k]) A.P.best[k] = err; A.save();
        $('spE').innerHTML = `<div class="now" style="margin-top:16px"><div class="t"><b>${err ? 'Hotovo s ' + err + ' ' + (err === 1 ? 'chybou' : 'chybami') : 'Bez chyby! 🎉'}</b><span>Další kolo vezme jiné dvojice z kapitoly.</span></div><button class="btn p" id="again">Další kolo</button></div>${A.end('spoj', { err })}`;
        $('again').onclick = () => spoj(s, ch);
      }
    });
  }

  /* ---------- časová osa ---------- */
  function osa(s, mode) {
    const B = s.bigTime;
    if (mode !== 'rad') {
      A.app.innerHTML = head(s, 'Časová osa', 'Hlavní letopočty z materiálu. Až je projdeš, zkus je seřadit.') +
        `<div class="row" style="margin-bottom:16px"><a class="btn p" href="#h/${s.id}/osa/rad">Seřaď je</a></div><ol class="tl">${B.map(([y, t]) => `<li><b>${A.esc(y)}</b><span>${A.esc(t)}</span></li>`).join('')}</ol>`;
      return;
    }
    const R = pick(B.map((x, i) => ({ ...x, i })), 5), sorted = [...R].sort((a, b) => a.i - b.i); let k = 0, err = 0;
    A.app.innerHTML = `${back(s, 'Časová osa')}<h1>Seřaď od nejstaršího</h1><p class="sub">Klepej na události v pořadí, jak šly za sebou.</p>
      <div class="opts" id="osaO">${shuf(R).map(x => `<button class="opt" data-i="${x.i}">${A.esc(x[1])}</button>`).join('')}</div><div id="osaE" role="status"></div>`;
    A.app.querySelectorAll('#osaO .opt').forEach(b => b.onclick = () => {
      if (b.disabled) return;
      if (+b.dataset.i === sorted[k].i) { b.disabled = true; b.classList.add('ok'); b.innerHTML = `<b>${k + 1}. ${A.esc(sorted[k][0])}</b> – ${A.esc(sorted[k][1])}`; k++; }
      else { err++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); }
      if (k === sorted.length) { $('osaE').innerHTML = `<div class="now" style="margin-top:16px"><div class="t"><b>${err ? 'Hotovo, ' + err + '× vedle' : 'Bez chyby! 🎉'}</b></div><button class="btn p" id="again">Další kolo</button></div>`; $('again').onclick = () => osa(s, 'rad'); }
    });
  }

  /* ---------- lidé ---------- */
  const por = p => p.img ? `<img src="${p.img}" alt="${A.esc(p.t)}" class="por" loading="lazy">` : `<div class="por ini" aria-hidden="true">${A.esc(p.t.split(' ').map(w => w[0]).filter(ch => /[A-ZÁ-Ž]/.test(ch)).join('').slice(0, 2))}</div>`;
  function lide(s, mode) {
    const Pp = s.people;
    if (mode !== 'kviz') {
      A.app.innerHTML = head(s, 'Prezidenti a lidé', 'Kdo, kdy a čím je důležitý pro zkoušku.') + `<div class="row" style="margin-bottom:16px"><a class="btn p" href="#h/${s.id}/lide/kviz">Kdo je to? (kvíz)</a></div>
        <div class="grid">${Pp.map(p => `<div class="card person">${por(p)}<div><h2 style="margin:0">${A.esc(p.t)}</h2><p class="mute" style="margin:2px 0 6px">${A.esc(p.s)}</p><p style="margin:0">${A.esc(p.d)}</p></div></div>`).join('')}</div>`;
      return;
    }
    let n = 0, ok = 0; const box = document.createElement('div');
    A.app.innerHTML = `${back(s, 'Prezidenti a lidé')}<h1>Kdo je to?</h1>`; A.app.append(box);
    const ask = () => {
      const p = Pp[Math.floor(Math.random() * Pp.length)], byPic = p.img && Math.random() < .5;
      mcq(box, { top: byPic ? 'Podle fotky' : 'Podle popisu', sc: score(ok, n), img: byPic ? p.img : null, q: byPic ? 'Kdo je na fotce?' : A.esc(p.s + ': ' + p.d.replace(new RegExp(p.t.split(' ').pop(), 'g'), '…')),
        right: p.t, wrong: Pp.map(x => x.t), why: p.s + ' · ' + p.d, next: g => { n++; if (g) ok++; ask(); } });
    };
    ask();
  }

  /* ---------- mapy ---------- */
  const MAPC = { kor: '#c0392b', kor2: '#f1948a', cs: '#1f4e79', sk: '#2e86c1', sk2: '#7fb3d5', prot: '#8e5b2a', de: '#5d6d7e', hu: '#c9b98f', hu2: '#e3d6b4', pl: '#d98880', su: '#a6a6a6', at: '#f0b27a', vm: '#6c3483', vmx: '#d2b4de', sax: '#82b38a', prus: '#4d5656', und: '#aab7c4', new: '#e4572e', z1: '#1f4e79', z2: '#2e86c1', z3: '#48a868', z4: '#d4ac0d', gr: '#bfc5cc', ot: '#dfe6ec' };
  const DARK = { hu: 1, hu2: 1, ot: 1, gr: 1, kor2: 1, at: 1, vmx: 1, und: 1, sk2: 1, su: 1 };
  function czSvg(m) {
    const G = window.CZ_GEO, vb = G.vb[m.v] || G.vb.c, fs = vb[2] / 42;
    let o = `<svg viewBox="${vb.join(' ')}" role="img" aria-label="${A.esc(m.n)}" class="czmap">`;
    for (const k in G.base) o += `<path d="${G.base[k]}" fill="#fbf8f1" stroke="#c9bfae" stroke-width="${vb[2] / 900}"/>`;
    const L = (m.K ? Object.keys(G.p).filter(k => k.startsWith('KR_')).map(k => [k, 'kor']) : []).concat(m.L);
    for (const [k, c] of L) o += `<path d="${G.p[k]}" fill="${MAPC[c] || '#ccc'}" stroke="#fff" stroke-width="${vb[2] / 450}" stroke-linejoin="round"/>`;
    for (const n of m.mk || []) { const [x, y] = G.pt[n]; o += `<circle cx="${x}" cy="${y}" r="${fs * .35}" fill="#e4572e" stroke="#fff" stroke-width="${fs * .12}"/><text x="${x + fs * .5}" y="${y - fs * .4}" font-size="${fs * .8}" font-weight="700" fill="#111" stroke="#fff" stroke-width="${fs * .18}" paint-order="stroke" font-family="Outfit,sans-serif">${A.esc(n)}</text>`; }
    for (const [k, c, lab] of m.L) if (lab && G.lab[k]) { const [x, y] = G.lab[k]; o += `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs * (lab.length > 14 ? .85 : 1)}" font-weight="700" fill="${DARK[c] ? '#2b2b2b' : '#fff'}" font-family="Outfit,sans-serif">${A.esc(lab)}</text>`; }
    return o + '</svg>';
  }
  let MI = null;
  function mapy(s) {
    const L = window.CZ_MAPY, N = L.length; if (MI == null) MI = L.findIndex(x => !x.pre);
    const m = L[MI], slides = (m.maps || []).map(id => s.maps.find(x => x.id === id)).filter(Boolean);
    A.app.innerHTML = head(s, 'Mapy v čase', 'Posuvníkem projedeš, jak se měnilo území. Nákresy jsou přibližné, přesné mapy jsou ze slidů.') +
      `<div class="row" style="flex-wrap:nowrap;margin-bottom:12px"><button class="btn s" id="mP" aria-label="Předchozí">◀</button><input type="range" id="mR" min="0" max="${N - 1}" value="${MI}" aria-label="Období" style="flex:1;accent-color:var(--mudn)"><button class="btn s" id="mN" aria-label="Další">▶</button></div>
      <div class="card"><div class="row"><span class="tag c" style="--c:var(--mudn)">${A.esc(m.y)}</span><h2 style="margin:0">${A.esc(m.n)}</h2><span class="mute" style="margin-left:auto">${MI + 1} / ${N}${m.pre ? ' · zběžně' : ''}</span></div>
      <p><b>Co změnu způsobilo:</b> ${A.esc(m.why)}</p>${czSvg(m)}
      <div class="row" style="margin:10px 0;gap:14px">${m.leg.map(([c, t]) => `<span class="row" style="gap:6px"><i style="width:16px;height:16px;border-radius:4px;background:${MAPC[c]}"></i>${A.esc(t)}</span>`).join('')}</div>
      <ul class="ex">${m.d.map(t => `<li>${A.esc(t)}</li>`).join('')}</ul>
      ${slides.map(x => `<figure class="slide"><img src="${x.img}" alt="${A.esc(x.t)}" loading="lazy"><figcaption><b>${A.esc(x.t)}</b> · ${A.esc(x.s)} ${A.esc(x.d)}</figcaption></figure>`).join('')}</div>
      <p class="mute" style="margin-top:18px">Všechna období:</p><div class="row">${L.map((x, i) => `<button class="btn s ${i === MI ? 'p' : ''}" data-mi="${i}">${A.esc(x.y)}</button>`).join('')}</div>
      <h2 style="margin-top:28px">Mapy ze slidů</h2><div class="grid">${s.maps.map(x => `<figure class="card slide" style="margin:0"><a href="${x.img}" target="_blank" rel="noopener"><img src="${x.img}" alt="${A.esc(x.t)}" loading="lazy"></a><figcaption><b>${A.esc(x.t)}</b><br><span class="mute">${A.esc(x.s)}</span> ${A.esc(x.d)}</figcaption></figure>`).join('')}</div>`;
    const go = i => { MI = Math.max(0, Math.min(N - 1, i)); mapy(s); };
    $('mR').oninput = e => go(+e.target.value); $('mP').onclick = () => go(MI - 1); $('mN').onclick = () => go(MI + 1);
    A.app.querySelectorAll('[data-mi]').forEach(b => b.onclick = () => go(+b.dataset.mi));
  }

  /* ---------- předčítání ---------- */
  let SP = null;
  function speak(list, onLine, onEnd) {
    stop(); if (!('speechSynthesis' in window)) { alert('Tento prohlížeč neumí předčítat.'); return; }
    let i = 0; SP = { on: true };
    const v = speechSynthesis.getVoices().find(x => /^cs/i.test(x.lang));
    const nx = () => {
      if (!SP || !SP.on) return; if (i >= list.length) { SP = null; onEnd && onEnd(); return; }
      onLine && onLine(i);
      const u = new SpeechSynthesisUtterance(list[i].replace(/<[^>]+>/g, '')); u.lang = 'cs-CZ'; if (v) u.voice = v; u.rate = +A.set().rate || 1;
      u.onend = () => { i++; nx(); }; speechSynthesis.speak(u);
    };
    nx();
  }
  function stop() { if (SP) SP.on = false; SP = null; if (VD) { VD.on = false; clearTimeout(VD.to); VD = null; } clearInterval(RQ?.iv); try { speechSynthesis.cancel(); } catch (e) {} }

  /* ---------- příběhy ---------- */
  function pribehy(s, id) {
    const PR = window.MUDN_PRIBEHY, keys = Object.keys(PR).sort((a, b) => +a.slice(1) - +b.slice(1));
    if (!PR[id]) {
      A.app.innerHTML = head(s, 'Kapitoly jako příběhy', 'Stejná fakta jako v materiálu, jen vyprávěná. Dobré na večer nebo do tramvaje.') +
        `<div class="grid">${keys.map(k => `<a class="card tab act" style="--c:${A.col(s)}" href="#h/${s.id}/pribehy/${k}"><span class="mute">${A.esc(PR[k].z)}</span><h2 style="margin:4px 0">${A.esc(PR[k].t)}</h2><span class="mute">${A.esc(PR[k].p)}</span></a>`).join('')}</div>`;
      return;
    }
    const p = PR[id], i = keys.indexOf(id);
    A.app.innerHTML = `${back(s, 'Příběhy')}<span class="mute">${A.esc(p.z)} · ${A.esc(p.p)}</span><h1>${A.esc(p.t)}</h1>
      <div class="row" style="margin:10px 0 18px"><button class="btn p" id="rd">🔊 Přečíst nahlas</button><button class="btn" id="st">■ Zastavit</button></div>
      <div class="card"><h2>Postavy</h2><ul class="list">${p.cast.map(([n, d]) => `<li><span><b>${A.esc(n)}</b> <span class="mute">– ${A.esc(d)}</span></span></li>`).join('')}</ul></div>
      <div class="story">${p.s.map((t, k) => `<p data-k="${k}">${t}</p>`).join('')}</div>
      <div class="card"><h2>Co si z toho odnést</h2><ul class="ex">${p.end.map(t => `<li>${A.esc(t)}</li>`).join('')}</ul></div>
      <div class="row" style="margin-top:16px">${i > 0 ? `<a class="btn" href="#h/${s.id}/pribehy/${keys[i - 1]}">← Předchozí</a>` : ''}${i < keys.length - 1 ? `<a class="btn p" href="#h/${s.id}/pribehy/${keys[i + 1]}">Další příběh →</a>` : ''}</div>`;
    const ps = [...A.app.querySelectorAll('.story p')];
    $('rd').onclick = () => speak(p.s, k => { ps.forEach(x => x.classList.toggle('reading', +x.dataset.k === k)); ps[k].scrollIntoView({ block: 'center', behavior: 'smooth' }); }, () => ps.forEach(x => x.classList.remove('reading')));
    $('st').onclick = () => { stop(); ps.forEach(x => x.classList.remove('reading')); };
  }

  /* ---------- čísla předpisů ---------- */
  function cisla(s, g) {
    const C = window.MUDN_CIS, SK = window.MUDN_CIS_SK;
    if (!SK[g]) {
      A.app.innerHTML = head(s, 'Čísla předpisů', 'U zkoušky přijde „poznej předpis“. Vyber si období.') +
        `<div class="grid">${Object.entries(SK).map(([k, t]) => `<a class="card tab act" style="--c:${A.col(s)}" href="#h/${s.id}/cisla/${k}"><h2>${A.esc(t)}</h2><p class="mute" style="margin:0">${k === 'u' ? window.MUDN_UST.length + ' ústav' : C.filter(x => x[2] === k).length + ' položek'}</p></a>`).join('')}</div>`;
      return;
    }
    let n = 0, ok = 0; const box = document.createElement('div');
    A.app.innerHTML = `${back(s, 'Čísla předpisů')}<h1>${A.esc(SK[g])}</h1>`; A.app.append(box);
    const ask = () => {
      const nx = gg => { n++; if (gg) ok++; ask(); };
      if (g === 'u') { const U = window.MUDN_UST, u = U[Math.floor(Math.random() * U.length)]; mcq(box, { top: 'Poznej ústavu', sc: score(ok, n), q: A.esc(u[1]), right: u[0], wrong: U.map(x => x[0]), next: nx }); return; }
      const G = C.filter(x => x[2] === g), c = G[Math.floor(Math.random() * G.length)], rev = Math.random() < .5;
      mcq(box, rev ? { top: 'Co je to?', sc: score(ok, n), q: `<span class="big" style="font-size:40px">${A.esc(c[0])}</span>`, right: c[1], wrong: G.map(x => x[1]), next: nx }
        : { top: 'Jaké číslo / rok?', sc: score(ok, n), q: A.esc(c[1]), right: c[0], wrong: G.map(x => x[0]), next: nx });
    };
    ask();
  }

  /* ---------- citace (Římské právo) ---------- */
  const CIT_G = { kniha: 'f', deska: 'f', konstituce: 'f', novela: 'f', kapitola: 'f', ustanovení: 'n' };
  const citOrd = (n, w) => { const st = ['', 'prvn', 'druh', 'třet', 'čtvrt', 'pát', 'šest', 'sedm', 'osm', 'devát', 'desát', 'jedenáct', 'dvanáct'][n]; if (!st) return n + '.'; const g = CIT_G[w] || 'm'; if (n === 1 || n === 3) return st + 'í'; return st + (g === 'f' ? 'á' : g === 'n' ? 'é' : 'ý'); };
  const citRead = (src, nums, lv) => src + ', ' + lv.map((w, i) => w + ' ' + (w === 'novela' ? nums[i] : citOrd(nums[i], w))).join(', ');
  function citace(s) {
    const C = window.RP_CIT; const box = document.createElement('div'); let n = 0, ok = 0;
    A.app.innerHTML = head(s, 'Citace pramenů', 'Jak číst citace římských pramenů. Dole si to procvičíš.') +
      `<div class="grid">${C.map(c => `<div class="card"><h2 style="margin:0">${A.esc(c[0])}</h2><p class="mute" style="margin:2px 0 8px">${A.esc(c[1])} = ${A.esc(c[2])}</p>
       <p style="margin:0 0 6px"><b>${A.esc(c[6])}</b> = ${A.esc(citRead(c[2], c[6].replace(/^[^0-9]+/, '').split('.').map(x => parseInt(x)).filter(x => x), c[3]))}</p>
       <p class="mute" style="margin:0">vznik ${A.esc(c[4])} · překlad: ${A.esc(c[5])}</p></div>`).join('')}</div>
       <p class="mute">Všechny prameny: <a href="${A.esc(window.RP_CIT_WEB)}" target="_blank" rel="noopener">${A.esc(window.RP_CIT_WEB)}</a></p><h2 style="margin-top:24px">Procvič si to</h2>`;
    A.app.append(box);
    const ask = () => {
      const c = C[Math.floor(Math.random() * C.length)], t = Math.random() < .6 ? 0 : Math.random() < .5 ? 1 : 2, nx = g => { n++; if (g) ok++; ask(); };
      if (t === 0) {
        const nums = c[3].map((w, i) => w === 'novela' ? [118, 115, 127, 22][Math.floor(Math.random() * 4)] : 1 + Math.floor(Math.random() * (i ? 6 : 12)));
        const other = shuf(C.filter(x => x !== c && x[3].length === c[3].length))[0];
        mcq(box, { top: 'Jak se ta citace čte?', sc: score(ok, n), q: `<span style="font-size:28px;font-weight:700">${A.esc(c[0].replace(/ \(.*\)/, '') + ' ' + nums.join('. ') + '.')}</span>`, right: citRead(c[2], nums, c[3]),
          wrong: [citRead(c[2], nums.slice().reverse(), c[3]), citRead(c[2], nums, c[3].slice().reverse()), other ? citRead(other[2], nums, other[3]) : citRead(c[2], nums.map(x => x + 1), c[3])], next: nx });
      } else if (t === 1) mcq(box, { top: 'Doba vzniku', sc: score(ok, n), q: A.esc('Kdy vznikl pramen ' + c[0] + ' – ' + c[2] + '?'), right: c[4], wrong: C.map(x => x[4]), next: nx });
      else mcq(box, { top: 'Překlad', sc: score(ok, n), q: A.esc('Pramen ' + c[0] + ' – ' + c[2] + ': kdo ho přeložil do češtiny?'), right: c[5], wrong: C.map(x => x[5]), next: nx });
    };
    ask();
  }

  /* ---------- poslech (Římské právo) ---------- */
  function poslech(s, ch) {
    const AU = window.RP_AUDIO, keys = Object.keys(AU);
    if (!AU[ch]) {
      A.app.innerHTML = head(s, 'Poslech', 'Kapitoly předčítané hlasem telefonu nebo počítače. Můžeš u toho chodit.') +
        `<div class="grid">${keys.map(k => { const c = s.chapters.find(x => x.id === k); return `<a class="card tab act" style="--c:${A.col(s)}" href="#h/${s.id}/poslech/${k}"><h2>${c ? A.esc(c.n + '. ' + c.t) : k}</h2><p class="mute" style="margin:0">${AU[k].length} odstavců</p></a>`; }).join('')}</div>`;
      return;
    }
    const c = s.chapters.find(x => x.id === ch), L = AU[ch];
    A.app.innerHTML = `${back(s, 'Poslech')}<h1>${c ? A.esc(c.n + '. ' + c.t) : ''}</h1>
      <div class="row" style="margin:10px 0 18px"><button class="btn p" id="rd">🔊 Přehrát</button><button class="btn" id="st">■ Zastavit</button></div>
      <div class="story">${L.map((t, k) => `<p data-k="${k}">${A.esc(t)}</p>`).join('')}</div>`;
    const ps = [...A.app.querySelectorAll('.story p')];
    $('rd').onclick = () => speak(L, k => { ps.forEach(x => x.classList.toggle('reading', +x.dataset.k === k)); ps[k].scrollIntoView({ block: 'center', behavior: 'smooth' }); }, () => ps.forEach(x => x.classList.remove('reading')));
    $('st').onclick = () => { stop(); ps.forEach(x => x.classList.remove('reading')); };
  }

  /* ---------- cvičné zkoušky ---------- */
  let EX = null;
  function zk(s, id) {
    const X = s.exams, R = A.P.exr || (A.P.exr = {});
    const x = X.find(e => e.id === id);
    if (!x) {
      A.app.innerHTML = head(s, 'Cvičné ' + (s.kind === 'zápočet' ? 'zápočty' : 'zkoušky'), A.esc(s.examNote || 'Nastav si časomíru, piš na papír a pak si to oprav podle řešení.')) +
        `<ul class="list card">${X.map(e => { const r = R[s.id + ':' + e.id]; return `<li><a href="#h/${s.id}/zk/${e.id}"><b>${A.esc(e.t)}</b><br><span class="mute">${e.q.length} ${e.q.length < 5 ? 'otázky' : 'otázek'} · ${e.min || s.examMin || 15} min${r ? ' · naposledy ' + r.ok + '/' + r.n : ''}</span></a></li>`; }).join('')}</ul>`;
      return;
    }
    const min = x.min || s.examMin || 15, k = s.id + ':' + x.id;
    if (!EX || EX.k !== k) EX = { k, phase: 0, marks: {} };
    const qs = x.q.map((q, i) => `<div class="q"><b>${i + 1}.</b> ${nl(q)}${EX.phase ? `<div class="a">${x.s?.[i] ? nl(x.s[i]) : '<span class="mute">Řešení v materiálu chybí.</span>'}</div>
       <div class="row" style="margin-top:8px"><button class="btn s ${EX.marks[i] === 1 ? 'p' : ''}" data-mk="${i}|1">${A.g('Měla jsem dobře', 'Měl jsem dobře', 'Dobře')}</button><button class="btn s ${EX.marks[i] === 0 ? 'p' : ''}" data-mk="${i}|0">Špatně</button></div>` : ''}</div>`).join('');
    const ok = Object.values(EX.marks).filter(v => v === 1).length;
    A.app.innerHTML = `${back(s, 'Cvičné ' + (s.kind === 'zápočet' ? 'zápočty' : 'zkoušky'))}<h1>${A.esc(x.t)}</h1><p class="sub">${A.esc(x.src || '')}</p>
      ${EX.phase === 0 ? `<div class="task">Máš <b>${min} minut</b>. Odpovědi piš na papír celými větami. Až skončíš, ukaž si řešení a oprav se.</div>
        <div class="row" style="margin-bottom:12px"><button class="btn p" id="go">▶ Spustit časomíru ${min} min</button><button class="btn" id="sol">Mám hotovo – ukázat řešení</button></div>` : ''}
      ${x.lat ? `<div class="lat" style="--c:${A.col(s)}">${A.esc(x.lat)}</div>` : ''}${x.cz ? `<p>${A.esc(x.cz)}</p>` : ''}
      <div class="card">${qs}</div>
      ${EX.phase ? `<div class="now" style="margin-top:16px"><div class="t"><b>Máš ${ok} z ${x.q.length}</b><span>${A.esc(s.pass || '')}</span></div><button class="btn p" id="fin">Uložit výsledek</button></div>` : ''}`;
    if ($('go')) $('go').onclick = () => A.timerStart(min, x.t);
    if ($('sol')) $('sol').onclick = () => { EX.phase = 1; zk(s, id); };
    A.app.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { const [i, v] = b.dataset.mk.split('|'); EX.marks[i] = +v; zk(s, id); });
    if ($('fin')) $('fin').onclick = () => { R[k] = { ok, n: x.q.length, d: new Date().toISOString().slice(0, 10) }; A.save(); EX = null; A.end('zk', { ok, n: x.q.length }, true); location.hash = '#h/' + s.id + '/zk'; };
  }

  /* ---------- rychlovka a pexeso ---------- */
  function rpool(s) {
    const out = [];
    (s.chapters || []).forEach(c => { (c.cards || []).forEach(x => out.push({ f: x[0], b: x[1] })); (c.match || []).forEach(m => out.push({ f: m[0], b: m[1] })); });
    return out.filter(x => String(x.b).length < 140);
  }
  const mpool = s => (s.chapters || []).flatMap(c => c.match || []).filter(m => String(m[0]).length < 70 && String(m[1]).length < 90);
  let RQ = null;
  function rych(s) {
    clearInterval(RQ?.iv);
    const pool = rpool(s), k = s.id + ':rych'; A.P.best = A.P.best || {};
    RQ = { score: 0, end: 0, iv: 0 };
    A.app.innerHTML = head(s, '⚡ Rychlovka', 'Minuta, tři možnosti, co nejvíc správně. Za chybu −3 s. Rekord: ' + (A.P.best[k] || 0) + '.') +
      `<div class="card qz" id="rq"><p class="qq">Připraveno?</p><button class="btn p" id="rgo">Start</button></div>`;
    $('rgo').onclick = () => { RQ.end = Date.now() + 60000; RQ.iv = setInterval(tick, 250); q(); };
    const box = () => $('rq');
    function tick() { const b = box(); if (!b) { clearInterval(RQ.iv); return; } const l = Math.ceil((RQ.end - Date.now()) / 1000); if (l <= 0) fin(); else { const t = $('rqt'); if (t) t.textContent = '⏱ ' + l + ' s · body ' + RQ.score; } }
    function fin() {
      clearInterval(RQ.iv); const rec = RQ.score > (A.P.best[k] || 0); if (rec) A.P.best[k] = RQ.score; A.save();
      A.app.innerHTML = head(s, '⚡ Rychlovka', '') + `<div class="now"><div class="t"><b>Čas! ${RQ.score} ${RQ.score === 1 ? 'bod' : RQ.score < 5 && RQ.score ? 'body' : 'bodů'}${rec ? ' – nový rekord 🏆' : ''}</b><span>Rekord: ${A.P.best[k] || 0}</span></div><button class="btn p" id="again">Znovu</button></div>${A.end('rych', { score: RQ.score, rec })}`;
      $('again').onclick = () => rych(s);
    }
    function q() {
      const b = box(); if (!b) return;
      const c = pool[Math.floor(Math.random() * pool.length)];
      const opts = shuf([c.b, ...pick([...new Set(pool.map(x => x.b).filter(x => x !== c.b))], 2)]);
      b.innerHTML = `<div class="row" style="justify-content:space-between"><span class="mute" id="rqt">⏱ ${Math.ceil((RQ.end - Date.now()) / 1000)} s · body ${RQ.score}</span></div><p class="qq">${A.esc(c.f)}</p>
        <div class="opts">${opts.map((x, i) => `<button class="opt" data-i="${i}">${A.esc(x)}</button>`).join('')}</div>`;
      b.querySelectorAll('.opt').forEach(o => o.onclick = () => {
        if (opts[+o.dataset.i] === c.b) { RQ.score++; q(); }
        else { o.classList.add('bad'); RQ.end -= 3000; b.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (opts[+x.dataset.i] === c.b) x.classList.add('ok'); }); setTimeout(q, 1100); }
      });
    }
  }
  function pex(s) {
    const pairs = pick(mpool(s), 6), T = shuf(pairs.flatMap((p, i) => [{ t: p[0], i }, { t: p[1], i }]));
    let open = [], found = 0, moves = 0, lock = false;
    A.app.innerHTML = head(s, '🧩 Pexeso', 'Otáčej po dvou kartách a hledej, co k sobě patří.') +
      `<p class="mute" id="pxS">Tahy: 0</p><div class="pex">${T.map((x, k) => `<button class="pk" data-k="${k}" aria-label="Karta ${k + 1}">?</button>`).join('')}</div><div id="pxE"></div>`;
    A.app.querySelectorAll('.pk').forEach(b => b.onclick = () => {
      const x = T[+b.dataset.k];
      if (lock || b.classList.contains('ok') || open.includes(b)) return;
      b.textContent = x.t; b.classList.add('up'); open.push(b);
      if (open.length < 2) return;
      moves++; $('pxS').textContent = 'Tahy: ' + moves;
      const [p, q] = open;
      if (T[+p.dataset.k].i === T[+q.dataset.k].i) {
        p.classList.add('ok'); q.classList.add('ok'); open = [];
        if (++found === pairs.length) {
          const k = s.id + ':pex'; A.P.best = A.P.best || {}; const rec = A.P.best[k] == null || moves < A.P.best[k]; if (rec) A.P.best[k] = moves; A.save();
          $('pxE').innerHTML = `<div class="now" style="margin-top:16px"><div class="t"><b>Hotovo za ${moves} tahů${rec ? ' – nejlepší výsledek 🏆' : ''}</b><span>Nejlépe: ${A.P.best[k]} tahů</span></div><button class="btn p" id="again">Nová hra</button></div>${A.end('pex', { moves })}`;
          $('again').onclick = () => pex(s);
        }
      } else { lock = true; setTimeout(() => { [p, q].forEach(z => { z.textContent = '?'; z.classList.remove('up'); }); open = []; lock = false; }, 1300); }
    });
  }

  /* ---------- kapitola jako video: snímky s body, čtou se nahlas a jdou samy ---------- */
  let VD = null;
  const plain = t => String(t).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  function video(s, ch) {
    const CH = (s.chapters || []).filter(c => c.items.some(i => i.ex && i.ex.length));
    const c = CH.find(x => x.id === ch);
    if (!c) {
      A.app.innerHTML = head(s, '▶ Kapitoly jako video', 'Snímky s tím nejdůležitějším. Hlas je čte, zvýrazňuje řádek a sám přejde dál. Můžeš zastavit, vrátit se nebo zrychlit.') +
        `<div class="grid">${CH.map(x => `<a class="card tab act" style="--c:${A.col(s)}" href="#h/${s.id}/video/${x.id}"><h2>${A.esc(x.n)}. ${A.esc(x.t)}</h2><p class="mute" style="margin:0">${x.items.filter(i => i.ex && i.ex.length).length} snímků${x.p ? ' · ' + A.esc(x.p) : ''}</p></a>`).join('')}</div>`;
      return;
    }
    const slides = [{ h: c.n + '. ' + c.t, sub: (c.p ? c.p + ' · ' : '') + c.items.filter(i => i.ex && i.ex.length).length + ' snímků', L: [] }];
    c.items.filter(i => i.ex && i.ex.length).forEach(i => slides.push({ h: i.t, sub: i.p || '', L: i.ex.map(plain) }));
    slides.push({ h: 'Konec kapitoly', sub: '', L: ['To je celá kapitola. Teď si to můžeš ověřit v kvízu nebo spojovačce.'], end: true });
    const lines = []; slides.forEach((x, si) => { lines.push({ si, li: -1, t: x.h }); x.L.forEach((t, li) => lines.push({ si, li, t })); });
    const idx = CH.indexOf(c);
    VD = { i: 0, on: false, mute: false, s, c, slides, lines, idx, CH };
    A.app.innerHTML = `${back(s, 'Kapitoly jako video')}<div class="vid" style="--c:${A.col(s)}" id="vd"></div>
      <div class="row vctl"><button class="btn" id="vP" aria-label="Předchozí snímek">⏮</button><button class="btn p" id="vG"></button><button class="btn" id="vN" aria-label="Další snímek">⏭</button>
      <button class="btn s" id="vM"></button><label class="mute">Rychlost <select class="f" id="vR" style="min-height:36px;padding:2px 8px">${[0.8, 1, 1.2, 1.4, 1.7].map(r => `<option value="${r}" ${+A.set().rate === r ? 'selected' : ''}>${String(r).replace('.', ',')}×</option>`).join('')}</select></label></div>
      <p class="mute">Snímek se čte nahlas, aktuální řádek je zvýrazněný. Ztlumený režim jde podle délky textu. Obrazovku nech zapnutou.</p>
      <div class="row">${idx > 0 ? `<a class="btn s" href="#h/${s.id}/video/${CH[idx - 1].id}">← Předchozí kapitola</a>` : ''}${idx < CH.length - 1 ? `<a class="btn s" href="#h/${s.id}/video/${CH[idx + 1].id}">Další kapitola →</a>` : ''}</div>`;
    $('vG').onclick = () => VD.on ? vPause() : vPlay();
    $('vP').onclick = () => vJump(-1); $('vN').onclick = () => vJump(1);
    $('vM').onclick = () => { VD.mute = !VD.mute; if (VD.on) { vPause(); vPlay(); } else vDraw(); };
    $('vR').onchange = e => { A.setRate(+e.target.value); if (VD.on) { vPause(); vPlay(); } };
    vDraw();
  }
  function vDraw() {
    const V = VD, el = $('vd'); if (!V || !el) return;
    const L = V.lines[Math.min(V.i, V.lines.length - 1)], x = V.slides[L.si];
    el.innerHTML = `<div class="vbar"><i style="width:${Math.round(V.i / (V.lines.length - 1) * 100)}%"></i></div>
      <span class="vno">${L.si + 1} / ${V.slides.length}</span><h2 class="${L.li < 0 ? 'rd' : ''}">${A.esc(x.h)}</h2>${x.sub ? `<p class="mute">${A.esc(x.sub)}</p>` : ''}
      <ul>${x.L.map((t, k) => `<li class="${k === L.li ? 'rd' : k < L.li ? 'was' : ''}">${A.esc(t)}</li>`).join('')}</ul>
      ${x.end ? `<div class="row"><a class="btn p" href="#h/${V.s.id}/kviz">Kvíz</a><a class="btn" href="#h/${V.s.id}/spoj/${V.c.id}">Spojovačka</a></div>` : ''}`;
    $('vG').textContent = V.on ? '❚❚ Pauza' : V.i ? '▶ Pokračovat' : '▶ Přehrát';
    $('vM').textContent = V.mute ? '🔇 Bez zvuku' : '🔊 Se zvukem';
  }
  function vPlay() {
    const V = VD; if (!V) return;
    if (V.i >= V.lines.length) V.i = 0;
    V.on = true; vDraw();
    const L = V.lines[V.i];
    const next = () => { if (!VD || VD !== V || !V.on) return; V.i++; if (V.i >= V.lines.length) { V.on = false; V.i = V.lines.length - 1; vDraw(); A.end('video', { c: V.c.id }, true); return; } vPlay(); };
    clearTimeout(V.to);
    if (V.mute || !('speechSynthesis' in window)) { V.to = setTimeout(next, 1200 + L.t.split(' ').length * 330 / (+A.set().rate || 1)); return; }
    const u = new SpeechSynthesisUtterance(L.t); u.lang = 'cs-CZ'; u.rate = +A.set().rate || 1;
    const vs = speechSynthesis.getVoices(), v = vs.find(x => x.name === A.set().voice) || vs.find(x => /^cs/i.test(x.lang)); if (v) u.voice = v;
    u.onend = () => setTimeout(next, L.li < 0 ? 500 : 250);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function vPause() { if (!VD) return; VD.on = false; clearTimeout(VD.to); try { speechSynthesis.cancel(); } catch (e) {} vDraw(); }
  function vJump(d) {
    const V = VD; if (!V) return; const was = V.on; vPause();
    const cur = V.lines[V.i].si, to = Math.max(0, Math.min(V.slides.length - 1, cur + d));
    V.i = V.lines.findIndex(l => l.si === to); vDraw(); if (was) vPlay();
  }

  function route(sid, g, a) {
    stop();
    const s = A.subj(sid); if (!s) return false;
    const F = { kviz, spoj, osa, lide, mapy, pribehy, cisla, citace, poslech, zk, rych, pex, video }[g];
    if (F) F(s, a); else hub(s);
    return true;
  }
  return { init: api => { A = api; }, route, acts, all, stop };
})();
