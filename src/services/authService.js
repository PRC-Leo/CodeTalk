'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const { AppError } = require('../utils/errors');

const AVATAR_COLORS = ['#007a5a', '#6b4fbb', '#b54708', '#1668a8', '#a61b1b', '#5d6b21'];

function publicUser(user) {
  if (!user) return null;
  return {
    id: Number(user.id),
    account: user.account,
    avatarColor: user.avatarColor ?? user.avatar_color,
    role: user.role,
    status: user.status
  };
}

function createAuthService({ userRepository, config, sseHub }) {
  function issueToken(user) {
    return jwt.sign(
      { userId: Number(user.id), account: user.account },
      config.credentials.jwtSecret,
      { algorithm: 'HS256', expiresIn: config.jwt.expiresIn }
    );
  }

  return {
    async register({ account, passwordHash }) {
      const password = await bcrypt.hash(passwordHash, 10);
      const avatarColor = AVATAR_COLORS[crypto.randomInt(AVATAR_COLORS.length)];
      let user;
      try {
        user = await userRepository.create({ account, passwordHash: password, avatarColor });
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY' || error.code === 'ACCOUNT_EXISTS') throw new AppError('ACCOUNT_EXISTS');
        throw error;
      }
      return { token: issueToken(user), user: publicUser(user) };
    },
    async login({ account, passwordHash }) {
      const user = await userRepository.findByAccount(account);
      if (!user || !await bcrypt.compare(passwordHash, user.password_hash ?? user.passwordHash)) {
        throw new AppError('INVALID_CREDENTIALS');
      }
      await userRepository.updateLastLogin(user.id);
      return { token: issueToken(user), user: publicUser(user) };
    },
    async getMe(userId) {
      const user = await userRepository.findById(userId);
      if (!user) throw new AppError('UNAUTHORIZED');
      return publicUser(user);
    },
    async updateStatus(userId, status) {
      const user = await userRepository.updateStatus(userId, status);
      if (!user) throw new AppError('UNAUTHORIZED');
      const result = publicUser(user);
      sseHub.updateUserSnapshot(result);
      return result;
    }
  };
}

module.exports = { createAuthService, publicUser };
