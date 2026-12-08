const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('node:http');
const { test } = require('node:test');
const express = require('express');
const { version } = require('express/package.json');
const { createApp } = require('./app.cjs');

async function start(t, app = createApp()) {
  const server = createServer(app);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const origin = `http://127.0.0.1:${server.address().port}`;
  return (path, options) => fetch(new URL(path, origin), {
    signal: AbortSignal.timeout(3000),
    ...options,
  });
}

function postJson(body) {
  return { method: 'POST', headers: { 'content-type': 'application/json' }, body };
}

test('creates a widget with Location and returns it on GET', async (t) => {
  const request = await start(t);
  const created = await request('/api/widgets', postJson('{"name":"  Rotor "}'));
  assert.equal(created.status, 201);
  assert.match(created.headers.get('content-type'), /^application\/json\b/);
  const widget = await created.json();
  assert.equal(widget.name, 'Rotor');
  assert.equal(created.headers.get('location'), `/api/widgets/${widget.id}`);
  const found = await request(created.headers.get('location'));
  assert.equal(found.status, 200);
  assert.deepEqual(await found.json(), widget);
});

test('rejects invalid media type, syntax, fields and oversized JSON', async (t) => {
  const request = await start(t);
  const cases = [
    [{ method: 'POST', body: 'name=Rotor' }, 415, 'unsupported_media_type'],
    [postJson('{'), 400, 'invalid_json'],
    [postJson('{"name":23}'), 400, 'invalid_name'],
    [postJson(JSON.stringify({ name: 'a'.repeat(9000) })), 413, 'body_too_large'],
  ];
  for (const [options, status, error] of cases) {
    const response = await request('/api/widgets', options);
    assert.equal(response.status, status);
    assert.deepEqual(await response.json(), { error });
  }
});

test('distinguishes missing resource and unmatched route', async (t) => {
  const request = await start(t);
  for (const [path, error] of [
    ['/api/widgets/missing', 'widget_not_found'],
    ['/missing', 'route_not_found'],
  ]) {
    const response = await request(path);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error });
  }
});

test('maps repository rejection to a public 500 and reports it once', async (t) => {
  const reports = [];
  const repository = { async get() { throw new Error('private storage message'); } };
  const request = await start(t, createApp({
    repository,
    reportError: (event) => reports.push(event),
  }));
  const response = await request('/api/widgets/missing');
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'internal_error' });
  assert.equal(reports.length, 1);
});

test('returns 503 when outside load balancer rotation', async (t) => {
  let ready = true;
  const request = await start(t, createApp({ isReady: () => ready }));
  assert.equal((await request('/readyz')).status, 200);
  ready = false;
  assert.equal((await request('/readyz')).status, 503);
});

test('handles async route errors using the API of the installed major', async (t) => {
  const app = express();
  const reject = async () => { throw new Error('async route'); };
  if (version.startsWith('5.')) {
    app.get('/error', reject);
  } else {
    app.get('/error', (req, res, next) => reject().catch(next));
  }
  app.use((error, req, res, next) => res.status(500).json({ error: error.message }));
  const request = await start(t, app);
  const response = await request('/error');
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'async route' });
});

test('matches root and subpaths using the wildcard syntax of each major', async (t) => {
  const app = express();
  app.get(version.startsWith('5.') ? '/{*splat}' : '/*', (req, res) => res.sendStatus(204));
  const request = await start(t, app);
  assert.equal((await request('/')).status, 204);
  assert.equal((await request('/section/item')).status, 204);
});
