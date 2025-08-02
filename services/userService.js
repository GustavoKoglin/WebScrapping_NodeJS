const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { logger } = require('../utils/logger');

class UserService {
  constructor() {
    this.usersFile = path.join(__dirname, '../data/users.json');
    this.initialized = false;
  }

  async ensureDataDirectory() {
    if (this.initialized) {
      return;
    }

    const dataDir = path.dirname(this.usersFile);
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }
    
    this.initialized = true;
  }

  async loadUsers() {
    await this.ensureDataDirectory();
    try {
      const data = await fs.readFile(this.usersFile, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      if (error.code === 'ENOENT') {
        return {};
      }
      throw error;
    }
  }

  async saveUsers(users) {
    await this.ensureDataDirectory();
    await fs.writeFile(this.usersFile, JSON.stringify(users, null, 2));
  }

  async hashPassword(password) {
    return bcrypt.hash(password, 10);
  }

  async verifyPassword(password, hash) {
    return bcrypt.compare(password, hash);
  }

  generateRandomPassword(length = 12) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  async createUser(username, password, plan = 'basic') {
    const users = await this.loadUsers();

    if (users[username]) {
      throw new Error('User already exists');
    }

    const hashedPassword = await this.hashPassword(password);

    users[username] = {
      password: hashedPassword,
      plan,
      created_at: new Date().toISOString(),
      requests_count: 0,
      last_request: null
    };

    await this.saveUsers(users);
    logger.info(`User created: ${username}`);
  }

  async createUsersBulk(count, prefix = 'user', plan = 'basic') {
    if (count > 1000) {
      throw new Error('Maximum 1000 users per batch');
    }

    const users = await this.loadUsers();
    const createdUsers = [];

    for (let i = 1; i <= count; i++) {
      const username = `${prefix}${i.toString().padStart(4, '0')}`;
      
      if (users[username]) {
        continue; // Skip if user already exists
      }

      const password = this.generateRandomPassword();
      const hashedPassword = await this.hashPassword(password);

      users[username] = {
        password: hashedPassword,
        plan,
        created_at: new Date().toISOString(),
        requests_count: 0,
        last_request: null
      };

      createdUsers.push({
        username,
        password,
        plan
      });
    }

    await this.saveUsers(users);
    logger.info(`Bulk created ${createdUsers.length} users with prefix: ${prefix}`);
    
    return createdUsers;
  }

  async getAllUsers() {
    const users = await this.loadUsers();
    return Object.keys(users).map(username => {
      const user = { ...users[username] };
      delete user.password;
      return { username, ...user };
    });
  }

  async getUser(username) {
    const users = await this.loadUsers();
    const user = users[username];
    
    if (!user) {
      return null;
    }

    const userInfo = { ...user };
    delete userInfo.password;
    return { username, ...userInfo };
  }

  async deleteUser(username) {
    const users = await this.loadUsers();
    
    if (!users[username]) {
      return false;
    }

    delete users[username];
    await this.saveUsers(users);
    logger.info(`User deleted: ${username}`);
    
    return true;
  }

  async validateUser(username, password) {
    const users = await this.loadUsers();
    const user = users[username];

    if (!user) {
      return false;
    }

    return this.verifyPassword(password, user.password);
  }

  async updateUserStats(username) {
    const users = await this.loadUsers();
    const user = users[username];

    if (!user) {
      return;
    }

    user.requests_count += 1;
    user.last_request = new Date().toISOString();

    await this.saveUsers(users);
  }

  async getUserStats(username) {
    const users = await this.loadUsers();
    const user = users[username];

    if (!user) {
      return null;
    }

    return {
      username,
      plan: user.plan,
      requests_count: user.requests_count,
      last_request: user.last_request,
      created_at: user.created_at
    };
  }

  async updateUserPlan(username, newPlan) {
    const users = await this.loadUsers();
    const user = users[username];

    if (!user) {
      throw new Error('User not found');
    }

    user.plan = newPlan;
    await this.saveUsers(users);
    logger.info(`User plan updated: ${username} -> ${newPlan}`);
  }

  async resetUserPassword(username) {
    const users = await this.loadUsers();
    const user = users[username];

    if (!user) {
      throw new Error('User not found');
    }

    const newPassword = this.generateRandomPassword();
    user.password = await this.hashPassword(newPassword);

    await this.saveUsers(users);
    logger.info(`Password reset for user: ${username}`);

    return newPassword;
  }

  async exportUsers() {
    const users = await this.getAllUsers();
    return users.map(user => ({
      username: user.username,
      plan: user.plan,
      created_at: user.created_at,
      requests_count: user.requests_count,
      last_request: user.last_request
    }));
  }
}

module.exports = new UserService();
