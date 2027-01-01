# Tillegg 30. desember 2026

Tilleggene er filtrerte navnelister. ID-en skiller kildene, og skrivemåter deler svar-ID. En tittel kan vise til flere verk. Tall fra tools/coverage.cjs gjelder forskjellige normaliserte navn og er ikke antall unike verk eller personer.

- br – Brønnøysundregistrene, Enhetsregisteret, næringskode 93.120, NLOD. Utvalgte navn, med organisasjonsnummer som nøkkel. [Kilde](https://data.brreg.no/enhetsregisteret/api/enheter?naeringskode=93.120)
- geo – [GeoNames](https://download.geonames.org/export/dump/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Navn fra utvalgte land, sortert etter type og filtrert for relevans. ID etter prefikset er GeoNames-ID.
- db – [DBpedia 2016-10](https://downloads.dbpedia.org/2016-10/core-i18n/en/instance_types_en.ttl.bz2) og Wikipedia-bidragsytere. Utvalgte og bearbeidede navn fra engelske artikkeltitler, uten presisering i parentes. Tallene er radnummer fra dette uttrekket og skal ikke gjenbrukes for andre utgaver.
- kino – Filmtitler fra [Wikipedia-bidragsyternes filmlister](https://en.wikipedia.org/wiki/Lists_of_films_by_country) for 2024–2027, blant annet [USA 2027](https://en.wikipedia.org/wiki/List_of_American_films_of_2027), samt Filmweb. Planlagte titler kan bli endret eller utsatt.
- pg – [Project Gutenberg](https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz), utvalgte boktitler.

Bearbeidede utdrag fra DBpedia og Wikipedia er tilgjengelige under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Når en tilleggsbank endres, oppdater extraFiles i index.html med de første ti tegnene i SHA-256 for JSON-filen. Kjør deretter node tools/pakk-banker.cjs og node tools/coverage.cjs fra prosjektroten. De store bankene har en komprimert kopi med samme versjon. Testen sammenligner dem byte for byte.

## Norske titler og dagsrunder 30. desember

Boktitler er hentet fra [Nasjonalbibliotekets katalog](https://api.nb.no/catalog/v1/items) og redaksjonelle lister. Utvalget omfatter blant annet bøker med ISBN og registrert forfatter på bokmål og nynorsk i deler av katalogen for 2021–2026. Utvalget er ufullstendig. Hovedtitler er slått sammen på normalisert navn. Undertitler er lagt til som alternative skrivemåter der det var mulig. Boknorsk gjelder språk og omfatter oversatte verk.

Andre tillegg bygger blant annet på butikkoversikter fra norske kjøpesentre og bearbeidede uttrekk fra Wikipedia-bidragsytere under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), blant annet [norske barnebøker](https://no.wikipedia.org/wiki/Kategori:Norske_barnebøker), [realityprogrammer](https://en.wikipedia.org/wiki/List_of_reality_television_programs), [brettspill](https://en.wikipedia.org/wiki/List_of_board_games), [mobilspill](https://en.wikipedia.org/wiki/List_of_iOS_games) og [fjorder](https://no.wikipedia.org/wiki/Liste_over_fjorder_i_Norge).

Nettadresser med prefikset brweb er registrerte hjemmesider fra [Enhetsregisteret](https://data.brreg.no/enhetsregisteret/api/enheter) for kommuner og idrettslag (NLOD, uttrekk 30. desember 2026). Protokoll og www er fjernet, og adressene er filtrert for dubletter. Registrering bekrefter ikke at tjenesten fortsatt er aktiv.

Verktøyet tools/felles-svar.cjs viser hvilke oppføringer som kan supplere bredere kategorier. Kontroller utvalget før bruk med --write. Pakk bankene på nytt etter skriving. Nye forekomster i en annen kategori er ikke nødvendigvis nye unike navn.

## Banktilsyn 30. desember

Tillegg med prefikset no27 omfatter redaksjonelle prøvesvar, overføring av romantitler fra romanbred, bearbeidede stedsnavn fra [GeoNames NO og cities500](https://download.geonames.org/export/dump/) (CC BY 4.0) og titler fra Wikipedia-bidragsyternes [amerikanske filmlister](https://en.wikipedia.org/wiki/Lists_of_American_films) for 1980–2026 (CC BY-SA 4.0). Navn og titler er filtrert og slått sammen etter normalisering.

Kjør `node --max-old-space-size=5200 tools/banktilsyn.cjs` for å oppdatere tools/kvalitet/rapport.json. Status viser bruken i 2027-planen, kategorispill eller arkivet. Prøvene tester godkjenning og avvisning. De måler ikke alle mulige svar eller om alle treff har riktig poengverdi.

## Dagens fem 31. desember

Reality, mobilspill, burger, butikk og fjord er utvidet. Prefiksene viser kilden:

- kv – [Kartverkets stedsnavn](https://ws.geonorge.no/stedsnavn/v1/) (CC BY 4.0). Alle steder av typen fjord i Norge og på Svalbard, samt vik, våg, sund og botn med fjord, vuotna eller vuonna i navnet.
- osm og osmn – © [OpenStreetMap-bidragsyterne](https://www.openstreetmap.org/copyright), butikknavn i Norge. Dette utdraget er tilgjengelig under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- nsi og Q-ID-er i butikk – [Name Suggestion Index](https://github.com/osmlab/name-suggestion-index) og [Wikidata](https://www.wikidata.org/) (CC0).
- br – [Enhetsregisteret](https://data.brreg.no/enhetsregisteret/api/underenheter) (NLOD), detaljhandel med minst fem ansatte. Selskapsform og avdelingsnavn er fjernet.
- app – titler fra App Stores åpne topplister for spill i Norge, Sverige, Danmark, Tyskland, Storbritannia og USA.
- wp – titler fra kategorier på norsk, svensk, dansk og engelsk Wikipedia.
- mat – andre matbanker i Dypdykk. no31 – redaksjonelle svar og skrivemåter.

Kjente kjeder samler navnene på avdelingene sine i ett svar.

## 2. januar 2027: apparat eller maskin

- ob – [Norsk ordbank](https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-5/), bokmål 2005 (CC BY 4.0). Et utvalg av sammensatte ord på maskin, apparat, pumpe, måler og liknende.
- Q-ID-er – maskintyper og apparattyper i [Wikidata](https://www.wikidata.org/) (CC0).
- bk – bankene for verktøy og datautstyr i Dypdykk. no2 – redaksjonelle svar og skrivemåter.
