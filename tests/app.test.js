'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../src/app');
const { createSseHub } = require('../src/realtime/sseHub');
const { createTicketStore } = require('../src/realtime/ticketStore');
const { loadConfig } = require('../src/config');
const { redactSensitive } = require('../src/utils/response');
const { createAuthService } = require('../src/services/authService');
const { createRoomService } = require('../src/services/roomService');
const { createMessageService } = require('../src/services/messageService');
const { readTlsCredentials } = require('../server');

const secret = 'test-only-secret';
const fixedConfig = {
  server: { host: '127.0.0.1', port: 3443 },
  https: { certPath: './certs/cert.pem', keyPath: './certs/key.pem' },
  database: { host: '127.0.0.1', port: 3306, database: 'codetalk-data', connectionLimit: 10 },
  cors: { origin: '*' },
  jwt: { expiresIn: '1h' },
  credentials: { user: 'test', password: '', jwtSecret: secret }
};

function createMemoryServices(sseHub, config) {
  const users = new Map();
  const rooms = new Map([[1, {
    id: 1, slug: 'general', name: 'general', type: 'public', topic: '全员公共大厅', createdBy: null,
    createdAt: '2026-12-23T00:00:00.000Z'
  }]]);
  const messages = [];
  let userId = 0;
  let roomId = 1;
  let messageId = 0;

  const userRepository = {
    async create({ account, passwordHash, avatarColor }) {
      if ([...users.values()].some((user) => user.account === account)) {
        const duplicate = new Error('duplicate');
        duplicate.code = 'ER_DUP_ENTRY';
        throw duplicate;
      }
      const id = ++userId;
      const user = { id, account, avatar_color: avatarColor, password_hash: passwordHash, role: 'MEMBER', status: 'online' };
      users.set(id, user);
      return user;
    },
    async findByAccount(account) { return [...users.values()].find((user) => user.account === account) || null; },
    async findById(id) { return users.get(Number(id)) || null; },
    async updateLastLogin() {},
    async updateStatus(id, status) {
      const user = users.get(Number(id));
      if (!user) return null;
      user.status = status;
      return user;
    }
  };

  const roomRepository = {
    async listPublic() { return [...rooms.values()]; },
    async create(input) {
      if ([...rooms.values()].some((room) => room.slug === input.slug)) {
        const duplicate = new Error('duplicate');
        duplicate.code = 'ER_DUP_ENTRY';
        throw duplicate;
      }
      const room = { id: ++roomId, ...input, createdAt: new Date().toISOString() };
      rooms.set(room.id, room);
      return room;
    },
    async findBySlug(slug) {
      return [...rooms.values()].find((item) => item.slug === slug) || null;
    }
  };
  const messageRepository = {
    async list(query) {
      let result = messages.filter((message) => message.roomId === query.roomId);
      if (query.beforeId !== undefined) result = result.filter((message) => message.id < query.beforeId);
      if (query.afterId !== undefined) result = result.filter((message) => message.id > query.afterId);
      const hasMore = result.length > query.limit;
      if (query.beforeId !== undefined) result = result.slice(-query.limit);
      else result = result.slice(0, query.limit);
      return { messages: result, hasMore };
    },
    async create({ room, user, content }) {
      const message = {
        id: ++messageId, roomId: room.id, roomSlug: room.slug, userId: user.id,
        account: user.account, avatarColor: users.get(user.id).avatar_color,
        content, createdAt: new Date().toISOString()
      };
      messages.push(message);
      return message;
    }
  };
  return {
    services: {
      auth: createAuthService({ userRepository, config, sseHub }),
      rooms: createRoomService({ roomRepository, sseHub }),
      messages: createMessageService({ roomRepository, messageRepository, sseHub })
    },
    users
  };
}

function publicUser(user) {
  return { id: user.id, account: user.account, avatarColor: user.avatarColor, role: user.role, status: user.status };
}

