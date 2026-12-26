'use strict';

const { AppError } = require('../utils/errors');

function createRoomService({ roomRepository, sseHub }) {
  return {
    list() {
      return roomRepository.listPublic();
    },
    async create(input) {
      let room;
      try {
        room = await roomRepository.create(input);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY' || error.code === 'ROOM_SLUG_EXISTS') throw new AppError('ROOM_SLUG_EXISTS');
        throw error;
      }
      sseHub.broadcastToWorkspace('room:created', room);
      return room;
    },
    async findBySlug(slug) {
      const room = await roomRepository.findBySlug(slug);
      if (!room) throw new AppError('NOT_FOUND');
      return room;
    }
  };
}

module.exports = { createRoomService };
