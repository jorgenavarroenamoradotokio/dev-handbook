const express = require('express');
const { randomUUID } = require('node:crypto');

function createApp({
  repository = new Map(),
  isReady = () => true,
  reportError = console.error,
} = {}) {
  const app = express();
  const router = express.Router();

  app.disable('x-powered-by');
  app.get('/readyz', (req, res) => {
    res.status(isReady() ? 200 : 503).end();
  });

  router.get('/widgets/:id', async (req, res, next) => {
    try {
      const widget = await repository.get(req.params.id);
      if (!widget) return res.status(404).json({ error: 'widget_not_found' });
      return res.json(widget);
    } catch (error) {
      return next(error);
    }
  });

  router.post(
    '/widgets',
    (req, res, next) => {
      if (!req.is('application/json')) {
        return res.status(415).json({ error: 'unsupported_media_type' });
      }
      return next();
    },
    express.json({ limit: '8kb' }),
    async (req, res, next) => {
      const name = req.body?.name;
      if (typeof name !== 'string' || name.trim().length === 0 || name.length > 100) {
        return res.status(400).json({ error: 'invalid_name' });
      }

      try {
        const id = randomUUID();
        const widget = { id, name: name.trim() };
        await repository.set(id, widget);
        return res.status(201).location(`/api/widgets/${id}`).json(widget);
      } catch (error) {
        return next(error);
      }
    },
  );

  app.use('/api', router);
  app.use((req, res) => res.status(404).json({ error: 'route_not_found' }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'invalid_json' });
    }
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'body_too_large' });
    }
    if (error.status === 415) {
      return res.status(415).json({ error: 'unsupported_representation' });
    }
    reportError({ name: error.name, code: error.code });
    return res.status(500).json({ error: 'internal_error' });
  });
  return app;
}

module.exports = { createApp };
