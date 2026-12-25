'use strict';

const express = require('express');
const { requireSseAuth } = require('../middleware/auth');
const { AppError } = require('../utils/errors');

function createEventsRouter({ service, sseHub, ticketStore, secret }) {
  const router = express.Router();
  router.get('/', requireSseAuth({ secret, ticketStore }), async (req, res) => {
    const user = await service.getMe(req.user.userId);
    if (!user) throw new AppError('UNAUTHORIZED');
    res.status(200);
    res.set({
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    res.flushHeaders();
    res.write('retry: 3000\n\n');
    sseHub.addClient(user, res);
  });
  return router;
}

module.exports = { createEventsRouter };
