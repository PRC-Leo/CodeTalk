'use strict';

const { ERROR_CODES } = require('./errors');

const SENSITIVE_KEYS = new Set([
  'password', 'passwordhash', 'password_hash', 'db_password',
  'jwt_secret', 'authorization', 'ticket'
]);

function success(data) {
  return { ok: true, data };
}

function failure(code, message) {
  const definition = ERROR_CODES[code] || ERROR_CODES.INTERNAL_ERROR;
  return { ok: false, error: { code: ERROR_CODES[code] ? code : 'INTERNAL_ERROR', message: message || definition.message } };
}

function sendSuccess(res, status, data) {
  return res.status(status).json(success(data));
}

function sendFailure(res, status, code, message) {
  return res.status(status).json(failure(code, message));
}

function redactString(value) {
  return value
    .replace(/(["']?Authorization["']?\s*[:=]\s*)(?:"[^"]*"|'[^']*'|Bearer\s+[^\s,;&]+|[^\s,;&]+)/gi, '$1[REDACTED]')
    .replace(/(["']?(?:passwordHash|password_hash|password|DB_PASSWORD|JWT_SECRET)["']?\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^\s,;&]+)/gi, '$1[REDACTED]')
    .replace(/([?&]ticket=)[^&#\s]*/gi, '$1[REDACTED]')
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/-]+=*/gi, '$1[REDACTED]');
}

function redactSensitive(value, seen = new WeakSet()) {
  if (typeof value === 'string') return redactString(value);
  if (value instanceof Error) {
    return redactString(`${value.name}: ${value.message}${value.stack ? `\n${value.stack}` : ''}`);
  }
  if (!value || typeof value !== 'object') return value;
  if (seen.has(value)) return '[Circular]';
  seen.add(value);
  if (Array.isArray(value)) return value.map((item) => redactSensitive(item, seen));
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [
    key,
    SENSITIVE_KEYS.has(key.toLowerCase()) ? '[REDACTED]' : redactSensitive(item, seen)
  ]));
}

module.exports = { success, failure, sendSuccess, sendFailure, redactSensitive };