async function withServer(options, callback) {
  const server = http.createServer(createApp(options));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    await callback(baseUrl);
  } finally {
    options.sseHub.closeAll();
    await new Promise((resolve) => server.close(resolve));
  }
}

async function request(baseUrl, route, { method = 'GET', token, body, headers = {} } = {}) {
  const response = await fetch(`${baseUrl}${route}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
  const text = await response.text();
  return { status: response.status, headers: response.headers, body: text ? JSON.parse(text) : null };
}

function createFixture(overrides = {}) {
  const sseHub = createSseHub({ heartbeatMs: 100000 });
  const ticketStore = createTicketStore();
  const config = { ...fixedConfig, ...overrides.config };
  const memory = createMemoryServices(sseHub, config);
  const appOptions = {
    config,
    services: memory.services,
    sseHub,
    ticketStore,
    healthCheck: async () => true,
    rateLimitOverrides: overrides.rateLimitOverrides
  };
  return { ...memory, sseHub, ticketStore, appOptions };
}

test('REST 认证、频道、消息、增量补偿与 typing 完整闭环', async () => {
  const fixture = createFixture();
  await withServer(fixture.appOptions, async (baseUrl) => {
    const hash = 'a'.repeat(64);
    const registered = await request(baseUrl, '/api/auth/register', { method: 'POST', body: { account: 'leo', passwordHash: hash } });
    assert.equal(registered.status, 201);
    assert.equal(registered.body.data.user.account, 'leo');
    const token = registered.body.data.token;
    const loggedIn = await request(baseUrl, '/api/auth/login', { method: 'POST', body: { account: 'leo', passwordHash: hash } });
    assert.equal(loggedIn.status, 200);
    assert.equal(loggedIn.body.data.user.id, registered.body.data.user.id);

    assert.equal((await request(baseUrl, '/api/auth/me', { token })).body.data.user.id, 1);
    const room = await request(baseUrl, '/api/rooms', { method: 'POST', token, body: { slug: ' Core-Dev ', name: ' Core Dev ', topic: ' topic ' } });
    assert.equal(room.status, 201);
    assert.equal(room.body.data.room.slug, 'core-dev');
    assert.equal((await request(baseUrl, '/api/rooms', { token })).body.data.rooms.length, 2);

    const sent = await request(baseUrl, '/api/rooms/general/messages', { method: 'POST', token, body: { content: 'hello\n```js\n1\n```' } });
    assert.equal(sent.status, 201);
    const page = await request(baseUrl, '/api/rooms/general/messages?limit=1', { token });
    assert.equal(page.body.data.messages[0].content, 'hello\n```js\n1\n```');
    assert.match(page.body.data.messages[0].avatarColor, /^#[0-9a-f]{6}$/);
    assert.equal((await request(baseUrl, '/api/rooms/general/typing', { method: 'POST', token, body: { typing: true } })).status, 200);
    assert.equal((await request(baseUrl, '/api/auth/status', { method: 'PATCH', token, body: { status: 'away' } })).body.data.user.status, 'away');
  });
});

test('校验错误、重复账号、错误凭证、非法 JSON、过大请求和 API 404 使用统一信封', async () => {
  const fixture = createFixture();
  await withServer(fixture.appOptions, async (baseUrl) => {
    const malformed = await request(baseUrl, '/api/auth/register', { method: 'POST', body: { account: 'x', passwordHash: 'no' } });
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.error.code, 'VALIDATION_ERROR');
    const hash = 'b'.repeat(64);
    const first = await request(baseUrl, '/api/auth/register', { method: 'POST', body: { account: 'leo', passwordHash: hash } });
    const duplicate = await request(baseUrl, '/api/auth/register', { method: 'POST', body: { account: 'leo', passwordHash: hash } });
    assert.equal(duplicate.body.error.code, 'ACCOUNT_EXISTS');
    const badLogin = await request(baseUrl, '/api/auth/login', { method: 'POST', body: { account: 'leo', passwordHash: 'c'.repeat(64) } });
    assert.equal(badLogin.body.error.code, 'INVALID_CREDENTIALS');
    assert.equal((await request(baseUrl, '/api/auth/me', { token: 'bad' })).body.error.code, 'UNAUTHORIZED');
    assert.equal((await request(baseUrl, '/api/auth/register', { method: 'POST', body: { account: 'sam', passwordHash: hash } })).status, 201);
    assert.equal((await request(baseUrl, '/api/rooms/general/messages?beforeId=1&afterId=2', { token: first.body.data.token })).body.error.code, 'VALIDATION_ERROR');
    assert.equal((await request(baseUrl, '/api/rooms/nope/messages', { token: first.body.data.token })).body.error.code, 'NOT_FOUND');
    assert.equal((await request(baseUrl, '/api/not-a-route')).body.error.code, 'NOT_FOUND');

    const invalidJson = await fetch(`${baseUrl}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    assert.equal(invalidJson.status, 400);
    assert.equal((await invalidJson.json()).error.code, 'VALIDATION_ERROR');
    const tooLarge = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ account: 'leo', passwordHash: hash, extra: 'x'.repeat(66 * 1024) })
    });
    assert.equal(tooLarge.status, 413);
    assert.equal((await tooLarge.json()).error.code, 'PAYLOAD_TOO_LARGE');
  });
});

