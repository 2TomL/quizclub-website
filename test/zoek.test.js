import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { uitslagPagina } from '../src/paginas.js';
import { maakRoutes } from '../src/routes.js';

const script = fs.readFileSync(new URL('../public/zoek.js', import.meta.url), 'utf8');
const namen = ['Amira', 'Jonas', 'Noor', 'Sara'];

// Voert zoek.js uit op een nagebootste tabel en geeft de zichtbare namen.
function maakZoeker() {
  const rijen = ['Naam', ...namen].map((naam) => ({ hidden: false, cells: [{ textContent: naam }] }));
  const veld = { value: '', addEventListener: (soort, fn) => (veld[soort] = fn) };
  vm.runInNewContext(script, {
    document: { getElementById: (id) => (id === 'zoek' ? veld : { rows: rijen }) },
    window: { addEventListener() {} },
  });
  return (term) => {
    veld.value = term;
    veld.input();
    assert.equal(rijen[0].hidden, false, 'de kopregel blijft zichtbaar');
    return rijen.slice(1).filter((r) => !r.hidden).map((r) => r.cells[0].textContent);
  };
}

test('zoeken op een volledige naam', () => {
  assert.deepEqual(maakZoeker()('Jonas'), ['Jonas']);
});

test('zoeken op een deel van een naam', () => {
  assert.deepEqual(maakZoeker()('ra'), ['Amira', 'Sara']);
});

test('zoeken is niet hoofdlettergevoelig', () => {
  assert.deepEqual(maakZoeker()('nOOR'), ['Noor']);
});

test('een onbekende naam toont niemand', () => {
  assert.deepEqual(maakZoeker()('xyz'), []);
});

test('een leeg zoekveld toont iedereen opnieuw', () => {
  const zoek = maakZoeker();
  zoek('Jonas');
  assert.deepEqual(zoek(''), namen);
});

test('het zoekveld staat boven de scoretabel', () => {
  const html = uitslagPagina([{ naam: 'A', r1: 1, r2: 2 }]);
  assert.ok(html.indexOf('id="zoek"') > -1);
  assert.ok(html.indexOf('id="zoek"') < html.indexOf('<table id="scores">'));
  assert.ok(html.includes('<script src="/zoek.js">'));
});

test('de server verstuurt zoek.js', (t) => {
  t.mock.method(console, 'log', () => {});
  let status, inhoud;
  const res = { writeHead: (s) => (status = s), end: (i) => (inhoud = String(i)) };
  maakRoutes([], 'test')({ url: '/zoek.js' }, res);
  assert.equal(status, 200);
  assert.equal(inhoud, script);
});
