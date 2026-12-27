import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const vrijePoort = pathToFileURL(path.join(root, 'test', 'vrije-poort.js')).href;

// app.js exporteert niets en leest zijn data uit de werkmap: start hem in een map met testdata.
async function haalPagina(pad, { spelers = [], archief = [] }) {
  const map = fs.mkdtempSync(path.join(os.tmpdir(), 'quizclub-'));
  fs.writeFileSync(path.join(map, 'scores.json'), JSON.stringify(spelers));
  fs.writeFileSync(path.join(map, 'uitslagen.csv'), ['datum,naam,ronde1,ronde2', ...archief].join('\n'));

  const app = spawn(process.execPath, ['--import', vrijePoort, path.join(root, 'app.js')], {
    cwd: map,
    env: { ...process.env, SITE_CODE: 'test' },
  });
  try {
    const poort = await new Promise((klaar, fout) => {
      let uitvoer = '';
      app.stdout.on('data', (d) => {
        const m = (uitvoer += d).match(/POORT=(\d+)/);
        if (m) klaar(m[1]);
      });
      app.on('exit', (code) => fout(new Error('app.js stopte met code ' + code)));
    });
    const res = await fetch(`http://localhost:${poort}${pad}`, { headers: { connection: 'close' } });
    return await res.text();
  } finally {
    if (app.exitCode === null) {
      app.kill();
      await once(app, 'exit');
    }
    fs.rmSync(map, { recursive: true, force: true });
  }
}

const speler = (naam, r1, r2) => ({ naam, r1, r2 });

async function uitslag(...spelers) {
  const html = await haalPagina('/', { spelers });
  const rijen = [...html.matchAll(/<tr class="(\w+)">(.*?)<\/tr>/g)].map(([, kleur, cellen]) => {
    const [naam, r1, r2, totaal, medaille] = [...cellen.matchAll(/<td>(.*?)<\/td>/g)].map((m) => m[1]);
    return { naam, r1, r2, totaal: Number(totaal), medaille, kleur };
  });
  return {
    rijen,
    winnaar: html.match(/Winnaar: (.*?) \(/)[1],
    geslaagd: Number(html.match(/Geslaagd: (\d+)/)[1]),
    gemiddelde: Number(html.match(/Gemiddelde: ([^<]+)/)[1]),
  };
}

test('elke ronde in de data is 0 tot en met 20 punten', () => {
  const json = JSON.parse(fs.readFileSync(path.join(root, 'scores.json'), 'utf8'));
  const csv = fs.readFileSync(path.join(root, 'uitslagen.csv'), 'utf8').trim().split(/\r?\n/).slice(1);
  const scores = [
    ...json.flatMap((p) => [p.r1, p.r2]),
    ...csv.flatMap((regel) => regel.split(',').slice(2, 4).map(Number)),
  ];
  const fout = scores.filter((s) => s !== null && !(s >= 0 && s <= 20));
  assert.deepEqual(fout, []);
});

test('totaal is ronde 1 + ronde 2', async () => {
  const { rijen } = await uitslag(speler('A', 7, 12), speler('B', 0, 0), speler('C', 20, 20));
  assert.deepEqual(rijen.map((r) => r.totaal), [19, 0, 40]);
});

test('geslaagd met een totaal van minstens 20', async () => {
  const { rijen, geslaagd } = await uitslag(speler('A', 10, 9), speler('B', 10, 10), speler('C', 11, 10));
  assert.deepEqual(rijen.map((r) => r.kleur), ['rood', 'groen', 'groen']);
  assert.equal(geslaagd, 2);
});

test('gemiddelde is alle totalen gedeeld door het aantal spelers', async () => {
  const { gemiddelde } = await uitslag(speler('A', 10, 10), speler('B', 15, 15));
  assert.equal(gemiddelde, 25);
});

test('een gemiste ronde telt als 0', async () => {
  const { rijen, gemiddelde } = await uitslag(speler('A', 18, null), speler('B', null, 12));
  assert.deepEqual(rijen.map((r) => r.totaal), [18, 12]);
  assert.equal(gemiddelde, 15);
});

for (const [totaal, medaille] of [[24, ''], [25, 'brons'], [29, 'brons'], [30, 'zilver'], [34, 'zilver'], [35, 'goud'], [36, 'goud']]) {
  test(`totaal ${totaal} geeft medaille "${medaille}"`, async () => {
    const { rijen } = await uitslag(speler('A', 20, totaal - 20));
    assert.equal(rijen[0].medaille, medaille);
  });
}

test('het archief telt goud vanaf 35', async () => {
  const html = await haalPagina('/archief', { archief: ['2026-01-01,A,18,17', '2026-02-01,A,17,17'] });
  assert.match(html, />A<\/a><\/td><td>2<\/td><td>1<\/td>/);
});

test('winnaar is het hoogste totaal', async () => {
  const { winnaar } = await uitslag(speler('A', 10, 10), speler('B', 18, 15), speler('C', 5, 20));
  assert.equal(winnaar, 'B');
});

test('bij een gelijk totaal wint de hoogste score in ronde 2', async () => {
  const { winnaar } = await uitslag(speler('A', 18, 16), speler('B', 16, 18));
  assert.equal(winnaar, 'B');
});

test('bij gelijk totaal en gelijke ronde 2 wint de eerste in de lijst', async () => {
  const { winnaar } = await uitslag(speler('A', 16, 18), speler('B', 16, 18));
  assert.equal(winnaar, 'A');
});
