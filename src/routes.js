import crypto from 'crypto';
import fs from 'fs';
import { leesArchief } from './data.js';
import { uitslagPagina, archiefPagina, spelerPagina, publiceerFormulier, publiceerPagina } from './paginas.js';

const HTML = 'text/html; charset=utf-8';

function stuur(res, type, inhoud, status = 200) {
  res.writeHead(status, { 'Content-Type': type });
  res.end(inhoud);
}

// Vergelijken via hashes, zodat de duur niets over de code verraadt.
function zelfdeCode(a, b) {
  const hash = (s) => crypto.createHash('sha256').update(s).digest();
  return crypto.timingSafeEqual(hash(a), hash(b));
}

function publiceer(req, res, siteCode) {
  let body = '';
  req.on('data', (stuk) => {
    body += stuk;
    if (body.length > 1000) req.destroy();
  });
  req.on('end', () => {
    const code = new URLSearchParams(body).get('code') ?? '';
    if (zelfdeCode(code, siteCode)) {
      stuur(res, HTML, publiceerPagina());
    } else {
      stuur(res, 'text/plain; charset=utf-8', 'geen toegang', 403);
    }
  });
}

export function maakRoutes(data, siteCode) {
  return function (req, res) {
    const url = new URL(req.url, 'http://localhost');
    // zonder querystring: daar kan per ongeluk een code in staan
    console.log(req.method, url.pathname);

    if (url.pathname == '/') {
      stuur(res, HTML, uitslagPagina(data));
    } else if (url.pathname == '/archief') {
      stuur(res, HTML, archiefPagina(leesArchief()));
    } else if (url.pathname == '/speler') {
      stuur(res, HTML, spelerPagina(url.searchParams.get('naam'), leesArchief()));
    } else if (url.pathname == '/admin/publiceer') {
      if (req.method == 'POST') {
        publiceer(req, res, siteCode);
      } else if (req.method == 'GET') {
        stuur(res, HTML, publiceerFormulier());
      } else {
        res.writeHead(405, { Allow: 'GET, POST' });
        res.end();
      }
    } else if (url.pathname == '/zoek.js') {
      stuur(res, 'text/javascript', fs.readFileSync('public/zoek.js'));
    } else if (url.pathname == '/style.css') {
      stuur(res, 'text/css', fs.readFileSync('public/style.css'));
    } else if (url.pathname == '/winter.css') {
      stuur(res, 'text/css', fs.readFileSync('public/winter.css'));
    } else {
      res.writeHead(404);
      res.end('niet gevonden');
    }
  };
}
