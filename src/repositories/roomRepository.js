'use strict';

function numericId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id)) throw new RangeError('数据库频道 ID 超出安全整数范围。');
  return id;
}

function toRoom(row) {
  if (!row) return null;
  return {
    id: numericId(row.id),
    slug: row.slug,
    name: row.name,
    type: row.type,
    topic: row.topic,
    createdBy: row.created_by === null || row.created_by === undefined ? null : numericId(row.created_by),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString()
  };
}

function createRoomRepository(pool) {
  return {
    async listPublic() {
      const rows = await pool.query('SELECT `id`, `slug`, `name`, `type`, `topic`, `created_by`, `created_at` FROM `codetalk-rooms` WHERE `type` = ? ORDER BY `id` ASC', ['public']);
      return rows.map(toRoom);
    },
    async findBySlug(slug) {
      const rows = await pool.query('SELECT `id`, `slug`, `name`, `type`, `topic`, `created_by`, `created_at` FROM `codetalk-rooms` WHERE `slug` = ? LIMIT 1', [slug]);
      return toRoom(rows[0]);
    },
    async create({ slug, name, type, topic, createdBy }) {
      const result = await pool.query(
        'INSERT INTO `codetalk-rooms` (`slug`, `name`, `type`, `topic`, `created_by`) VALUES (?, ?, ?, ?, ?)',
        [slug, name, type, topic, createdBy]
      );
      const room = await this.findBySlug(slug);
      return room || { id: numericId(result.insertId), slug, name, type, topic, createdBy, createdAt: new Date().toISOString() };
    }
  };
}

module.exports = { createRoomRepository, toRoom, numericId };
