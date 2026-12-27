# 001: Code opsplitsen zonder framework

Status: aanvaard

## Context

Alle code stond in `app.js`. Berekeningen, data, HTML en routes liepen door elkaar.

## Beslissing

`app.js` start alleen de server. De rest staat in `src/`: `berekeningen.js`, `data.js`, `paginas.js` en `routes.js`. We voegen geen framework of template-bibliotheek toe.

## Gevolgen

- De quizregels staan op één plek en zijn los leesbaar.
- Bestandspaden blijven relatief aan de werkmap, dus start de app vanuit de projectmap.
- HTML wordt nog met tekst samengesteld, dus dynamische tekst moet altijd door `escape` in `src/paginas.js`.
