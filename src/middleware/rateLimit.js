'use strict';

const rateLimit = require('express-rate-limit');
const { ipKeyGenerator } = require('express-rate-limit');
const { sendFailure } = require('../utils/response');

function createRateLimits(overrides = {}) {
  const create = (name, defaults, byUser) => {
    const custom = overrides[name] || {};
    return rateLimit({
      windowMs: custom.windowMs ?? defaults.windowMs,
      limit: custom.limit ?? defaults.limit,
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: byUser
        ? (req) => req.user ? `user:${req.user.userId}` : `ip:${ipKeyGenerator(req.ip || req.socket.remoteAddress || 'unknown')}`
        : undefined,
      handler: (req, res) => sendFailure(res, 429, 'RATE_LIMITED')
    });
  };

  return {
    authLimiter: create('authLimiter', { windowMs: 15 * 60 * 1000, limit: 30 }, false),
    messageLimiter: create('messageLimiter', { windowMs: 60 * 1000, limit: 60 }, true),
    typingLimiter: create('typingLimiter', { windowMs: 60 * 1000, limit: 60 }, true)
  };
}

module.exports = { createRateLimits };
