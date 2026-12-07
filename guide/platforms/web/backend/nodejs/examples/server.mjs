import { createServer } from 'node:http';

export function createHealthServer() {
  return createServer((request, response) => {
    response.setHeader('content-type', 'application/json; charset=utf-8');
    if (request.url !== '/health') {
      response.writeHead(404).end(JSON.stringify({ error: 'not_found' }));
      return;
    }
    if (request.method !== 'GET') {
      response.writeHead(405, { allow: 'GET' });
      response.end(JSON.stringify({ error: 'method_not_allowed' }));
      return;
    }
    response.end(JSON.stringify({ status: 'ok' }));
  });
}
