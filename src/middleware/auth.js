'use strict';

const jwt = require('jsonwebtoken');
const { AppError } = require('../utils/errors');

function bearerToken(req) {
  const header = req.get('authorization');
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? match[1] : null;
}

function verifyToken(token, secret) {
  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (!Number.isSafeInteger(payload.userId) || payload.userId < 1 || typeof payload.account !== 'string') {
      throw new Error('Invalid token payload');
    }
    return { userId: Number(payload.userId), account: payload.account };
  } catch {
    throw new AppError('UNAUTHORIZED');
  }
}

function requireAuth(secret) {
  return (req, res, next) => {
    const token = bearerToken(req);
    if (!token) return next(new AppError('UNAUTHORIZED'));
    try {
      req.user = verifyToken(token, secret);
      next();
    } catch (error) {
      next(error);
    }
  };
}

function requireSseAuth({ secret, ticketStore }) {
  return (req, res, next) => {
    const token = bearerToken(req);
    if (token) {
      try {
        req.user = verifyToken(token, secret);
        next();
      } catch (error) {
        next(error);
      }
      return;
    }

    const ticket = req.query.ticket;
    const user = typeof ticket === 'string' ? ticketStore.consume(ticket) : null;
    if (!user) return next(new AppError('UNAUTHORIZED'));
    req.user = user;
    next();
  };
}

module.exports = { bearerToken, verifyToken, requireAuth, requireSseAuth };