test('认证限流返回 429 RATE_LIMITED JSON 信封', async () => {
  const fixture = createFixture({ rateLimitOverrides: { authLimiter: { windowMs: 60000, limit: 1 } } });
  await withServer(fixture.appOptions, async (baseUrl) => {
    const payload = { account: 'leo', passwordHash: 'd'.repeat(64) };
    await request(baseUrl, '/api/auth/register', { method: 'POST', body: payload });
    const limited = await request(baseUrl, '/api/auth/login', { method: 'POST', body: payload });
    assert.equal(limited.status, 429);
    assert.equal(limited.body.error.code, 'RATE_LIMITED');
  });
});

test('消息和 typing 限流按认证用户生效并返回统一信封', async () => {
  const fixture = createFixture({
    rateLimitOverrides: {
      messageLimiter: { windowMs: 60000, limit: 1 },
      typingLimiter: { windowMs: 60000, limit: 1 }
    }
  });
  await withServer(fixture.appOptions, async (baseUrl) => {
    const auth = await request(baseUrl, '/api/auth/register', {
      method: 'POST', body: { account: 'leo', passwordHash: 'f'.repeat(64) }
    });
    const token = auth.body.data.token;
    const send = () => request(baseUrl, '/api/rooms/general/messages', {
      method: 'POST', token, body: { content: 'hello' }
    });
    assert.equal((await send()).status, 201);
    const messageLimited = await send();
    assert.equal(messageLimited.status, 429);
    assert.equal(messageLimited.body.error.code, 'RATE_LIMITED');

    const typing = () => request(baseUrl, '/api/rooms/general/typing', {
      method: 'POST', token, body: { typing: true }
    });
    assert.equal((await typing()).status, 200);
    const typingLimited = await typing();
    assert.equal(typingLimited.status, 429);
    assert.equal(typingLimited.body.error.code, 'RATE_LIMITED');
  });
});

