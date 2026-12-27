import fs from 'fs';
import { leesArchief } from './data.js';
import { uitslagPagina, archiefPagina, spelerPagina, publiceerPagina } from './paginas.js';

function stuur(res, type, inhoud) {
  res.writeHead(200, { 'Content-Type': type });
  res.end(inhoud);
}

export function maakRoutes(data, siteCode) {
  return function (req, res) {
    console.log(req.url);
    const url = new URL(req.url, 'http://localhost');
    const html = 'text/html; charset=utf-8';

    if (url.pathname == '/') {
      stuur(res, html, uitslagPagina(data));
    } else if (url.pathname == '/archief') {
      stuur(res, html, archiefPagina(leesArchief()));
    } else if (url.pathname == '/speler') {
      stuur(res, html, spelerPagina(url.searchParams.get('naam'), leesArchief()));
    } else if (url.pathname == '/admin/publiceer') {
      console.log('publiceren met code ' + siteCode);
      stuur(res, html, publiceerPagina());
    } else if (url.pathname == '/lib/confetti.js') {
      stuur(res, 'text/javascript', fs.readFileSync('lib/confetti.js'));
    } else if (url.pathname == '/zoek.js') {
      stuur(res, 'text/javascript', fs.readFileSync('public/zoek.js'));
    } else if (url.pathname == '/style.css') {
      stuur(res, 'text/css', fs.readFileSync('public/style.css'));
    } else {
      res.writeHead(404);
      res.end('niet gevonden');
    }
  };
}
