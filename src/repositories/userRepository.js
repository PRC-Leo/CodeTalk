'use strict';

function numericId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id)) throw new RangeError('数据库用户 ID 超出安全整数范围。');
  return id;
}

function toUser(row) {
  if (!row) return null;
  return {
    id: numericId(row.id),
    account: row.account,
    password_hash: row.password_hash,
    avatar_color: row.avatar_color,
    role: row.role,
    status: row.status,
    created_at: row.created_at,
    last_login_at: row.last_login_at
  };
}

function createUserRepository(pool) {
  return {
    async create({ account, passwordHash, avatarColor }) {
      const result = await pool.query(
        'INSERT INTO `codetalk-users` (`account`, `password_hash`, `avatar_color`, `last_login_at`) VALUES (?, ?, ?, NOW())',
        [account, passwordHash, avatarColor]
      );
      return this.findById(numericId(result.insertId));
    },
    async findByAccount(account) {
      const rows = await pool.query('SELECT `id`, `account`, `password_hash`, `avatar_color`, `role`, `status`, `created_at`, `last_login_at` FROM `codetalk-users` WHERE `account` = ? LIMIT 1', [account]);
      return toUser(rows[0]);
    },
    async findById(id) {
      const rows = await pool.query('SELECT `id`, `account`, `password_hash`, `avatar_color`, `role`, `status`, `created_at`, `last_login_at` FROM `codetalk-users` WHERE `id` = ? LIMIT 1', [id]);
      return toUser(rows[0]);
    },
    async updateLastLogin(id) {
      await pool.query('UPDATE `codetalk-users` SET `last_login_at` = NOW() WHERE `id` = ?', [id]);
    },
    async updateStatus(id, status) {
      await pool.query('UPDATE `codetalk-users` SET `status` = ? WHERE `id` = ?', [status, id]);
      return this.findById(id);
    }
  };
}

module.exports = { createUserRepository, toUser, numericId };
