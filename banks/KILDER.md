# Tillegg 30. desember 2026

Tilleggene er filtrerte navnelister. ID-en skiller kildene, og skrivemåter deler svar-ID. En tittel kan vise til flere verk. Tall fra tools/coverage.cjs gjelder forskjellige normaliserte navn og er ikke antall unike verk eller personer.

- br – Brønnøysundregistrene, Enhetsregisteret, næringskode 93.120, NLOD. Utvalgte navn, med organisasjonsnummer som nøkkel. [Kilde](https://data.brreg.no/enhetsregisteret/api/enheter?naeringskode=93.120)
- geo – [GeoNames](https://download.geonames.org/export/dump/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Navn fra utvalgte land, sortert etter type og filtrert for relevans. ID etter prefikset er GeoNames-ID.
- db – [DBpedia 2016-10](https://downloads.dbpedia.org/2016-10/core-i18n/en/instance_types_en.ttl.bz2) og Wikipedia-bidragsytere. Utvalgte og bearbeidede navn fra engelske artikkeltitler, uten presisering i parentes. Tallene er radnummer fra dette uttrekket og skal ikke gjenbrukes for andre utgaver.
- kino – Filmtitler fra [Wikipedia-bidragsyternes filmlister](https://en.wikipedia.org/wiki/Lists_of_films_by_country) for 2024–2027, blant annet [USA 2027](https://en.wikipedia.org/wiki/List_of_American_films_of_2027), samt Filmweb. Planlagte titler kan bli endret eller utsatt.
- pg – [Project Gutenberg](https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz), utvalgte boktitler.

Bearbeidede utdrag fra DBpedia og Wikipedia er tilgjengelige under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Når en tilleggsbank endres, oppdater extraFiles i index.html med de første ti tegnene i SHA-256 for JSON-filen. Kjør deretter node tools/pakk-banker.cjs og node tools/coverage.cjs fra prosjektroten. De store bankene har en komprimert kopi med samme versjon. Testen sammenligner dem byte for byte.
