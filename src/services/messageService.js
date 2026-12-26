'use strict';

const { AppError } = require('../utils/errors');

function createMessageService({ roomRepository, messageRepository, sseHub }) {
  return {
    async list(room, query) {
      return messageRepository.list({ roomId: room.id, ...query });
    },
    async create(room, user, content) {
      const message = await messageRepository.create({
        room,
        user: { id: Number(user.userId ?? user.id), account: user.account },
        content
      });
      if (!message) throw new AppError('INTERNAL_ERROR');
      sseHub.broadcastToRoom(room, 'message:new', message, { eventId: String(message.id) });
      return message;
    },
    async typing(slug, user, typing) {
      const room = await roomRepository.findBySlug(slug);
      if (!room) throw new AppError('NOT_FOUND');
      sseHub.broadcastToRoom(room, 'typing:update', {
        roomSlug: room.slug,
        userId: Number(user.userId),
        account: user.account,
        typing
      }, { excludeUserId: user.userId });
      return { roomSlug: room.slug, typing };
    }
  };
}

module.exports = { createMessageService };
