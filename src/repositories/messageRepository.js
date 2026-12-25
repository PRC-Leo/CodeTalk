'use strict';

function numericId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id)) throw new RangeError('数据库消息 ID 超出安全整数范围。');
  return id;
}

function toMessage(row) {
  return {
    id: numericId(row.id),
    roomId: numericId(row.room_id),
    roomSlug: row.room_slug,
    userId: numericId(row.user_id),
    account: row.account,
    avatarColor: row.avatar_color,
    content: row.content,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString()
  };
}

function createMessageRepository(pool) {
  return {
    async create({ room, user, content }) {
      const result = await pool.query(
        'INSERT INTO `codetalk-messages` (`room_id`, `user_id`, `account`, `content`) VALUES (?, ?, ?, ?)',
        [room.id, user.id, user.account, content]
      );
      const rows = await pool.query(
        'SELECT m.`id`, m.`room_id`, r.`slug` AS `room_slug`, m.`user_id`, m.`account`, u.`avatar_color`, m.`content`, m.`created_at` FROM `codetalk-messages` AS m INNER JOIN `codetalk-users` AS u ON u.`id` = m.`user_id` INNER JOIN `codetalk-rooms` AS r ON r.`id` = m.`room_id` WHERE m.`id` = ? LIMIT 1',
        [numericId(result.insertId)]
      );
      return rows[0] ? toMessage(rows[0]) : null;
    },
    async list({ roomId, beforeId, afterId, limit }) {
      if (beforeId !== undefined && afterId !== undefined) {
        throw new TypeError('beforeId 与 afterId 不能同时使用。');
      }
      let comparison = '';
      let direction = 'DESC';
      const params = [roomId];
      if (beforeId !== undefined) {
        comparison = ' AND m.`id` < ?';
        direction = 'DESC';
        params.push(beforeId);
      } else if (afterId !== undefined) {
        comparison = ' AND m.`id` > ?';
        direction = 'ASC';
        params.push(afterId);
      }
      params.push(limit + 1);
      const rows = await pool.query(
        `SELECT m.\`id\`, m.\`room_id\`, r.\`slug\` AS \`room_slug\`, m.\`user_id\`, m.\`account\`, u.\`avatar_color\`, m.\`content\`, m.\`created_at\` FROM \`codetalk-messages\` AS m INNER JOIN \`codetalk-users\` AS u ON u.\`id\` = m.\`user_id\` INNER JOIN \`codetalk-rooms\` AS r ON r.\`id\` = m.\`room_id\` WHERE m.\`room_id\` = ?${comparison} ORDER BY m.\`id\` ${direction} LIMIT ?`,
        params
      );
      const hasMore = rows.length > limit;
      const messages = rows.slice(0, limit).map(toMessage);
      if (direction === 'DESC') messages.reverse();
      return { messages, hasMore };
    }
  };
}

module.exports = { createMessageRepository, toMessage, numericId };
