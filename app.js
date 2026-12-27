// Startpunt van de quizclub-website.
import http from 'http';
import { leesScores } from './src/data.js';
import { maakRoutes } from './src/routes.js';

const SITE_CODE = process.env.SITE_CODE;
if (!SITE_CODE) {
  console.log('SITE_CODE ontbreekt!! zie README');
  process.exit(1);
}

const data = leesScores();
console.log('data geladen', data.length);

const server = http.createServer(maakRoutes(data, SITE_CODE));
server.listen(3000);
console.log('server draait, code ' + SITE_CODE);
