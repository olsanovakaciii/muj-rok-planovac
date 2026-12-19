// Společné přihlášení a synchronizace pro plánovač i studijní portál.
// Použití: Cloud.init({table, get:()=>stav, set:stav=>{}, status:text=>{}})
// Okno přihlášení: prvek <dialog id="dlg"> s HTML z Cloud.dialogHTML().
window.Cloud = (() => {
  const CFG = window.PLANNER_CONFIG || {};
  let sb = null, me = null, opt = null, canSave = false, timer = null, mode = 'in';
  const $ = id => document.getElementById(id);
  const back = () => location.origin + location.pathname;

  const dialogHTML = () => `
 <h2 id="aTitle">Účet</h2>
 <div id="aOut">
  <div class="atabs" role="tablist">
   <button type="button" data-am="in" class="on">Přihlásit se</button>
   <button type="button" data-am="up">Registrovat</button>
  </div>
  <p class="amsg" id="aHint">Máš už účet? Přihlas se e-mailem a heslem.</p>
  <form id="aForm" class="aform">
   <input id="aEmail" type="email" autocomplete="email" placeholder="tvuj@email.cz" aria-label="E-mail" required>
   <input id="aPass" type="password" autocomplete="current-password" placeholder="Heslo" aria-label="Heslo" minlength="6" required>
   <input id="aPass2" type="password" autocomplete="new-password" placeholder="Heslo znovu" aria-label="Heslo znovu" minlength="6" hidden>
   <button class="abtn" id="aGo">Přihlásit se</button>
  </form>
  <button type="button" class="alink" id="aForgot">Zapomněla jsem heslo</button>
 </div>
 <form id="aNew" class="aform" hidden>
  <p class="amsg">Napiš si nové heslo.</p>
  <input id="aNewP" type="password" autocomplete="new-password" placeholder="Nové heslo (aspoň 6 znaků)" aria-label="Nové heslo" minlength="6" required>
  <button class="abtn">Uložit heslo</button>
 </form>
 <div id="aIn" hidden><p>Přihlášená jako <b id="aWho"></b></p><button type="button" class="abtn ghost" id="aLogout">Odhlásit se</button></div>
 <p class="amsg" id="aMsg" role="status"></p>
 <div class="aclose"><button type="button" class="abtn ghost" id="aX">Zavřít</button></div>`;

  function setMode(m) {
    mode = m;
    document.querySelectorAll('[data-am]').forEach(b => b.classList.toggle('on', b.dataset.am === m));
    const up = m === 'up';
    $('aPass2').hidden = !up; $('aPass2').required = up;
    $('aPass').autocomplete = up ? 'new-password' : 'current-password';
    $('aGo').textContent = up ? 'Vytvořit účet' : 'Přihlásit se';
    $('aHint').textContent = up ? 'Nový účet: zadej e-mail a heslo. Pak potvrď odkaz, který ti přijde do e-mailu.' : 'Máš už účet? Přihlas se e-mailem a heslem.';
    $('aMsg').textContent = '';
  }
  function show() {
    $('aOut').hidden = !!me; $('aIn').hidden = !me; $('aNew').hidden = true;
    $('aWho').textContent = me ? me.email : '';
    $('aMsg').textContent = sb ? '' : 'Synchronizace zatím není nastavená. Data se ukládají jen v tomto prohlížeči.';
    $('dlg').showModal();
  }
  const msg = t => $('aMsg').textContent = t;
  const cz = e => {
    const m = (e && e.message) || '';
    if (/Invalid login/i.test(m)) return 'Špatný e-mail nebo heslo.';
    if (/not confirmed/i.test(m)) return 'Účet ještě není potvrzený. Klikni na odkaz v e-mailu.';
    if (/already registered/i.test(m)) return 'Tenhle e-mail už účet má. Přepni na „Přihlásit se“.';
    if (/at least 6/i.test(m)) return 'Heslo musí mít aspoň 6 znaků.';
    if (/rate limit/i.test(m)) return 'Moc pokusů za sebou. Zkus to za chvíli.';
    return 'Nepovedlo se: ' + m;
  };

  function wire() {
    document.querySelectorAll('[data-am]').forEach(b => b.onclick = () => setMode(b.dataset.am));
    $('aX').onclick = () => $('dlg').close();
    $('aLogout').onclick = async () => { await sb?.auth.signOut(); $('dlg').close(); };
    $('aForm').onsubmit = async e => {
      e.preventDefault(); if (!sb) return;
      const email = $('aEmail').value.trim(), password = $('aPass').value;
      if (mode === 'up') {
        if (password !== $('aPass2').value) return msg('Hesla se neshodují.');
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: back() } });
        if (error) return msg(cz(error));
        if (data.user && data.user.identities && !data.user.identities.length) return msg('Tenhle e-mail už účet má. Přepni na „Přihlásit se“.');
        msg(data.session ? 'Účet je hotový, jsi přihlášená.' : 'Hotovo! Otevři e-mail a potvrď účet odkazem. Pak se tady přihlas.');
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) return msg(cz(error));
        $('dlg').close();
      }
    };
    $('aForgot').onclick = async () => {
      if (!sb) return;
      const email = $('aEmail').value.trim();
      if (!email) return msg('Napiš nahoru svůj e-mail a klikni znovu.');
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: back() });
      msg(error ? cz(error) : 'Poslala jsem ti e-mail s odkazem na nové heslo.');
    };
    $('aNew').onsubmit = async e => {
      e.preventDefault();
      const { error } = await sb.auth.updateUser({ password: $('aNewP').value });
      if (error) return msg(cz(error));
      $('aNew').hidden = true; msg('Heslo je změněné. Jsi přihlášená.'); $('aIn').hidden = false;
    };
  }

  async function pull() {
    if (!sb || !me) return;
    const { data, error } = await sb.from(opt.table).select('data').eq('user_id', me.id).maybeSingle();
    if (error) return opt.status('Chyba synchronizace');
    const R = data && data.data, S = opt.get();
    if (R && (S.sample || (R.ts || 0) > (S.ts || 0))) opt.set(R);
    else if (!S.sample) await push();
    canSave = true; opt.status('Synchronizováno: ' + me.email);
  }
  async function push() {
    if (!sb || !me) return;
    const { error } = await sb.from(opt.table).upsert({ user_id: me.id, data: opt.get(), updated_at: new Date().toISOString() });
    opt.status(error ? 'Neuloženo do cloudu – zkusím znovu' : 'Synchronizováno: ' + me.email);
  }
  // Přečte data jiné části (např. plánovač čte studium) – jen čtení.
  async function peek(table) {
    if (!sb || !me) return null;
    const { data } = await sb.from(table).select('data').eq('user_id', me.id).maybeSingle();
    return data && data.data;
  }

  function init(o) {
    opt = o;
    $('dlg').innerHTML = dialogHTML(); wire(); setMode('in');
    if (!(CFG.supabaseUrl && CFG.supabaseKey && window.supabase)) { o.status('Ukládá se jen v tomto prohlížeči'); return; }
    sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
    o.status('Nepřihlášeno – ukládá se jen sem');
    sb.auth.onAuthStateChange((ev, session) => {
      if (ev === 'PASSWORD_RECOVERY') { setTimeout(() => { show(); $('aOut').hidden = true; $('aIn').hidden = true; $('aNew').hidden = false; }, 0); }
      const u = session ? session.user : null;
      if ((u && u.id) === (me && me.id)) return;
      me = u; canSave = false;
      if (me) setTimeout(() => { pull(); o.onLogin && o.onLogin(); }, 0); else o.status('Nepřihlášeno – ukládá se jen sem');
    });
    addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
  }
  function save() {
    const S = opt.get(); S.ts = Date.now();
    if (sb && me && canSave) { clearTimeout(timer); timer = setTimeout(push, 700); }
  }
  // Zapíše data jiné části (plánovač ukládá osobní nastavení do studia).
  async function putTo(table, data) {
    if (!sb || !me) return false;
    const { error } = await sb.from(table).upsert({ user_id: me.id, data, updated_at: new Date().toISOString() });
    return !error;
  }
  // Zavolá serverovou funkci (AI asistent). Vrací {text} nebo {error}.
  async function ask(fn, body) {
    if (!sb || !me) return { error: 'login' };
    const { data, error } = await sb.functions.invoke(fn, { body });
    if (error) { try { const j = await error.context.json(); return { error: j.error || 'Chyba serveru.' }; } catch (e) { return { error: 'net' }; } }
    return data;
  }
  return { init, save, show, peek, putTo, ask, user: () => me };
})();
