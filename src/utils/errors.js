'use strict';

const ERROR_CODES = Object.freeze({
  VALIDATION_ERROR: { status: 400, message: '请求参数无效。' },
  UNAUTHORIZED: { status: 401, message: '请先登录或重新登录。' },
  INVALID_CREDENTIALS: { status: 401, message: '账号或密码错误。' },
  FORBIDDEN: { status: 403, message: '无权访问此资源。' },
  NOT_FOUND: { status: 404, message: '请求的资源不存在。' },
  ACCOUNT_EXISTS: { status: 409, message: '该账号已被注册。' },
  ROOM_SLUG_EXISTS: { status: 409, message: '该频道标识已存在。' },
  PAYLOAD_TOO_LARGE: { status: 413, message: '请求内容超过 64KB 限制。' },
  RATE_LIMITED: { status: 429, message: '请求过于频繁，请稍后重试。' },
  INTERNAL_ERROR: { status: 500, message: '服务器内部错误。' },
  SERVICE_UNAVAILABLE: { status: 503, message: '服务暂时不可用。' }
});

class AppError extends Error {
  constructor(code, message) {
    const definition = ERROR_CODES[code] || ERROR_CODES.INTERNAL_ERROR;
    super(message || definition.message);
    this.name = 'AppError';
    this.code = ERROR_CODES[code] ? code : 'INTERNAL_ERROR';
    this.status = definition.status;
  }
}

module.exports = { AppError, ERROR_CODES };
