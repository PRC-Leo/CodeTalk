'use strict';

require('dotenv').config({ override: true, quiet: true });

const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('dotenv');

function loadConfig({ env = process.env, configPath = path.resolve(__dirname, '../../config.json'), envPath } = {}) {
  dotenv.config({
    override: true,
    processEnv: env,
    path: envPath || path.join(path.dirname(configPath), '.env'),
    quiet: true
  });

  let config;
  try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (error) {
    throw new Error(`无法读取或解析配置文件 ${configPath}：${error.message}`);
  }

  const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const required = ['server', 'https', 'database', 'cors', 'jwt'];
  if (!isObject(config) || required.some((key) => !isObject(config[key]))) {
    throw new Error('配置文件缺少必需对象：server、https、database、cors、jwt。');
  }

  const { server, https, database, cors, jwt } = config;
  if (typeof server.host !== 'string' || !server.host.trim() ||
      !Number.isInteger(server.port) || server.port < 1 || server.port > 65535 ||
      typeof https.certPath !== 'string' || !https.certPath.trim() ||
      typeof https.keyPath !== 'string' || !https.keyPath.trim() ||
      typeof database.host !== 'string' || !database.host.trim() ||
      !Number.isInteger(database.port) || database.port < 1 || database.port > 65535 ||
      typeof database.database !== 'string' || !database.database.trim() ||
      !Number.isInteger(database.connectionLimit) || database.connectionLimit < 1 ||
      !(typeof cors.origin === 'string' || (Array.isArray(cors.origin) && cors.origin.every((origin) => typeof origin === 'string'))) ||
      !(typeof jwt.expiresIn === 'string' || (Number.isInteger(jwt.expiresIn) && jwt.expiresIn > 0))) {
    throw new Error('配置文件字段类型或取值无效，请检查 server、https、database、cors、jwt 配置。');
  }

  if (typeof env.DB_USER !== 'string' || !env.DB_USER.trim()) {
    throw new Error('缺少必需环境变量 DB_USER。');
  }
  if (typeof env.DB_PASSWORD !== 'string') {
    throw new Error('缺少必需环境变量 DB_PASSWORD（允许显式配置为空字符串）。');
  }
  if (typeof env.JWT_SECRET !== 'string' || !env.JWT_SECRET.trim()) {
    throw new Error('缺少必需环境变量 JWT_SECRET。');
  }

  return { ...config, credentials: { user: env.DB_USER, password: env.DB_PASSWORD, jwtSecret: env.JWT_SECRET } };
}

module.exports = { loadConfig };
