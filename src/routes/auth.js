'use strict';

const express = require('express');
const { AppError } = require('../utils/errors');
const { sendSuccess } = require('../utils/response');

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function credentials(body) {
  if (!isObject(body) || typeof body.account !== 'string' || typeof body.passwordHash !== 'string') {
    throw new AppError('VALIDATION_ERROR');
  }
  const account = body.account.trim();
  if (!/^[a-zA-Z0-9_-]{2,32}$/.test(account) || !/^[a-f0-9]{64}$/.test(body.passwordHash)) {
    throw new AppError('VALIDATION_ERROR');
  }
  return { account, passwordHash: body.passwordHash };
}

function createAuthRouter({ service, requireAuth, authLimiter, ticketStore }) {
  const router = express.Router();

  router.post('/register', authLimiter, async (req, res) => {
    const result = await service.register(credentials(req.body));
    sendSuccess(res, 201, result);
  });
  router.post('/login', authLimiter, async (req, res) => {
    const result = await service.login(credentials(req.body));
    sendSuccess(res, 200, result);
  });
  router.get('/me', requireAuth, async (req, res) => {
    sendSuccess(res, 200, { user: await service.getMe(req.user.userId) });
  });
  router.patch('/status', requireAuth, async (req, res) => {
    if (!isObject(req.body) || !['online', 'away', 'dnd'].includes(req.body.status)) throw new AppError('VALIDATION_ERROR');
    sendSuccess(res, 200, { user: await service.updateStatus(req.user.userId, req.body.status) });
  });
  router.post('/sse-ticket', requireAuth, (req, res) => {
    const ticket = ticketStore.issue(req.user);
    sendSuccess(res, 201, { ticket, expiresIn: 30 });
  });

  return router;
}

module.exports = { createAuthRouter };
