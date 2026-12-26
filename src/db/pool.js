'use strict';

const mariadb = require('mariadb');

function createPool(config) {
  return mariadb.createPool({
    host: config.database.host,
    port: config.database.port,
    database: config.database.database,
    connectionLimit: config.database.connectionLimit,
    user: config.credentials.user,
    password: config.credentials.password,
    charset: 'utf8mb4'
  });
}

module.exports = { createPool };
