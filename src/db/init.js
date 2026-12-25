'use strict';

async function initDatabase(pool) {
  await pool.query(`CREATE TABLE IF NOT EXISTS \`codetalk-users\` (
    \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`account\` VARCHAR(64) NOT NULL COMMENT '明文账号，全局唯一',
    \`password_hash\` VARCHAR(100) NOT NULL COMMENT '前端 SHA-256 哈希再经 bcryptjs 加密的结果',
    \`avatar_color\` VARCHAR(16) NOT NULL DEFAULT '#007a5a' COMMENT '用户头像背景色',
    \`role\` VARCHAR(16) NOT NULL DEFAULT 'MEMBER' COMMENT '工作区角色：OWNER / ADMIN / MEMBER',
    \`status\` VARCHAR(16) NOT NULL DEFAULT 'online' COMMENT '用户偏好状态：online / away / dnd',
    \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`last_login_at\` DATETIME NULL DEFAULT NULL,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uk_account\` (\`account\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  await pool.query(`CREATE TABLE IF NOT EXISTS \`codetalk-rooms\` (
    \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`slug\` VARCHAR(64) NOT NULL COMMENT '房间唯一标识，如 general',
    \`name\` VARCHAR(100) NOT NULL,
    \`type\` VARCHAR(16) NOT NULL DEFAULT 'public' COMMENT '房间类型：P1 仅允许 public；P2 扩展 private / dm / self',
    \`topic\` VARCHAR(255) NOT NULL DEFAULT '',
    \`created_by\` BIGINT UNSIGNED NULL DEFAULT NULL,
    \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uk_slug\` (\`slug\`),
    KEY \`idx_type\` (\`type\`),
    CONSTRAINT \`fk_room_creator\` FOREIGN KEY (\`created_by\`) REFERENCES \`codetalk-users\` (\`id\`) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  await pool.query(`CREATE TABLE IF NOT EXISTS \`codetalk-messages\` (
    \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`room_id\` BIGINT UNSIGNED NOT NULL,
    \`user_id\` BIGINT UNSIGNED NOT NULL,
    \`account\` VARCHAR(64) NOT NULL COMMENT '发送者明文账号冗余，减少列表查询联表',
    \`content\` TEXT NOT NULL COMMENT '消息正文（纯文本或 Markdown/代码块）',
    \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    KEY \`idx_room_id\` (\`room_id\`, \`id\`),
    CONSTRAINT \`fk_msg_room\` FOREIGN KEY (\`room_id\`) REFERENCES \`codetalk-rooms\` (\`id\`) ON DELETE CASCADE,
    CONSTRAINT \`fk_msg_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`codetalk-users\` (\`id\`) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  await pool.query(
    'INSERT IGNORE INTO `codetalk-rooms` (`slug`, `name`, `type`, `topic`) VALUES (?, ?, ?, ?)',
    ['general', 'general', 'public', '全员公共大厅']
  );
}

module.exports = { initDatabase };
