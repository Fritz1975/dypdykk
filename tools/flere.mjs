// Brede temaer til dagens dykk, bygget fra Wikidata. Én linje per spørsmål: id|kategori|spørsmål|svar med|utvalg|valg
// Utvalg: P:yrke@land = mennesker · C:klasse@land = ting av en type · T:takson = arter med norsk navn · F: film · S: serie · M: musikk · V: dataspill · R: rå spørring
// Valg: nb = må ha norsk navn, min=N = minste antall Wikipedia-språk
const L = `
skuespiller|film|Nevn en skuespiller|Navnet på personen|P:Q33999,Q10800557,Q10798782|min=25
skuespillerno|film|Nevn en norsk skuespiller|Navnet på personen|P:Q33999,Q10800557,Q10798782,Q2259451@Q20
skuespillersv|film|Nevn en svensk skuespiller|Navnet på personen|P:Q33999,Q10800557,Q10798782,Q2259451@Q34|min=3
skuespilleruk|film|Nevn en britisk skuespiller|Navnet på personen|P:Q33999,Q10800557,Q10798782@Q145|min=8
skuespillerus|film|Nevn en amerikansk skuespiller|Navnet på personen|P:Q33999,Q10800557,Q10798782@Q30|min=20
regissor|film|Nevn en filmregissør|Navnet på personen|P:Q2526255|min=15
komiker|film|Nevn en komiker|Navnet på personen|P:Q245068,Q18545066|min=6
programleder|film|Nevn en programleder på TV eller radio|Navnet på personen|P:Q947873,Q13590141,Q2722764|min=5
film|film|Nevn en film|Tittelen på filmen|F:|min=35
filmkomedie|film|Nevn en komedie|Tittelen på filmen|F:g=Q157443|min=12
filmaction|film|Nevn en actionfilm|Tittelen på filmen|F:g=Q188473|min=12
filmskrekk|film|Nevn en skrekkfilm|Tittelen på filmen|F:g=Q200092|min=8
filmromantisk|film|Nevn en romantisk film|Tittelen på filmen|F:g=Q1054574,Q860626|min=10
filmthriller|film|Nevn en thriller|Tittelen på filmen|F:g=Q2484376|min=10
filmscifi|film|Nevn en science fiction-film|Tittelen på filmen|F:g=Q471839|min=8
filmfantasy|film|Nevn en fantasyfilm|Tittelen på filmen|F:g=Q157394|min=8
filmkrim|film|Nevn en krimfilm|Tittelen på filmen|F:g=Q959790|min=10
filmeventyr|film|Nevn en eventyrfilm|Tittelen på filmen|F:g=Q319221|min=8
filmkrig|film|Nevn en krigsfilm|Tittelen på filmen|F:g=Q369747|min=5
filmmusikal|film|Nevn en musikalfilm|Tittelen på filmen|F:g=Q842256|min=5
filmdok|film|Nevn en dokumentarfilm|Tittelen på filmen|F:g=Q93204|min=4
film80|film|Nevn en film fra 1980-årene|Tittelen på filmen|F:y=1980|min=15
film90|film|Nevn en film fra 1990-årene|Tittelen på filmen|F:y=1990|min=15
film00|film|Nevn en film fra 2000-årene (2000–2009)|Tittelen på filmen|F:y=2000|min=18
film10|film|Nevn en film fra 2010-årene|Tittelen på filmen|F:y=2010|min=18
film20|film|Nevn en film fra 2020-årene|Tittelen på filmen|F:y=2020|min=8
filmsvensk|film|Nevn en svensk film|Tittelen på filmen|F:c=Q34|min=2
filmdansk|film|Nevn en dansk film|Tittelen på filmen|F:c=Q35|min=2
filmbritisk|film|Nevn en britisk film|Tittelen på filmen|F:c=Q145|min=14
filmdisney|film|Nevn en film fra Disney|Tittelen på filmen|F:p=Q191224,Q1047410,Q7414,Q127552|min=2
filmwarner|film|Nevn en film fra Warner Bros.|Tittelen på filmen|F:p=Q126399|min=8
filmuniversal|film|Nevn en film fra Universal|Tittelen på filmen|F:p=Q168383|min=6
filmnetflix|film|Nevn en film eller serie fra Netflix|Tittelen|R:{ ?i wdt:P449 wd:Q907311 } UNION { ?i wdt:P750 wd:Q907311; wdt:P272 wd:Q907311 } UNION { ?i wdt:P31 wd:Q11424; wdt:P750 wd:Q907311; wdt:P577 ?d. FILTER(YEAR(?d) >= 2015) }|min=4
serieus|film|Nevn en amerikansk TV-serie|Tittelen på serien|S:c=Q30|min=10
serieuk|film|Nevn en britisk TV-serie|Tittelen på serien|S:c=Q145|min=3
serieskandi|film|Nevn en svensk eller dansk TV-serie|Tittelen på serien|S:c=Q34,Q35
seriekomi|film|Nevn en komiserie|Tittelen på serien|S:g=Q170238,Q9335576,Q157443,Q40831|min=5
seriedrama|film|Nevn en dramaserie|Tittelen på serien|S:g=Q1366112,Q130232|min=8
seriekrim|film|Nevn en krimserie på TV|Tittelen på serien|S:g=Q9335577,Q186424,Q2321734,Q959790|min=3
serieanimert|film|Nevn en animert TV-serie|Tittelen på serien|C:Q581714|min=8
anime|film|Nevn en anime|Tittelen på serien eller filmen|C:Q63952888,Q20650540,Q1107|min=6
reality|film|Nevn et realityprogram|Navnet på programmet|S:g=Q182415|min=2
tvprogram|film|Nevn et TV-program|Navnet på programmet|C:Q15416|min=22
sanger|musikk|Nevn en sanger|Navnet på personen|P:Q177220,Q488205|min=30
rapper|musikk|Nevn en rapper|Artistnavnet|P:Q2252262|min=6
popartist|musikk|Nevn en popartist eller popgruppe|Artistnavnet|M:g=Q37073|min=20
rockeband|musikk|Nevn et rockeband|Navnet på bandet|M:band g=Q11399|min=8
metalband|musikk|Nevn et metalband|Navnet på bandet|M:band g=Q38848|min=6
bandverden|musikk|Nevn et band|Navnet på bandet|M:band|min=20
bandus|musikk|Nevn et amerikansk band|Navnet på bandet|M:band c=Q30|min=8
banduk|musikk|Nevn et britisk band|Navnet på bandet|M:band c=Q145|min=6
bandsvensk|musikk|Nevn en svensk artist eller gruppe|Artistnavnet|R:{ ?i wdt:P31 wd:Q5; wdt:P27 wd:Q34; wdt:P106 ?o. VALUES ?o { wd:Q177220 wd:Q488205 wd:Q2252262 wd:Q130857 } } UNION { ?i wdt:P31/wdt:P279* wd:Q215380; wdt:P495 wd:Q34 }|min=3
kpop|musikk|Nevn en sørkoreansk artist eller gruppe|Artistnavnet|R:{ ?i wdt:P31 wd:Q5; wdt:P27 wd:Q884; wdt:P106 ?o. VALUES ?o { wd:Q177220 wd:Q2252262 } } UNION { ?i wdt:P31/wdt:P279* wd:Q215380; wdt:P495 wd:Q884 }|min=5
gitarist|musikk|Nevn en gitarist|Navnet på personen|P:Q855091|min=15
trommeslager|musikk|Nevn en trommeslager|Navnet på personen|P:Q386854|min=4
pianist|musikk|Nevn en pianist|Navnet på personen|P:Q486748|min=15
dj|musikk|Nevn en DJ eller musikkprodusent|Artistnavnet|P:Q130857,Q183945|min=8
jazz|musikk|Nevn en jazzmusiker|Navnet på personen|P:Q15981151|min=5
musiker|musikk|Nevn en kvinnelig sanger|Artistnavnet|P:Q177220,Q488205;kvinne|min=20
sang|musikk|Nevn en låt|Tittelen på låta|M:lat|min=10
sang80|musikk|Nevn en låt fra 1980-årene|Tittelen på låta|M:lat y=1980|min=5
sang90|musikk|Nevn en låt fra 1990-årene|Tittelen på låta|M:lat y=1990|min=5
sang00|musikk|Nevn en låt fra 2000-årene (2000–2009)|Tittelen på låta|M:lat y=2000|min=6
sang10|musikk|Nevn en låt fra 2010-årene|Tittelen på låta|M:lat y=2010|min=6
sang20|musikk|Nevn en låt fra 2020-årene|Tittelen på låta|M:lat y=2020|min=4
album|musikk|Nevn et musikkalbum|Tittelen på albumet|M:alb|min=15
eurovision|musikk|Nevn en artist som har deltatt i Eurovision|Artistnavnet|R:?e wdt:P31 wd:Q276. ?i wdt:P1344 ?e. FILTER NOT EXISTS { ?i wdt:P31 wd:Q6256 }|min=2
opera|musikk|Nevn en opera eller musikal|Tittelen|C:Q1344,Q2743|min=6
festival|musikk|Nevn en festival|Navnet på festivalen|C:Q132241|min=5
fotballklubb|sport|Nevn en fotballklubb|Navnet på klubben|C:Q476028|min=28
klubbengland|sport|Nevn en engelsk fotballklubb|Navnet på klubben|C:Q476028@Q145|min=3
klubbspania|sport|Nevn en spansk fotballklubb|Navnet på klubben|C:Q476028@Q29|min=2
klubbitalia|sport|Nevn en italiensk fotballklubb|Navnet på klubben|C:Q476028@Q38|min=2
klubbtyskland|sport|Nevn en tysk fotballklubb|Navnet på klubben|C:Q476028@Q183|min=2
klubbnorge|sport|Nevn en norsk idrettsklubb|Navnet på klubben|C:Q847017@Q20
fotballno|sport|Nevn en norsk fotballspiller|Navnet på spilleren|P:Q937857@Q20
fotballkvinne|sport|Nevn en kvinnelig fotballspiller|Navnet på spilleren|P:Q937857;kvinne|min=6
fotballtrener|sport|Nevn en fotballtrener|Navnet på treneren|P:Q628099|min=22
fotballbrasil|sport|Nevn en brasiliansk fotballspiller|Navnet på spilleren|P:Q937857@Q155|min=12
fotballengland|sport|Nevn en engelsk eller britisk fotballspiller|Navnet på spilleren|P:Q937857@Q145|min=12
fotballspansk|sport|Nevn en spansk fotballspiller|Navnet på spilleren|P:Q937857@Q29|min=12
fotballtysk|sport|Nevn en tysk fotballspiller|Navnet på spilleren|P:Q937857@Q183|min=12
fotballfransk|sport|Nevn en fransk fotballspiller|Navnet på spilleren|P:Q937857@Q142|min=12
fotballitalia|sport|Nevn en italiensk fotballspiller|Navnet på spilleren|P:Q937857@Q38|min=12
nba|sport|Nevn en basketballspiller|Navnet på spilleren|P:Q3665646|min=14
tennis|sport|Nevn en tennisspiller|Navnet på spilleren|P:Q10833314|min=14
formel1|sport|Nevn en racerfører|Navnet på føreren|P:Q378622,Q10841764,Q10842936|min=8
bokser|sport|Nevn en bokser|Navnet på bokseren|P:Q11338576|min=7
wrestler|sport|Nevn en bryter, wrestler eller MMA-utøver|Navnet på utøveren|P:Q13474373,Q11607585,Q12369333|min=8
handball|sport|Nevn en håndballspiller|Navnet på spilleren|P:Q12840545|min=4
ishockey|sport|Nevn en ishockeyspiller|Navnet på spilleren|P:Q11774891|min=9
svommer|sport|Nevn en svømmer|Navnet på utøveren|P:Q10843402|min=8
friidrett|sport|Nevn en friidrettsutøver|Navnet på utøveren|P:Q11513337|min=16
syklist|sport|Nevn en syklist|Navnet på utøveren|P:Q2309784|min=12
skihopper|sport|Nevn en skihopper|Navnet på utøveren|P:Q13382603|min=3
skiskytter|sport|Nevn en skiskytter|Navnet på utøveren|P:Q16029547|min=5
langrenn|sport|Nevn en langrennsløper|Navnet på utøveren|P:Q13382608|min=5
alpinist|sport|Nevn en alpinist|Navnet på utøveren|P:Q4144610|min=6
skoyter|sport|Nevn en skøyteløper|Navnet på utøveren|P:Q10866633,Q13219587|min=7
golfspiller|sport|Nevn en golfspiller|Navnet på spilleren|P:Q11303721|min=4
turner|sport|Nevn en turner|Navnet på utøveren|P:Q13381572|min=6
idrettno|sport|Nevn en norsk idrettsutøver|Navnet på utøveren|P:Q2066131,Q937857,Q12840545,Q13382608,Q16029547,Q4144610,Q13382603,Q11513337,Q2309784@Q20|min=5
stadion|sport|Nevn et stadion eller en idrettsarena|Navnet på arenaen|C:Q483110,Q641226|min=8
dataspillps|spill|Nevn et spill til PlayStation|Tittelen på spillet|V:o=Q10677,Q10680,Q10683,Q5014725,Q63184502|min=10
dataspillxbox|spill|Nevn et spill til Xbox|Tittelen på spillet|V:o=Q132020,Q48263,Q13361286,Q64513817|min=10
dataspillpc|spill|Nevn et PC-spill|Tittelen på spillet|V:o=Q1406|min=12
mobilspill|spill|Nevn et mobilspill|Tittelen på spillet|V:o=Q48493,Q94|min=5
spillswitch|spill|Nevn et spill til Nintendo Switch|Tittelen på spillet|V:o=Q19610114|min=5
spillracing|spill|Nevn et bil- eller racingspill|Tittelen på spillet|V:g=Q860750|min=2
spillskyte|spill|Nevn et skytespill|Tittelen på spillet|V:g=Q185029,Q4282636,Q380266|min=5
spillrolle|spill|Nevn et rollespill på data|Tittelen på spillet|V:g=Q744038,Q1422746,Q175173|min=5
spillplattform|spill|Nevn et plattformspill|Tittelen på spillet|V:g=Q828322|min=4
spillstrategi|spill|Nevn et strategispill på data|Tittelen på spillet|V:g=Q472055,Q208189,Q2176159,Q2454898|min=3
spillsport|spill|Nevn et sportsspill på data eller konsoll|Tittelen på spillet|V:g=Q868217|min=2
spillaction|spill|Nevn et actioneventyrspill|Tittelen på spillet|V:g=Q343568|min=5
spill90|spill|Nevn et dataspill fra 1990-årene|Tittelen på spillet|V:y=1990|min=6
spill00|spill|Nevn et dataspill fra 2000-årene (2000–2009)|Tittelen på spillet|V:y=2000|min=10
spill10|spill|Nevn et dataspill fra 2010-årene|Tittelen på spillet|V:y=2010|min=9
spillserie|spill|Nevn en dataspillserie|Navnet på serien|C:Q7058673|min=3
kortspill|spill|Nevn et spill man spiller uten strøm|Brettspill, kortspill, terningspill …|C:Q142714,Q131436,Q734698,Q1150710,Q1509934|min=3
spillfigur|spill|Nevn en figur fra et dataspill|Navnet på figuren|C:Q1569167|min=2
pokemon|spill|Nevn en Pokémon|Navnet på Pokémonen|R:?i wdt:P31/wdt:P279* wd:Q3966183
spillselskap|spill|Nevn et selskap som lager dataspill|Navnet på selskapet|C:Q210167,Q1137109|min=3
dataspillno|spill|Nevn et skrekk- eller overlevelsesspill|Tittelen på spillet|V:g=Q333967,Q11338014,Q21030988|min=2
marvel|bok|Nevn en figur fra Marvel|Navnet på figuren|R:{ ?i wdt:P1080 wd:Q931597 } UNION { ?i wdt:P1080 wd:Q642878 } UNION { ?i wdt:P31 wd:Q1114461; wdt:P123 wd:Q173496 }|min=4
dc|bok|Nevn en figur fra DC Comics (Batman, Superman …)|Navnet på figuren|R:?i wdt:P1080 wd:Q1152150.|min=3
starwars|bok|Nevn noe eller noen fra Star Wars-universet|Figur, planet, skip …|R:{ ?i wdt:P1080 wd:Q19786052 } UNION { ?i wdt:P361 wd:Q462 } UNION { ?i wdt:P179 wd:Q22092344 }|min=2
figur|bok|Nevn en oppdiktet person eller figur|Navnet på figuren|C:Q95074|min=22;kun31
tvfigur|film|Nevn en figur fra en TV-serie|Navnet på figuren|C:Q15773317|min=6;kun31
filmfigur|film|Nevn en figur fra en film|Navnet på figuren|C:Q15773347,Q15711870|min=6;kun31
animefigur|bok|Nevn en figur fra anime eller manga|Navnet på figuren|C:Q63998451,Q80447738,Q87576284|min=2
tegneseriefigur|bok|Nevn en tegneseriefigur|Navnet på figuren|C:Q1114461|min=9;kun31
tolkien|bok|Nevn noe eller noen fra Ringenes herre-universet|Figur, sted, folk …|R:?i wdt:P1080 wd:Q81738.|min=2
bok|bok|Nevn en bok|Tittelen på boka|R:VALUES ?t { wd:Q7725634 wd:Q571 wd:Q8261 wd:Q277759 wd:Q47461344 } ?i wdt:P31 ?t.|min=28
romanbred|bok|Nevn en roman fra 1900-tallet eller senere|Tittelen på boka|R:{ ?i wdt:P31 wd:Q8261 } UNION { ?i wdt:P7937 wd:Q8261 } ?i wdt:P577 ?d. FILTER(YEAR(?d) >= 1900)|min=15
barnebokbred|bok|Nevn en barnebok eller ungdomsbok|Tittelen på boka|R:{ ?i wdt:P136/wdt:P279* wd:Q131539 } UNION { ?i wdt:P136/wdt:P279* wd:Q1233720 } UNION { ?i wdt:P31/wdt:P279* wd:Q8275050 }|min=3
fantasybok|bok|Nevn en fantasy- eller science fiction-bok|Tittelen på boka|R:VALUES ?g { wd:Q132311 wd:Q24925 wd:Q15062348 wd:Q1057172 wd:Q3238422 } VALUES ?t { wd:Q7725634 wd:Q8261 wd:Q571 wd:Q277759 wd:Q47461344 } ?i wdt:P31 ?t; wdt:P136 ?g.|min=5
krimforfatter|bok|Nevn en krimforfatter|Navnet på forfatteren|R:{ ?i wdt:P31 wd:Q5; wdt:P136/wdt:P279* wd:Q208505 } UNION { ?i wdt:P31 wd:Q5; wdt:P106 wd:Q10297252 } UNION { ?i wdt:P31 wd:Q5; wdt:P136 wd:Q5937792 }|min=2;person
forfatterverden|bok|Nevn en forfatter|Navnet på forfatteren|P:Q36180,Q6625963|min=60
forfatterus|bok|Nevn en amerikansk forfatter|Navnet på forfatteren|P:Q36180,Q6625963,Q28389@Q30|min=22
forfatteruk|bok|Nevn en britisk forfatter|Navnet på forfatteren|P:Q36180,Q6625963@Q145|min=18
forfattersv|bok|Nevn en svensk eller dansk forfatter|Navnet på forfatteren|P:Q36180,Q6625963,Q49757@Q34,Q35|min=6
dikter|bok|Nevn en dikter|Navnet på dikteren|P:Q49757|min=42
manga|bok|Nevn en manga|Tittelen|C:Q21198342,Q8274|min=5
avis|bok|Nevn en avis|Navnet på avisen|C:Q11032|min=6
blad|bok|Nevn et blad eller magasin|Navnet på bladet|C:Q41298|min=8
skuespill|bok|Nevn et teaterstykke|Tittelen på stykket|C:Q25379|min=5
diktverk|bok|Nevn et eventyr, sagn eller en myte|Tittel eller navn|C:Q699,Q44342,Q12827256,Q9134|min=3
byverden|geo|Nevn en by i verden|Bynavn|C:Q1549591,Q515|min=110
byusa|geo|Nevn en by i USA|Bynavn|C:Q515,Q1093829@Q30|min=30
bytyskland|geo|Nevn en by i Tyskland|Bynavn|C:Q515,Q42744322@Q183|min=30
byfrankrike|geo|Nevn en by eller kommune i Frankrike|Stedsnavn|R:VALUES ?t { wd:Q484170 wd:Q515 } ?i wdt:P31 ?t; wdt:P17 wd:Q142.|min=55
byspania|geo|Nevn en by eller kommune i Spania|Stedsnavn|R:VALUES ?t { wd:Q2074737 wd:Q515 } ?i wdt:P31 ?t; wdt:P17 wd:Q29.|min=45
bystorbritannia|geo|Nevn en by i Storbritannia|Bynavn|C:Q515,Q3957@Q145|min=10
bysverige|geo|Nevn en by eller et tettsted i Sverige|Stedsnavn|R:VALUES ?t { wd:Q12813115 wd:Q515 wd:Q1549591 wd:Q3957 } ?i wdt:P31 ?t; wdt:P17 wd:Q34.|min=10
bydanmark|geo|Nevn en by i Danmark|Stedsnavn|R:?i wdt:P31/wdt:P279* wd:Q486972; wdt:P17 wd:Q35.|min=6
byasia|geo|Nevn en by i Asia|Bynavn|R:?i wdt:P31/wdt:P279* wd:Q515; wdt:P17 ?c. ?c wdt:P30 wd:Q48.|min=60
byafrika|geo|Nevn en by i Afrika|Bynavn|R:?i wdt:P31/wdt:P279* wd:Q515; wdt:P17 ?c. ?c wdt:P30 wd:Q15.|min=20
bysoramerika|geo|Nevn en by i Sør-Amerika|Bynavn|R:?i wdt:P31/wdt:P279* wd:Q515; wdt:P17 ?c. ?c wdt:P30 wd:Q18.|min=25
bynorden|geo|Nevn et sted i Norge (by, tettsted eller bygd)|Stedsnavn|R:?i wdt:P31/wdt:P279* wd:Q486972; wdt:P17 wd:Q20.|min=3
oynorge|geo|Nevn en øy i Norge|Øynavn|C:Q23442@Q20
oyverden|geo|Nevn en øy|Øynavn|C:Q23442|min=28
fjellverden|geo|Nevn et fjell eller en fjellkjede|Navnet på fjellet|C:Q8502,Q46831|min=28
elvverden|geo|Nevn en elv|Elvenavn|C:Q4022|min=36
innsjoverden|geo|Nevn en innsjø|Navnet på innsjøen|C:Q23397|min=20
vulkan|geo|Nevn en vulkan|Navnet på vulkanen|C:Q8072|min=9
nasjonalpark|geo|Nevn en nasjonalpark|Navnet på parken|C:Q46169|min=9
fjord|geo|Nevn en norsk fjord|Navnet på fjorden|C:Q45776@Q20
kystnorge|geo|Nevn en norsk dal, foss eller isbre|Navnet på stedet|C:Q39816,Q34038,Q35666@Q20
verdensarv|geo|Nevn et sted på UNESCOs verdensarvliste|Navnet på stedet|R:?i wdt:P1435 wd:Q9259.|min=28
delstat|geo|Nevn en delstat, provins eller region i et land|Navnet på området|R:?i wdt:P31/wdt:P279* wd:Q10864048.|min=62
flyplass|geo|Nevn en flyplass|Navnet på flyplassen eller byen|C:Q1248784|min=16
stasjonnorge|geo|Nevn en togstasjon i Norge|Navnet på stasjonen|C:Q55488@Q20
hav|geo|Nevn et hav, en bukt eller et sund|Navnet på havområdet|C:Q165,Q39594,Q37901|min=15
turist|geo|Nevn en turistattraksjon|Navnet på stedet|C:Q570116|min=20
oslo|geo|Nevn et sted, en gate eller en bygning i Oslo|Navnet på stedet|R:?i wdt:P131+ wd:Q585; wdt:P625 ?k.|min=2
bergen|geo|Nevn et sted eller en bygning i Vestland|Navnet på stedet|R:?i wdt:P131+ wd:Q56407177; wdt:P625 ?k. ?i wdt:P31 ?t. FILTER(?t != wd:Q23397)|min=3
bydelerverden|geo|Nevn et sted i London, Paris eller New York|Bydel, gate, bygning …|R:VALUES ?b { wd:Q84 wd:Q90 wd:Q60 } ?i wdt:P131+ ?b; wdt:P625 ?k.|min=14
bro|kultur|Nevn en bro eller et tårn|Navnet på byggverket|C:Q12280,Q12518|min=15
skyskraper|kultur|Nevn en skyskraper eller kjent bygning|Navnet på bygningen|C:Q11303|min=6
slott|kultur|Nevn et slott, palass eller en borg|Navnet på bygget|C:Q23413,Q16560,Q751876|min=11
kirke|kultur|Nevn en kirke eller katedral|Navnet på bygget|C:Q16970|min=16
kirkenorge|kultur|Nevn en kirke i Norge|Navnet på kirken|C:Q16970@Q20
museumno|kultur|Nevn et museum|Navnet på museet|C:Q33506|min=14
statue|kultur|Nevn en statue, skulptur eller et monument|Navnet på verket|C:Q860861,Q4989906|min=9
fornoyelse|kultur|Nevn en fornøyelsespark eller dyrepark|Navnet på parken|C:Q194195,Q43501|min=3
kunstner|kultur|Nevn en kunstmaler|Navnet på kunstneren|P:Q1028181|min=48
arkitekt|kultur|Nevn en arkitekt|Navnet på arkitekten|P:Q42973|min=20
fotograf|kultur|Nevn en fotograf|Navnet på fotografen|P:Q33231|min=15
modell|kultur|Nevn en modell|Navnet på modellen|P:Q4610556|min=16
influenser|kultur|Nevn en youtuber eller influenser|Navn eller brukernavn|P:Q17125263,Q2906862,Q15077007,Q2045208,Q50279140,Q94791573|min=4
motedesigner|kultur|Nevn et mote- eller klesmerke eller en motedesigner|Navnet|R:{ ?i wdt:P31 wd:Q5; wdt:P106 wd:Q3501317 } UNION { ?i wdt:P31/wdt:P279* wd:Q1618899 } UNION { ?i wdt:P31/wdt:P279* wd:Q3661311 } UNION { ?i wdt:P452 wd:Q11828862 } UNION { ?i wdt:P31/wdt:P279* wd:Q1941779 }|min=4;person
dans|kultur|Nevn en dans|Navnet på dansen|C:Q107357104,Q11639|min=2;klasse
gud|kultur|Nevn en gud eller gudinne|Navnet på guden|C:Q178885|min=12
mytologi|kultur|Nevn en skikkelse fra mytologien|Gud, helt, monster …|C:Q22988604,Q4271324|min=18
gresk|kultur|Nevn en skikkelse fra gresk mytologi|Gud, helt, monster …|R:{ ?i wdt:P31/wdt:P279* wd:Q22988604 } UNION { ?i wdt:P31/wdt:P279* wd:Q22989102 }|min=8
bibel|kultur|Nevn en person fra Bibelen|Navnet på personen|C:Q20643955,Q14943515|min=8
religion|kultur|Nevn en religion eller trosretning|Navnet på religionen|C:Q9174,Q13414953,Q5390013,Q879146x|min=8
folkeslag|kultur|Nevn et folkeslag|Navnet på folket|C:Q41710,Q33829|min=26
pris|kultur|Nevn en pris, medalje eller utmerkelse|Navnet på prisen|C:Q618779|min=18
guttenavn|hverdag|Nevn et guttenavn|Fornavn|C:Q12308941|min=8
jentenavn|hverdag|Nevn et jentenavn|Fornavn|C:Q11879590|min=6
etternavn|hverdag|Nevn et etternavn|Etternavn|C:Q101352|min=16
mobler|hverdag|Nevn et møbel eller noe man innreder med|Navnet på tingen|C:Q14745,Q31807746,Q2424752x|min=3;klasse;nb
beholder|hverdag|Nevn noe man kan oppbevare noe i|Boks, flaske, sekk …|C:Q987767|min=2;klasse;nb
kjoretoy|hverdag|Nevn et kjøretøy|Type kjøretøy|C:Q42889|min=4;klasse;nb
bygning|hverdag|Nevn en type bygning eller rom|Hus, skole, kjeller …|C:Q41176,Q180516|min=6;klasse;nb
redskap|hverdag|Nevn et apparat eller en maskin|Navnet på tingen|C:Q11019,Q1183543|min=8;klasse;nb
husholdning|hverdag|Nevn noe du finner på kjøkkenet|Redskap, apparat eller kjøkkentøy|C:Q3773693,Q57583712,Q212920,Q851782,Q1183543y,Q5469630x|min=2;klasse
hodeplagg|hverdag|Nevn noe man kan ha på kroppen|Plagg, sko, smykke, tilbehør …|C:Q11460,Q161928,Q161439,Q1065579|min=6;klasse;nb
leke|hverdag|Nevn en leke eller lek|Navnet på leken|C:Q11422,Q676977,Q1509934|min=2
farge|hverdag|Nevn en farge|Navnet på fargen|C:Q1075
valuta|hverdag|Nevn en valuta eller mynt|Navnet på valutaen|C:Q8142|min=3
merkevare|hverdag|Nevn en merkevare|Navnet på merket|C:Q431289|min=9
butikk|hverdag|Nevn en butikk eller butikkjede|Navnet på butikken|C:Q507619,Q213441,Q216107|min=5
selskap|hverdag|Nevn et selskap eller en bedrift|Navnet på selskapet|C:Q4830453,Q783794,Q891723,Q6881511|min=34
selskapnorge|hverdag|Nevn en norsk bedrift|Navnet på bedriften|C:Q4830453,Q783794,Q891723,Q6881511@Q20
politiker|hverdag|Nevn en politiker|Navnet på politikeren|P:Q82955|min=95
politikerno|hverdag|Nevn en norsk politiker|Navnet på politikeren|P:Q82955@Q20|min=4
kjendisno|hverdag|Nevn en kjent nordmann som lever i dag|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 wd:Q20. FILTER NOT EXISTS { ?i wdt:P570 ?x }|min=8;person
nordmann|hverdag|Nevn en kjent nordmann|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 wd:Q20.|min=16;person
svenske|hverdag|Nevn en kjent svenske|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 wd:Q34.|min=22;person
danske|hverdag|Nevn en kjent danske|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 ?l. VALUES ?l { wd:Q35 wd:Q756617 }|min=16;person
tysker|hverdag|Nevn en kjent tysker|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 wd:Q183.|min=45;person
franskmann|hverdag|Nevn en kjent franskmann|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 wd:Q142.|min=55;person
italiener|hverdag|Nevn en kjent italiener|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 ?l. VALUES ?l { wd:Q38 wd:Q172579 }|min=45;person
brite|hverdag|Nevn en kjent brite|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 ?l. VALUES ?l { wd:Q145 wd:Q174193 }|min=55;person
amerikaner|hverdag|Nevn en kjent amerikaner|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 wd:Q30.|min=75;person
spanjol|hverdag|Nevn en kjent spanjol|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 wd:Q29.|min=38;person
russer|hverdag|Nevn en kjent russer|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P27 ?l. VALUES ?l { wd:Q159 wd:Q34266 wd:Q15180 }|min=50;person
kjent50|hverdag|Nevn en kjent person født i 1950-årene|Navnet på personen|B:1950|min=70
kjent60|hverdag|Nevn en kjent person født i 1960-årene|Navnet på personen|B:1960|min=70
kjent70|hverdag|Nevn en kjent person født i 1970-årene|Navnet på personen|B:1970|min=60
kjent80|hverdag|Nevn en kjent person født i 1980-årene|Navnet på personen|B:1980|min=55
kjent90|hverdag|Nevn en kjent person født i 1990-årene|Navnet på personen|B:1990|min=40
kjent00|hverdag|Nevn en kjent person født i 2000 eller senere|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P569 ?d. FILTER(YEAR(?d) >= 2000)|min=16;person
fodtoslo|geo|Nevn en kjent person fra Oslo|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P19/wdt:P131* wd:Q585.|min=7;person
fodtbergen|geo|Nevn en kjent person fra Bergen eller Trondheim|Navnet på personen|R:VALUES ?b { wd:Q26793 wd:Q25804 } ?i wdt:P31 wd:Q5; wdt:P19/wdt:P131* ?b.|min=3;person
fodtlondon|geo|Nevn en kjent person født i London|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P19/wdt:P131* wd:Q84.|min=30;person
fodtnewyork|geo|Nevn en kjent person født i New York|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P19/wdt:P131* wd:Q60.|min=35;person
fodtla|geo|Nevn en kjent person født i California|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P19/wdt:P131* wd:Q99.|min=32;person
fodtparis|geo|Nevn en kjent person født i Paris|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P19/wdt:P131* wd:Q90.|min=30;person
navnjohn|sprak|Nevn en kjent person som heter John til fornavn|Hele navnet eller etternavnet|N:John|min=10
navndavid|sprak|Nevn en kjent person som heter David til fornavn|Hele navnet eller etternavnet|N:David|min=7
navnmichael|sprak|Nevn en kjent person som heter Michael eller Mikael til fornavn|Hele navnet eller etternavnet|N:Michael,Mikael,Mikkel|min=8
navnrobert|sprak|Nevn en kjent person som heter Robert til fornavn|Hele navnet eller etternavnet|N:Robert|min=9
navnthomas|sprak|Nevn en kjent person som heter Thomas til fornavn|Hele navnet eller etternavnet|N:Thomas,Tom|min=7
navnpeter|sprak|Nevn en kjent person som heter Peter eller Petter til fornavn|Hele navnet eller etternavnet|N:Peter,Petter,Per|min=7
navnpaul|sprak|Nevn en kjent person som heter Paul til fornavn|Hele navnet eller etternavnet|N:Paul,Pål|min=8
navnjames|sprak|Nevn en kjent person som heter James til fornavn|Hele navnet eller etternavnet|N:James|min=8
navnwilliam|sprak|Nevn en kjent person som heter William til fornavn|Hele navnet eller etternavnet|N:William|min=8
navncharles|sprak|Nevn en kjent person som heter Charles eller Karl til fornavn|Hele navnet eller etternavnet|N:Charles,Karl,Carl|min=14
navngeorge|sprak|Nevn en kjent person som heter George eller Georg til fornavn|Hele navnet eller etternavnet|N:George,Georg|min=11
navnmartin|sprak|Nevn en kjent person som heter Martin til fornavn|Hele navnet eller etternavnet|N:Martin|min=4
navnalexander|sprak|Nevn en kjent person som heter Alexander eller Aleksander til fornavn|Hele navnet eller etternavnet|N:Alexander,Aleksandr,Aleksander|min=8
navndaniel|sprak|Nevn en kjent person som heter Daniel til fornavn|Hele navnet eller etternavnet|N:Daniel|min=5
navnrichard|sprak|Nevn en kjent person som heter Richard til fornavn|Hele navnet eller etternavnet|N:Richard,Rikard|min=7
navnanna|sprak|Nevn en kjent person som heter Anna, Anne eller Ann til fornavn|Hele navnet eller etternavnet|N:Anna,Anne,Ann,Anne-Marie|min=7
navnmaria|sprak|Nevn en kjent person som heter Maria, Marie eller Mary til fornavn|Hele navnet eller etternavnet|N:Maria,Marie,Mary,Mari|min=12
navnelisabeth|sprak|Nevn en kjent person som heter Elisabeth, Elizabeth eller Lisa til fornavn|Hele navnet eller etternavnet|N:Elisabeth,Elizabeth,Lisa,Lise|min=4
navnjohan|sprak|Nevn en kjent person som heter Johan eller Johannes til fornavn|Hele navnet eller etternavnet|N:Johan,Johannes,Johann|min=9
navnerik|sprak|Nevn en kjent person som heter Erik eller Eric til fornavn|Hele navnet eller etternavnet|N:Erik,Eric,Eirik|min=5
navnchris|sprak|Nevn en kjent person som heter Chris, Christian eller Kristian til fornavn|Hele navnet eller etternavnet|N:Chris,Christian,Kristian|min=7
navnjan|sprak|Nevn en kjent person som heter Jan eller Jens til fornavn|Hele navnet eller etternavnet|N:Jan,Jens|min=7
navnfrank|sprak|Nevn en kjent person som heter Frank, Fred eller Fredrik til fornavn|Hele navnet eller etternavnet|N:Frank,Fred,Fredrik,Frederick|min=6
navnandre|sprak|Nevn en kjent person som heter Andreas, Andrew eller André til fornavn|Hele navnet eller etternavnet|N:Andreas,Andrew,André,Andre,Andy|min=7
navnjose|sprak|Nevn en kjent person som heter Carlos, José eller Juan til fornavn|Hele navnet eller etternavnet|N:Carlos,José,Juan|min=16
navnhenrik|sprak|Nevn en kjent person som heter Henrik, Henry eller Harry til fornavn|Hele navnet eller etternavnet|N:Henrik,Henry,Harry|min=7
navnjulia|sprak|Nevn en kjent person som heter Julia, Julie, Laura eller Emma til fornavn|Hele navnet eller etternavnet|N:Julia,Julie,Laura,Emma|min=5
navnsara|sprak|Nevn en kjent person som heter Sara, Sarah, Eva eller Nina til fornavn|Hele navnet eller etternavnet|N:Sara,Sarah,Eva,Nina|min=5
navnjoseph|sprak|Nevn en kjent person som heter Joseph, Josef eller Joe til fornavn|Hele navnet eller etternavnet|N:Joseph,Josef,Joe|min=9
navnstephen|sprak|Nevn en kjent person som heter Stephen, Steven, Steve eller Stefan til fornavn|Hele navnet eller etternavnet|N:Stephen,Steven,Steve,Stefan|min=8
sprakafrika|sprak|Nevn et språk fra Afrika eller Asia|Navnet på språket|R:?i wdt:P31/wdt:P279* wd:Q34770; wdt:P17 ?c. VALUES ?k { wd:Q48 wd:Q15 } ?c wdt:P30 ?k.|min=8
dyr|dyr|Nevn et dyr|Dyrenavn – art eller gruppe|T:Q729|min=70
krypdyr|dyr|Nevn et krypdyr eller en amfibie|Slange, øgle, frosk …|T:Q10811,Q10908|min=2;minusfugl
truetdyr|dyr|Nevn et truet dyr|Dyrenavn|R:VALUES ?s { wd:Q219127 wd:Q11394 wd:Q278113 } ?i wdt:P141 ?s; wdt:P171+ wd:Q729.|nb;taxon;min=8
havdyr|dyr|Nevn et krepsdyr, en snegl, et skjell eller en blekksprut|Dyrenavn|T:Q25364,Q25326|min=2
edderkopp|dyr|Nevn en edderkopp eller annen edderkoppdyr|Dyrenavn|T:Q1358|min=1
sommerfugl|dyr|Nevn en sommerfugl|Navnet på arten|T:Q28319|min=1
rovdyr|dyr|Nevn et rovdyr|Pattedyr i rovdyrordenen, også sel og hund|T:Q25306|min=1
primat|dyr|Nevn en ape, gnager eller hare|Dyrenavn|T:Q7380,Q10850,Q19831x,Q25895x|min=2
hunderase|dyr|Nevn en hunderase|Navnet på rasen|C:Q39367|min=2
hesterase|dyr|Nevn en rase av hest, ku eller katt|Navnet på rasen|C:Q1160573,Q12045585,Q43577|min=1
smafugl|dyr|Nevn en spurvefugl|Fuglenavn|T:Q25341|min=6
vannfugl|dyr|Nevn en and, gås, måke, vadefugl eller rovfugl|Fuglenavn|T:Q21651,Q25978,Q25370,Q21736|min=4
tre|dyr|Nevn et tre eller en busk|Navnet på treet|R:{ ?i wdt:P171+ wd:Q46299 } UNION { ?i wdt:P171+ wd:Q158487 } UNION { ?i wdt:P171+ ?f. ?f wdt:P225 ?fn. VALUES ?fn { "Fagales" "Pinales" "Sapindales" "Pinopsida" "Arecales" "Ericaceae" "Malvaceae" } }|nb;taxon
blomst|dyr|Nevn en blomst|Navnet på blomsten|T:Q25400,Q25308,Q46299,Q155848,Q156569,Q155802,Q53480|min=4
drikke|mat|Nevn noe man kan drikke|Drikke – type eller merke|C:Q40050|min=8
alkohol|mat|Nevn en alkoholholdig drikk|Type eller merke|C:Q154|min=5
brusmerke|mat|Nevn en brus, energidrikk eller et vannmerke|Navnet på merket|C:Q147538,Q215754,Q1049049
dessert|mat|Nevn en dessert eller kake|Navnet på desserten|C:Q182940,Q13276|min=4
suppe|mat|Nevn en suppe, saus eller gryterett|Navnet på retten|C:Q41415,Q178359,Q1455909x,Q2920963|min=4
brod|mat|Nevn et brød, en sandwich eller en pai|Navnet på bakverket|C:Q7802,Q28803,Q13360264|min=2
ingrediens|mat|Nevn noe du kan ha i maten når du lager middag|Ingrediens eller råvare|C:Q10675206,Q25403900|min=14;klasse;nb
restaurant|mat|Nevn en restaurantkjede eller kafékjede|Navnet på kjeden|C:Q18534542,Q18509232,Q1192284,Q11707
matasia|mat|Nevn en rett fra Asia|Navnet på retten|R:?i wdt:P31/wdt:P279* wd:Q2095; wdt:P495 ?c. ?c wdt:P30 wd:Q48.|min=5
mateuropa|mat|Nevn en matrett fra Europa|Navnet på retten|R:?i wdt:P31/wdt:P279* wd:Q2095; wdt:P495 ?c. ?c wdt:P30 wd:Q46.|min=8
matamerika|mat|Nevn en matrett fra Amerika (Nord, Sør eller Mellom)|Navnet på retten|R:?i wdt:P31/wdt:P279* wd:Q2095; wdt:P495 ?c. VALUES ?k { wd:Q49 wd:Q18 } ?c wdt:P30 ?k.|min=3
kjottrett|mat|Nevn en matrett med kjøtt, fisk eller egg|Navnet på retten|C:Q1427844,Q18679149,Q28100194,Q27994917,Q18679685,Q2920963,Q131419|min=2
kokk|mat|Nevn en kokk|Navnet på kokken|P:Q3499072,Q156839|min=1
program|tek|Nevn et dataprogram eller en app|Navnet på programmet|C:Q7397|min=22;ikkespill
nettsted|tek|Nevn en nettside eller nettjeneste|Navnet på nettstedet|C:Q35127|min=11
mobil|tek|Nevn en mobiltelefon eller et nettbrett|Modellnavn|C:Q19723444,Q19723451,Q22645,Q17517,Q155972|min=2
bilmodell|tek|Nevn en bilmodell|Navnet på modellen|C:Q3231690|min=14
motorsykkel|tek|Nevn en motorsykkel, moped eller scooter|Merke eller modell|C:Q23866334,Q34493,Q5264763x
fly|tek|Nevn en flytype|Navnet på flyet|C:Q15056993,Q15056995|min=14
helikopter|tek|Nevn et militært kjøretøy eller våpen|Navnet på modellen|C:Q728|min=17
flyselskap|tek|Nevn et flyselskap|Navnet på selskapet|C:Q46970|min=9
skip|tek|Nevn et skip eller en båt|Navnet på skipet|C:Q11446|min=9
tekselskap|tek|Nevn et teknologiselskap|Navnet på selskapet|C:Q18388277,Q1058914,Q880371|min=6
elektronikk|tek|Nevn en elektronisk dings|Type eller modell|C:Q2858615,Q1327701,Q3966,Q68|min=6
oppfinner|tek|Nevn en oppfinner eller ingeniør|Navnet på personen|P:Q205375,Q81096|min=20
romfart|tek|Nevn en astronaut, rakett eller romferge|Navnet|R:{ ?i wdt:P31 wd:Q5; wdt:P106 wd:Q11631 } UNION { ?i wdt:P31/wdt:P279* wd:Q697175 } UNION { ?i wdt:P31/wdt:P279* wd:Q752783 }|min=8;person
grunder|tek|Nevn en gründer eller næringslivstopp|Navnet på personen|P:Q43845,Q131524,Q557880|min=22
medisin|vit|Nevn en medisin eller et legemiddel|Virkestoff eller merke|C:Q12140,Q35456|min=12
kropp|vit|Nevn en del av kroppen|Kroppsdel, organ, muskel eller knokkel|C:Q4936952,Q712378,Q103812529|min=12;nb;klasse
stoff|vit|Nevn et kjemisk stoff|Navnet på stoffet|C:Q11173,Q11344|min=30;nb
stjerne|vit|Nevn en stjerne, planet, måne eller galakse|Navnet på himmellegemet|C:Q523,Q634,Q2537,Q318,Q2199|min=10
fag|vit|Nevn et fag eller en vitenskap|Navnet på faget|C:Q11862829,Q336,Q2465832|min=14;nb
filosof|vit|Nevn en filosof|Navnet på filosofen|P:Q4964182|min=48
matematiker|vit|Nevn en matematiker eller fysiker|Navnet på personen|P:Q170790,Q169470|min=38
nobelbred|vit|Nevn en lege, biolog eller kjemiker|Navnet på personen|P:Q39631,Q864503,Q593644|min=34
psyk|vit|Nevn et symptom eller en psykisk lidelse|Navnet på tilstanden|C:Q169872,Q12135,Q1441305|min=5;nb
enhet|vit|Nevn en måleenhet|Navnet på enheten|C:Q47574|min=5
bakterie|vit|Nevn en bakterie eller et virus|Navnet|R:{ ?i wdt:P171+ wd:Q10876 } UNION { ?i wdt:P171+ wd:Q808 }|min=12
vaer|vit|Nevn et naturfenomen eller en naturkatastrofe|Fenomen eller hendelse|C:Q8065,Q1322005,Q11663,Q7944,Q8092|min=8
krig|hist|Nevn en krig eller konflikt|Navnet på krigen|C:Q198|min=18
konge|hist|Nevn en konge, dronning, keiser eller fyrste|Navnet på personen|P:Q116,Q1097498,Q2304859,Q207293x|min=22
kongelig|hist|Nevn en kongelig eller adelig|Navnet på personen|P:Q2478141,Q116x,Q1097498y|min=8
president|hist|Nevn en president eller statsminister|Navnet på personen|R:VALUES ?r { wd:Q48352 wd:Q2285706 } ?i wdt:P31 wd:Q5; wdt:P39/wdt:P279+ ?r.|min=48;person
general|hist|Nevn en general, admiral eller militær leder|Navnet på personen|P:Q189290,Q47064,Q1402561|min=32
forbryter|hist|Nevn en forbryter, seriemorder eller gangster|Navnet på personen|P:Q2159907,Q484188,Q931260,Q11676804x,Q1690874x,Q10384029x|min=6
rike|hist|Nevn et rike eller land som ikke finnes lenger|Navnet på riket|C:Q3024240|min=20
helgen|hist|Nevn en helgen, pave eller religiøs leder|Navnet på personen|R:{ ?i wdt:P31 wd:Q5; wdt:P411 wd:Q43115 } UNION { ?i wdt:P31 wd:Q5; wdt:P39 wd:Q19546 } UNION { ?i wdt:P31 wd:Q5; wdt:P106 wd:Q15995642 }|min=22;person
middelalder|hist|Nevn en person som levde i middelalderen|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P570 ?d. FILTER(YEAR(?d) > 500 && YEAR(?d) < 1500)|min=42;person
antikken|hist|Nevn en person som levde for over 1500 år siden|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P570 ?d. FILTER(YEAR(?d) < 500)|min=42;person
person1800|hist|Nevn en kjent person som levde på 1800-tallet|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P569 ?f; wdt:P570 ?d. FILTER(YEAR(?f) >= 1780 && YEAR(?d) < 1901)|min=62;person
ulykke|hist|Nevn en ulykke, katastrofe eller terrorhandling|Navnet på hendelsen|C:Q3839081,Q2223653,Q744913,Q171558|min=11
arkeologi|hist|Nevn en ruin eller et arkeologisk funnsted|Navnet på stedet|C:Q839954|min=18
ww2|hist|Nevn en person som deltok i andre verdenskrig|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P607 wd:Q362.|min=32;person
slag1900|hist|Nevn et slag eller en militær operasjon|Navnet på slaget|C:Q178561,Q645883|min=16
revolusjonaer|hist|Nevn en revolusjonær, aktivist eller frihetskjemper|Navnet på personen|P:Q3242115,Q15253558,Q11499147|min=16
diplomat|hist|Nevn en kvinne fra historien (født før 1900)|Navnet på personen|R:?i wdt:P31 wd:Q5; wdt:P21 wd:Q6581072; wdt:P569 ?f. FILTER(YEAR(?f) < 1900)|min=40;person
parti|hist|Nevn et politisk parti eller en organisasjon|Navnet på partiet|C:Q7278,Q484652|min=24
`;
const ids = s => s.split(',').filter(x => /^Q\d+$/.test(x)).map(x => 'wd:' + x);   // «Q123x» er lagt på is
const vals = (v, s) => `VALUES ?${v} { ${ids(s).join(' ')} }`;
const yr = (y, n = 9) => `?i wdt:P577 ?d. FILTER(YEAR(?d) >= ${y} && YEAR(?d) <= ${+y + n})`;
const land = (s, p) => s ? `${vals('l', s)} ?i wdt:${p} ?l.` : '';
const opt = (s, k) => s.match(new RegExp(`(?:^|[ ;])${k}=([^ ;]+)`))?.[1];
const gen = (s, p) => s ? `${vals('g', s)} ?i wdt:P136/wdt:P279* ?g.` : '';
function where(spec, valg) {
  const [, t, s] = spec.match(/^(\w):([\s\S]*)$/), [q, c] = s.split(';')[0].split('@');
  switch (t) {
    case 'R': return s;
    case 'P': return `?i wdt:P31 wd:Q5. ${vals('o', q)} ?i wdt:P106 ?o. ${land(c, 'P27')} ${/;kvinne/.test(s) ? '?i wdt:P21 wd:Q6581072.' : ''}`;
    case 'C': { const ut = /ikkespill/.test(valg) ? ' FILTER NOT EXISTS { ?i wdt:P31 wd:Q7889 }' : '';
      return ids(q).flatMap(x => [/klasse/.test(valg) ? '' : `{ ?i wdt:P31/wdt:P279* ${x} }`, /klasse/.test(valg) ? `{ ?i wdt:P279+ ${x} }` : '']).filter(Boolean).join(' UNION ') + ' ' + land(c, 'P17') + ut }
    case 'T': return `${vals('t', q)} ?i wdt:P171+ ?t.${/minusfugl/.test(valg) ? ' FILTER NOT EXISTS { ?i wdt:P171* wd:Q5113 }' : ''}`;
    case 'F': return `VALUES ?k { wd:Q11424 wd:Q202866 wd:Q24869 wd:Q29168811 wd:Q93204 } ?i wdt:P31 ?k. ${gen(opt(s, 'g'))} ${opt(s, 'y') ? yr(opt(s, 'y')) : ''} ${land(opt(s, 'c'), 'P495')} ${opt(s, 'p') ? `${vals('p', opt(s, 'p'))} ?i wdt:P272 ?p.` : ''}`;
    case 'S': return `?i wdt:P31/wdt:P279* wd:Q15416. ${gen(opt(s, 'g'))} ${land(opt(s, 'c'), 'P495')}`;
    case 'V': return `?i wdt:P31 wd:Q7889. ${gen(opt(s, 'g'))} ${opt(s, 'o') ? `${vals('p', opt(s, 'o'))} ?i wdt:P400 ?p.` : ''} ${opt(s, 'y') ? yr(opt(s, 'y')) : ''}`;
    case 'M': { const k = s.startsWith('lat') ? 'VALUES ?k { wd:Q134556 wd:Q7366 wd:Q105543609 wd:Q7302866 } ?i wdt:P31 ?k. ?i wdt:P175 ?a.' : s.startsWith('alb') ? 'VALUES ?k { wd:Q482994 wd:Q208569 } ?i wdt:P31 ?k.' : s.startsWith('band') ? '?i wdt:P31/wdt:P279* wd:Q215380.' : 'VALUES ?k { wd:Q5 wd:Q215380 wd:Q5741069 wd:Q2088357 wd:Q9212979 wd:Q216337 wd:Q641066 wd:Q217199 } ?i wdt:P31 ?k.';
      return `${k} ${gen(opt(s, 'g'))} ${land(opt(s, 'c'), 'P495')} ${opt(s, 'y') ? yr(opt(s, 'y')) : ''}` }
    case 'B': return `?i wdt:P31 wd:Q5; wdt:P569 ?d. FILTER(YEAR(?d) >= ${s} && YEAR(?d) <= ${+s + 9})`;
    case 'N': return `VALUES ?nn { ${s.split(',').map(n => `"${n}"@en "${n}"@nb "${n}"@mul`).join(' ')} } ?g rdfs:label ?nn. ?i wdt:P735 ?g; wdt:P31 wd:Q5.`;
  }
}
// Norsk tillegg: de samme temaene avgrenset til Norge, så kjente norske svar er med selv om de er lite kjent ute i verden
const norsk = spec => { const t = spec[0]; if (/@|[ :]c=|VALUES \?l|wdt:P27|wdt:P19|wdt:P17|wdt:P131/.test(spec)) return '';
  return /^[PBN]/.test(t) || /^R:[\s\S]*wd:Q5[ ;.]/.test(spec) ? '?i wdt:P27 wd:Q20.' : /[FSVM]/.test(t) ? '?i wdt:P495 wd:Q20.' : t === 'C' ? '?i wdt:P17 wd:Q20.' : '' };
