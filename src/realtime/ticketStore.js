'use strict';

const crypto = require('node:crypto');

function createTicketStore({ now = Date.now, randomBytes = crypto.randomBytes } = {}) {
  const tickets = new Map();
  let cleanupTimer = null;

  return {
    issue(user) {
      const ticket = randomBytes(32).toString('hex');
      tickets.set(ticket, { userId: Number(user.userId ?? user.id), account: user.account, expiresAt: now() + 30000 });
      return ticket;
    },
    consume(ticket) {
      const record = tickets.get(ticket);
      tickets.delete(ticket);
      if (!record || record.expiresAt <= now()) return null;
      return { userId: record.userId, account: record.account };
    },
    startCleanup() {
      if (cleanupTimer) return;
      cleanupTimer = setInterval(() => {
        const time = now();
        for (const [ticket, record] of tickets) {
          if (record.expiresAt <= time) tickets.delete(ticket);
        }
      }, 60000);
      cleanupTimer.unref();
    },
    stopCleanup() {
      if (cleanupTimer) clearInterval(cleanupTimer);
      cleanupTimer = null;
    },
    get size() {
      return tickets.size;
    }
  };
}

module.exports = { createTicketStore };
