# Tillegg til svarbankene

Hver fil gjelder ett spørsmål. `base` er de tidligere oppføringene i svar-v1.json, delt per spørsmål. Ikke slett den gamle filen før alle klienter er oppdatert.

`more` bruker [nummer i Wikidata, navn, poengklasse]. Klassene 0, 1 og 2 betyr vanlig, mindre vanlig og sjelden. `aliases` bruker [Q-ID, alternativt navn] for eksisterende svar. Uttrekk av engelske navn fra Wikidata (CC0), 2026-12-27. Utvalgene er delvise. Film bruker P31 Q11424, dataspill Q7889 og musikkgrupper Q215380. Rangeringen bruker antall språklenker som anslag, med grenser på 55 og 20. Eksisterende svar beholder rangeringen. Nye katalogsvar påvirker ikke AI-trekk eller dagens gullsvar.

Når en fil endres, oppdater de ti første tegnene av filens SHA-256 i extraFiles i index.html. Kjør node tools/coverage.cjs -v for å teste de aktive svarbankene og se avviste eksempler. Testlisten inneholder også ugyldige svar, og antall treff er ikke et mål på hvor mange spillerforslag som er riktige.

Utvidelse 28.12.2026. De engelske tilleggsnavnene på byer og fotballklubber er hentet fra Wikidata (CC0), P31 Q515 og Q476028, med minst to språklenker. Film er supplert med et deluttrekk på fire til ni språklenker. Q-ID og normalisert navn brukes til å luke ut dubletter. Disse uttrekkene er ikke uttømmende. Norsk redaksjonelt innhold til kjøkken, middag og superhelt er supplert med forslag fra Claude og utvalgte eksisterende matbanker. Svar i base bruker samme ID som før når et svar allerede finnes i spørsmålet.
