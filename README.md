# Můj rok – studentský plánovač 2027

Osobní plánovač jako webová aplikace: spánek, kroky, voda, nálada, návyky, doplňky, rozvrh, termíny, poznámky a cíle.
Jde přidat na plochu telefonu i počítače a funguje i offline.

## 1. Zveřejnění přes GitHub Pages
Repozitář → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, složka `/ (root)` → **Save**.
Za minutu bude web na `https://<tvoje-jmeno>.github.io/<nazev-repa>/`.

## 2. Synchronizace mezi zařízeními (Supabase, zdarma)
1. Založ účet na https://supabase.com a vytvoř nový projekt (region např. Frankfurt).
2. **SQL Editor → New query** → vlož obsah souboru `supabase.sql` → **Run**.
3. **Authentication → URL Configuration**: do *Site URL* i *Redirect URLs* dej adresu webu z kroku 1.
4. **Project Settings → API**: zkopíruj *Project URL* a *anon public* klíč do `config.js`.
   (Tyhle dva údaje jsou veřejné, data chrání pravidla v databázi.)
5. Na webu klikni na **Synchronizace**, zadej e-mail a přihlas se odkazem z e-mailu. Totéž na druhém zařízení.

## 3. Přidání na plochu
- **iPhone (Safari):** Sdílet → Přidat na plochu
- **Android (Chrome):** menu ⋮ → Přidat na plochu / Nainstalovat aplikaci
- **Mac (Chrome/Edge):** ikona instalace v adresním řádku. **Safari:** Soubor → Přidat do Docku

## Soubory
- `index.html` – celá aplikace
- `config.js` – nastavení synchronizace
- `supabase.sql` – tabulka a pravidla pro databázi
- `manifest.webmanifest`, `sw.js`, `icons/` – instalace na plochu a offline režim
