const jwt = require('jsonwebtoken');
const { queryOne, execute } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'nova_network_dev_secret_key_2026';

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

async function getBanStatus(user) {
  if (!user || !user.ban_type) return null;
  if (user.ban_type === 'kick') {
    return {
      ban_type: 'kick',
      ban_reason: user.ban_reason || 'Removed from session by staff.',
      banned_until: null
    };
  }
  if (user.banned_until) {
    const untilMs = new Date(user.banned_until).getTime();
    if (!Number.isNaN(untilMs) && untilMs <= Date.now()) {
      await execute(
        'UPDATE users SET ban_type = NULL, ban_reason = NULL, banned_until = NULL WHERE id = ?',
        [user.id]
      );
      return null;
    }
  }
  return {
    ban_type: user.ban_type,
    ban_reason: user.ban_reason || 'Violation of NOVA NETWORK Terms.',
    banned_until: user.banned_until || null
  };
}

async function getUserFromRequest(req) {
  let token = req.cookies?.nova_token;
  if (!token && req.headers?.authorization) {
    const authHeader = String(req.headers.authorization);
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    }
  }
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await queryOne('SELECT * FROM users WHERE id = ?', [decoded.id]);
    if (!user) return null;

    const nowMs = Date.now();
    const lastMs = user.last_seen_at ? new Date(user.last_seen_at).getTime() : 0;
    if (!lastMs || nowMs - lastMs > 60 * 1000) {
      await execute('UPDATE users SET last_seen_at = ? WHERE id = ?', [new Date(nowMs).toISOString(), user.id]);
    }

    const _ban = await getBanStatus(user);
    return {
      ...user,
      guilds: JSON.parse(user.guilds_json || '[]'),
      _ban
    };
  } catch {
    return null;
  }
}

async function optionalAuth(req, res, next) {
  req.user = await getUserFromRequest(req);
  next();
}

async function requireAuth(req, res, next) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required. Please log in with Discord.' });
  }
  if (user._ban) {
    return res.status(403).json({
      error: user._ban.ban_type === 'timeout' ? 'You are currently timed out.' : 'You are banned.',
      banned: true,
      ban: user._ban
    });
  }
  req.user = user;
  next();
}

async function requireAdmin(req, res, next) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (user._ban) {
    return res.status(403).json({ error: 'Account restricted.', banned: true, ban: user._ban });
  }
  if (!['admin', 'owner'].includes(user.role)) {
    return res.status(403).json({ error: 'Admin or Owner privileges required.' });
  }
  req.user = user;
  next();
}

module.exports = {
  signToken,
  getBanStatus,
  optionalAuth,
  requireAuth,
  requireAdmin
};
