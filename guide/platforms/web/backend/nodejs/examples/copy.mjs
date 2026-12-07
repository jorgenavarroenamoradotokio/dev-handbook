import { createReadStream } from 'node:fs';
import { open, unlink } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { pathToFileURL } from 'node:url';

export async function copyFile(source, destination, { signal } = {}) {
  const output = await open(destination, 'wx');
  try {
    await pipeline(createReadStream(source), output.createWriteStream(), { signal });
  } catch (error) {
    try {
      await output.close();
      await unlink(destination);
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], 'Fallaron la copia y su limpieza');
    }
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [source, destination] = process.argv.slice(2);
  if (!source || !destination) {
    console.error('Uso: node copy.mjs <origen> <destino>');
    process.exitCode = 2;
  } else {
    try {
      await copyFile(source, destination);
    } catch (error) {
      console.error(error);
      process.exitCode = 1;
    }
  }
}
