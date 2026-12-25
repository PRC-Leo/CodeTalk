'use strict';

const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { createRateLimits } = require('./middleware/rateLimit');
const { createApiRouter } = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

function createApp({ config, services, sseHub, ticketStore, healthCheck, rateLimitOverrides } = {}) {
  const app = express();
  const origin = config.cors.origin;
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        connectSrc: ["'self'"],
        imgSrc: ["'self'", 'data:']
      }
    }
  }));
  app.use(cors({ origin, ...(origin === '*' ? {} : { credentials: true }) }));
  app.use(express.json({ limit: '64kb' }));
  const limiters = createRateLimits(rateLimitOverrides);
  app.use('/api', createApiRouter({ config, services, sseHub, ticketStore, healthCheck, limiters }));
  app.use(express.static(path.resolve(__dirname, '../public')));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
