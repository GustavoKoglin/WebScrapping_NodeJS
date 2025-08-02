const userService = require('../services/userService');
const { logger } = require('../utils/logger');

const basicAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Basic ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const credentials = Buffer.from(authHeader.slice(6), 'base64').toString();
    const [username, password] = credentials.split(':');

    if (!username || !password) {
      return res.status(401).json({ error: 'Invalid credentials format' });
    }

    // Check admin credentials first
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    if (username === adminUsername && password === adminPassword) {
      req.user = { username, role: 'admin' };
      return next();
    }

    // Check regular user credentials
    const isValid = await userService.validateUser(username, password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    req.user = { username, role: 'user' };
    
    // Update user stats in background
    setImmediate(() => {
      userService.updateUserStats(username).catch(err => {
        logger.error(`Error updating user stats for ${username}:`, err);
      });
    });

    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
};

const adminAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Basic ')) {
    return res.status(401).json({ error: 'Admin authentication required' });
  }

  try {
    const credentials = Buffer.from(authHeader.slice(6), 'base64').toString();
    const [username, password] = credentials.split(':');

    if (!username || !password) {
      return res.status(401).json({ error: 'Invalid credentials format' });
    }

    // Check admin credentials
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    if (username !== adminUsername || password !== adminPassword) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    req.user = { username, role: 'admin' };
    next();
  } catch (error) {
    logger.error('Admin authentication error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
};

module.exports = {
  basicAuth,
  adminAuth
};
