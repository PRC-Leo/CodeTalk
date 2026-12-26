'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createUserRepository } = require('../src/repositories/userRepository');
const { createRoomRepository } = require('../src/repositories/roomRepository');
const { createMessageRepository } = require('../src/repositories/messageRepository');
const { initDatabase } = require('../src/db/init');

test('repositories 参数化 SQL、BigInt 转换并按分页方向返回升序消息', async () => {
  const calls = [];
  const pool = {
    async query(sql, params = []) {
      calls.push({ sql, params });
      if (sql.startsWith('INSERT INTO `codetalk-users`')) return { insertId: 3n };
      if (sql.includes('FROM `codetalk-messages`') && sql.includes('ORDER BY m.`id` DESC')) return [
        { id: 4n, room_id: 1n, room_slug: 'general', user_id: 3n, account: 'leo', avatar_color: '#007a5a', content: 'four', created_at: new Date(0) },
        { id: 3n, room_id: 1n, room_slug: 'general', user_id: 3n, account: 'leo', avatar_color: '#007a5a', content: 'three', created_at: new Date(0) }
      ];
      if (sql.includes('FROM `codetalk-messages`') && sql.includes('ORDER BY m.`id` ASC')) return [
        { id: 6n, room_id: 1n, room_slug: 'general', user_id: 3n, account: 'leo', avatar_color: '#007a5a', content: 'six', created_at: new Date(0) },
        { id: 7n, room_id: 1n, room_slug: 'general', user_id: 3n, account: 'leo', avatar_color: '#007a5a', content: 'seven', created_at: new Date(0) }
      ];
      if (sql.startsWith('SELECT') && sql.includes('`codetalk-users`')) {
        return [{ id: 3n, account: 'leo', password_hash: '$2b$hash', avatar_color: '#007a5a', role: 'MEMBER', status: 'online' }];
      }
      if (sql.startsWith('SELECT') && sql.includes('FROM `codetalk-rooms`')) {
        return [{ id: 2n, slug: 'general', name: 'general', type: 'public', topic: '', created_by: 3n, created_at: new Date(0) }];
      }
      return { insertId: 1n };
    }
  };

  const users = createUserRepository(pool);
  const user = await users.create({ account: 'leo', passwordHash: 'bcrypt', avatarColor: '#007a5a' });
  assert.equal(user.id, 3);
  assert.equal(calls[0].params[0], 'leo');
  assert.ok(calls[0].sql.includes('`codetalk-users`'));
  assert.ok(!calls[0].sql.includes('leo'));

  const rooms = createRoomRepository(pool);
  const room = await rooms.create({ slug: 'general', name: 'general', topic: '', type: 'public', createdBy: 3 });
  assert.equal(room.id, 2);
  assert.ok(calls.some(({ sql }) => sql.includes('`codetalk-rooms`')));

  const messages = createMessageRepository(pool);
  await assert.rejects(messages.list({ roomId: 1, beforeId: 8, afterId: 2, limit: 1 }), /不能同时使用/);
  const older = await messages.list({ roomId: 1, beforeId: 8, limit: 1 });
  assert.deepEqual(older.messages.map((message) => message.id), [4]);
  assert.equal(older.hasMore, true);
  const newer = await messages.list({ roomId: 1, afterId: 5, limit: 10 });
  assert.deepEqual(newer.messages.map((message) => message.id), [6, 7]);
  assert.equal(newer.messages[0].avatarColor, '#007a5a');
  for (const { sql } of calls) {
    if (sql.includes('leo') || sql.includes('general') || sql.includes('bcrypt')) assert.fail('SQL must not interpolate request data.');
    if (sql.includes('codetalk-')) assert.match(sql, /`codetalk-(?:users|rooms|messages)`/);
  }
});

test('数据库初始化按外键依赖顺序建表并 INSERT IGNORE 默认大厅', async () => {
  const calls = [];
  await initDatabase({ query: async (sql, params) => calls.push({ sql, params }) });
  assert.equal(calls.length, 4);
  assert.match(calls[0].sql, /CREATE TABLE IF NOT EXISTS `codetalk-users`/);
  assert.match(calls[1].sql, /CREATE TABLE IF NOT EXISTS `codetalk-rooms`/);
  assert.match(calls[2].sql, /CREATE TABLE IF NOT EXISTS `codetalk-messages`/);
  assert.match(calls[3].sql, /INSERT IGNORE INTO `codetalk-rooms`/);
  assert.deepEqual(calls[3].params, ['general', 'general', 'public', '全员公共大厅']);
});
