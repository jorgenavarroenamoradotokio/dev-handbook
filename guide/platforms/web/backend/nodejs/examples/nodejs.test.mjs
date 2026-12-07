import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { copyFile } from './copy.mjs';
import { createHealthServer } from './server.mjs';
import { sumSquares } from './worker.mjs';

test('copia bytes y conserva el destino ante colisión', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'handbook-node-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const source = join(folder, 'source.bin');
  const destination = join(folder, 'destination.bin');
  const content = Buffer.from([0, 170, 255]);
  await writeFile(source, content);
  await copyFile(source, destination);
  await assert.rejects(copyFile(source, destination), { code: 'EEXIST' });
  assert.deepEqual(await readFile(destination), content);
});

test('elimina el destino tras un fallo de lectura', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'handbook-node-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const destination = join(folder, 'destination.bin');
  await assert.rejects(copyFile(join(folder, 'missing.bin'), destination), { code: 'ENOENT' });
  await assert.rejects(readFile(destination), { code: 'ENOENT' });
});

test('cancela la copia y limpia el destino', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'handbook-node-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const source = join(folder, 'source.bin');
  const destination = join(folder, 'destination.bin');
  await writeFile(source, 'datos');
  await assert.rejects(copyFile(source, destination, { signal: AbortSignal.abort() }), {
    name: 'AbortError',
  });
  await assert.rejects(readFile(destination), { code: 'ENOENT' });
});

test('respeta el contrato HTTP de salud', async (t) => {
  const server = createHealthServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const root = `http://127.0.0.1:${server.address().port}`;
  const healthy = await fetch(`${root}/health`);
  assert.equal(healthy.status, 200);
  assert.deepEqual(await healthy.json(), { status: 'ok' });
  const missing = await fetch(`${root}/absent`);
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'not_found' });
  const method = await fetch(`${root}/health`, { method: 'POST' });
  assert.equal(method.status, 405);
  assert.equal(method.headers.get('allow'), 'GET');
  assert.deepEqual(await method.json(), { error: 'method_not_allowed' });
});

test('ejecuta el cálculo en un worker y valida su presupuesto', async () => {
  assert.equal(await sumSquares(5), 55);
  assert.equal(await sumSquares(0), 0);
  await assert.rejects(sumSquares(100_001), RangeError);
});
