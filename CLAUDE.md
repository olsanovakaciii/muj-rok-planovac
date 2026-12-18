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
  - Sekce přes hash: `#prehled` (kalendář den/týden/měsíc, nejbližší termíny, dnes ze studia), Osobní: `#dnes`, `#poznamky`, `#cile`; Škola: `#skola` (rozvrh + termíny), odkaz na `studium/`.
  - Stav je jeden objekt `S` (návyky, doplňky, rozvrh `classes`, termíny `dls`, poznámky, cíle, `days` = denní záznamy podle data, max 60 dní).
  - Ukládá se do `localStorage` (klíč `planovac`) + volitelně do Supabase.
  - Vzhled: sytě růžové „skleněné“ karty, font Outfit, tmavý vzhled vždy.
- `cloud.js` – společné přihlášení (e-mail + heslo, registrace, zapomenuté heslo) a synchronizace pro obě části. `Cloud.init({table,get,set,status})`.
- `studium/` – studijní portál (světlý papírový vzhled, Fraunces + Outfit). `app.js` logika, `data/` obsah předmětů převzatý z artefaktu „Moje studium PF“ (data-rp.js, data-mudn.js, data-extra.js, data-pribehy.js, data-cisla.js) a `img/` (portréty, mapy ze slidů). `hry.js` = procvičování (#h/<předmět>/<hra>): kvíz, spojovačky, časová osa, lidé, mapy v čase, příběhy s předčítáním, čísla předpisů, citace, poslech, cvičné zkoušky s časomírou.
  - Předměty zimního semestru 2026/27 (PF UP Olomouc): `data-tp.js` Teorie práva 1 (zk. 4. 1. 2027 11:00 LB–AUL), `data-uvp.js` Úvod do veřejného práva (zk. 15. 1. 13:00 LB–MS2, 36 okruhů), `data-osp.js` Obecná část soukromého práva 1 (zápočet 19. 1. 9:00 LB–B.31) + `SUBJ_UDS` Úvod do studia (zk. 8. 1. 10:00 LB–K.11p, jen termín). Obsah = výtah od Clauda podle sylabů ze STAGu (`ai: true` → v UI upozornění „platí skripta“). Římské právo a MÚDN mají termíny v prosinci (proběhly).
  - `P.passed[id]` = předmět splněn (zmizí z plánu a kalendáře), odkaz „Klikla jsem omylem – vrátit“. **Žádné tlačítko „Příprava na další termín“ / opravný termín – majitelka si ho nepřeje (pověra).** Datum jde změnit jen polem Termín.
  - Bez linkovaného pozadí (majitelku rozptyluje).
  - Stav `P` v localStorage `studium` + tabulka `studium`. Do `P.sum` ukládá souhrn (zkoušky, dnešní plán, plán na 3 týdny), který čte plánovač (Přehled + kalendář).
  - Plán: zbylé úkoly (`planOrder` / `fixedPlan`) se rovnoměrně rozpočítají do dnů před zkouškou; termín jde přepsat (`P.exam`).
- `config.js` – `supabaseUrl` a `supabaseKey` (anon/publishable – veřejné). Prázdné = jen lokální ukládání.
- `supabase.sql` – tabulka `planner` (user_id, data jsonb, updated_at) s RLS „každý jen svůj řádek“.
- Synchronizace: přihlášení e-mailem a heslem (cloud.js), novější verze vyhrává podle `ts`.
- `manifest.webmanifest`, `sw.js`, `icons/` – instalace na plochu, offline.

## Stav / co zbývá
- [x] Supabase: projekt `muj-rok-planovac` (ref `agublaqheqnttosqcuvc`, Frankfurt), tabulka z `supabase.sql`, `config.js` vyplněn.
- [ ] Supabase: v Authentication → URL Configuration nastavit Site URL + Redirect URL na adresu Pages (musí udělat majitelka v dashboardu).
- [x] Portál krok 1: předměty, odpočet, plán dne, úkol s kvízem, časovač, kartičky, Jsem ztracená, vlastní předměty.
- [x] Portál krok 2: kvízy napříč kapitolami, spojovačky (`match`), časové osy, mapy (obrázky z artefaktu, `CZ_MAPY`), příběhy (`MUDN_PRIBEHY`), čísla předpisů (`MUDN_CIS`), cvičné zkoušky s časomírou.
- [x] Předměty a termíny zkoušek doplněny (ukázkový rozvrh a termíny v plánovači odstraněny).
- [ ] Rozvrh výuky na letní semestr, skutečné cíle a návyky (až je pošle). Sylabus k Úvodu do studia.
