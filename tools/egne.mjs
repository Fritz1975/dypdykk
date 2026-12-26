// Håndskrevne banker for hverdagsspørsmål, der Wikidata ikke har noen fasit.
// Rekkefølgen er redaksjonell: det folk flest kommer på først står øverst (vanlig svar), nisje står nederst (sjeldent svar).
// Én linje per svar: Navn|alias;alias. Bøyde former og små skrivefeil tar spillet selv. Bygg: node tools/banker.mjs sekk
const M = 'Redaksjonell liste laget for Dypdykk.';
export const EGNE = {
sekk: { cat: 'hverdag', lvl: 1, q: 'Nevn noe du finner i en skolesekk', hint: 'Én ting – ikke et skolefag', why: 'Ting i skolesekken', def: M + ' Skolesaker, mat, klær og småting elever ofte har i sekken.', t: `
Blyant|gråblyant
Penn|kulepenn;blekkpenn;kuglepenn
Viskelær|viskeler;visk;viskis
Matpakke|niste;nistepakke;brødskive;brødskiver;lunsj
Matboks|nisteboks;lunsjboks
Skolebok|bok;bøker;lærebok;skolebøker;mattebok;norskbok;engelskbok
PC|pcen;pc-en;laptop;datamaskin;bærbar pc;mac;macbook;chromebook;data;skole pc
Pennal|penal;pennalhus
Drikkeflaske|vannflaske;flaske;vassflaske;termoflaske
Linjal|lineal
Lader|ladar;pc-lader;mobillader;laptoplader;ladekabel;telefonlader
Gymtøy|treningstøy;gymklær;gymbag;kroppsøvingstøy;gymsaker;gymtøj
Skrivebok|kladdebok;notatbok;notatblokk;skriveblokk;kladd;kladdeblokk
Mobil|mobiltelefon;telefon;iphone;tlf
Kalkulator|lommeregner;lommekalkulator
Blyantspisser|spisser;kvesser;blyantkvesser
iPad|nettbrett;lesebrett;tablet
Fargeblyanter|fargeblyant;farger
Hodetelefoner|øretelefoner;airpods;høretelefoner;ørepropper;headset;høyretelefonar;propper;øreplugger
Perm|ringperm;mappe;plastmappe
Tusj|tusjer;tusjpenn;sprittusj
Limstift|lim
Saks|sakser
Nøkler|nøkkel;husnøkkel;hjemmenøkkel
Lekser|lekse;leksebok;oppgaveark;ark;lekseark
Eple|epler;frukt
Banan|bananer
Tyggegummi|tyggis;extra
Passer|passar
Markeringstusj|marker;gul tusj;overstrykningstusj;merketusj;highlighter
Joggesko|gymsko;innesko;sko;innendørssko
Håndkle|handduk;håndduk;handkle
Regntøy|regnjakke;regnbukse;regnklær
Genser|hettegenser;hoodie;ekstra genser
Votter|vott
Hansker|vanter
Lue|lua;hue
Buff|hals
Skjerf
Penger|cash;mynter;kontanter;lommepenger
Lommebok|kortholder
Bankkort|kort;visakort
Busskort|reisekort;månedskort;skolekort;skyssbevis
Leppepomade|lypsyl;leppebalsam;labello;lipgloss
Bind|tampong;tamponger;mensbind;mensprodukter;truseinnlegg
Deodorant|deo
Parfyme|bodyspray;body mist
Sminke|mascara;concealer;sminkepung;makeup;foundation
Hårstrikk|strikk;hårbånd;scrunchie
Hårbørste|børste
Kam|hårkam
Håndkrem|krem;fuktighetskrem
Antibac|håndsprit;desinfeksjon;desinfiseringsmiddel
Papirlommetørkle|lommetørkle;papir;kleenex;tørkepapir
Serviett|servietter
Smuler|brødsmuler;matsmuler;kjekssmuler
Søppel|boss;rusk;søppelpapir
Matpapir|brødpapir;bakepapir;mellomleggspapir
Gammel mat|muggen mat;råtten banan;gammel matpakke;brun banan;råttent eple;muggen brødskive
Yoghurt|jogurt;yoghurtbeger
Skje|plastskje;bestikk
Gaffel
Brus|cola;boks;brusboks
Energidrikk|red bull;monster;battery;burn
Juice|jus;juicekartong;eplejuice
Melk|sjokomelk;skolemelk;melkekartong;sjokolademelk
Godteri|snop;smågodt;godis;sukkertøy;drops
Sjokolade|kvikk lunsj;sjokoladeplate
Kjeks|havrekjeks
Müslibar|musli bar;granolabar
Proteinbar
Nøtter|nøtteblanding;studentblanding
Rosiner
Gulrot|gulrøtter
Agurk
Powerbank|nødlader;batteripakke;bærbar lader
Minnepenn|usb;usb-pinne;minnepinne;usb-penn;minnebrikke
Datamus|pcmus;trådløs mus;musa
Ladekontakt|adapter;støpsel;usb-hub;hub;overgang
Vinkelhake|trekant
Gradskive|transportør
Post-it-lapper|post it;gule lapper;klistrelapper;huskelapper
Teip|tape;limbånd
Stiftemaskin|stifter;stiftemaskiner
Binders|bindersen
Klype
Korrekturlakk|rettelakk;tipp ex;tippex;korrekturtape;hvitlakk
Bokbind|bokomslag;bokplast
Bokmerke|bokmerker
Ordbok|ordliste;ordbøker
Atlas|verdensatlas
Kart
Lesebok|roman;bibliotekbok;lånebok;biblioteksbok
Skoleplanner|planlegger;planner;almanakk;kalender
Dagbok
Timeplan|ukeplan;arbeidsplan
Foreldrebrev|lapp;beskjed;melding hjem;samtykkeskjema;brev;ranselpost
Prøve|gammel prøve;prøveark
Karakterbok
Refleks|refleksvest;reflekser;refleksbrikke
Paraply|regnskjerm
Sokker|ekstra sokker;sokk;ullsokker;raggsokker
Badetøy|badebukse;badedrakt;svømmetøy;bikini
Svømmebriller|dykkerbriller
Såpe|toalettmappe
Sjampo|dusjsåpe;dusjsaker
Innebandykølle|kølle;innebandykølla
Ball|fotball;sprettball
Tennisball
Håndball
Fotballsko|fotballstrømper
Leggskinn
Hengelås|lås;sykkellås;skaplås
Sykkelhjelm|hjelm
Sykkellykt|lykt;sykkellys
Fidget spinner|fidget;fidget-leke;pop it;stressball
Kosedyr|bamse;maskot
Nøkkelring
Kortstokk|spillkort;kortspill
Uno
Pokémon-kort|pokemonkort;samlekort;pokemon
Fotballkort
Spillkonsoll|nintendo switch;switch;nintendo
Høyttaler|bluetooth-høyttaler;jbl;musikkanlegg
Solbriller
Brilleetui|briller
Solkrem|solfaktor
Plaster|plastre;førstehjelp;førstehjelpsutstyr
Medisin|medisiner;epipen
Inhalator|astmamedisin
Paracet|ibux
Allergitabletter|allergimedisin;zyrtec;aerius
Neglelakk|neglefil
Neglesaks|neglklipper
Tannbørste
Tannkrem|tannpasta
Tannregulering|regulering;reguleringsboks;gomle;bitteskinne
Notehefte|noter;musikkinstrument
Fløyte|blokkfløyte
Tegneblokk|skisseblokk;skissebok;tegnebok
Malepensel|pensel
Maling
Vannfarger
Forkle|sløydforkle;mat og helse-forkle
Strikketøy|strikkepinner;hekletøy
Heklenål
Garn
Regnbuetrekk til sekken|regntrekk;sekketrekk;regnovertrekk
Stein|steiner
Kongle|kongler
Pinne|pinner
Sand|grus;jord
` },
kiosk: { cat: 'hverdag', lvl: 1, q: 'Nevn noe du kan kjøpe i en norsk kiosk', hint: 'En vare eller varetype – merker teller også', why: 'Kioskvare', def: M + ' Varer som vanligvis selges i Narvesen, 7-Eleven, Mix og bensinstasjonskiosker.', t: `
Pølse|pølser;pølse i brød;pølse i lompe;grillpølse;kioskpølse;wiener
Brus|sodavann;mineralvann
Smågodt|løsgodt;godteri;snop;godis;godt
Is|iskrem;softis;soft-is;pinneis
Cola|coca-cola;coca cola;kola;cola zero;coke
Pepsi|pepsi max
Sjokolade|sjokoladeplate;sjokolader
Snus|snusboks;general snus
Kaffe|latte;cappuccino;americano;kaffi;iskaffe;espresso
Vann|flaskevann;vatn;bonaqua
Imsdal
Farris
Sigaretter|røyk;sigg;tobakk;rullings;sigarett;røykpakke
Tyggegummi|tyggis;extra;stimorol
Bolle|boller;hvetebolle;rosinbolle
Sjokoladebolle
Skolebolle|skolebrød
Kanelbolle
Energidrikk|battery;burn;nocco
Monster
Red Bull
Avis|aviser;vg;dagbladet;aftenposten
Potetgull|chips;potetchips;sørlandschips
Kvikk Lunsj|kvikklunsj
Blad|magasin;ukeblad;se og hør;blader
Tegneserie
Donald Duck|donald
Kjærlighet på pinne|slikkepinne;slikkepinner;kjærlighetpåpinne;chupa chups
Baguette|bagett;påsmurt;påsmurt bagett;bagetter
Hamburger|burger;cheeseburger
Pastiller|ifa;halspastiller;drops;halstabletter
Mint|dent;läkerol
Lader|mobillader;ladekabel;ladar;ladekontakt
Flax-lodd|flaxlodd;skrapelodd;lodd;flax
Melkesjokolade|freia melkesjokolade;freia
Pizza|pizzastykke;pizzabit;pizzaslice
Slush|slushy;slush ice;isslush;slushie
Lefse|lefsa;møsbrømlefse;vestlandslefse
Lompe|lomper;potetlompe
Te|tea
Iste|ice tea
Varm sjokolade|kakao;sjokolade varm
Croissant|kroissant;sjokoladecroissant;ostecroissant
Juice|jus;appelsinjuice;eplejuice
Smoothie
Milkshake|milkshaker;shake
Lottokupong|lotto;tippekupong;tipping;kupong;oddsen
Vikinglotto
Lighter|lightere;tenner;fyrtøy
Frukt
Banan|bananer
Eple|epler
Smash|smash!
Stratos|stratossjokolade
Seigmenn|seigmann;seige menn;vingummi
Laban
Lakris|lakrislisser;saltlakris;salt lakris
Lakrisbåter
Popcorn|popkorn
Nøtter|saltede nøtter;nøtteblanding
Cashewnøtter
Peanøtter
Smørbrød|sandwich;trekantsandwich
Rundstykke|påsmurt rundstykke
Toast
Wienerbrød|wienerbrod;bakst;solskinnsbolle
Kringle
Muffins|muffin;sjokolademuffins
Cookie|cookies
Donut|smultring;donuts;smultringer;doughnut
Nugatti|nugattis
Kebab|kebabrull;kebab i pita
Pommes frites|fries;pommes;pomfri
Kyllingspyd|kylling
Nuggets|kyllingnuggets
Hot wings|kyllingvinger
Wrap|wraps;kyllingwrap;tortilla
Salat|pastasalat;kyllingsalat;salatboks
Yoghurt|jogurt;yoghurt med müsli
Proteinbar|proteinbarer;müslibar;musli bar;barebells;energibar
Sjokomelk|sjokolademelk;melk;yt;iskaffe på kartong
Litago
Sportsdrikk|powerade;gatorade;xl-1;maxim
Solo|solo super
Fanta|fanta orange
Sprite
7up|seven up
Urge
Snickers|snikers
Twix
Kit Kat|kitkat
Bounty
Mars
Japp
Daim
Firkløver
Troika
Kinderegg|kinder egg;kinder
Bueno|kinder bueno
Haribo|gullbjørner;vingummibamser;maoam
Sure sild|surt godteri;sure føtter;surt;sour patch;toxic waste
Kjeks|bixit;kjekspakke
Ballerina
Oreo
Ostepop|osteposer;ostepopp;cheez doodles;cheese doodles
Øl|pils
Lettøl
Håndbok|bok;pocketbok;krim;bøker;roman
Kryssord|kryssordblad;kryssordhefte
Sudoku
Bussbillett|billett;reisekort;bussbilletter
Togbillett
Kontantkort|ringekort;telefonkort
Simkort|sim-kort
Gavekort|spillkort;apple gavekort;steam-kort;itunes-kort
Hodetelefoner|øretelefoner;ørepropper;øreplugger;høretelefoner;høyretelefonar
Batterier|batteri
Paraply|regnskjerm
Solbriller|solbrille
Solkrem|solfaktor;aftersun
Paracet|smertestillende;paracetamol;hodepinetabletter
Ibux
Bind|mensbind
Tampong|tamponger
Kondomer|kondom
Plaster
Compeed|gnagsårplaster
Leppepomade|lypsyl;leppebalsam;labello
Lommetørklær|papirlommetørkle;kleenex;lommetørkle;serviett
Våtservietter|våtserviett
Antibac|håndsprit
Tannbørste
Tannkrem|tannpasta
Deodorant|deo
Barberhøvel|barberblad;barbersaker
Strømpebukse|strømper;nylonstrømper
Sokker
Postkort|kort;bursdagskort;gratulasjonskort
Frimerker|frimerke
Konvolutt|konvolutter
Penn|kulepenn;skrivesaker
Blyant
Suvenir|suvenirer;trollfigur
Flagg|norsk flagg
Kjøleskapsmagnet|magnet
Kart|bykart;veikart
Pokémon-kort|pokemonkort;fotballkort;samlekort;pokemon
Leker|leke;lekebil
Kosedyr|bamse
Såpebobler
Ballong|ballonger
Isbiter|ispose;is til kjøling
Grillkull|tennbriketter
Ved
Tennvæske
Engangsgrill
Spylervæske|bilpleie
Frostvæske
Motorolje
Luftfrisker|wunderbaum;duftgran
Refleks|refleksvest;reflekser
Fyrstikker|fyrstikk
Pipe|piper
Sigar|sigarer;sigarillos
Rullepapir|filter;filtertips;big ben-papir
Hundemat|dyremat
Kattemat
Blomster|bukett;blomsterbukett;roser
Pakke i posten|pakke;pakkepost;posttjenester
Sushi|sushiboks
Suppe|kopp med nudler
Nudler|koppnudler
Babymat|grøt på glass
Bleier|bleie
Karbonade|karbonadesmørbrød
Kjøttkake
Vaffel|vafler
Sukkerspinn|candyfloss;candy floss
Bakt potet|bakepotet
Potetsalat
Rekesalat
Ketchup
Dressing
Sennep
` },
skuff: { cat: 'hverdag', lvl: 1, q: 'Nevn noe som ligger i en kjøkkenskuff', hint: 'Én ting – ikke mat', why: 'Ting i kjøkkenskuffen', def: M + ' Bestikk, redskap og småting som vanligvis ligger i kjøkkenskuffer, også i rotskuffen.', t: `
Kniv|kniver;smørekniv;bordkniv
Gaffel|gafler;gafflar
Skje|skjeer;spiseskje;suppeskje;skei
Teskje|teskjeer;teskei
Ostehøvel|høvel;ostehøvler
Visp|visper;ballongvisp;vispar
Slikkepott|slikkepotter;slikkerpott;bakeskrape
Sleiv|tresleiv;sleiver;sleif;tvare
Øse|suppeøse
Boksåpner|bokseåpner;hermetikkåpner;boksopner
Flaskeåpner|opptrekker;ølåpner;flaskeopner
Stekespade|spade;steikespade;palett
Saks|kjøkkensaks;sakser
Korketrekker|vinåpner;korketrekkjar;vinopptrekker
Potetskreller|skreller;skrelekniv;grønnsaksskreller;potetskrellar
Kjevle|kjevler;bakekjevle
Aluminiumsfolie|folie;alufolie;sølvpapir
Plastfolie|gladpack;glad pack;plastfilm
Bakepapir|matpapir;smørpapir;bakepapirrull
Brødkniv|brødkniver
Pizzahjul|pizzakutter;pizzaskjærer;pizzahjulet
Fryseposer|brødposer;plastposer;fryspose;brødpose;zip-poser;poser;ziplock
Målebeger|desilitermål;litermål;desimål
Måleskje|måleskjeer;måleskei
Rivjern|råkostjern;rivejern
Kjøkkenhåndkle|handduk;håndkle;glasshåndkle;kopphåndkle;handkle;kjøkkenhandkle
Grytekluter|gryteklut;gryteklut;grytelapper;grytelapp
Grillvott|grytevott
Klyper|poseklype;klype;poseklyper;klemmer
Stearinlys|lys;kubbelys
Telys
Kakelys|bursdagslys
Fyrstikker|fyrstikk
Lighter|tenner;gasslighter;lightere
Batterier|batteri
Teip|tape;limbånd
Gaffateip|gaffa
Hvitløkspresse|hvitløkpresse;kvitlaukspresse
Tang|serveringstang;kjøkkentang;pastatang;steketang
Pensel|bakepensel;bakekost
Dørslag|tesil
Sil|sikt;melsikt
Servietter|serviett;papirservietter
Sugerør|sugerøyr;papirsugerør
Tannpirkere|tannpirker;tannstikker
Spisepinner|pinner;chopsticks
Kakespade|kakespader;kakeserver
Kakegaffel|kakegafler;dessertgaffel
Dessertskje|dessertskjeer;isskje til dessert
Isskje|iskremskje;isskuffe;iskremskuffe
Kakeformer|pepperkakeformer;kakeform;utstikkere;pepperkakeform;kakeutstikker
Muffinsformer|muffinsform;muffinsforme;cupcakeformer
Sprøytepose|kakesprøyte;tipper;sprøyteposer
Steketermometer|termometer;kjøttermometer
Kjøkkenvekt|vekt;kjøkkenvekter
Knivsliper|slipestein;knivsliperen;bryne
Slipestål
Osteskjærer|ostekniv;brunosthøvel
Fiskekniv|filetkniv;fiskespade
Kokkekniv|kjøkkenkniv;grønnsakskniv;skarp kniv
Biffkniv|biffkniver;steikekniv;grillkniv
Smørkniv|treskniv;smørknivar
Salatbestikk|salatskje;salatgaffel
Pastaskje|spaghettiskje;spagettisleiv;pastasleiv
Hullsleiv|hulløse;hullskje
Eggedeler|eggdeler;eggskjærer
Eggeskje|eggskje;eggeskjeer
Eggeglass|eggeglas
Sitronpresse|sitruspresse;appelsinpresse
Potetstapper|potetmoser;potetstappar;moser
Nøtteknekker|nøtteknekkar
Eplekjerneutstikker|epleskrell;epledeler;kjernehusutstikker
Kaffefilter|kaffefiltre
Kaffeskje|kaffimål;kaffemål
Tekule|teegg;te-ei
Grillspyd|spyd;grillpinner;grillspidd
Kjøtthammer|biffhammer
Mortel|morter;støter
Mandolin|mandolinjern;grønnsakshøvel
Stavmikser|håndmikser;miksevisper;mikservisp;visper til mikseren
Fjærfesaks|kyllingsaks
Pinsett|fiskepinsett;beinpinsett
Østerskniv|skjellkniv;østersåpner
Krabbegaffel|hummergaffel;krabbeklo;skalldyrbestikk
Fonduegaffel|fonduepinner;fonduespyd
Sukkerklype|sukkertang
Isbittang|istang
Kebabkniv
Skjærefjøl|skjærebrett;fjøl;kutteskive
Bordbrikker|bordbrikke
Glassbrikker|ølbrikker;coaster
Duk|løper;bordduk;juleduk
Forkle|kokkeforkle
Kjøkkenklut|klut;kluter;vaskeklut;oppvaskklut
Skuresvamp|svamp
Oppvaskbørste|oppvaskkost
Stålull
Oppvasktabletter|oppvasktablett;tabs;oppvasktabs
Søppelposer|bossposer;søppelpose;matavfallsposer;bosspose
Gummistrikk|strikk;strikker;gummistrikker
Hyssing|tråd;snor;steketråd;bomullstråd
Penn|penner;kulepenn
Blyant
Tusj
Post-it-lapper|gule lapper;post it;papirlapper
Handleliste
Notatblokk
Oppskrift|oppskrifter
Kokebok|oppskriftsbok
Bruksanvisning|bruksanvisninger;instruksjonsbok;garantibevis
Takeaway-meny|menyer;meny;pizzameny
Reklame
Kvittering|kvitteringer
Regning|regninger
Nøkler|nøkkel;ukjent nøkkel;reservenøkkel
Skrutrekker|skrujern;skrutrekkar
Unbrakonøkkel
Målebånd|metermål;målband
Lommelykt|lykt
Hodelykt
Lyspære|lyspærer
Sikring|sikringer
Ladekabel|lader;gammel lader;kabel;ledning;usb-kabel
Superlim|lim
Limstift
Tegnestifter|stifter
Knappenåler
Binders
Spiker
Skruer|skrue
Mynter|småpenger;penger;gamle mynter
Plaster|plastre
Medisiner|medisin
Paracet|ibux
Fjernkontroll
Gammel mobil|gammel telefon
Terninger|terning
Kortstokk|spillkort
Ketchupposer|soyasausposer;sausposer;soyaposer
Vinkork|vinpropp;kork;champagnekork;flaskekork
Vakuumpumpe
Cocktailpinner|cocktailpinne;paraplyer til drink;drinkpinner
Hamburgerpresse|burgerpresse;tacoholder
Melonskje|melonkuler;parisienneskje;parisjern
Goroform|krumkakepinne;krumkakejern
Lefsepinne
Sitronrivjern|zestjern;zester;microplane
Muskatrivjern
Smuler|brødsmuler
Bestikkskuff|bestikkinnlegg;bestikkurv;skuffeinnlegg;skuffinnlegg
` },
glemt: { cat: 'hverdag', lvl: 1, q: 'Nevn noe folk glemmer hjemme', hint: 'Én ting man skulle hatt med seg', why: 'Lett å glemme hjemme', def: M + ' Ting folk ofte glemmer når de skal på skole, jobb, trening eller reise.', t: `
Nøkler|nøkkel;husnøkkel;nykel;nøkla;nøklene
Mobil|mobiltelefon;telefon;iphone;tlf
Lommebok|lommeboka
Lader|ladar;mobillader;ladekabel;pc-lader;telefonlader
Matpakke|niste;mat;lunsj;nistepakke
Paraply|regnskjerm
Hodetelefoner|øretelefoner;ørepropper;høretelefoner;headset;høyretelefonar;øreplugger
Airpods
Gymtøy|treningstøy;gymbag;treningsbag;gymklær;treningsklær
Bankkort|kort;visakort;betalingskort
Pass|passet;reisepass
Lekser|lekse;leksebok
PC|pcen;pc-en;laptop;datamaskin;mac;macbook;chromebook;data;jobb-pc
Tannbørste|tannbørsta
Vannflaske|drikkeflaske;flaske;vassflaske;vann
Sekk|skolesekk;ryggsekk;veske;bag
Briller|lesebriller;brille
Solbriller|solbrille
Votter|vott
Hansker|vanter
Lue|hue;lua
Caps
Skjerf|buff;hals
Jakke|jakka;ytterjakke
Genser
Handleliste|handlelapp;handlelista;huskeliste;huskelapp
Handlenett|bærenett;handlepose;pose;poser;bæreposer
Medisiner|medisin;tabletter;piller
Epipen
Inhalator
P-piller|p-pille
Solkrem|solfaktor
Førerkort|sertifikat;lappen;førarkort
Legitimasjon|id;id-kort;id-bevis
Adgangskort|nøkkelkort;jobbkort;ansattkort
Busskort|reisekort;månedskort;skoleskyssbevis
Billett|billetter
Deodorant|deo
Tannkrem|tannpasta
Undertøy|truse;truser;boksershorts;boxer
Sokker|sokk;ekstra sokker;strømper
Pysjamas|nattøy;pysj;pysjen
Badetøy|badebukse;badedrakt;bikini;badeshorts
Håndkle|handduk;håndduk;handkle;badehåndkle
Penger|cash;kontanter;mynter
Gave|bursdagsgave;gaven;presang;gåve
Skolebøker|skolebok;bok;bøker;mattebok
Pennal|penal
Penn
Blyant
Regntøy|regnjakke;regnklær;regnbukse
Støvler|gummistøvler;støvlar
Fotballsko|fotballstrømper
Leggskinn|leggbeskyttere
Joggesko|innesko;treningssko;sko;gymsko
Klokke|armbåndsur;ur
Smartklokke|apple watch
Snus|snusboksen;snusboks
Sigaretter|røyk
Lighter
Leppepomade|lypsyl;leppebalsam;labello
Sminke|makeup;sminkepung
Mascara
Hårbørste|kam;børste;hårkam
Hårstrikk|strikk;hårstrikker
Barbermaskin|barberhøvel;barbersaker
Kontaktlinser|linser;linsevæske;linseboks
Bind|mensbind
Tampong|tamponger
Såpe|dusjsåpe
Sjampo
Balsam
Toalettmappe|toalettveske;toalettsaker
Refleks|refleksvest;reflekser
Hjelm|sykkelhjelm;skihjelm;alpinhjelm
Sykkellås|lås;hengelås
Sykkellykt|lykt
Lommelykt
Hodelykt
Bilnøkler|bilnøkkel;båtnøkkel
Sykkelnøkkel
Heiskort|skikort;sesongkort;ski pass
Ski
Skisko
Staver|skistaver
Skismøring|smurning;skismurning;klister;swix
Skibriller|slalåmbriller;goggles;alpinbriller
Sovepose
Liggeunderlag
Telt
Pute|hodepute
Nakkepute
Sengetøy|laken;lakenpose;sengeklær
Tøfler|innetøfler
Sandaler|crocs
Adapter|reiseadapter;overgang;støpsel
Powerbank|nødlader;batteripakke;bærbar lader
Kamera|fotoapparat
Minnekort
Bok til turen|lesestoff;roman;reiselektyre
Boardingkort|boardingpass;reisedokumenter
Flybillett|flybilletter
Visum|esta;helsetrygdkort
Reiseforsikring|forsikringskort
Vaksinasjonskort|vaksinekort;helsekort
Kart|turkart
Kompass
Termos|kaffe
Kaffekopp|termokopp
Kaffe på termos|varm drikke
Kakao|varm sjokolade
Fyrstikker|opptenningsved;tennbriketter
Ved
Pølser|grillmat
Ketchup
Engangsgrill
Pant|flaskepant;panteflasker;panten;panteposen
Søppel|søpla;bosset;søppelposen;søppel som skulle ut
Pakke som skal sendes|returpakke;pakke;retur;brev;post
Bibliotekbok|lånebok;biblioteksbøker
Barnevogn|stelleveske
Barnemat
Bleier|bleie
Smokk|smukk;smokken;tutt
Kosedyr|bamse;bamsen;teddybjørn
Koseklut
Hundepose|hundeposer;bæsjepose;bæsjeposer
Hundebånd|bånd;kobbel;hundekobbel
Barna|barn;ungene;unger;barnet;ungen
Hunden|hund
Katten|kjæledyr
Ektefellen|kona;mannen;kone;mann
Kjæresten|kjæreste
Gebiss|tenner;tannprotese;gebisset
Høreapparat|høyreapparat;høreapparatet
Bitteskinne|regulering;tannregulering;tannstilling
Slips|mansjettknapper
Sløyfe
Belte
Dress|pentøy
Finsko
Kjole
Bunad
Smykker|halskjede;bunadsølv
Øredobber
Giftering|ring;ringen
Notater|manus;tale;talen;foredrag
Presentasjon
Minnepenn|usb;minnepinne
Ekstern harddisk
Datamus|pcmus;trådløs mus
Kalkulator|lommeregner
Prøve som skulle signeres|underskrift;papirer;dokumenter
Samtykkeskjema|skjema
Bursdagskort|kort til gaven;gratulasjonskort
Gavekort
Kake|bursdagskake;dugnadskake;kaken;langpannekake
Myggspray|myggmiddel;mygg
Ørepropper til å sove
Øyemaske|sovemaske;nattmaske
Musikkinstrument|fiolin;instrument;trompet
Noter
Gitar
Badehette|badeball
Svømmebriller
Håndsprit|antibac
Munnbind
Plaster|gnagsårplaster;førstehjelpsutstyr;compeed
Kode|pinkode
Bankid|bankid-brikke;kodebrikke
Passord
Humøret|humør;godt humør
Hodet|hode
Tålmodighet
` },
palegg: { cat: 'mat', lvl: 1, q: 'Nevn noe du kan ha på brødskiva', hint: 'Et pålegg – merker teller også', why: 'Pålegg', def: M + ' Vanlige og uvanlige pålegg i Norge, også tilbehør på skiva.', t: `
Brunost|brun ost;geitost;gudbrandsdalsost;brunosten;geitost brun
Gulost|ost;kvitost;hvitost;gul ost;synnøve
Jarlsberg
Norvegia
Syltetøy|sylte;syltetøj
Blåbærsyltetøy
Bringebærsyltetøy
Jordbærsyltetøy
Leverpostei|leverpostej;leverposteien
Skinke|kokt skinke;kokt skinka
Salami|pølsepålegg;snabb
Nugatti|sjokoladepålegg;sjokolade;nugati
Nutella
Smør|bremykt;margarin;meierismør;smør og salt
Makrell i tomat|makrell;tomatmakrell;stabburet makrell
Egg|kokt egg;eggeskiver;stekt egg;speilegg
Kaviar|mills kaviar;mills;kaviar på tube
Peanøttsmør|peanut butter;peanøttsmøret;peanutbutter
Majones|mayo;majo;mayones
Agurk|agurkskiver
Tomat|tomatskiver;cherrytomat
Banan|bananskiver
Prim|smøreost brun;primost
Servelat|kokt pølse;servelatpølse;servelatten
Honning|honing;akasiehonning
Laks|røkelaks;røykt laks;røkt laks;røykelaks
Gravlaks|gravet laks
Paprika|paprikaskiver
Fårepølse|fårepølsa;spekepølse;morrpølse
Smøreost|kremost;primula;kavli
Snøfrisk
Philadelphia
Reker|rekesmørbrød;reke
Rekesalat|rekesalaten;påleggssalat
Italiensk salat
Skinkeost|tubeost;ost på tube
Baconost
Rekeost
Avokado|avocado
Guacamole
Bacon|beikon
Spekeskinke|spekemat
Serranoskinke
Parmaskinke
Kalkun|kalkunpålegg;kalkunfilet
Kylling|kyllingpålegg
Roastbiff|roastbeef;rosbiff
Karbonade|karbonader;karbonadekake
Kjøttkake|kjøttkaker
Hapå|ha på;hapa
Banos|bananpålegg;bananos
Sunda|sjokade;sjokada
Fiskepudding|fiskepuddingen
Fiskekake|fiskekaker
Sild|sursild;kryddersild
Sennepssild
Tunfisk|tuna;tunfisksalat
Eggerøre|egg og bacon;eggerøra
Brie|hvitmuggost;hvit muggost
Camembert
Blåmuggost|muggost
Ridderost
Roquefort
Gorgonzola
Cottage cheese|hytteost
Kesam
Sylteagurk|syltet agurk;agurkmix;drueagurk
Salat|salatblad;isbergsalat
Ruccola|rucola
Spinat
Hummus|humus
Pesto|grønn pesto;rød pesto
Løk|rødløk;stekt løk
Sprøstekt løk
Gressløk
Rødbeter|rødbete;syltede rødbeter;rødbetsalat
Pepperoni|pepperonipølse
Chorizo
Remulade|remoulade
Sennep|dijonsennep
Ketchup|tomatketchup
Eple|epleskiver
Jordbær|ferske jordbær;bær;friske bær
Blåbær
Bringebær
Sukker|kanel og sukker;strøsukker;sukker og kanel
Rømme|rømme og sukker;seterrømme;lettrømme
Marmelade|appelsinmarmelade;aprikosmarmelade;appelsinsyltetøy
Sirup|lys sirup;mørk sirup
Lønnesirup
Hvitløkssmør|kvitlaukssmør;kryddersmør;urtesmør
Olivenolje|olje;olivenolje og salt
Oliven
Tapenade|olivenpasta
Fetaost|feta;chevre;chèvre;geitost hvit
Mozzarella|mozarella
Parmesan
Pecorino
Manchego
Gamalost|gammelost;gammalost
Pultost
Nøkkelost|nøkkelosten
Rakfisk|rakørret;rakefisk
Tubekaviar med egg|egg og kaviar;kaviar og egg
Sardiner|sardin
Brisling|brisling i olje
Ansjos|ansjosfilet;ansjoser
Krabbe|krabbekjøtt;krabbesmør;krabbepostei
Svolværpostei
Lofotpostei|lofotposteien
Torskerogn|rogn
Kreps|krepsehaler;crabsticks
Hummer
Løyrom|løyrom og rømme;ekte kaviar
Lakserogn
Rullepølse|rullepylse;sylteflesk;kalverull
Lammerull
Persesylte|julesylte;sylte til jul;grisesylte
Ribbe|ribbefett;kald ribbe
Svinestek|svinesteik
Fenalår|spekelår;fenalåret
Pinnekjøtt|lammekjøtt;kald steik
Lammesteik
Elgpølse|viltpølse
Hjortepølse
Reinsdyrpølse|reinpølse
Tartar|biff tartar;tatar
Kjøttdeig
Bønner i tomatsaus|baked beans;tomatbønner;bønner
Taco|tacorester;tacokjøtt;kjøttdeig fra tacoen
Pizzatopping|pizzasaus
Tomatpuré|tomatsaus
Pizza
Kyllingsalat|kyllingsalaten
Waldorfsalat
Coleslaw
Karrisalat
Eggesalat|eggsalat;eggesalaten
Potetsalat|potet;kald potet;poteter
Potetgull|chips
Ostepop
Sjokoladeplate|melkesjokolade;pålegg av sjokolade;kvikk lunsj
Dulce de leche|karamellpålegg;karamell;hamar;søt melk
Biscoff|speculoos;kjekspålegg;lotus
Mandelsmør|nøttesmør
Pistasjkrem
Tahini
Cashewsmør
Lemon curd|sitronkrem;lemoncurd
Marshmallow fluff|fluff;marshmallow
Marmite
Vegemite
Geitost og syltetøy|brunost og syltetøy;brunost med syltetøy
Skinkesalat|skinke og italiensk salat;ostesalat
Tyttebærsyltetøy|tyttebær;rørte tyttebær;tyttebærsylte
Moltesyltetøy|multesyltetøy;multer;molter;moltekrem;multekrem
Plommesyltetøy
Eplemos|eplesyltetøy
Rabarbrasyltetøy
Fiken|fikensyltetøy;fikenmarmelade
Aioli|chilimajones
Tzatziki
Chilisaus|sriracha
Champignon|sopp;stekt sopp;stuet sopp
Kantareller|kantarell
Reddik|reddiker
Spirer|alfalfaspirer
Karse
Soltørket tomat|soltørkede tomater;soltørka tomat
Kapers
Persille
Basilikum
Dill
Rosiner
Nøtter
Müsli|musli
Tran|lever;stekt lever
Torskelever
Hestepålegg|hestekjøtt
Tunge|oksetunge
Hvalbiff|hval;hvalkjøtt;røkt hval
Kveite|røkt kveite
Peppermakrell|pepper makrell;røkt makrell
Røkt ørret|røykt ørret;ørret
Vegansk pålegg|vegoleverpostei;vegetarpostei;soyapålegg;vegansk ost
Salt|maldonsalt;flaksalt
Pepper
` },
bad: { cat: 'hverdag', lvl: 1, q: 'Nevn noe du finner på et bad', hint: 'Én ting – inventar eller noe som brukes der', why: 'Ting på badet', def: M + ' Inventar, toalettsaker og småting på et vanlig norsk bad.', t: `
Do|doen;doa;toalett;dass;wc;klosett;toalettskål
Dusj|dusjkabinett;dusjhode;dusjen
Vask|servant;håndvask;vaskeservant
Speil|spegel;speilet
Tannbørste|tannbørster;elektrisk tannbørste
Tannkrem|tannpasta;colgate;solidox
Dopapir|toalettpapir;dorull;toalettrull;dopapirrull
Håndkle|handduk;håndduk;handkle;håndklær;badehåndkle
Såpe|håndsåpe;dusjsåpe;såpa
Badekar|badekaret;boblebad
Sjampo|shampoo;sjampoo;hårsjampo
Balsam|hårbalsam;hårkur;conditioner
Vaskemaskin|vaskemaskina
Badematte|matte;dusjmatte;dørmatte
Dusjforheng|forheng;dusjdør;dusjvegg
Deodorant|deo
Hårføner|føner;hårtørker;hårfønar
Børste|hårbørste
Kam|hårkam
Dobørste|toalettbørste;dokost
Barberhøvel|høvel;barberblad;barbermaskin;barbersaker
Tørketrommel|tørketrommelen
Skittentøyskurv|skittentøy;klesvask;skittentøyskorg;skitne klær
Parfyme|cologne
Aftershave
Sminke|makeup
Foundation
Leppestift
Mascara
Tanntråd
Tannpirker|tannstikker
Vekt|badevekt;personvekt
Bodylotion|krem;fuktighetskrem;ansiktskrem;hudkrem;håndkrem
Vannkran|kran;blandebatteri;spring;armatur
Fliser|flis;baderomsfliser;fuger;flisene
Sluk|avløp;avløpsrør
Søppelbøtte|bosspann;søppelkasse;søppelspann;bøtte;bossbøtte
Baderomsskap|skap;medisinskap;speilskap
Skuff
Hylle
Varmekabler|varmekabel;gulvvarme
Badegulv|gulv
Lampe|lys;taklampe;speillys;lyspære
Bind|mensbind;truseinnlegg
Menskopp
Tampong|tamponger
Q-tips|bomullspinner;ørepinner;q tips;øreputser
Bomullspads|bomull;bomullsdott;sminkefjerner
Neglesaks|negleklipper;neglefil;neglklipper
Pinsett|pinsetter;øyevippetang;vippebøyer
Vaskemiddel|omo;tøyvaskemiddel;vaskepulver;blenda;milo
Tøymykner|skyllemiddel;mykner
Plaster|plastre;førstehjelpsskrin
Medisin|medisiner;tabletter
Paracet|ibux
Munnskyll|munnvann;flux;fluorskyll
Tannglass|glass;kopp;tannbørstekopp;krus
Hårspray|hårskum
Hårgele|gele
Hårvoks|voks
Rettetang|glattetang
Krølltang
Hårstrikk|strikk
Hårspenne|hårspenner;hårklype
Klut|vaskeklut;kluter;ansiktsklut
Svamp|dusjsvamp;badesvamp;skrubb;skrubbesvamp
Badeand|badeender;gummiand;leke;badeleker;badeleke
Knagg|knagger;håndkleknagg;kroker;krok
Håndkletørker|håndklevarmer;håndklestang;handkletørkar
Dorullholder|toalettrullholder;dopapirholder
Såpedispenser|såpeskål;såpepumpe;såpeholder
Vifte|avtrekksvifte;ventilasjon;baderomsvifte;avtrekk
Vindu|persienne;frostet vindu;vindauge
Dør|lås;dørhåndtak;badedør
Stikkontakt|kontakt;kontakter
Lysbryter|bryter
Radiator|varmeovn;ovn;panelovn;panelomn
Nal|dusjnal;gulvnal;gumminal;sklinal
Klor|domestos;klorin;dorens;toalettrens;wc-rens
Plumbo
Jif|baderomsrens;vaskemiddel til bad
Grønnsåpe
Zalo
Gulvmopp|mopp
Vaskebøtte
Feiekost|kost;langkost
Barberskum|barbergel;barberkrem;barberkost
Solkrem|selvbruning
Aftersun
Kontaktlinser|linser;linsevæske;linseboks
Briller|brille;brilleetui
Morgenkåpe|badekåpe;slåbrok;slåbrokk
Tøfler|badetøfler;crocs
Pyntelys|duftlys;telys;stearinlys;duftpinner
Luftfrisker|dospray;toalettspray;luftrens
Plante|potteplante;blomst;grønnplante
Bilde|plakat;maleri;poster
Blad|doblad;ukeblad
Bok|bøker
Donald|donald duck;tegneserie
Mobil|telefon;mobiltelefon
Høyttaler
Radio|baderadio;dab-radio
Hår|hårstrå;hårball;hår i sluket
Mugg|svartmugg;sopp
Kalk|kalkflekker
Vann|varmtvann;vatn;vannpytt
Damp|dugg
Varmtvannsbereder|bereder;varmtvannstank
Vannrør|rør;rørskap
Stoppekran
Vannlås
Tørkestativ|klesstativ;klessnor;tørkestativet
Strykejern
Strykebrett|strykefjøl
Klesklyper|klype;klyper;klesklype
Bidet|bidé;bide;intimdusj
Pissoar|urinal
Potte|dosete til barn;tissepotte;barnepotte;barnedosete
Doring|dosete;toalettsete
Dolokk|toalettlokk
Stellebord|stellematte
Babyolje
Bleier|bleie
Krakk|stol;skammel;dusjkrakk;pall
Badesalt|badeolje;badeskum;boblebadsåpe
Badebombe
Ansiktsmaske|ansiktsvann;toner;micellar
Serum
Ansiktsrens
Neglelakk
Neglelakkfjerner|aceton
Leppepomade|lypsyl;leppebalsam;labello
Fotfil|fotkrem;fotfilen
Pimpstein
Voksstrips|hårfjerningskrem;hårfjerner;veet
Epilator
Hårfarge|hårfarging;bleking
Tørrsjampo
Skjeggtrimmer|trimmer;klippemaskin;hårklipper;hårtrimmer
Skjeggolje|skjeggvoks;skjeggbalsam
Tannkremtubepresse|tubepresse;tannprotesebeger
Tungeskrape
Munndusj|tanndusj;waterpik
Mellomromsbørste|mellomromsbørster;interdentalbørster
Reguleringsboks|bitteskinne;reguleringsskinne
Gebiss|gebissglass
Termometer|febertermometer;feberstikke
Graviditetstest
Kondomer|kondom;glidemiddel
P-piller
Smykkeskrin|smykker;smykke;ringer
Øredobber
Badstue|sauna;badstu;badstuovn
Sugekopp|sugekopper;plopper;dosuger;klosettsuger
Støttehåndtak|håndtak;dostøtte
Edderkopp|edderkopper
Skjeggkre
Sølvkre|sølvkrek
Badehette|dusjhette;hårturban
Badebukse|badedrakt;badetøy
` },
app: { cat: 'tek', lvl: 1, q: 'Nevn en app folk har på mobilen', hint: 'Navnet på appen', why: 'Mobilapp', def: M + ' Mye brukte apper i Norge: sosiale medier, betaling, spill, reise og innebygde apper.', t: `
Snapchat|snap;snapp
Instagram|insta;ig;instergram
TikTok|tik tok;tikk tokk
Facebook|fb;face;fjesbok
YouTube|yt;jutub;you tube
Vipps|vips;vipps mobilepay
Spotify|spottify;spotifi
Messenger|facebook messenger;mess
Netflix|netflex
WhatsApp|whats app;watsapp;whatsup
Google Maps|maps;google kart;kart
Google|google-appen;google søk
Safari|nettleser;nettleseren
Kamera|kameraet;foto
Meldinger|sms;imessage;melding;meldingsapp
Telefon|ring;ringeappen;telefonappen
Bilder|galleri;google photos;fotogalleri;google bilder
Kalkulator|kalkulatoren;lommeregner
Kalender|google kalender;google calendar;kalenderen
Gmail|google mail
Yr|yr.no;værappen;vær;været;storm
Mail|epost;e-post;mailappen
Klokke|alarm;vekkerklokke;stoppeklokke;klokka;timer
Notater|notes;notat;notisblokk
App Store|appstore
ChatGPT|chat gpt;gpt;chatten;kiappen;openai
X|twitter;x twitter
BeReal|be real
Discord|discord-appen
Pinterest|pintrest
Reddit|redit
Twitch|twich
Finn.no|finn;finn no
Tise|tise-appen
VG|vg nett;vg-appen
NRK TV|nrk;nrk nett
NRK Radio
NRK Super
TV 2 Play|tv2 play;tv 2;tv2;tv2play
HBO Max|hbo;max
Disney+|disney;disney plus;disneyplus
Viaplay|via play;viaplay-appen
Tinder|tinder-appen
DNB|dnb mobilbank;mobilbank;nettbank;dnb-appen;bank;banken
Nordea
Handelsbanken
Sbanken
Sparebank 1|sparebank1;sparebanken vest
BankID|bank id;bankid-appen
Ruter|ruterappen;ruter-appen;ruterbillett
Vy|vy-appen;nsb
Skyss
Entur|en tur
Kringom
Brakar
AtB
Kolumbus
Uber
Taxi|taxiappen
Bolt
Foodora|fodora
Wolt
Tetris
Candy Crush|candy crush saga
Clash Royale|clash royal;clashroyale
Clash of Clans|coc;clash
Brawl Stars|brawlstars;brawl star
Roblox|roblox-appen
Minecraft|minecraft pocket edition
Subway Surfers|subway surfer;subway surf
Pokémon Go|pokemon;pokemongo
Among Us|amongus
Fortnite
Call of Duty Mobile|cod mobile
PUBG
Block Blast|blockblast;blokk blast
Duolingo|duo lingo
Kahoot|kahoot-appen
Teams|microsoft teams
Zoom|zoom-appen
Outlook|microsoft outlook;hotmail
Skype
Google Meet
FaceTime|face time
Vigilo
Transponder
Itslearning|its learning
Showbie
Visma|visma min skole;min skole
Canvas
Google Classroom|classroom
Spond|spond-appen
Strava|strava-appen
Helse|health;apple health
Fitbit
Samsung Health
Garmin Connect|garmin
Trening
Nike Run Club|nike training club
Evo
Sats
MyFitnessPal|my fitness pal;kaloriteller
Yazio
Lifesum
Flo|menskalender;mensapp
Stardust
Clue
Google Translate|oversetter;google oversetter;translate;oversett
Wikipedia|wiki
SoundCloud|sound cloud
Tidal|musikk
YouTube Music
Apple Music|itunes
Podkaster|podcast;podcasts;podkast
Podme|pod me
Storytel|lydbok
Kindle
Bookbeat
Fabel
Audible
Shazam|shazzam
CapCut|cap cut
iMovie
VSCO|vsco cam
Photoshop
Picsart
Facetune
Lightroom
Canva|canva-appen
Telegram
Viber
Signal
LinkedIn|linked in
Life360|life 360
Zenly
Finn min|finn iphone;hvor er
Hitta
Trumf|extra
Meny
Coop|coop medlem
Kiwi
Rema 1000|æ;rema
McDonald's|mcdonalds;mcdonalds-appen;mc donalds;mcdonald
Burger King
Oda|kolonial;kolonial.no
Zalando
Vinted
Temu
Shein
Asos
H&M|hm
Boozt
Amazon
AliExpress
Wish
eBay
Klarna
Google Pay
Apple Pay
Revolut
PayPal
Wallet|lommebok;apple wallet;google wallet;cards
Posten|posten-appen
Helthjem
Digipost
PostNord
Helsenorge|helse norge
Kry
Førerkort|førerkortappen;førerkort-appen
MinID|id-porten
Altinn
Elbil
Bompenger|fremtind
EasyPark|easy park;parkering
Recharge
Mer
Tesla
Ryde|sparkesykkel
Bysykkel|oslo bysykkel
Tier
Voi
SAS
Flightradar24|flightradar
Flyr
Widerøe
Norwegian
Airbnb
Momondo
Tripadvisor
Hotels.com
Booking.com|booking
UT.no|ut
what3words
Komoot
Varsom
Norgeskart
Hjelp 113|113;hjelp113;hyttappen;norsk luftambulanse
FotMob|fot mob
Forza
Sofascore
Flashscore
Livescore
Norsk Tipping|tipping;betsson
Oddsen
Flax
Lotto
Chess.com|sjakk;chess
Lichess
Wordfeud|word feud;ordspill
Quizduell|quizkampen
Wordle
Sudoku
Mahjong
Kabal|solitaire
Geocaching|geo caching
Hue|philips hue;smarthus
Homey
Sonos
IKEA Home Smart
Google Home
Tibber|strømappen;strøm
Fjordkraft
Fortum
Too Good To Go|togoodtogo;too good to go-appen
Kompass
Taleopptak|diktafon
Lommelykt
Målebånd|måleverktøy
Vater
Dr. Dropin|dr dropin
` },
godteri: { cat: 'mat', lvl: 1, q: 'Nevn en type godteri eller sjokolade', hint: 'Merke eller type', why: 'Godteri', def: M + ' Godteri og sjokolade som selges eller har vært mye solgt i Norge, både merker og typer.', t: `
Kvikk Lunsj|kvikklunsj;kvikk-lunsj
Melkesjokolade|freia melkesjokolade;freia;sjokolade;sjokoladeplate;melkesjokoladen
Smash|smash!
Seigmenn|seigmann;seige menn;seigemenn
Stratos|stratossjokolade
Smågodt|løsgodt
Snickers|snikers;snickersen
Firkløver|firkløveren;freia firkløver
Non Stop|nonstop;non-stop
Lakris|saltlakris;salt lakris;lakrisgodteri
Daim|dajm;dime
Twix|tviks
Mars|marssjokolade
Japp|jappen
Troika|troikaen
Kinderegg|kinder egg;kinder overraskelse;kinder
Kit Kat|kitkat
Laban|laban seigmenn;labaner;sure labaner
Kjærlighet på pinne|slikkepinne;slikkepinner;kjærlighetpåpinne
Tyggegummi|tyggis
Bamsemums|bamse mums;bamsemumsen
Walters Mandler|walter mandler;walthers mandler;walters
Bounty|bountysjokolade
M&M's|m&m;mms;m og m;mogm;emmenems
Vingummi|vingummibamser;vingummibjørner;gummibjørner;vingummier;gelegodteri
Haribo|haribo gullbjørner;gullbjørner
Karameller|karamell;smørkarameller;fløtekarameller
Sukkerspinn|candyfloss;candy floss
Marshmallow|marshmallows;skumgodteri;mashmallow
Skumbanan|skumbananer;banan skum
Polly|pollypose
Smørbukk|smørbukker
Oreo-sjokolade|oreo;freia oreo
Tyrkisk pepper|tyrkisk peber;tyrkiskpepper;tyrkisk pebber
Hobby|hobbysjokolade
Marsipan|marsipangris;marsipanbrød;julemarsipan
Mørk sjokolade|kokesjokolade;kokosjokolade;mørksjokolade
Hvit sjokolade|kvit sjokolade;milkybar
Toblerone|tobleronen
After Eight|aftereight;after eigth
New Energy|new energi
Kinder Bueno|bueno
Kinder Maxi|kinder sjokolade;kindersjokolade;maxi king
Nidar Favoritter|favoritter;nidar
Twist|twistpose;freia twist
Kong Haakon|kong håkon;kong haakon konfekt
Konfekt|konfekteske
Sure føtter|surt godteri;surt;sure tær
Sure sild
Sure ormer|ormer;gummiormer;vingummiormer;sure remser
Colaflasker|cola-flasker;colaflaske;sure colaflasker
Lakrisbåter|lakrisbåt;djupe lakris
Lakrislisser|lisser;lisse;jordbærlisser;lakrislisse
Hockeypulver|hockey pulver;hockypulver;lakrispulver
Ahoi|bruspulver;brusepulver;brusetabletter
Chupa Chups|chupachups;chupa chup
Mentos|mentos mint
Skittles|skitles;skittels
Maoam|mao am
Fruktella|frutella
Sour Patch Kids|sour patch;sourpatch
Toxic Waste
Nerds|nerds gummy clusters
Pez|pezdispenser
Tic Tac|tictac;tick tack
Drops|sukkertøy
Kongen av Danmark
Kamferdrops
Dent|pastiller;halspastiller
Läkerol|lakerol
Ifa
Fisherman's Friend|fishermans friend;fisherman;fishermans
Extra|bubblegum
Jenka|bugg
Hubba Bubba
Stimorol
Lohengrin|lohengrinen
Cuba|cubasjokolade
Krokanrull|krokan;krokanrullen
Sfinx|sfinks
Kokosboller|kokosbolle;skumboller
Romkuler|romkule;rom kuler
Peanøttsjokolade|peanøtter i sjokolade;sjokoladepeanøtter
Crispo
Sjokorosiner|sjokoladerosiner;rosiner med sjokolade
Brente mandler|brent mandel;brendte mandler
Mandelstang|mandelstenger
Mandler
Sjokolademynter|gullpenger;sjokoladepenger;gullmynter
Julekalendersjokolade|sjokoladekalender;kalendersjokolade
Påskeegg|sjokoladeegg
Kremegg|creme egg
Sjokoladehare|påskeharen
Pepperkake|pepperkaker
Sukkerstang|sukkerstenger;polkagris;polkagriser;candy cane
Geleegg|geleegger;geléegg;gelekuler;jelly beans;jellybeans
Geletopper|geletopp;gelétopper;gele
Dumle|dumlekarameller
Fazer|fazer blå;karl fazer
Geisha
Marabou|marabou melkesjokolade
Milka|milka-sjokolade
Lindt|lindor;lindt kuler;lindorkuler
Ferrero Rocher|ferrero;rocher;fererro rocher
Raffaello
Dubaisjokolade|dubai sjokolade;dubai;pistasjsjokolade
Ritter Sport|rittersport
Cadbury|dairy milk
Crunchie
Reese's|reeses;reese;peanut butter cups
Hershey's|hersheys;hershey;hershey kisses
Milky Way|milkyway
Galaxy
Maltesers|malteser;maltesere
Smarties|smartis
Plopp|japp duo
Center
Kexchoklad
Nougat|nugat;fransk nougat;nougatti
Fudge|fudgen;kremfudge;caramel fudge
Turkish delight|lokum;tyrkisk delight
Trøfler|trøffel;sjokoladetrøffel;trøfler sjokolade
Rocky road|rockyroad;mallow
Skolekritt|kritt;lakriskritt;pepperkritt
Salmiakk|salmiakkpastiller;salmiakkballer
Heksehyl
Piratos
Salte sild
Rips|rips og sånn;bringebærbiter;bjørnebærgodt;bringebær lakris
Ferskenbiter|fersken;ferskenringer;sure epler;ferskenhjerter
Epleringer
Skumsopper|sopper;skumsjampinjong;sopp
Sommerfugler
Egg i smågodt|speilegg;speilegggele;gele-egg
Tutti frutti|tuttifrutti;fruktgele
Vannmelonbiter
Gobstopper|jawbreaker;kjevebryter;everlasting gobstopper
Pop rocks|poprocks;knettergodteri;sprettgodteri
Mochi|japansk godteri
Pocky
Turrón|turron
Baklava
Halva
Knekk|juleknekk;hjemmelaget knekk;knekker
` },
verktoy: { cat: 'hverdag', lvl: 1, q: 'Nevn et verktøy', hint: 'Navnet på verktøyet', why: 'Verktøy', def: M + ' Håndverktøy, elektroverktøy, hageredskap og måleverktøy.', t: `
Hammer|hammar;klohammer;snekkerhammer
Skrutrekker|skrujern;skrutrekkar;stjerneskrutrekker;flatskrutrekker
Sag|håndsag;handsag;saga
Drill|bormaskin;boremaskin;slagdrill;batteridrill
Tang|tenger;tonga
Øks|aks;vedøks;yks
Kniv|tollekniv;arbeidskniv
Tapetkniv|brytebladkniv
Skiftenøkkel|skiftenykel;svenskenøkkel
Spade|spader;spaden
Motorsag|motorsaga;kjedesag
Målebånd|metermål;tommestokk;meterstokk;målband
Vater|vaterpass;libelle;laservater
Fastnøkkel|skrunøkkel;fastnøkler
Saks|sakser
Skrumaskin|skrutrekker elektrisk;elektrisk skrutrekker;batteriskrutrekker;skrudrill
Unbrakonøkkel|umbrakonøkkel;unbrako;umbrako;sekskantnøkkel
Fil|metallfil;trefil;filen
Høvel|elektrohøvel;handhøvel
Stikksag|stikksaga
Sirkelsag|sirkelsaga;rundsag
Bordsag
Rive|rake;løvrive;raka;hagerive
Slegge|slegga;storslegge
Brekkjern|kubein;brekkstang;brekkjernet
Meisel|meisler;hoggmeisel
Vinkelsliper|slipemaskin;rondell
Spikerpistol|spikarpistol;dykkertpistol;kompressorpistol
Pipenøkkel|pipesett;pipenøkler;skralle;pipe
Greip|høygaffel;møkkagreip;grev
Hakke|hakka
Pikkhakke
Loddebolt|loddejern;loddebolten
Stemjern|hoggjern;stemmejern
Avbitertang|avbiter;avbitar;sideavbiter
Nebbtang|spisstang;telefontang
Knipetang|hovtang;knipetong
Polygrip|vannpumpetang;polygriptang;papegøyetang
Tvinge|skrutvinge;limtvinge;tvinger
Skrustikke|skruestikke;skrustikka
Pussemaskin|planpusser
Eksentersliper
Båndsliper
Sandpapir|slipepapir
Malerkost|pensel;malerpensel;kost
Malerrull|rull
Sparkel|sparkelspade;sparkler;sparkelen
Murskje|murerskje;murskei
Stiftepistol|stiftemaskin;stiftepistolen
Limpistol|limpistolen
Fugepistol|fugesprøyte
Momentnøkkel|momentnykel
Baufil|metallsag;baufila
Gjerdesag|geringssag;gjærsag
Kappsag|kapp- og gjærsag;kapp og gjersag
Bajonettsag|tigersag;multisag
Løvsag|kontursag;figursag
Svans|kappsag for hånd
Svenskesag|buesag
Båndsag|bandsag;båndsaga
Fres|overfres;håndfres;fresemaskin
Dreiebenk|dreiebenken;dreiestål
Sveiseapparat|sveis;sveisemaskin;sveisepistol;tig-sveis
Skjærebrenner
Borhammer|slagbor;borhammar;meiselhammer;hilti
Jekk|biljekk;donkraft;jekken
Kryssnøkkel|hjulkryss;felgnøkkel;felgkryss
Muttertrekker|slagtrekker;luftmuttertrekker
Popnagletang|blindnagletang;nagletang;popnagler
Rørtang|rørnøkkel
Rørkutter
Trykkluftkompressor|kompressor;luftkompressor
Multitool|multiverktøy;leatherman
Lommekniv|sveitserkniv
Dremel|multikutter;minislipemaskin
Bor|borspiss;trebor;steinbor
Bits
Navar|naver;håndbor;borvinde;handbor
Syl|sylen;sytang
Vinkel|snekkervinkel;vinkelhake;svinkel
Skyvelære|skyvelær
Mikrometer
Lodd|loddesnor;lodde
Krittsnor
Multimeter|spenningstester;spenningssøker
Voltmeter
Avmantlingstang|avisoleringstang;kabelsaks;presstang
Krympetang
Boltsaks|boltkutter;boltesaks
Platesaks|blikksaks;blikksaksen
Glasskutter|glassskjærer;fliskutter;flisekutter
Gummiklubbe|klubbe;treklubbe;gummihammer
Kile|vedkile;sprengkile;kiler
Dor|dorsett
Kjørner|kjørnar
Ljå|stuttorv
Sigd
Hagesaks|rosesaks;beskjæringssaks;greinsaks
Hekksaks
Gressklipper|plenklipper;grasklippar
Robotklipper
Kantklipper|gresstrimmer;ryddesag;trimmer
Løvblåser|lauvblåsar;løvblåsar
Jordfreser|kultivator;hakkefreser
Trillebår|trillebåra;trillebor
Snømåke
Snøskuffe|snøskyffel;snøspade
Snøfreser
Spett|jernspett;spettet
Isbor
Vedkløyver|vedklyver;kløyvemaskin;kløyvøks
Barkespade|barkejern;tømmersaks;tømmerhake
Bile|skarøks;skjøløks
Teksel
Skavejern|skavl;bandkniv;båndkniv
Sikling
Treskjærerjern|skjerekniv;treskjæringsjern;huljern;skjøljern
Rasp|trerasp;raspen
Slipestein|bryne;slipestål;slipeskive;brynestein
Stålbørste|trådbørste
Stålull
Tapetsaks|tapetbørste;tapetbord
Malersprøyte|sprøytepistol;malingssprøyte
Varmluftpistol|varmepistol;malingsfjerner
Høytrykksspyler|høytrykkspyler;kärcher;karcher
Støvsuger|grovstøvsuger;industristøvsuger
Betongblander|sementblander;blandemaskin;tvangsblander
Pussebrett|murbrett;stålbrett;fugeskje
Lasermåler|avstandsmåler;laseravstandsmåler;stender-søker;stendersøker
Gradmåler
Gradskive
Passer
Stige
Sagkrakk|arbeidsbukk
Gardintrapp
Stillas
Talje|taljen
Trinse
Vinsj
Ambolt|smihammer;esse
Smitang
Strikkepinne
Heklenål|heklekrok
Symaskin
Synål|nål
Låsedirk|dirk;dirker
Ventilnøkkel|kjedepisker;eikenøkkel;kjedebryter;oljefilternøkkel
Gjengetapp|gjengesnitt;gjengebakke;gjengeverktøy
` },
};
