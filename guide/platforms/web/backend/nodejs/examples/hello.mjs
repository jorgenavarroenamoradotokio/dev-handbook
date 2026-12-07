const name = process.argv[2]?.trim();

if (name) {
  console.log(`Hola, ${name}`);
} else {
  console.error('Uso: node hello.mjs <nombre>');
  process.exitCode = 2;
}
