'use strict';

const express = require('express');
const { createAuthRouter } = require('./auth');
const { createRoomsRouter } = require('./rooms');
const { createEventsRouter } = require('./events');
const { AppError } = require('../utils/errors');
const { sendSuccess } = require('../utils/response');
const { requireAuth } = require('../middleware/auth');

function createApiRouter({ config, services, sseHub, ticketStore, healthCheck, limiters }) {
  const router = express.Router();
  router.get('/health', async (req, res) => {
    try {
      if (typeof healthCheck !== 'function') throw new Error('Health check is not configured');
      const result = await healthCheck();
      if (result === false) throw new Error('Health check failed');
      sendSuccess(res, 200, { status: 'ok', uptime: Math.floor(process.uptime()), db: 'up' });
    } catch {
      throw new AppError('SERVICE_UNAVAILABLE', '数据库连接异常。');
    }
  });
  router.use('/auth', createAuthRouter({
    service: services.auth,
    requireAuth: requireAuth(config.credentials.jwtSecret),
    authLimiter: limiters.authLimiter,
    ticketStore
  }));
  router.use('/rooms', createRoomsRouter({
    rooms: services.rooms,
    messages: services.messages,
    requireAuth: requireAuth(config.credentials.jwtSecret),
    messageLimiter: limiters.messageLimiter,
    typingLimiter: limiters.typingLimiter
  }));
  router.use('/events', createEventsRouter({
    service: services.auth,
    sseHub,
    ticketStore,
    secret: config.credentials.jwtSecret
  }));
  return router;
}

module.exports = { createApiRouter };