export const FLERE = Object.fromEntries(L.trim().split('\n').map(l => {
  const [id, cat, q, hint, spec, valg = ''] = l.split('|'), T = spec[0] === 'T';
  return [id, { cat, lvl: 1, q, hint, where: where(spec, valg), min: +(valg.match(/min=(\d+)/)?.[1] || 1), cap: 1500, why: hint === 'Navnet på personen' ? 'Person' : q.replace(/^Nevn (en|et|ei|noe|noen) /, '').replace(/^./, c => c.toUpperCase()),
    def: 'Svarene er hentet fra Wikidata etter kriteriet i spørsmålet, sortert etter hvor kjent de er. Listen har høyst 1500 svar.',
    ny: 1, norsk: norsk(spec), nb: T || /(^|;)nb/.test(valg) ? 1 : 0, taxon: T || /taxon/.test(valg) ? 1 : 0, person: /^[PBN]/.test(spec) || /person/.test(valg) ? 1 : 0, short: /^[FSV]/.test(spec) ? 1 : 0 }] }));
// Selvsjekk: node tools/flere.mjs viser antall per kategori og hvilke Q-koder som brukes, så feil koder kan oppdages
if (import.meta.url === `file://${process.argv[1]}`) { const n = {}; for (const b of Object.values(FLERE)) n[b.cat] = (n[b.cat] || 0) + 1; console.log(Object.keys(FLERE).length, n);
  const qs = [...new Set(L.match(/Q\d+(?![\dxy])/g))]; for (let i = 0; i < qs.length; i += 50) { const j = await (await fetch('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels&languages=en&ids=' + qs.slice(i, i + 50).join('|'), { headers: { 'User-Agent': 'quiz-bank-builder/1.0' } })).json(); console.log(Object.entries(j.entities).map(([k, v]) => k + '=' + (v.labels?.en?.value || '?')).join(' · ')) } }