test('SSE 一次性票据鉴权、多标签页在线态和实时消息帧', async () => {
  const fixture = createFixture();
  const sessions = [];
  await withServer(fixture.appOptions, async (baseUrl) => {
    const registered = await request(baseUrl, '/api/auth/register', { method: 'POST', body: { account: 'leo', passwordHash: 'e'.repeat(64) } });
    const token = registered.body.data.token;
    const ticketResponse = await request(baseUrl, '/api/auth/sse-ticket', { method: 'POST', token });
    const ticket = ticketResponse.body.data.ticket;
    assert.match(ticket, /^[a-f0-9]{64}$/);

    async function connect(value) {
      const controller = new AbortController();
      const response = await fetch(`${baseUrl}/api/events?ticket=${value}`, { signal: controller.signal });
      assert.equal(response.status, 200);
      const reader = response.body.getReader();
      let text = '';
      while (!text.includes('event: connected')) {
        const { value, done } = await reader.read();
        assert.equal(done, false);
        text += new TextDecoder().decode(value);
      }
      assert.match(text, /retry: 3000/);
      const session = { controller, reader, text };
      sessions.push(session);
      return session;
    }

    const tabA = await connect(ticket);
    assert.equal((await request(baseUrl, `/api/events?ticket=${ticket}`)).body.error.code, 'UNAUTHORIZED');
    const ticket2 = (await request(baseUrl, '/api/auth/sse-ticket', { method: 'POST', token })).body.data.ticket;
    const tabB = await connect(ticket2);
    assert.equal(fixture.sseHub.connectionCount, 2);
    const message = await request(baseUrl, '/api/rooms/general/messages', { method: 'POST', token, body: { content: 'live' } });
    assert.equal(message.status, 201);
    const pushed = await Promise.race([
      (async () => {
        let chunk = '';
        while (!chunk.includes('event: message:new')) {
          const { value, done } = await tabA.reader.read();
          assert.equal(done, false);
          chunk += new TextDecoder().decode(value);
        }
        return chunk;
      })(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('SSE frame timeout')), 1000))
    ]);
    assert.match(pushed, /id: 1\nevent: message:new/);
    assert.match(pushed, /"content":"live"/);

    const status = await request(baseUrl, '/api/auth/status', { method: 'PATCH', token, body: { status: 'away' } });
    assert.equal(status.body.data.user.status, 'away');
    let presenceFrame = '';
    while (!presenceFrame.includes('event: presence:update')) {
      const { value, done } = await tabB.reader.read();
      assert.equal(done, false);
      presenceFrame += new TextDecoder().decode(value);
    }
    assert.match(presenceFrame, /"status":"away"/);

    tabA.controller.abort();
    await new Promise((resolve) => setTimeout(resolve, 25));
    assert.equal(fixture.sseHub.connectionCount, 1);
    assert.equal(fixture.sseHub.onlineUsers.length, 1);
    tabB.controller.abort();
    await new Promise((resolve) => setTimeout(resolve, 25));
    assert.equal(fixture.sseHub.connectionCount, 0);
    assert.equal(fixture.sseHub.onlineUsers.length, 0);
  });
});

test('ticketStore 过期和消费即删除', () => {
  let now = 0;
  const tickets = createTicketStore({ now: () => now, randomBytes: () => Buffer.alloc(32, 1) });
  const ticket = tickets.issue({ userId: 9, account: 'nine' });
  assert.equal(tickets.consume(ticket).userId, 9);
  assert.equal(tickets.consume(ticket), null);
  const expired = tickets.issue({ userId: 9, account: 'nine' });
  now = 30000;
  assert.equal(tickets.consume(expired), null);
});

test('sseHub 房间定向、排除用户和单用户五连接上限', () => {
  const hub = createSseHub({ randomUUID: (() => { let id = 0; return () => String(++id); })() });
  const clients = [];
  function response() {
    const emitter = new EventEmitter();
    emitter.frames = [];
    emitter.write = (frame) => { emitter.frames.push(frame); return true; };
    emitter.ended = false;
    emitter.end = () => { emitter.ended = true; emitter.emit('close'); };
    return emitter;
  }
  for (let i = 0; i < 6; i += 1) clients.push(response());
  for (const res of clients) hub.addClient({ id: 4, account: 'four', avatarColor: '#000', role: 'MEMBER', status: 'online' }, res);
  assert.equal(hub.connectionCount, 5);
  assert.ok(clients[0].frames.some((frame) => frame.includes('event: connected')));
  assert.equal(clients[0].ended, true);
  const user5 = response();
  hub.addClient({ id: 5, account: 'five', avatarColor: '#fff', role: 'MEMBER', status: 'online' }, user5);
  hub.broadcastToRoom({ type: 'public' }, 'typing:update', { typing: true }, { excludeUserId: 5 });
  assert.equal(user5.frames.filter((frame) => frame.includes('event: typing:update')).length, 0);
  hub.closeAll();
});

