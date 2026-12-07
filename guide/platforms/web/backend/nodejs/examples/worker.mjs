import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { pathToFileURL } from 'node:url';

export async function sumSquares(limit) {
  if (!Number.isInteger(limit) || limit < 0 || limit > 100_000) {
    throw new RangeError('Se requiere un entero entre 0 y 100000');
  }
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: limit });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', (code) => {
      reject(new Error(`El worker terminó sin enviar un resultado (código ${code})`));
    });
  });
}

if (!isMainThread) {
  let total = 0;
  for (let value = 1; value <= workerData; value++) {
    total += value * value;
  }
  parentPort.postMessage(total);
} else if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(await sumSquares(5));
}
