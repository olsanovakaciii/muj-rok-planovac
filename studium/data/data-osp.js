// Obecná část soukromého práva 1 (SPK/MOSP1) – výtah podle sylabu ve STAGu (12 přednášek).
// Připravil Claude jako pomůcku k opakování; rozhodující jsou přednášky, Moodle a literatura (Lavický: Občanský zákoník I, Petrov: Občanský zákoník – komentář).
// Paragrafy = zákon č. 89/2012 Sb., občanský zákoník (NOZ).
window.SUBJ_OSP = {
id: "osp", name: "Obecná část soukromého práva 1", short: "Soukromé právo", kind: "zápočet", ai: true,
exam: "2027-01-19T09:00", room: "LB–B.31",
material: "přednášky + Moodle; Lavický a kol.: Občanský zákoník I (§ 1–654); text občanského zákoníku",
pass: "Zápočet: docházka a aktivní účast na seminářích, splnění dílčích povinností (dílčí test a „miniklauzura“) a zápočet v ústní formě. Podrobnosti jsou v Moodlu.",
links: [],
planOrder: ["o1","o2","o3","o4","o5","o6","ro1","o7","o8","o9","o10","ro2","o11","o12","o13","x1"],
lastDay: ["rano"],
checks: ["Mám splněnou docházku a dílčí test / miniklauzuru (ověř v Moodlu)","Umím § 1–3 NOZ (soukromé právo, odchylky, výklad, zásady)","Umím právní osobnost × svéprávnost","Umím zletilost, přiznání svéprávnosti, podpůrná opatření","Umím definici a druhy právnických osob","Umím vznik a zánik právnické osoby","Umím definici věci a dělení věcí","Umím součást × příslušenství, superficies solo cedit"],
chapters: [
{id:"c1", n:"1", t:"Soukromé právo v systému práva, vývoj soukromého práva", p:"přednáška 1", items:[
 {id:"o1", k:"b", t:"Soukromé právo, § 1 NOZ a vývoj kodifikací", p:"NOZ § 1; přednáška 1", min:15,
  task:"Přečti si § 1 NOZ. Napiš si časovou řadu kodifikací: ABGB → střední kodex → OZ 1964 → NOZ.",
  ex:["§ 1 odst. 1: ustanovení upravující vzájemná práva a povinnosti osob tvoří <b>soukromé právo</b>; uplatňování soukromého práva je nezávislé na uplatňování práva veřejného.","§ 1 odst. 2: nezakazuje-li to zákon výslovně, lze si ujednat práva a povinnosti <b>odchylně od zákona</b>; zakázána jsou ujednání porušující <b>dobré mravy</b>, <b>veřejný pořádek</b> nebo právo týkající se <b>postavení osob</b>.","Vývoj u nás: <b>ABGB 1811</b> → „střední“ občanský zákoník <b>141/1950 Sb.</b> → <b>40/1964 Sb.</b> → nový občanský zákoník <b>89/2012 Sb.</b>, účinný od <b>1. 1. 2014</b> (spolu se zákonem o obchodních korporacích 90/2012 a ZMPS 91/2012)."],
  q:[["Kdy nabyl účinnosti nový občanský zákoník?","1. 1. 2014 (zákon č. 89/2012 Sb.)."],["Od čeho se podle § 1 odst. 2 NOZ nelze odchýlit ani dohodou?","Od ustanovení, kde to zákon výslovně zakazuje; a zakázána jsou ujednání porušující dobré mravy, veřejný pořádek nebo právo týkající se postavení osob (včetně ochrany osobnosti)."]]}
 ],
 cards:[["§ 1 odst. 2 NOZ","Lze se odchýlit od zákona, nezakazuje-li to výslovně; ne proti dobrým mravům, veřejnému pořádku, postavení osob."],["ABGB","Všeobecný občanský zákoník 1811, u nás platil do roku 1950."]],
 match:[["ABGB","1811"],["střední kodex","141/1950 Sb."],["starý OZ","40/1964 Sb."],["NOZ","89/2012 Sb."],["účinnost NOZ","1. 1. 2014"]]},
{id:"c2", n:"2", t:"Prameny, mezinárodní a unijní kontext soukromého práva", p:"přednáška 2", items:[
 {id:"o2", k:"b", t:"Prameny soukromého práva a mezinárodní kontext", p:"přednáška 2", min:15,
  task:"Vypiš prameny soukromého práva v ČR a dva unijní předpisy, které ho ovlivňují.",
  ex:["Hlavní pramen: <b>občanský zákoník</b> (89/2012 Sb.), dále zákon o obchodních korporacích (90/2012), zákon o mezinárodním právu soukromém (91/2012), zákon o veřejných rejstřících (304/2013) aj.","Ústavní rámec: <b>Listina</b> – vlastnické právo (čl. 11), ochrana osobnosti (čl. 10); § 2 odst. 1 NOZ: výklad v souladu s Listinou a ústavním pořádkem.","Mezinárodní a unijní kontext: <b>mezinárodní smlouvy</b> mají přednost před zákonem (čl. 10 Ústavy), např. Vídeňská úmluva o mezinárodní koupi zboží (1980); <b>nařízení EU</b> platí přímo (Řím I – smluvní závazky, Řím II – mimosmluvní), <b>směrnice</b> se transponují (ochrana spotřebitele)."],
  q:[["Jaký je rozdíl mezi nařízením a směrnicí EU pro soukromé právo?","Nařízení platí přímo ve všech členských státech; směrnici musí stát převést (transponovat) do svého práva."],["Které nařízení EU určuje rozhodné právo pro smluvní závazky?","Nařízení Řím I (č. 593/2008)."]]}
 ],
 cards:[["Řím I","Nařízení EU o právu rozhodném pro smluvní závazkové vztahy."],["Řím II","Nařízení EU o právu rozhodném pro mimosmluvní závazky."]],
 match:[["89/2012 Sb.","občanský zákoník"],["90/2012 Sb.","zákon o obchodních korporacích"],["91/2012 Sb.","zákon o mezinárodním právu soukromém"],["Řím I","smluvní závazky"],["Řím II","mimosmluvní závazky"]]},
{id:"c3", n:"3", t:"Právní norma v soukromém právu, výklad a dotváření", p:"přednášky 3–4", items:[
 {id:"o3", k:"b", t:"Povaha norem soukromého práva", p:"přednáška 3", min:15,
  task:"Najdi v NOZ jednu dispozitivní a jednu kogentní normu. Jak poznáš, že je kogentní?",
  ex:["V soukromém právu převažují normy <b>dispozitivní</b> – platí, pokud si strany neujednají něco jiného (autonomie vůle).","<b>Kogentní</b> normy chrání slabší stranu, třetí osoby, veřejný pořádek a postavení osob (§ 1 odst. 2).","Zákon kogentnost často vyjadřuje slovy „nelze“, „k ujednání… se nepřihlíží“, „neplatí“; jinak se kogentnost dovozuje výkladem ze smyslu normy."],
  q:[["Proč v soukromém právu převažují dispozitivní normy?","Protože soukromé právo stojí na autonomii vůle – strany si mohou svá práva a povinnosti upravit samy, zákon platí jen podpůrně."],["Jak poznáš kogentní normu v NOZ?","Podle výslovného zákazu odchylky („nelze“, „k ujednání se nepřihlíží“) nebo výkladem – chrání-li dobré mravy, veřejný pořádek, postavení osob či slabší stranu."]]},
 {id:"o4", k:"b", t:"Výklad a dotváření soukromého práva (§ 2, § 10)", p:"přednáška 4", min:15,
  task:"Přečti § 2 a § 10 NOZ. Napiš si, v jakém pořadí se postupuje, když na případ chybí ustanovení.",
  ex:["§ 2 odst. 1: ustanovení se vykládají v souladu s <b>Listinou</b> a ústavním pořádkem, se zásadami soukromého práva a s ohledem na hodnoty, které chrání.","§ 2 odst. 2: nelze přikládat jiný význam, než plyne ze smyslu slov a z jasného úmyslu zákonodárce; nikdo se nesmí <b>dovolávat slov předpisu proti jeho smyslu</b>.","§ 10 (mezery): nejprve <b>analogie</b> – ustanovení nejbližší co do obsahu a účelu; pak <b>principy spravedlnosti a zásady</b> NOZ, s přihlédnutím ke zvyklostem, doktríně a ustálené rozhodovací praxi."],
  q:[["Jak postupovat podle § 10 NOZ, když případ nelze rozhodnout podle výslovného ustanovení?","Použije se ustanovení nejbližší co do obsahu a účelu (analogie); pokud není, podle principů spravedlnosti a zásad zákona s ohledem na zvyklosti, doktrínu a ustálenou rozhodovací praxi."],["Co zakazuje § 2 odst. 2 NOZ?","Dovolávat se slov právního předpisu proti jeho smyslu."]]}
 ],
 cards:[["§ 2 NOZ","Výklad v souladu s Listinou, nikdo se nesmí dovolávat slov proti smyslu."],["§ 10 NOZ","Mezery: analogie, pak principy spravedlnosti a zásady."]],
 match:[["§ 2 NOZ","výklad"],["§ 10 NOZ","analogie a mezery"],["dispozitivní norma","lze se odchýlit"],["kogentní norma","nelze se odchýlit"]]},
{id:"c4", n:"4", t:"Zásady soukromého práva", p:"přednášky 5–6", items:[
 {id:"o5", k:"b", t:"Zásady podle § 3 NOZ", p:"přednáška 5", min:15,
  task:"Přepiš si § 3 odst. 2 písm. a)–f) vlastními slovy jako seznam.",
  ex:["§ 3 odst. 1: soukromé právo chrání <b>důstojnost a svobodu</b> člověka a jeho přirozené právo brát se o vlastní štěstí a štěstí rodiny, aniž by bezdůvodně působil újmu jiným.","§ 3 odst. 2: a) ochrana <b>života a zdraví</b>, svobody, cti, důstojnosti a soukromí; b) zvláštní ochrana <b>rodiny, rodičovství a manželství</b>; c) nikdo nesmí pro nedostatek věku, rozumu nebo závislost postavení utrpět nedůvodnou újmu (<b>ochrana slabší strany</b>); d) <b>daný slib zavazuje a smlouvy mají být splněny</b>; e) <b>vlastnické právo je chráněno</b>; f) nikdo nesmí <b>těžit ze svého nepoctivého nebo protiprávního činu</b>.","§ 3 odst. 3: soukromé právo spočívá i na dalších obecně uznaných zásadách spravedlnosti a práva."],
  q:[["Vyjmenuj aspoň čtyři zásady z § 3 odst. 2 NOZ.","Ochrana života, zdraví a osobnosti; ochrana rodiny a manželství; ochrana slabší strany; pacta sunt servanda (slib zavazuje); ochrana vlastnictví; nikdo nesmí těžit ze svého nepoctivého činu."],["Co chrání soukromé právo podle § 3 odst. 1?","Důstojnost a svobodu člověka a jeho přirozené právo brát se o vlastní štěstí a štěstí rodiny, aniž by bezdůvodně působil újmu jiným."]]},
 {id:"o6", k:"b", t:"Poctivost, dobrá víra, zákaz zneužití, rozum průměrného člověka", p:"přednáška 6", min:15,
  task:"Najdi § 4, 6, 7 a 8 NOZ a ke každému napiš jedno slovo.",
  ex:["§ 4: každá svéprávná osoba má <b>rozum průměrného člověka</b> a schopnost ho užívat s běžnou péčí a opatrností.","§ 6: každý má povinnost jednat v právním styku <b>poctivě</b>; § 7: má se za to, že ten, kdo jednal určitým způsobem, jednal <b>poctivě a v dobré víře</b> (vyvratitelná domněnka).","§ 8: <b>zjevné zneužití práva</b> nepožívá právní ochrany. Dále § 13 – <b>legitimní očekávání</b> (rozhodnutí obdobně jako v obdobných případech), § 14 – <b>svépomoc</b>."],
  q:[["Co stanoví § 7 NOZ?","Vyvratitelnou domněnku, že ten, kdo jednal určitým způsobem, jednal poctivě a v dobré víře."],["Co znamená § 8 NOZ?","Zjevné zneužití práva nepožívá právní ochrany."]]}
 ],
 cards:[["§ 4 NOZ","Rozum průměrného člověka."],["§ 6 NOZ","Povinnost jednat poctivě."],["§ 7 NOZ","Domněnka poctivosti a dobré víry."],["§ 8 NOZ","Zjevné zneužití práva nepožívá ochrany."],["§ 14 NOZ","Svépomoc."]],
 match:[["§ 4","rozum průměrného člověka"],["§ 6","poctivost"],["§ 7","dobrá víra"],["§ 8","zákaz zneužití práva"],["§ 13","legitimní očekávání"],["§ 14","svépomoc"]]},
{id:"c5", n:"5", t:"Osoba v právním smyslu, fyzická osoba", p:"přednášky 7–8", items:[
 {id:"o7", k:"b", t:"Osoba, právní osobnost a svéprávnost (§ 15–19)", p:"přednáška 7", min:15,
  task:"Napiš si definici právní osobnosti a svéprávnosti z § 15 a zapamatuj si rozdíl.",
  ex:["§ 15 odst. 1: <b>právní osobnost</b> = způsobilost mít v mezích právního řádu práva a povinnosti.","§ 15 odst. 2: <b>svéprávnost</b> = způsobilost nabývat pro sebe vlastním právním jednáním práva a zavazovat se k povinnostem (právně jednat).","§ 16: právní osobnosti ani svéprávnosti se nikdo nemůže vzdát. § 18: osoba je <b>fyzická</b> nebo <b>právnická</b>; § 19: člověk má vrozená, rozumem a citem poznatelná přirozená práva."],
  q:[["Jaký je rozdíl mezi právní osobností a svéprávností?","Právní osobnost je způsobilost mít práva a povinnosti; svéprávnost je způsobilost vlastním jednáním práva nabývat a zavazovat se."],["Může se člověk vzdát právní osobnosti nebo svéprávnosti?","Ne (§ 16 NOZ)."]]},
 {id:"o8", k:"b", t:"Fyzická osoba: vznik a zánik osobnosti, nasciturus", p:"přednáška 8", min:15,
  task:"Napiš si, od kdy do kdy má člověk právní osobnost a co platí pro počaté dítě.",
  ex:["§ 23: člověk má právní osobnost <b>od narození až do smrti</b>.","§ 25: na <b>počaté dítě</b> (nasciturus) se hledí jako na již narozené, pokud to vyhovuje jeho zájmům; má se za to, že se narodilo živé.","Smrt se prokazuje veřejnou listinou; nelze-li, soud může člověka <b>prohlásit za mrtvého</b> (§ 26 a násl.) – i u nezvěstného."],
  q:[["Od kdy do kdy má člověk právní osobnost?","Od narození až do smrti (§ 23 NOZ)."],["Co znamená zásada nasciturus pro iam nato habetur?","Na počaté dítě se hledí jako na narozené, pokud to vyhovuje jeho zájmům (§ 25 NOZ), a má se za to, že se narodilo živé."]]},
 {id:"o9", k:"b", t:"Fyzická osoba: svéprávnost, zletilost, podpůrná opatření", p:"přednáška 8", min:20,
  task:"Udělej si přehled: zletilost, nezletilí, přiznání svéprávnosti, podpůrná opatření (4 druhy).",
  ex:["Plné svéprávnosti nabývá člověk <b>zletilostí</b> – dovršením <b>18 let</b> (§ 30); dříve přiznáním svéprávnosti nebo uzavřením manželství.","Nezletilý je způsobilý k jednáním <b>přiměřeným rozumové a volní vyspělosti nezletilých jeho věku</b> (§ 31). <b>Přiznání svéprávnosti</b> (§ 37): soud ji může přiznat nezletilému, který dovršil <b>16 let</b>.","<b>Podpůrná opatření</b> při narušení schopnosti právně jednat: <b>předběžné prohlášení</b>, <b>nápomoc při rozhodování</b>, <b>zastoupení členem domácnosti</b>, <b>omezení svéprávnosti</b> (soudem, jen v zájmu člověka a jen tehdy, nepostačují-li mírnější opatření)."],
  q:[["Kdy se člověk stává plně svéprávným?","Zletilostí – dovršením 18 let; před tím přiznáním svéprávnosti soudem (od 16 let) nebo uzavřením manželství."],["Jaká podpůrná opatření zná NOZ?","Předběžné prohlášení, nápomoc při rozhodování, zastoupení členem domácnosti a omezení svéprávnosti."]]}
 ],
 cards:[["Právní osobnost","Způsobilost mít práva a povinnosti (§ 15/1)."],["Svéprávnost","Způsobilost vlastním jednáním nabývat práva a zavazovat se (§ 15/2)."],["Nasciturus","Počaté dítě – hledí se na něj jako na narozené, vyhovuje-li to jeho zájmům."],["Zletilost","18 let (§ 30)."],["Přiznání svéprávnosti","Soud, nezletilý od 16 let (§ 37)."]],
 match:[["§ 15/1","právní osobnost"],["§ 15/2","svéprávnost"],["§ 23","od narození do smrti"],["§ 25","počaté dítě"],["§ 30","zletilost 18 let"],["§ 37","přiznání svéprávnosti od 16 let"]]},
{id:"c6", n:"6", t:"Právnická osoba", p:"přednášky 9–10", items:[
 {id:"o10", k:"b", t:"Právnická osoba: pojem, teorie, druhy", p:"přednáška 9", min:15,
  task:"Napiš si definici z § 20 a nakresli dělení: korporace × fundace × ústav.",
  ex:["§ 20: právnická osoba je <b>organizovaný útvar</b>, o kterém zákon stanoví, že má právní osobnost, nebo jehož právní osobnost zákon uzná.","Teorie: <b>fikční</b> (Savigny – umělý výtvor práva), <b>realistická</b> (Gierke – skutečný sociální organismus), teorie účelového majetku.","Druhy v NOZ: <b>korporace</b> (společenství osob – spolek, obchodní korporace), <b>fundace</b> (účelové sdružení majetku – nadace, nadační fond) a <b>ústav</b>. PO soukromého × veřejného práva."],
  q:[["Jak definuje právnickou osobu § 20 NOZ?","Organizovaný útvar, o kterém zákon stanoví, že má právní osobnost, nebo jehož právní osobnost zákon uzná."],["Jaké jsou druhy právnických osob podle NOZ?","Korporace (spolek, obchodní korporace), fundace (nadace, nadační fond) a ústav."]]},
 {id:"o11", k:"b", t:"Právnická osoba: vznik, zánik, jednání", p:"přednáška 10", min:20,
  task:"Nakresli šipkami život PO: zřízení → vznik (zápis) → … → zrušení → likvidace → zánik (výmaz).",
  ex:["Dvě fáze vzniku: <b>zřízení</b> (zakladatelské právní jednání – smlouva, zakladatelská listina, i pořízení pro případ smrti) a <b>vznik</b> – zpravidla <b>dnem zápisu do veřejného rejstříku</b>.","Zánik: nejprve <b>zrušení</b> (s likvidací, nebo bez likvidace při přeměně – fúze, rozdělení), pak <b>zánik výmazem</b> z veřejného rejstříku.","PO jedná prostřednictvím <b>statutárního orgánu</b> (zastupuje ji ve všem), dalších zástupců a zaměstnanců; člen orgánu musí jednat s <b>péčí řádného hospodáře</b> (§ 159)."],
  q:[["Kdy vzniká právnická osoba zapisovaná do veřejného rejstříku?","Dnem zápisu do veřejného rejstříku (předchází mu zřízení zakladatelským právním jednáním)."],["Jak zaniká právnická osoba?","Po zrušení (s likvidací nebo bez ní při přeměně) zaniká výmazem z veřejného rejstříku."]]}
 ],
 cards:[["Korporace","PO jako společenství osob (spolek, s. r. o.)."],["Fundace","PO jako účelové sdružení majetku (nadace, nadační fond)."],["Péče řádného hospodáře","Povinnost člena voleného orgánu PO (§ 159)."],["Fikční teorie","Savigny – PO je umělý výtvor práva."]],
 match:[["korporace","společenství osob"],["fundace","sdružení majetku"],["Savigny","fikční teorie"],["Gierke","realistická teorie"],["zřízení","zakladatelské jednání"],["vznik","zápis do veřejného rejstříku"]]},
{id:"c7", n:"7", t:"Věc v právním smyslu", p:"přednášky 11–12", items:[
 {id:"o12", k:"b", t:"Věc: pojem a dělení věcí", p:"přednáška 11", min:20,
  task:"Napiš si definici věci z § 489 a udělej si tabulku dělení věcí.",
  ex:["§ 489: věc v právním smyslu je <b>vše, co je rozdílné od osoby a slouží potřebě lidí</b>. Živé <b>zvíře</b> nemá význam pouze jako věc (§ 494), předpisy o věcech se na něj použijí obdobně.","Dělení: <b>hmotné × nehmotné</b> (práva a jiné věci bez hmotné podstaty, § 496), <b>movité × nemovité</b>, <b>zastupitelné × nezastupitelné</b>, <b>zuživatelné</b>, hromadná věc (§ 501), obchodní závod (§ 502), cenné papíry.","§ 498: <b>nemovité věci</b> jsou pozemky a podzemní stavby se samostatným účelem užívání, práva k nim a práva, která za nemovité prohlásí zákon; ostatní věci jsou movité."],
  q:[["Jak definuje věc § 489 NOZ?","Věc v právním smyslu je vše, co je rozdílné od osoby a slouží potřebě lidí."],["Co jsou nemovité věci podle § 498 NOZ?","Pozemky a podzemní stavby se samostatným účelem užívání, jakož i práva k nim a práva, která za nemovité věci prohlásí zákon."]]},
 {id:"o13", k:"b", t:"Součást a příslušenství věci, superficies solo cedit", p:"přednáška 12", min:20,
  task:"Rozliš součást a příslušenství na příkladu (dům na pozemku × klíče od auta).",
  ex:["<b>Součást</b> (§ 505) = vše, co k věci podle její povahy náleží a co nemůže být od věci odděleno, aniž by se tím věc znehodnotila.","Zásada <b>superficies solo cedit</b> (§ 506): součástí pozemku je prostor nad i pod povrchem, <b>stavby zřízené na pozemku</b> a jiná zařízení (kromě dočasných staveb) – NOZ se k ní vrátil od 2014. Inženýrské sítě součástí pozemku nejsou (§ 509).","<b>Příslušenství</b> (§ 510) = vedlejší věc vlastníka u věci hlavní, je-li účelem vedlejší věci, aby se jí trvale užívalo společně s věcí hlavní (např. klíče, náhradní díl)."],
  q:[["Co znamená superficies solo cedit?","Povrch ustupuje půdě – stavba je součástí pozemku (§ 506 NOZ)."],["Jaký je rozdíl mezi součástí a příslušenstvím věci?","Součást k věci náleží a nelze ji oddělit bez znehodnocení věci; příslušenství je samostatná vedlejší věc téhož vlastníka určená k trvalému užívání s věcí hlavní."]]}
 ],
 cards:[["§ 489 NOZ","Věc = vše rozdílné od osoby, co slouží potřebě lidí."],["Superficies solo cedit","Stavba je součástí pozemku (§ 506)."],["Součást věci","Nelze oddělit bez znehodnocení věci (§ 505)."],["Příslušenství","Vedlejší věc k trvalému užívání s hlavní (§ 510)."]],
 match:[["§ 489","definice věci"],["§ 494","zvíře"],["§ 498","nemovité věci"],["§ 505","součást"],["§ 506","superficies solo cedit"],["§ 510","příslušenství"]]}
],
extra: {
 ro1: {k:"r", t:"Opakování: § 1–14 NOZ", p:"zpaměti", min:20, from:["c1","c3","c4"], task:"Bez zákoníku si řekni § 1, 2, 3, 6, 7, 8, 10. Pak spojovačky z kapitoly 4."},
 ro2: {k:"r", t:"Opakování: osoby", p:"zpaměti", min:20, from:["c5","c6"], task:"Řekni si nahlas rozdíl právní osobnost × svéprávnost a jak vzniká a zaniká právnická osoba. Pak kartičky."},
 rano: {k:"r", t:"Ráno před zápočtem: 20 minut", p:"kartičky", min:20, from:["c5","c6","c7"], task:"Projdi kartičky, které ještě neumíš. Vezmi si občanský zákoník, pokud ho můžeš mít u sebe (ověř v Moodlu)."}
},
examMin: 20,
examNote: "Zápočet je ústní. Polož si otázky nahlas a odpovídej celými větami, klidně s paragrafem.",
exams: [
 {id:"x1", t:"Ústní zápočet nanečisto", src:"otázky z témat přednášek", min:20,
  q:["Co je soukromé právo a kdy se lze odchýlit od zákona (§ 1 NOZ)?","Jak se vykládá soukromé právo a jak se zaplňují mezery (§ 2, § 10)?","Vyjmenujte zásady soukromého práva.","Rozdíl mezi právní osobností a svéprávností.","Kdy nabývá člověk plné svéprávnosti a jaká jsou podpůrná opatření?","Definujte právnickou osobu, její druhy a vznik.","Definujte věc a vysvětlete superficies solo cedit."],
  s:["Souhrn ustanovení o vzájemných právech a povinnostech osob; odchylka možná, nezakazuje-li to zákon výslovně, ne proti dobrým mravům, veřejnému pořádku a postavení osob.","V souladu s Listinou a zásadami, nelze se dovolávat slov proti smyslu; mezery: analogie, pak principy spravedlnosti a zásady, zvyklosti, doktrína, praxe.","Ochrana života a osobnosti, rodiny, slabší strany, slib zavazuje, ochrana vlastnictví, nikdo nesmí těžit z nepoctivého činu; poctivost, dobrá víra, zákaz zneužití práva.","Právní osobnost = mít práva a povinnosti; svéprávnost = vlastním jednáním je nabývat.","Zletilostí (18), přiznáním svéprávnosti (od 16), uzavřením manželství; předběžné prohlášení, nápomoc, zastoupení členem domácnosti, omezení svéprávnosti.","Organizovaný útvar s právní osobností (§ 20); korporace, fundace, ústav; zřízení + vznik zápisem do veřejného rejstříku.","Vše rozdílné od osoby, co slouží potřebě lidí (§ 489); stavba je součástí pozemku (§ 506)."]}
]
};
// Úvod do studia – zatím jen termín (sylabus nemám).
window.SUBJ_UDS = { id: "uds", name: "Úvod do studia", short: "Úvod do studia", kind: "zkouška", exam: "2027-01-08T10:00", room: "LB–K.11p", chapters: [] };

// Legal English – zatím bez sylabu a termínu (pošle majitelka)
window.SUBJ_LE = { id: 'le', name: 'Legal English', short: 'Legal English', kind: 'předmět', chapters: [], wait: 'Čekám na sylabus a termín – pošli mi screenshot ze STAGu.' };
