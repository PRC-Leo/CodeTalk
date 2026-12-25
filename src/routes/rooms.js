'use strict';

const express = require('express');
const { AppError } = require('../utils/errors');
const { sendSuccess } = require('../utils/response');

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseCreateRoom(body) {
  if (!isObject(body) || typeof body.slug !== 'string' || typeof body.name !== 'string') throw new AppError('VALIDATION_ERROR');
  const slug = body.slug.trim().toLowerCase();
  const name = body.name.trim();
  const topic = body.topic === undefined ? '' : body.topic;
  const type = body.type === undefined ? 'public' : body.type;
  if (!/^[a-z0-9][a-z0-9_-]{1,31}$/.test(slug) || name.length < 1 || name.length > 64 ||
      typeof topic !== 'string' || topic.trim().length > 255 || type !== 'public') {
    throw new AppError('VALIDATION_ERROR', type !== 'public' ? '当前阶段仅支持公开频道。' : undefined);
  }
  return { slug, name, topic: topic.trim(), type };
}

function positiveInteger(value, fieldName) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) throw new AppError('VALIDATION_ERROR', `${fieldName} 必须为正整数。`);
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1) throw new AppError('VALIDATION_ERROR', `${fieldName} 必须为正整数。`);
  return number;
}

function parseMessageQuery(query) {
  if (query.beforeId !== undefined && query.afterId !== undefined) throw new AppError('VALIDATION_ERROR', 'beforeId 与 afterId 不能同时使用。');
  const limit = query.limit === undefined ? 50 : positiveInteger(query.limit, 'limit');
  if (limit > 100) throw new AppError('VALIDATION_ERROR', 'limit 范围必须为 1–100。');
  return {
    limit,
    ...(query.beforeId === undefined ? {} : { beforeId: positiveInteger(query.beforeId, 'beforeId') }),
    ...(query.afterId === undefined ? {} : { afterId: positiveInteger(query.afterId, 'afterId') })
  };
}

function validateSlug(slug) {
  if (!/^[a-z0-9][a-z0-9_-]{1,31}$/.test(slug)) throw new AppError('VALIDATION_ERROR', '频道标识格式无效。');
}

function createRoomsRouter({ rooms, messages, requireAuth, messageLimiter, typingLimiter }) {
  const router = express.Router();

  router.get('/', requireAuth, async (req, res) => {
    sendSuccess(res, 200, { rooms: await rooms.list() });
  });
  router.post('/', requireAuth, async (req, res) => {
    const input = parseCreateRoom(req.body);
    const room = await rooms.create({ ...input, createdBy: req.user.userId });
    sendSuccess(res, 201, { room });
  });
  router.get('/:slug/messages', requireAuth, async (req, res) => {
    validateSlug(req.params.slug);
    const query = parseMessageQuery(req.query);
    const room = await rooms.findBySlug(req.params.slug);
    const result = await messages.list(room, query);
    sendSuccess(res, 200, { roomSlug: room.slug, ...result });
  });
  router.post('/:slug/messages', requireAuth, messageLimiter, async (req, res) => {
    validateSlug(req.params.slug);
    const content = req.body?.content;
    if (typeof content !== 'string' || !content.trim() || content.length > 4000) throw new AppError('VALIDATION_ERROR');
    const room = await rooms.findBySlug(req.params.slug);
    const message = await messages.create(room, req.user, content);
    sendSuccess(res, 201, { message });
  });
  router.post('/:slug/typing', requireAuth, typingLimiter, async (req, res) => {
    validateSlug(req.params.slug);
    if (typeof req.body?.typing !== 'boolean') throw new AppError('VALIDATION_ERROR');
    sendSuccess(res, 200, await messages.typing(req.params.slug, req.user, req.body.typing));
  });

  return router;
}

module.exports = { createRoomsRouter, parseCreateRoom, parseMessageQuery };