test('config 校验凭证存在语义、.env 覆盖与日志脱敏', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'codetalk-config-'));
  const configPath = path.join(directory, 'config.json');
  const envPath = path.join(directory, '.env');
  fs.writeFileSync(configPath, JSON.stringify({
    server: { host: '127.0.0.1', port: 3000 }, https: { certPath: './cert.pem', keyPath: './key.pem' },
    database: { host: 'localhost', port: 3306, database: 'codetalk-data', connectionLimit: 2 },
    cors: { origin: '*' }, jwt: { expiresIn: '1h' }
  }));
  fs.writeFileSync(envPath, 'DB_USER=from-file\nDB_PASSWORD=\nJWT_SECRET=from-file-secret\n');
  const env = { DB_USER: 'system', DB_PASSWORD: 'system-secret', JWT_SECRET: 'system-jwt' };
  const loaded = loadConfig({ env, configPath, envPath });
  assert.equal(loaded.credentials.user, 'from-file');
  assert.equal(loaded.credentials.password, '');
  assert.equal(loaded.credentials.jwtSecret, 'from-file-secret');
  assert.throws(() => loadConfig({ env: { DB_USER: 'user', JWT_SECRET: 'secret' }, configPath, envPath: path.join(directory, 'missing') }), /DB_PASSWORD/);
  const safe = redactSensitive({ password: 'p', passwordHash: 'h', DB_PASSWORD: 'd', JWT_SECRET: 'j', Authorization: 'Bearer token', url: '/api/events?ticket=abc' });
  assert.deepEqual(safe, {
    password: '[REDACTED]', passwordHash: '[REDACTED]', DB_PASSWORD: '[REDACTED]',
    JWT_SECRET: '[REDACTED]', Authorization: '[REDACTED]', url: '/api/events?ticket=[REDACTED]'
  });
  assert.equal(redactSensitive('Authorization: Bearer abc.def.ghi DB_PASSWORD="secret value" /api/events?ticket=raw'),
    'Authorization: [REDACTED] DB_PASSWORD=[REDACTED] /api/events?ticket=[REDACTED]');
  fs.rmSync(directory, { recursive: true, force: true });
});

test('健康检查报告数据库不可用，CSP 与通配 CORS 头正确', async () => {
  const fixture = createFixture();
  fixture.appOptions.healthCheck = async () => { throw new Error('db offline'); };
  await withServer(fixture.appOptions, async (baseUrl) => {
    const response = await request(baseUrl, '/api/health');
    assert.equal(response.status, 503);
    assert.equal(response.body.error.code, 'SERVICE_UNAVAILABLE');
    assert.match(response.headers.get('content-security-policy'), /script-src 'self'/);
    assert.equal(response.headers.get('access-control-allow-credentials'), null);
  });
});

test('TLS fail-fast 拒绝缺失、占位和无效 PEM 证书', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'codetalk-tls-'));
  const config = { https: { certPath: 'cert.pem', keyPath: 'key.pem' } };
  assert.throws(() => readTlsCredentials(config, directory), /证书文件缺失/);
  fs.writeFileSync(path.join(directory, 'cert.pem'), 'PLACEHOLDER CERT');
  fs.writeFileSync(path.join(directory, 'key.pem'), 'PLACEHOLDER KEY');
  assert.throws(() => readTlsCredentials(config, directory), /不是有效 PEM/);
  fs.writeFileSync(path.join(directory, 'cert.pem'), '-----BEGIN CERTIFICATE-----\nabc\n-----END CERTIFICATE-----');
  fs.writeFileSync(path.join(directory, 'key.pem'), '-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----');
  assert.throws(() => readTlsCredentials(config, directory), /无效或不匹配/);
  fs.rmSync(directory, { recursive: true, force: true });
});
