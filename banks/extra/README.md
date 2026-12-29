# Tillegg til svarbankene

Kjør `node tools/coverage.cjs` fra prosjektroten. Testen teller normaliserte svarnavn én gang på tvers av aktive banker. Alias og alternative skrivemåter gir ingen ekstra navn. To personer med samme navn kan derfor telle som ett navn.

## Kilder for utvidelsen 29.12.2026

- [Wikidata](https://www.wikidata.org/) (CC0). Deluttrekk av P31 og P106 med engelsk navn og minst to nettstedlenker. Yrkesuttrekkene krever også P31 = Q5. Utvalgene er ikke uttømmende. Se tools/wikidata-tillegg.cjs.
- Statistisk sentralbyrå, navnetabellene [10501](https://www.ssb.no/statbank/table/10501/), [10467](https://www.ssb.no/statbank/table/10467/) og [12891](https://www.ssb.no/statbank/table/12891/). Kategorinavn fra tabellmetadata.
- [U.S. Census Bureau, 2010 Census](https://www2.census.gov/topics/genealogy/2010surnames/names.zip). Etternavn fra Names_2010Census.csv, minst 150 forekomster. Se tools/navnetillegg.cjs.
- [Brønnøysundregistrene, Enhetsregisteret](https://data.brreg.no/enhetsregisteret/api/enheter?fraAntallAnsatte=50&organisasjonsform=AS,ASA) (NLOD). Utvalg av AS og ASA med minst 50 ansatte. Kortnavn, justerte store og små bokstaver og redaksjonelle varianter i tools/norsk-tillegg.cjs.
