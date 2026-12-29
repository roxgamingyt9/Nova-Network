const jwt = require('jsonwebtoken');
const { queryOne } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'nova_network_dev_secret_key_2026';

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function getUserFromRequest(req) {
  const token = req.cookies?.nova_token;
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = queryOne('SELECT * FROM users WHERE id = ?', [decoded.id]);
    if (!user) return null;
    return {
      ...user,
      guilds: JSON.parse(user.guilds_json || '[]')
    };
  } catch {
    return null;
  }
}

function optionalAuth(req, res, next) {
  req.user = getUserFromRequest(req);
  next();
}

function requireAuth(req, res, next) {
  const user = getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required. Please log in with Discord.' });
  }
  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  const user = getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (!['admin', 'owner'].includes(user.role)) {
    return res.status(403).json({ error: 'Admin or Owner privileges required.' });
  }
  req.user = user;
  next();
}

module.exports = {
  signToken,
  optionalAuth,
  requireAuth,
  requireAdmin
};
