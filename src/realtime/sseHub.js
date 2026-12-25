'use strict';

const crypto = require('node:crypto');

function frame(event, data, eventId) {
  const idLine = eventId === undefined ? '' : `id: ${eventId}\n`;
  return `${idLine}event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function createSseHub({ heartbeatMs = 25000, maxConnectionsPerUser = 5, randomUUID = crypto.randomUUID } = {}) {
  const clientsByUser = new Map();
  const users = new Map();
  let heartbeatTimer = null;

  function send(client, event, data, eventId) {
    try {
      client.res.write(frame(event, data, eventId));
      return true;
    } catch {
      removeClient(client);
      return false;
    }
  }

  function onlineUsers() {
    return [...clientsByUser.keys()].map((userId) => {
      const user = users.get(userId);
      return { userId, account: user.account, avatarColor: user.avatarColor, status: user.status };
    });
  }

  function broadcastToWorkspace(event, data, options = {}) {
    const targets = options.targetUserIds ? new Set(options.targetUserIds.map(Number)) : null;
    for (const [userId, clients] of clientsByUser) {
      if (userId === Number(options.excludeUserId) || (targets && !targets.has(userId))) continue;
      for (const client of [...clients]) send(client, event, data, options.eventId);
    }
  }

  function removeClient(client, { broadcast = true } = {}) {
    const clients = clientsByUser.get(client.userId);
    if (!clients || !clients.delete(client)) return;
    if (clients.size === 0) {
      clientsByUser.delete(client.userId);
      users.delete(client.userId);
      if (broadcast) broadcastToWorkspace('presence:update', { onlineUsers: onlineUsers() });
    }
  }

  function addClient(user, res) {
    const userId = Number(user.id ?? user.userId);
    let clients = clientsByUser.get(userId);
    if (!clients) {
      clients = new Set();
      clientsByUser.set(userId, clients);
    }
    users.set(userId, {
      id: userId,
      account: user.account,
      avatarColor: user.avatarColor,
      role: user.role,
      status: user.status
    });

    while (clients.size >= maxConnectionsPerUser) {
      const oldest = clients.values().next().value;
      removeClient(oldest, { broadcast: false });
      oldest.res.end();
      clients = clientsByUser.get(userId) || new Set();
      clientsByUser.set(userId, clients);
    }

    const firstConnection = clients.size === 0;
    const client = { connectionId: randomUUID(), userId, account: user.account, avatarColor: user.avatarColor, status: user.status, res };
    clients.add(client);
    res.on?.('close', () => removeClient(client));
    res.on?.('error', () => removeClient(client));
    send(client, 'connected', {
      connectionId: client.connectionId,
      user: { id: userId, account: user.account, avatarColor: user.avatarColor, role: user.role, status: user.status },
      onlineUsers: onlineUsers()
    });
    if (firstConnection) broadcastToWorkspace('presence:update', { onlineUsers: onlineUsers() });
    return client;
  }

  return {
    addClient,
    removeClient,
    broadcastToWorkspace,
    broadcastToRoom(room, event, data, options = {}) {
      const allowed = room.type === 'public'
        ? options.targetUserIds
        : options.targetUserIds || [];
      broadcastToWorkspace(event, data, { ...options, targetUserIds: allowed });
    },
    sendToUser(userId, event, data, options = {}) {
      const clients = clientsByUser.get(Number(userId));
      if (clients) for (const client of [...clients]) send(client, event, data, options.eventId);
    },
    updateUserSnapshot(user) {
      const userId = Number(user.id ?? user.userId);
      const clients = clientsByUser.get(userId);
      if (clients) {
        users.set(userId, { ...users.get(userId), id: userId, account: user.account, avatarColor: user.avatarColor, role: user.role, status: user.status });
        for (const client of clients) client.status = user.status;
      }
      broadcastToWorkspace('presence:update', { onlineUsers: onlineUsers() });
    },
    start() {
      if (heartbeatTimer) return;
      heartbeatTimer = setInterval(() => {
        for (const clients of clientsByUser.values()) {
          for (const client of [...clients]) {
            try {
              client.res.write(': ping\n\n');
            } catch {
              removeClient(client);
            }
          }
        }
      }, heartbeatMs);
      heartbeatTimer.unref();
    },
    stop() {
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    },
    closeAll() {
      this.stop();
      for (const clients of [...clientsByUser.values()]) {
        for (const client of [...clients]) {
          removeClient(client);
          try { client.res.end(); } catch {}
        }
      }
    },
    get onlineUsers() { return onlineUsers(); },
    get connectionCount() { return [...clientsByUser.values()].reduce((count, clients) => count + clients.size, 0); }
  };
}

module.exports = { createSseHub, frame };
