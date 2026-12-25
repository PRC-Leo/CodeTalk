'use strict';

require('dotenv').config({ override: true, path: require('node:path').join(__dirname, '.env'), quiet: true });

const fs = require('node:fs');
const path = require('node:path');
const https = require('node:https');
const tls = require('node:tls');

const { loadConfig } = require('./src/config');
const { createPool } = require('./src/db/pool');
const { initDatabase } = require('./src/db/init');
const { createUserRepository } = require('./src/repositories/userRepository');
const { createRoomRepository } = require('./src/repositories/roomRepository');
const { createMessageRepository } = require('./src/repositories/messageRepository');
const { createAuthService } = require('./src/services/authService');
const { createRoomService } = require('./src/services/roomService');
const { createMessageService } = require('./src/services/messageService');
const { createTicketStore } = require('./src/realtime/ticketStore');
const { createSseHub } = require('./src/realtime/sseHub');
const { createApp } = require('./src/app');
const { redactSensitive } = require('./src/utils/response');

function readTlsCredentials(config, rootDir = __dirname) {
  const certPath = path.resolve(rootDir, config.https.certPath);
  const keyPath = path.resolve(rootDir, config.https.keyPath);
  let cert;
  let key;

  try {
    cert = fs.readFileSync(certPath, 'utf8');
    key = fs.readFileSync(keyPath, 'utf8');
  } catch {
    throw new Error('HTTPS 证书文件缺失或无法读取，请替换 certs/cert.pem 与 certs/key.pem。');
  }

  const certificatePem = /-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/.test(cert);
  const privateKeyPem = /-----BEGIN ([A-Z0-9 ]*PRIVATE KEY)-----[\s\S]+?-----END \1-----/.test(key);
  if (/PLACEHOLDER/i.test(cert) || /PLACEHOLDER/i.test(key) || !certificatePem || !privateKeyPem) {
    throw new Error('HTTPS 证书或私钥不是有效 PEM 文件，请替换 certs/cert.pem 与 certs/key.pem。');
  }

  try {
    tls.createSecureContext({ cert, key });
  } catch {
    throw new Error('HTTPS 证书或私钥无效或不匹配，请替换 certs/cert.pem 与 certs/key.pem。');
  }

  return { cert, key };
}

async function startServer({ rootDir = __dirname } = {}) {
  const config = loadConfig({ configPath: path.join(rootDir, 'config.json') });
  const credentials = readTlsCredentials(config, rootDir);
  const pool = createPool(config);
  const sseHub = createSseHub();
  const ticketStore = createTicketStore();
  let server;

  try {
    try {
      await pool.query('SELECT 1');
      await initDatabase(pool);
    } catch (error) {
      throw new Error('MariaDB 连接或初始化失败，请检查数据库服务、数据库名称与凭证。');
    }

    const userRepository = createUserRepository(pool);
    const roomRepository = createRoomRepository(pool);
    const messageRepository = createMessageRepository(pool);
    const services = {
      auth: createAuthService({ userRepository, config, sseHub }),
      rooms: createRoomService({ roomRepository, sseHub }),
      messages: createMessageService({ roomRepository, messageRepository, sseHub })
    };
    const app = createApp({
      config,
      services,
      sseHub,
      ticketStore,
      healthCheck: () => pool.query('SELECT 1')
    });

    sseHub.start();
    ticketStore.startCleanup();
    server = https.createServer(credentials, app);
    try {
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(config.server.port, config.server.host, resolve);
      });
    } catch (error) {
      throw new Error('HTTPS 监听失败，请检查端口与主机配置。');
    }
    process.stdout.write(`CodeTalk 已启动：https://${config.server.host}:${config.server.port}\n`);
  } catch (error) {
    sseHub.stop();
    sseHub.closeAll();
    ticketStore.stopCleanup();
    await pool.end().catch(() => {});
    throw error;
  }

  let shuttingDown = false;
  const shutdown = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    const forceExit = setTimeout(() => process.exit(1), 5000);
    forceExit.unref();
    const serverClosed = new Promise((resolve) => server.close(resolve));
    sseHub.stop();
    ticketStore.stopCleanup();
    sseHub.closeAll();
    try {
      await serverClosed;
      await pool.end();
      clearTimeout(forceExit);
      process.exit(0);
    } catch (error) {
      process.stderr.write(`${redactSensitive(error)}\n`);
      process.exit(1);
    }
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  return { server, pool, sseHub, ticketStore, shutdown };
}

if (require.main === module) {
  startServer().catch((error) => {
    process.stderr.write(`CodeTalk 启动失败：${redactSensitive(error.message || error)}\n`);
    process.exit(1);
  });
}

module.exports = { startServer, readTlsCredentials };
