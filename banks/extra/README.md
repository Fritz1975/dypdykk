# Tillegg til svarbankene

Hver fil gjelder ett spørsmål. `base` er de tidligere oppføringene i svar-v1.json, delt per spørsmål. Ikke slett den gamle filen før alle klienter er oppdatert.

`more` bruker [nummer i Wikidata, navn, poengklasse]. Klassene 0, 1 og 2 betyr vanlig, mindre vanlig og sjelden. `aliases` bruker [Q-ID, alternativt navn] for eksisterende svar. Uttrekk av engelske navn fra Wikidata (CC0), 2026-12-27. Utvalgene er delvise. Film bruker P31 Q11424, dataspill Q7889 og musikkgrupper Q215380. Rangeringen bruker antall språklenker som anslag, med grenser på 55 og 20. Eksisterende svar beholder rangeringen. Nye katalogsvar påvirker ikke AI-trekk eller dagens gullsvar.

Når en fil endres, oppdater de ti første tegnene av filens SHA-256 i extraFiles i index.html. Kjør node tools/coverage.cjs -v for å teste de aktive svarbankene og se avviste eksempler. Testlisten inneholder også ugyldige svar, og antall treff er ikke et mål på hvor mange spillerforslag som er riktige.

Utvidelse 28.12.2026. De engelske tilleggsnavnene på byer og fotballklubber er hentet fra Wikidata (CC0), P31 Q515 og Q476028, med minst to språklenker. Film er supplert med et deluttrekk på fire til ni språklenker. Q-ID og normalisert navn brukes til å luke ut dubletter. Disse uttrekkene er ikke uttømmende. Norsk redaksjonelt innhold til kjøkken, middag og superhelt er supplert med forslag fra Claude og utvalgte eksisterende matbanker. Svar i base bruker samme ID som før når et svar allerede finnes i spørsmålet.

## Utvidelse til 800 000 svar

Kjør `node tools/coverage.cjs` for å telle ulike normaliserte hovednavn på tvers av aktive banker. Alternative skrivemåter, utgåtte spørsmål, nivå D og banker under 30 svar er utelatt. Et navn kan vise til flere personer, og én person kan ha ulike navn i forskjellige språk. Antallet måler navn, ikke antall identiteter.

`node tools/wikidata-tillegg.cjs katalog` leser deluttrekk fra Wikidata (CC0, engelske navn med minst to språklenker). Filene heter Q-nummer.json og inneholder lister med [Q-ID, navn, antall språklenker]. Bruk P106 for yrke og P31 for type, se tabellene i importverktøyet. Kjør svartesten etter import. Den sjekker at gamle nøkler beholdes, at hvert av de indekserte navnene godkjennes og at filversjonene stemmer. Den kan ikke avgjøre om alle navn er riktig kategorisert.

`retired` i banks/index.json holder spørsmål utenfor nye spill. Den mer restriktive listen UTENFOR gjelder bare Dagens dykk. Behold tidligere banker for lagrede runder.

29.12.2026. Norske kjeder og alternative navn er lagt til redaksjonelt. Baker Nordbys avdelinger er kontrollert mot https://www.bakernordby.no/ og koblet til ett svar. Nye deluttrekk fra Wikidata (CC0) bruker kjeder (Q18534542, Q18509232), jentenavn (Q11879590), nettsteder (Q35127) og spillfigurer (Q1569167). For sportsspill og science fiction kreves både riktig type (Q7889 eller Q11424) og sjanger (Q868217 eller Q471839). Norske titler for TV-serier, filmer og dataspill med kjent Q-ID er lagt til som alternative navn. Oppføringer flyttet fra more til base beholder Q-ID og poengklasse.
