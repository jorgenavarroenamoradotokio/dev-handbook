import { createHealthServer } from './server.mjs';

const server = createHealthServer();
server.on('error', (error) => {
  console.error(error);
  process.exitCode = 1;
});
server.listen(3000, '127.0.0.1', () => {
  console.log('http://127.0.0.1:3000/health');
});
