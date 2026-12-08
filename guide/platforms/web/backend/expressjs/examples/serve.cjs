const { createServer } = require('node:http');
const { createApp } = require('./app.cjs');

let ready = false;
const server = createServer(createApp({ isReady: () => ready }));
server.on('error', (error) => {
  console.error(error.code);
  process.exitCode = 1;
});
server.listen(3000, '127.0.0.1', () => {
  ready = true;
  console.log('Listening on http://127.0.0.1:3000');
});

function stop() {
  if (!ready) return;
  ready = false;
  const deadline = setTimeout(() => server.closeAllConnections(), 5000);
  deadline.unref();
  server.close((error) => {
    clearTimeout(deadline);
    if (error) process.exitCode = 1;
  });
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
