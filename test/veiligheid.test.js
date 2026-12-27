import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { maakRoutes } from '../src/routes.js';
import { uitslagPagina, archiefPagina, spelerPagina } from '../src/paginas.js';

const CODE = 'alleen-voor-tests';

async function vraag(t, pad, opties) {
  const log = t.mock.method(console, 'log', () => {});
  const server = http.createServer(maakRoutes([], CODE));
  server.listen(0);
  await once(server, 'listening');
  try {
    const res = await fetch(`http://localhost:${server.address().port}${pad}`, {
      ...opties,
      headers: { connection: 'close' },
    });
    const gelogd = log.mock.calls.map((c) => c.arguments.join(' ')).join('\n');
    return { status: res.status, tekst: await res.text(), gelogd };
  } finally {
    server.close();
  }
}

const post = (velden) => ({ method: 'POST', body: new URLSearchParams(velden) });

test('publiceren met de juiste code lukt, zonder de code te tonen of te loggen', async (t) => {
  const { status, tekst, gelogd } = await vraag(t, '/admin/publiceer', post({ code: CODE }));
  assert.equal(status, 200);
  assert.match(tekst, /Code aanvaard/);
  assert.ok(!tekst.includes(CODE));
  assert.ok(!gelogd.includes(CODE));
});

for (const [omschrijving, velden] of [['een foute code', { code: 'fout' }], ['geen code', {}]]) {
  test(`publiceren met ${omschrijving} geeft 403`, async (t) => {
    const { status } = await vraag(t, '/admin/publiceer', post(velden));
    assert.equal(status, 403);
  });
}

test('GET publiceert niet en logt de querystring niet', async (t) => {
  const { tekst, gelogd } = await vraag(t, `/admin/publiceer?code=${CODE}`);
  assert.match(tekst, /<form method="post"/);
  assert.doesNotMatch(tekst, /Code aanvaard/);
  assert.ok(!gelogd.includes(CODE));
});

test('een andere methode dan GET of POST geeft 405', async (t) => {
  const { status } = await vraag(t, '/admin/publiceer', { method: 'PUT' });
  assert.equal(status, 405);
});

const kwaad = '"><script>alert(1)</script>';
const rij = { datum: kwaad, naam: kwaad, r1: 1, r2: 2 };

for (const [pagina, maak] of [
  ['de uitslag', () => uitslagPagina([rij])],
  ['het archief', () => archiefPagina([rij])],
  ['de spelerpagina', () => spelerPagina(kwaad, [rij])],
]) {
  test(`${pagina} escapet dynamische tekst`, () => {
    const html = maak();
    assert.ok(!html.includes('<script>alert'));
    assert.ok(html.includes('&lt;script&gt;'));
  });
}
