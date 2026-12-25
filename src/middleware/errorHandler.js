'use strict';

const { AppError } = require('../utils/errors');
const { sendFailure, redactSensitive } = require('../utils/response');

function notFound(req, res, next) {
  if (req.path === '/api' || req.path.startsWith('/api/')) return sendFailure(res, 404, 'NOT_FOUND');
  next();
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error?.type === 'entity.too.large') {
    return sendFailure(res, 413, 'PAYLOAD_TOO_LARGE');
  }
  if (error?.type === 'entity.parse.failed' || error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return sendFailure(res, 400, 'VALIDATION_ERROR', '请求 JSON 格式无效。');
  }
  if (error instanceof AppError) {
    return sendFailure(res, error.status, error.code, error.message);
  }

  process.stderr.write(`${redactSensitive(error)}\n`);
  return sendFailure(res, 500, 'INTERNAL_ERROR');
}

module.exports = { notFound, errorHandler };
