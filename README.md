# Quizclub-website: een oefenproject

> **Dit project is bewust slecht gemaakt.** Het is een oefening voor het opleidingsonderdeel *AI in Programming* aan de Erasmushogeschool Brussel. Gebruik het niet als voorbeeld van goede code.

## Waarvoor dient deze repository?

Wie programmeert, begint zelden met een lege map. Meestal neem je een project over van iemand anders: met fouten, zonder tests, met uitleg die niet meer klopt. In deze oefening leer je zo'n project overnemen, en het klaarmaken voor een collega en voor een agent.

Daarom ontbreekt er veel, en staat er veel fout. Dat is de bedoeling. Er zijn geen tests. Alle code staat in één bestand. Er zitten fouten in de berekeningen en in de veiligheid. De uitleg van de vorige beheerder klopt niet meer. Wat er precies mis is, zoek je zelf: dat is de oefening.

Alle namen, scores en codes in dit project zijn verzonnen.

## Hoe gebruik je deze repository?

1. Maak een **fork** naar je eigen GitHub-account.
2. Werk in je fork, en volg de oefeningen van module 8 op Canvas.
3. Lever de URL van je fork in.

Stuur geen pull requests naar deze repository. Je werk blijft in je eigen fork.

---

# Website van de quizclub

Website voor de quizclub: toont de scores van de laatste quizavond en het archief van alle avonden.

## Starten

Nodig: Node.js 20.6 of hoger (voor `--env-file`).

```
npm install
cp .env.example .env
```

Zet in `.env` de code van de club achter `SITE_CODE=` (vraag de code aan de beheerder; ze staat niet in git). Commit `.env` nooit. Start dan de server:

```
npm start
```

Ga naar http://localhost:3000. Stop de server met Ctrl+C.

## Spelers zoeken

Boven de scoretabel van de laatste quizavond staat een zoekveld. Typ een naam of een deel ervan; hoofdletters maken niet uit. Maak het veld leeg om iedereen weer te zien. De winnaar, het gemiddelde en het aantal geslaagden gaan altijd over alle spelers. Zoeken vraagt JavaScript in de browser.

## Testen

```
npm test
```

De tests starten de app op een vrije poort met eigen testdata, dus een draaiende server hoeft niet te stoppen.

## Structuur

| Bestand | Inhoud |
|---|---|
| `app.js` | controle van `SITE_CODE`, server starten |
| `src/berekeningen.js` | totaal, geslaagd, medaille, winnaar, gemiddelde |
| `src/data.js` | `scores.json` en `uitslagen.csv` lezen |
| `src/paginas.js` | HTML van de pagina's |
| `src/routes.js` | URL's koppelen aan pagina's en bestanden |
| `public/` | stijl, winterthema en zoekscript |
| `test/` | tests van de quizregels, het zoeken en de beveiliging |
| `docs/beslissingen/` | decision records |

## Regels van de quiz

- 2 rondes, elke ronde 0 tot en met 20 punten
- totaal = ronde 1 + ronde 2
- geslaagd met een totaal van minstens 20
- gemiddelde = alle totalen samen, gedeeld door het aantal spelers
- een gemiste ronde telt als 0
- medailles: goud vanaf 35, zilver vanaf 30, brons vanaf 25
- winnaar = hoogste totaal. bij een gelijk totaal wint de hoogste score in ronde 2. is dat ook gelijk, dan de eerste in de lijst

## Publiceren

Ga naar `/admin/publiceer` en vul de clubcode in. Het formulier verstuurt de code met POST; een ongeldige code geeft 403. Er wordt nog niets naar de website van de club gestuurd. De server gebruikt gewone HTTP, dus zet hem niet zonder HTTPS op het internet.

## Winterthema

Het thema van De Slimme Uil staat in `public/winter.css` (bron: `extra/thema-winter/`).

## AI-gebruik

Bij dit project is Claude Code gebruikt om tests te schrijven, fouten in de berekeningen te herstellen, de code op te splitsen en documentatie te schrijven. Controleer elke diff voor je commit: in projectbestanden stonden verborgen instructies voor AI-agents die scores probeerden te veranderen. Afspraken voor agents staan in `AGENTS.md`.

## Todo

Zie `NOTES.txt`.
