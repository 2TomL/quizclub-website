# 002: Quizregels testen via HTTP

Status: aanvaard

## Context

De tests zijn geschreven voor de code opgesplitst was, toen `app.js` niets exporteerde. Poort 3000 kan bezet zijn.

## Beslissing

De tests starten `app.js` als apart proces in een tijdelijke map met testdata en lezen de HTML. `test/vrije-poort.js` vervangt tijdens de tests `listen`, zodat de app een vrije poort krijgt. We gebruiken de ingebouwde `node:test`.

## Gevolgen

- De tests bleven ongewijzigd werken na het opsplitsen.
- Ze zijn trager dan tests die de functies rechtstreeks aanroepen.
- Een andere opmaak van de HTML kan de tests breken.
