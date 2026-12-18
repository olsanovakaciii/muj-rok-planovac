// Teorie práva 1 – právní propedeutika (KTP/MTP1) – výtah podle sylabu ve STAGu (témata přednášek a seminářů).
// Připravil Claude jako pomůcku k opakování; rozhodující jsou skripta Osina: Teorie práva (2026) a přednášky.
// Typy položek: b = čtení + kvíz, r = opakování
window.SUBJ_TP = {
id: "tp", name: "Teorie práva 1 – právní propedeutika", short: "Teorie práva", kind: "zkouška", ai: true,
exam: "2027-01-04T11:00", room: "LB–AUL",
material: "Osina, P.: Teorie práva (2026) – základní literatura",
pass: "Písemná zkouška, známka A–F. Před zkouškou musíš mít zápočet: účast na seminářích a vypracovaný seminární úkol.",
links: [],
planOrder: ["t1a","t1b","t2a","t2b","t3a","t3b","t3c","t4a","t5a","t5b","t6a","t6b","t7a","t8a","t9a","t10a","rx1","x1"],
lastDay: ["rano"],
checks: ["Mám zápočet (seminář + seminární úkol)", "Umím rozdíl mezi právem, morálkou a zvykem", "Umím vyjmenovat formální prameny práva v ČR", "Umím strukturu právní normy (hypotéza, dispozice, sankce)", "Umím rozlišit pravidla a principy", "Umím fáze aplikace práva", "Umím metody výkladu a výsledky výkladu", "Umím porovnat kontinentální a angloamerickou kulturu", "Umím prameny islámského práva"],
chapters: [
{id:"c1", n:"1", t:"Fenomén práva, právo a jiné normativní systémy", p:"Osina, úvodní kapitoly", items:[
 {id:"t1a", k:"b", t:"Co je právo a čím se liší od jiných norem", p:"Osina: pojem práva", min:15,
  task:"Přečti si, co je právo. Napiš si na papír 3 znaky, podle kterých poznáš právní normu od morální.",
  ex:["Právo je <b>normativní systém</b>: soubor pravidel chování, který stanoví nebo uznává stát a jehož dodržování je zajištěno <b>státním donucením</b>.","Jiné normativní systémy: <b>morálka</b> (vnitřní přesvědčení, sankcí je svědomí a odsouzení okolím), <b>náboženské normy</b>, <b>zvyk</b>, pravidla slušnosti, pravidla spolků.","Právo se od nich liší hlavně <b>vztahem ke státu</b> (vznik a vynutitelnost) a <b>formou</b> (prameny práva)."],
  q:[["Čím se právo liší od morálky?","Právo stanoví nebo uznává stát a je vynutitelné státním donucením; morálka vzniká ve společnosti, vychází z vnitřního přesvědčení a její sankcí je svědomí nebo odsouzení okolím."],["Vyjmenuj aspoň tři normativní systémy kromě práva.","Morálka, náboženské normy, zvyk (obyčej), pravidla slušnosti (etiketa), pravidla spolků."]]},
 {id:"t1b", k:"b", t:"Přirozenoprávní a pozitivistické pojetí práva", p:"Osina: pojetí práva", min:15,
  task:"Porovnej dvě hlavní pojetí práva. Ke každému si napiš jednu větu „právo je…“.",
  ex:["<b>Přirozenoprávní pojetí</b> (iusnaturalismus): vedle práva od státu existuje právo vyšší, dané přírodou, rozumem nebo Bohem; zákon, který mu hrubě odporuje, není právem.","<b>Právní pozitivismus</b>: právem je to, co stanovil nebo uznal stát v předepsané formě (H. Kelsen – ryzí nauka právní, H. L. A. Hart).","Mosty mezi nimi: <b>Radbruchova formule</b> – nesnesitelně nespravedlivý zákon musí ustoupit spravedlnosti."],
  q:[["Co tvrdí právní pozitivismus?","Že právem je jen to, co stát stanovil nebo uznal v předepsané formě; platnost práva nezávisí na jeho morálním obsahu."],["Co říká Radbruchova formule?","Pozitivní právo má přednost i když je nespravedlivé, ledaže je jeho rozpor se spravedlností tak nesnesitelný, že musí zákon ustoupit spravedlnosti."]]}
 ],
 cards:[["Normativní systém","Soubor pravidel chování (norem), která říkají, jak se má jednat."],["Iusnaturalismus","Přirozenoprávní pojetí: nad státním právem stojí vyšší právo dané rozumem, přírodou nebo Bohem."],["Ryzí nauka právní","Hans Kelsen – právní pozitivismus, právo jako hierarchický systém norem."]],
 match:[["právo","vynutitelné státem"],["morálka","svědomí a odsouzení okolím"],["zvyk","dlouhodobě opakované chování"],["Kelsen","ryzí nauka právní"],["Radbruch","nesnesitelně nespravedlivý zákon"]]},
{id:"c2", n:"2", t:"Prameny práva", p:"Osina: prameny práva", items:[
 {id:"t2a", k:"b", t:"Pojem pramene práva, formální a materiální prameny", p:"Osina: prameny práva", min:15,
  task:"Nakresli si dva sloupce: formální × materiální prameny. Do každého dej aspoň dva příklady.",
  ex:["<b>Formální pramen</b> = forma, ve které je právo vyjádřeno a ve které ho najdeme (zákon, vyhláška…).","<b>Materiální pramen</b> = to, co obsah práva ovlivnilo (společenské poměry, ekonomika, morálka, politická vůle).","Někdy se rozlišuje i <b>poznávací pramen</b> – kde právo zjistíme (např. Sbírka zákonů)."],
  q:[["Co je formální pramen práva?","Forma, ve které je právo vyjádřeno a navenek existuje – např. ústava, zákon, nařízení, vyhláška, mezinárodní smlouva."],["Co je poznávací pramen práva?","Místo, odkud se o právu dozvíme, např. Sbírka zákonů, Sbírka mezinárodních smluv, Úřední věstník EU."]]},
 {id:"t2b", k:"b", t:"Druhy pramenů: předpis, precedens, obyčej, smlouva", p:"Osina: prameny práva", min:20,
  task:"Projdi druhy formálních pramenů. U českého práva si seřaď předpisy podle právní síly od nejvyšší.",
  ex:["Typy formálních pramenů: <b>normativní právní akt</b> (předpis), <b>soudní precedens</b>, <b>právní obyčej</b>, <b>normativní smlouva</b> (vč. mezinárodní), někdy i <b>právní věda</b> a <b>principy</b>.","V ČR převažuje <b>normativní právní akt</b>. Hierarchie: ústavní zákony → zákony (a zákonná opatření Senátu) → nařízení vlády → vyhlášky ministerstev → obecně závazné vyhlášky obcí a krajů.","Předpis musí být <b>vyhlášen</b> (platnost) a nabýt <b>účinnosti</b>; ve Sbírce zákonů zpravidla 15. den po vyhlášení, pokud není stanoveno jinak."],
  q:[["Jaký je rozdíl mezi platností a účinností předpisu?","Platnost = předpis je součástí právního řádu (u zákona vyhlášením ve Sbírce zákonů). Účinnost = od kdy se podle něj musí jednat; zpravidla 15. dnem po vyhlášení, nestanoví-li předpis jinak."],["Seřaď podle právní síly: vyhláška ministerstva, zákon, ústavní zákon, nařízení vlády.","Ústavní zákon → zákon → nařízení vlády → vyhláška ministerstva."]]}
 ],
 cards:[["Platnost předpisu","Předpis je součástí právního řádu – u zákona dnem vyhlášení ve Sbírce zákonů."],["Účinnost předpisu","Od kdy se podle předpisu musí jednat; obvykle 15. den po vyhlášení."],["Precedens","Soudní rozhodnutí, které je závazné pro rozhodování obdobných případů."],["Právní obyčej","Dlouhodobá praxe, kterou společnost považuje za závaznou a stát ji uznává."]],
 match:[["ústavní zákon","nejvyšší právní síla v ČR"],["nařízení vlády","provádí zákon"],["vyhláška ministerstva","podzákonný předpis resortu"],["precedens","závazné soudní rozhodnutí"],["Sbírka zákonů","poznávací pramen"]]},
{id:"c3", n:"3", t:"Právní normy", p:"Osina: právní norma", items:[
 {id:"t3a", k:"b", t:"Pojem a znaky právní normy", p:"Osina: právní norma", min:15,
  task:"Vypiš si znaky právní normy. Pak si u jednoho paragrafu z jakéhokoli zákona zkus říct, proč je to norma.",
  ex:["Právní norma je <b>obecně závazné pravidlo chování</b> stanovené nebo uznané státem a vynutitelné státní mocí.","Znaky: <b>normativnost</b> (říká, co má být), <b>obecnost</b> (neurčitý okruh adresátů a případů), <b>závaznost</b>, <b>vynutitelnost</b>, <b>formální určenost</b>.","Normu je třeba odlišit od <b>ustanovení</b> (paragrafu) – jedna norma může být rozložena do více paragrafů a naopak."],
  q:[["Co znamená obecnost právní normy?","Norma se vztahuje na neurčitý počet adresátů a opakující se případy, ne na konkrétní osobu nebo jednu situaci."],["Je paragraf totéž co právní norma?","Ne. Paragraf je jednotka textu předpisu; norma je pravidlo chování a může být obsažena ve více paragrafech nebo v jednom paragrafu může být více norem."]]},
 {id:"t3b", k:"b", t:"Struktura právní normy: hypotéza, dispozice, sankce", p:"Osina: struktura normy", min:15,
  task:"Rozlož si jeden příklad normy na hypotézu, dispozici a sankci. Napiš to na papír.",
  ex:["<b>Hypotéza</b>: za jakých podmínek se norma uplatní („jestliže…“).","<b>Dispozice</b>: jak se má adresát chovat (příkaz, zákaz, dovolení).","<b>Sankce</b>: co nastane při porušení dispozice. Někdy se sankce nachází v jiném předpise."],
  q:[["Co je dispozice právní normy?","Část normy, která stanoví samotné pravidlo chování – co se přikazuje, zakazuje nebo dovoluje."],["Co je hypotéza právní normy?","Část normy, která určuje podmínky (skutečnosti), za nichž se dispozice uplatní."]]},
 {id:"t3c", k:"b", t:"Druhy právních norem", p:"Osina: třídění norem", min:15,
  task:"Projdi třídění norem. Udělej si tabulku: kogentní × dispozitivní, příkazy × zákazy × dovolení.",
  ex:["<b>Kogentní</b> normy se nelze odchýlit; od <b>dispozitivní</b> se strany mohou dohodou odchýlit (typické pro soukromé právo).","Podle dispozice: <b>přikazující</b>, <b>zakazující</b>, <b>opravňující</b> (dovolující).","Dále: normy <b>definiční</b>, <b>kompetenční</b>, <b>kolizní</b>, <b>blanketní</b> a <b>odkazovací</b> (odkazují na jiný předpis)."],
  q:[["Jaký je rozdíl mezi kogentní a dispozitivní normou?","Od kogentní normy se nelze odchýlit; od dispozitivní normy se strany mohou odchýlit vlastní dohodou."],["Co je blanketní norma?","Norma, která neodkazuje na konkrétní ustanovení, ale obecně na jiné předpisy (např. „podle zvláštních předpisů“)."]]}
 ],
 cards:[["Hypotéza","Podmínky, za kterých se norma uplatní."],["Dispozice","Samotné pravidlo chování: příkaz, zákaz, dovolení."],["Sankce","Následek porušení dispozice."],["Kogentní norma","Nelze se od ní odchýlit."],["Dispozitivní norma","Strany se od ní mohou dohodou odchýlit."]],
 match:[["hypotéza","za jakých podmínek"],["dispozice","jak se chovat"],["sankce","následek porušení"],["kogentní","nelze se odchýlit"],["dispozitivní","lze se dohodou odchýlit"],["blanketní","obecný odkaz na jiné předpisy"]]},
{id:"c4", n:"4", t:"Právní principy", p:"Osina: principy", items:[
 {id:"t4a", k:"b", t:"Principy × pravidla, příklady principů", p:"Osina: právní principy", min:15,
  task:"Napiš si rozdíl mezi principem a pravidlem a 5 latinských principů s překladem.",
  ex:["<b>Pravidla</b> se aplikují stylem „všechno, nebo nic“; <b>principy</b> jsou příkazy optimalizace a při střetu se <b>vážou</b> (R. Dworkin, R. Alexy).","Principy mohou být <b>psané</b> (v předpisu) i <b>nepsané</b> (vyvozené z právního řádu).","Příklady: <i>lex posterior derogat legi priori</i>, <i>lex specialis derogat legi generali</i>, <i>lex superior derogat legi inferiori</i>, <i>nullum crimen sine lege</i>, <i>pacta sunt servanda</i>, <i>ignorantia legis non excusat</i>."],
  q:[["Jak se řeší střet dvou principů?","Vážením (poměřováním) – v konkrétním případě se dá přednost principu, který má větší váhu; druhý se tím neruší (Dworkin, Alexy, test proporcionality)."],["Co znamená lex specialis derogat legi generali?","Zvláštní předpis (ustanovení) má přednost před obecným."]]}
 ],
 cards:[["Lex posterior derogat legi priori","Pozdější předpis ruší dřívější (stejné síly)."],["Lex superior derogat legi inferiori","Vyšší předpis má přednost před nižším."],["Pacta sunt servanda","Smlouvy se mají dodržovat."],["Ignorantia legis non excusat","Neznalost zákona neomlouvá."]],
 match:[["lex posterior","pozdější ruší dřívější"],["lex specialis","zvláštní má přednost před obecným"],["lex superior","vyšší má přednost před nižším"],["pacta sunt servanda","smlouvy se dodržují"],["nullum crimen sine lege","není trestného činu bez zákona"]]},
{id:"c5", n:"5", t:"Realizace práva", p:"Osina: realizace a aplikace práva", items:[
 {id:"t5a", k:"b", t:"Formy realizace práva", p:"Osina: realizace práva", min:15,
  task:"Vypiš 4 formy realizace práva a ke každé jeden příklad ze života.",
  ex:["Realizace práva = uskutečňování práva v chování lidí.","Formy: <b>dodržování</b> (zákazy), <b>plnění</b> (příkazy), <b>využívání</b> (oprávnění) a <b>aplikace</b> (rozhodování státního orgánu).","Aplikace je zvláštní: státní orgán vydává <b>individuální právní akt</b> (rozsudek, rozhodnutí)."],
  q:[["Jaké jsou formy realizace práva?","Dodržování, plnění, využívání (uplatnění oprávnění) a aplikace práva."],["Co je aplikace práva?","Činnost příslušného orgánu veřejné moci, který na základě právní normy rozhodne konkrétní případ a vydá individuální právní akt."]]},
 {id:"t5b", k:"b", t:"Proces aplikace práva", p:"Osina: aplikace práva", min:15,
  task:"Nakresli si šipkami fáze aplikace: zjištění skutkového stavu → výběr normy → subsumpce → rozhodnutí.",
  ex:["Fáze: <b>zjištění skutkového stavu</b> (dokazování), <b>výběr a výklad normy</b>, <b>subsumpce</b> (podřazení skutku pod normu), <b>vydání rozhodnutí</b>.","Výsledkem je <b>individuální právní akt</b> – konstitutivní (zakládá, mění, ruší práva) nebo deklaratorní (osvědčuje, co už platí).","Mezery v právu se překlenují <b>analogií</b> – legis (podle podobné normy) nebo iuris (podle principů)."],
  q:[["Co je subsumpce?","Podřazení zjištěného skutkového stavu pod hypotézu právní normy."],["Jaký je rozdíl mezi konstitutivním a deklaratorním rozhodnutím?","Konstitutivní práva a povinnosti zakládá, mění nebo ruší; deklaratorní jen osvědčuje, co už ze zákona platí."]]}
 ],
 cards:[["Subsumpce","Podřazení skutku pod normu."],["Analogia legis","Použití normy pro podobný případ, pro který norma chybí."],["Analogia iuris","Řešení podle obecných principů práva."]],
 match:[["dodržování","zákazy"],["plnění","příkazy"],["využívání","oprávnění"],["aplikace","rozhodnutí orgánu"],["konstitutivní","zakládá, mění, ruší"],["deklaratorní","osvědčuje"]]},
{id:"c6", n:"6", t:"Interpretace práva", p:"Osina: výklad práva", items:[
 {id:"t6a", k:"b", t:"Výklad podle subjektu a podle závaznosti", p:"Osina: výklad práva", min:15,
  task:"Napiš si, kdo všechno vykládá právo a který výklad je závazný.",
  ex:["Podle subjektu: <b>legální</b> (autentický – zákonodárce), <b>soudní</b>, <b>správní</b>, <b>doktrinální</b> (právní věda), <b>laický</b>.","Závazný je výklad obsažený v rozhodnutí orgánu (pro daný případ); doktrinální výklad je nezávazný, ale přesvědčivý.","Výklad se dělí i podle <b>výsledku</b>: doslovný (adekvátní), <b>extenzivní</b> (rozšiřující), <b>restriktivní</b> (zužující)."],
  q:[["Co je legální (autentický) výklad?","Výklad podaný samotným zákonodárcem, typicky v definicích přímo v zákoně."],["Jaké jsou výsledky výkladu?","Doslovný (adekvátní), rozšiřující (extenzivní) a zužující (restriktivní)."]]},
 {id:"t6b", k:"b", t:"Metody výkladu", p:"Osina: metody výkladu", min:15,
  task:"Vypiš metody výkladu a ke každé napiš otázku, kterou si klade (např. jazykový: Co znamenají slova?).",
  ex:["<b>Jazykový</b> (gramatický), <b>logický</b> (argumenty a contrario, a fortiori, a minori ad maius, ad absurdum), <b>systematický</b>, <b>historický</b>, <b>teleologický</b> (účel), <b>srovnávací</b>.","Jazykový výklad je jen <b>prvotní přiblížení</b> – soudy (i Ústavní soud) zdůrazňují účel a smysl předpisu.","Argument <b>a contrario</b> = z opaku: co je výslovně řečeno pro jeden případ, neplatí pro ostatní."],
  q:[["Co je teleologický výklad?","Výklad podle účelu a smyslu právní normy (proč byla přijata a co má chránit)."],["Co je argument a fortiori?","Argument „tím spíše“: platí-li pravidlo pro méně závažný případ, tím spíše platí pro závažnější (a minori ad maius) a naopak."]]}
 ],
 cards:[["Teleologický výklad","Podle účelu a smyslu normy."],["A contrario","Argument z opaku."],["Extenzivní výklad","Rozšiřující – norma dopadá na víc případů, než říká text."],["Doktrinální výklad","Výklad právní vědy, nezávazný."]],
 match:[["jazykový","co znamenají slova"],["systematický","místo v předpisu a právním řádu"],["historický","vůle zákonodárce a vznik"],["teleologický","účel a smysl"],["a contrario","z opaku"],["extenzivní","rozšiřující"]]},
{id:"c7", n:"7", t:"Právní kultury I – kontinentální a angloamerická", p:"Osina: právní kultury", items:[
 {id:"t7a", k:"b", t:"Kontinentální × angloamerická právní kultura", p:"Osina: právní kultury", min:20,
  task:"Udělej si srovnávací tabulku obou kultur: prameny, role soudce, právní věda, příklady zemí.",
  ex:["<b>Kontinentální</b> (civil law): navazuje na římské právo a recepci, hlavním pramenem je <b>psaný předpis</b> a kodifikace (Code civil 1804, ABGB 1811, BGB 1900), významná je právní věda.","<b>Angloamerická</b> (common law): Anglie, USA, Austrálie…; hlavním pramenem je <b>soudní precedens</b> (<i>stare decisis</i>), vedle něj statute law a equity.","U precedentu je závazná <b>ratio decidendi</b> (nosné důvody), nikoli <b>obiter dictum</b> (poznámky mimochodem)."],
  q:[["Co je ratio decidendi?","Nosné důvody rozhodnutí – ta část precedentu, která je závazná pro budoucí obdobné případy."],["Jmenuj tři velké kodifikace kontinentálního práva.","Code civil (1804, Francie), ABGB (1811, Rakousko), BGB (1900, Německo)."]]}
 ],
 cards:[["Stare decisis","Zásada závaznosti precedentů v common law."],["Ratio decidendi","Nosné, závazné důvody rozhodnutí."],["Obiter dictum","Poznámka soudu mimochodem, nezávazná."],["Equity","Ekvita – soubor pravidel spravedlnosti vedle common law (Anglie)."]],
 match:[["Code civil","1804, Francie"],["ABGB","1811, Rakousko"],["BGB","1900, Německo"],["ratio decidendi","závazné důvody"],["obiter dictum","nezávazná poznámka"]]},
{id:"c8", n:"8", t:"Právní kultury II – islámská", p:"Osina: islámské právo", items:[
 {id:"t8a", k:"b", t:"Islámské právo: šaría a její prameny", p:"Osina: islámská právní kultura", min:15,
  task:"Zapamatuj si 4 klasické prameny islámského práva v pořadí.",
  ex:["Islámské právo (<b>šaría</b>) je náboženské právo; právní věda se nazývá <b>fikh</b>.","Klasické prameny: <b>Korán</b>, <b>sunna</b> (tradice Proroka, zapsaná v hadísech), <b>idžmá</b> (shoda učenců), <b>kijás</b> (analogie).","Existují různé právní školy (sunnitské: hanafíja, málikíja, šáfiíja, hanbalíja); v moderních státech se šaría kombinuje se státní legislativou."],
  q:[["Jaké jsou čtyři klasické prameny islámského práva?","Korán, sunna, idžmá (shoda učenců) a kijás (analogie)."],["Co je fikh?","Islámská právní věda – lidské poznání a výklad šaríi."]]}
 ],
 cards:[["Šaría","Islámské (náboženské) právo."],["Sunna","Tradice Proroka, zapsaná v hadísech."],["Idžmá","Shoda učenců."],["Kijás","Analogie."]],
 match:[["Korán","první pramen"],["sunna","tradice Proroka"],["idžmá","shoda učenců"],["kijás","analogie"],["fikh","právní věda"]]},
{id:"c9", n:"9", t:"Právo a společenská změna", p:"Osina", items:[
 {id:"t9a", k:"b", t:"Jak se právo mění se společností", p:"Osina: právo a společenská změna", min:12,
  task:"Najdi dva příklady, kdy právo reagovalo na změnu ve společnosti, a jeden, kdy se právo snažilo společnost změnit.",
  ex:["Právo společenské změny <b>následuje</b> (reaguje na technologie, hodnoty, ekonomiku), ale může je i <b>vyvolávat</b> (právo jako nástroj sociální změny).","Diskontinuita: po změně režimu (např. 1989) se řeší, co z dřívějšího práva platí dál (<b>recepce</b>) a co se ruší.","Rizikem jsou zákony bez opory ve společnosti – nejsou dodržovány (rozpor „law in books“ × „law in action“)."],
  q:[["Co znamená rozlišení law in books × law in action?","Rozdíl mezi právem, jak je napsané v předpisech, a tím, jak se ve skutečnosti uplatňuje a dodržuje."],["Co je recepční norma?","Předpis, který převezme (ponechá v platnosti) dosavadní právo, např. zákon č. 11/1918 Sb."]]}
 ],
 cards:[["Law in action","Právo, jak skutečně funguje v praxi."]]},
{id:"c10", n:"10", t:"Právo a spravedlnost", p:"Osina", items:[
 {id:"t10a", k:"b", t:"Pojetí spravedlnosti", p:"Osina: právo a spravedlnost", min:15,
  task:"Napiš si Aristotelovo dělení spravedlnosti a jednu větu o Rawlsovi.",
  ex:["Aristotelés: spravedlnost <b>distributivní</b> (rozdělující – podle zásluhy) a <b>komutativní</b> (vyrovnávající – rovnost ve směně).","Ulpián: <i>iustitia est constans et perpetua voluntas ius suum cuique tribuendi</i> – dát každému, co mu patří.","J. Rawls: <b>spravedlnost jako férovost</b>, „závoj nevědomosti“."],
  q:[["Jaký je rozdíl mezi distributivní a komutativní spravedlností?","Distributivní rozděluje statky a břemena podle zásluhy či potřeby; komutativní vyrovnává vztahy mezi rovnými (rovnost plnění a protiplnění)."],["Co je Rawlsův závoj nevědomosti?","Myšlenkový experiment: pravidla spravedlnosti volíme, aniž víme, jaké místo ve společnosti budeme mít – proto zvolíme férová pravidla."]]}
 ],
 cards:[["Distributivní spravedlnost","Rozdělující, podle zásluhy."],["Komutativní spravedlnost","Vyrovnávající, rovnost ve směně."],["Suum cuique","Každému, co mu patří (Ulpián)."]],
 match:[["Aristotelés","distributivní × komutativní"],["Ulpián","suum cuique tribuere"],["Rawls","závoj nevědomosti"],["Radbruch","formule o nespravedlivém zákoně"]]}
],
extra: {
 rx1: {k:"r", t:"Opakování: normy, prameny, výklad", p:"zpaměti", min:20, from:["c2","c3","c6"], task:"Bez skript si řekni nahlas: hierarchii pramenů, strukturu normy, metody výkladu. Pak dej v Procvičit kvíz."},
 rano: {k:"r", t:"Ráno před zkouškou: 20 minut", p:"kartičky", min:20, from:["c3","c5","c6"], task:"Projdi kartičky, které ještě neumíš. Nic nového už se neuč. Vezmi si průkaz a propisku."}
},
examMin: 40,
examNote: "Nastav si 40 minut. Piš celými větami. Pak si to oprav podle řešení.",
exams: [
 {id:"x1", t:"Zkouška nanečisto", src:"sestaveno z témat přednášek", min:40,
  q:["Vymezte pojem právo a odlište ho od morálky.","Co je formální pramen práva? Uveďte druhy a hierarchii předpisů v ČR.","Popište strukturu právní normy a uveďte příklad.","Rozlište kogentní a dispozitivní normy.","Jaký je rozdíl mezi právním pravidlem a právním principem?","Popište fáze aplikace práva.","Vyjmenujte metody výkladu práva a vysvětlete teleologický výklad.","Porovnejte kontinentální a angloamerickou právní kulturu.","Uveďte prameny islámského práva."],
  s:["Právo = systém norem stanovených/uznaných státem, vynutitelných státní mocí. Morálka vzniká ve společnosti, vnitřní přesvědčení, sankcí svědomí a odsouzení.","Forma, ve které je právo vyjádřeno. Předpis, precedens, obyčej, normativní smlouva. Ústavní zákony → zákony → nařízení vlády → vyhlášky ministerstev → vyhlášky obcí a krajů.","Hypotéza (podmínky), dispozice (pravidlo chování), sankce (následek porušení).","Od kogentní se nelze odchýlit, od dispozitivní ano dohodou stran.","Pravidlo: všechno nebo nic. Princip: příkaz optimalizace, při střetu se váží (Dworkin, Alexy).","Zjištění skutkového stavu, výběr a výklad normy, subsumpce, vydání individuálního aktu.","Jazykový, logický, systematický, historický, teleologický, srovnávací. Teleologický = podle účelu a smyslu normy.","Kontinentální: psané právo, kodifikace, právní věda. Angloamerická: precedens, stare decisis, ratio decidendi.","Korán, sunna, idžmá, kijás."]}
]
};
