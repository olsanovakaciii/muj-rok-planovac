# Můj rok – studentský plánovač 2027

Osobní plánovač (PWA) majitelky repozitáře. Běží na GitHub Pages:
https://olsanovakaciii.github.io/muj-rok-planovac/

## Pravidla práce
- **Jediné místo pro změny je tento repozitář.** Žádné kopie jinde, žádné artefakty navíc.
- Změny commitovat a pushovat rovnou na `main` (bez pull requestů) – Pages se nasadí samo.
- Celé UI i komunikace s majitelkou **česky**, stručně a srozumitelně (není programátorka).
- Šetřit tokeny: číst jen potřebné části souborů, screenshoty jen když jde o vzhled.
- Po změně v `index.html` zvýšit verzi cache v `sw.js` (`planovac-vN`), jinak se nová verze v nainstalované aplikaci neukáže.

## Stavba
- `index.html` – celá aplikace (HTML + CSS + JS v jednom souboru, bez buildu).
  - Sekce přes hash: `#dnes`, `#tyden`, `#poznamky`, `#cile`.
  - Stav je jeden objekt `S` (návyky, doplňky, rozvrh `classes`, termíny `dls`, poznámky, cíle, `days` = denní záznamy podle data, max 60 dní).
  - Ukládá se do `localStorage` (klíč `planovac`) + volitelně do Supabase.
  - Vzhled: sytě růžové „skleněné“ karty, font Outfit, tmavý vzhled vždy.
- `config.js` – `supabaseUrl` a `supabaseKey` (anon/publishable – veřejné). Prázdné = jen lokální ukládání.
- `supabase.sql` – tabulka `planner` (user_id, data jsonb, updated_at) s RLS „každý jen svůj řádek“.
- Synchronizace: přihlášení magic linkem (e-mail), novější verze vyhrává podle `S.ts`.
- `manifest.webmanifest`, `sw.js`, `icons/` – instalace na plochu, offline.

## Stav / co zbývá
- [x] Supabase: projekt `muj-rok-planovac` (ref `agublaqheqnttosqcuvc`, Frankfurt), tabulka z `supabase.sql`, `config.js` vyplněn.
- [ ] Supabase: v Authentication → URL Configuration nastavit Site URL + Redirect URL na adresu Pages (musí udělat majitelka v dashboardu).
- [ ] Nahradit ukázková data skutečnými předměty, termíny a cíli majitelky (až je pošle).
