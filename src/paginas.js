import { getTot, geslaagd, medaille, winnaar, gemiddelde } from './berekeningen.js';

function escape(waarde) {
  const tekens = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(waarde ?? '').replace(/[&<>"']/g, (t) => tekens[t]);
}

function kop(titel) {
  return '<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>' + titel +
    '</title><link rel="stylesheet" href="/style.css">' +
    '<link rel="stylesheet" href="/winter.css"></head><body>' +
    '<nav><a href="/">Laatste quizavond</a> <a href="/archief">Archief</a></nav>';
}

function voet() {
  return '<footer>Copyright (c) 2026 Dimatri Godunov - MIT-licentie</footer></body></html>';
}

export function uitslagPagina(data) {
  let html = kop('Quizavond december');
  html += '<h1>Quizavond december</h1>';
  html += '<p><label for="zoek">Zoek speler</label> <input type="search" id="zoek" autocomplete="off"></p>';
  html += '<table id="scores"><tr><th>Naam</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th><th>Medaille</th></tr>';
  let aantalGeslaagd = 0;
  for (const p of data) {
    const t = getTot(p);
    if (geslaagd(t)) aantalGeslaagd++;
    const kleur = geslaagd(t) ? 'groen' : 'rood';
    html += '<tr class="' + kleur + '"><td>' + escape(p.naam) + '</td><td>' + escape(p.r1 ?? 0) +
      '</td><td>' + escape(p.r2 ?? 0) + '</td><td>' + escape(t) + '</td><td>' + medaille(t) + '</td></tr>';
  }
  html += '</table>';
  const w = winnaar(data);
  html += '<p class="winnaar">Winnaar: ' + escape(w.naam) + ' (' + escape(getTot(w)) + ')</p>';
  html += '<p>Geslaagd: ' + aantalGeslaagd + ' van ' + data.length + '</p>';
  html += '<p>Gemiddelde: ' + escape(gemiddelde(data)) + '</p>';
  html += '<script src="/zoek.js"></script>';
  return html + voet();
}

export function archiefPagina(arch) {
  const spelers = {};
  for (const r of arch) {
    if (!spelers[r.naam]) spelers[r.naam] = { avonden: 0, goud: 0 };
    spelers[r.naam].avonden++;
    if (medaille(getTot(r)) == 'goud') spelers[r.naam].goud++;
  }
  let html = kop('Archief');
  html += '<h1>Archief sinds 2017</h1><table><tr><th>Speler</th><th>Quizavonden</th><th>Goud</th></tr>';
  for (const n of Object.keys(spelers).sort()) {
    html += '<tr><td><a href="/speler?naam=' + encodeURIComponent(n) + '">' + escape(n) + '</a></td><td>' +
      spelers[n].avonden + '</td><td>' + spelers[n].goud + '</td></tr>';
  }
  return html + '</table>' + voet();
}

export function spelerPagina(naam, arch) {
  let html = kop('Speler');
  html += '<h1>Resultaten van ' + escape(naam) + '</h1><table><tr><th>Datum</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th></tr>';
  for (const r of arch) {
    if (r.naam == naam) {
      html += '<tr><td>' + escape(r.datum) + '</td><td>' + escape(r.r1) + '</td><td>' + escape(r.r2) +
        '</td><td>' + escape(getTot(r)) + '</td></tr>';
    }
  }
  return html + '</table>' + voet();
}

export function publiceerFormulier() {
  return kop('Publiceren') + '<form method="post" action="/admin/publiceer">' +
    '<label for="code">Clubcode</label> <input type="password" id="code" name="code" required> ' +
    '<button>Publiceer</button></form>' + voet();
}

export function publiceerPagina() {
  return kop('Publiceren') + '<p>Code aanvaard. Versturen naar de website van de club is nog niet gebouwd.</p>' + voet();
}
