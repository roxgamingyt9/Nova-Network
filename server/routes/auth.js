const express = require('express');
const { queryOne, execute } = require('../db');
const { signToken, getBanStatus, requireAuth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

function isDiscordConfigured() {
  return Boolean(process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET);
}

function getCookieOptions(req) {
  const isHttps = Boolean(
    req && (req.secure || String(req.headers['x-forwarded-proto'] || '').includes('https'))
  );
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps || process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 5 * 365 * 24 * 60 * 60 * 1000
  };
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    global_name: user.global_name,
    avatar: user.avatar,
    email: user.email,
    role: user.role,
    verified: user.role === 'owner' || Boolean(user.verified),
    guilds: typeof user.guilds_json === 'string' ? JSON.parse(user.guilds_json || '[]') : (user.guilds || []),
    created_at: user.created_at
  };
}

router.get('/config', (req, res) => {
  res.json({
    discordEnabled: isDiscordConfigured()
  });
});

router.get('/me', optionalAuth, async (req, res) => {
  if (!req.user) {
    return res.json({ user: null, unreadNotifications: 0, banned: false, ban: null });
  }
  if (req.user._ban) {
    if (req.user._ban.ban_type === 'kick') {
      await execute(
        'UPDATE users SET ban_type = NULL, ban_reason = NULL, banned_until = NULL WHERE id = ?',
        [req.user.id]
      );
      res.clearCookie('nova_token', getCookieOptions(req));
      return res.json({
        user: null,
        unreadNotifications: 0,
        kicked: true,
        kickReason: req.user._ban.ban_reason
      });
    }
    return res.json({
      user: null,
      unreadNotifications: 0,
      banned: true,
      ban: req.user._ban
    });
  }
  const unreadRow = await queryOne(
    'SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0',
    [req.user.id]
  );
  res.json({
    user: sanitizeUser(req.user),
    unreadNotifications: unreadRow ? Number(unreadRow.count) : 0,
    banned: false,
    ban: null
  });
});

router.get('/discord', (req, res) => {
  if (!isDiscordConfigured()) {
    return res.status(400).json({
      error: 'Discord OAuth2 is not configured in .env. Use Demo Login or configure DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET.'
    });
  }

  const clientId = String(process.env.DISCORD_CLIENT_ID || '').trim();
  const redirectUri = String(
    process.env.DISCORD_REDIRECT_URI || 'http://localhost:3000/api/auth/discord/callback'
  ).trim();

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'token',
    scope: 'identify guilds'
  });

  res.redirect(`https://discord.com/api/oauth2/authorize?${params.toString()}`);
});

async function completeDiscordLogin(accessToken, req, res) {
  const [profileRes, guildsRes] = await Promise.all([
    fetch('https://discord.com/api/users/@me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': 'NovaNetwork (https://nova-network-vd0k.onrender.com, 1.0)'
      }
    }),
    fetch('https://discord.com/api/users/@me/guilds', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': 'NovaNetwork (https://nova-network-vd0k.onrender.com, 1.0)'
      }
    })
  ]);

  if (!profileRes.ok) {
    const status = profileRes.status;
    throw new Error(status === 429 ? 'discord_rate_limited_429' : `profile_fetch_failed_${status}`);
  }

  const profile = await profileRes.json();
  const rawGuilds = guildsRes.ok ? await guildsRes.json() : [];

  const eligibleGuilds = Array.isArray(rawGuilds)
    ? rawGuilds
        .filter((g) => {
          if (g.owner) return true;
          try {
            const perms = BigInt(g.permissions || '0');
            return (perms & 0x8n) === 0x8n || (perms & 0x20n) === 0x20n;
          } catch {
            return false;
          }
        })
        .map((g) => ({
          id: g.id,
          name: g.name,
          icon: g.icon
            ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=128`
            : null,
          owner: Boolean(g.owner),
          permissions: String(g.permissions || '0')
        }))
    : [];

  const avatarUrl = profile.avatar
    ? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png?size=256`
    : `https://cdn.discordapp.com/embed/avatars/${Number(profile.id) % 5}.png`;

  const adminIds = (process.env.ADMIN_DISCORD_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const ownerUsernames = [
    'rox_gamingyt._89676',
    'daring_lynx_05522',
    ...(process.env.OWNER_DISCORD_USERNAMES || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  ];

  const existing = await queryOne('SELECT * FROM users WHERE id = ?', [profile.id]);
  const lowerUsername = String(profile.username || '').toLowerCase();
  const isPrimaryOwner = lowerUsername === 'rox_gamingyt._89676';
  const isInitialOwner = ownerUsernames.includes(lowerUsername);
  const role = isPrimaryOwner
    ? 'owner'
    : !existing && isInitialOwner
    ? 'owner'
    : adminIds.includes(profile.id)
    ? 'admin'
    : existing?.role || 'user';

  const now = new Date().toISOString();

  if (existing) {
    await execute(
      `UPDATE users SET username = ?, global_name = ?, avatar = ?, role = ?, guilds_json = ?, updated_at = ? WHERE id = ?`,
      [
        profile.username,
        profile.global_name || profile.username,
        avatarUrl,
        role,
        JSON.stringify(eligibleGuilds),
        now,
        profile.id
      ]
    );
  } else {
    await execute(
      `INSERT INTO users (id, username, global_name, avatar, email, role, guilds_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        profile.id,
        profile.username,
        profile.global_name || profile.username,
        avatarUrl,
        profile.email || null,
        role,
        JSON.stringify(eligibleGuilds),
        now,
        now
      ]
    );
  }

  const updatedUser = await queryOne('SELECT * FROM users WHERE id = ?', [profile.id]);
  const token = signToken(updatedUser);
  res.cookie('nova_token', token, getCookieOptions(req));
  return token;
}

router.post('/discord/complete', async (req, res) => {
  const { access_token } = req.body || {};
  if (!access_token) {
    return res.status(400).json({ error: 'Missing Discord access token.' });
  }
  try {
    const token = await completeDiscordLogin(String(access_token), req, res);
    res.json({ ok: true, token });
  } catch (err) {
    console.error('Discord complete error:', err);
    res.status(400).json({ error: err.message || 'discord_login_failed' });
  }
});

router.get('/discord/callback', async (req, res) => {
  const { code, error } = req.query;
  const frontendUrl = String(process.env.FRONTEND_URL || '/').trim();
  const baseFrontend = frontendUrl.endsWith('/') ? frontendUrl.slice(0, -1) : frontendUrl;

  if (error) {
    return res.redirect(`${baseFrontend}/?auth_error=${encodeURIComponent(String(error))}`);
  }

  if (!code) {
    return res.send(`<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Completing Discord Login...</title></head>
<body style="background:#07040F;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
  <p>Signing you in with Discord...</p>
  <script>
    (async function () {
      try {
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const accessToken = hash.get('access_token');
        const err = hash.get('error');
        if (err) {
          window.location.replace('${baseFrontend}/?auth_error=' + encodeURIComponent(err));
          return;
        }
        if (!accessToken) {
          window.location.replace('${baseFrontend}/?auth_error=missing_access_token');
          return;
        }
        const r = await fetch('/api/auth/discord/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ access_token: accessToken })
        });
        const data = await r.json().catch(() => ({}));
        if (!r.ok || !data.token) {
          window.location.replace('${baseFrontend}/?auth_error=' + encodeURIComponent(data.error || 'login_failed'));
          return;
        }
        localStorage.setItem('nova_auth_token', data.token);
        sessionStorage.setItem('nova_human_verified', '1');
        window.location.replace('${baseFrontend}/dashboard');
      } catch (e) {
        window.location.replace('${baseFrontend}/?auth_error=callback_exception');
      }
    })();
  </script>
</body>
</html>`);
  }

  if (!isDiscordConfigured()) {
    return res.redirect(`${baseFrontend}/?auth_error=missing_config`);
  }

  try {
    const clientId = String(process.env.DISCORD_CLIENT_ID || '').trim();
    const clientSecret = String(process.env.DISCORD_CLIENT_SECRET || '').trim();
    const redirectUri = String(
      process.env.DISCORD_REDIRECT_URI || 'http://localhost:3000/api/auth/discord/callback'
    ).trim();

    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'NovaNetwork (https://nova-network-vd0k.onrender.com, 1.0)'
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        code: String(code),
        redirect_uri: redirectUri
      })
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text().catch(() => '');
      console.error('Discord token exchange failed:', tokenRes.status, errText);
      if (tokenRes.status === 429) {
        return res.redirect(`${baseFrontend}/?auth_error=discord_rate_limited_429_try_again_shortly`);
      }
      let errCode = `token_exchange_failed_${tokenRes.status}`;
      try {
        const parsed = JSON.parse(errText);
        if (parsed.error) errCode = `${parsed.error}${parsed.error_description ? `: ${parsed.error_description}` : ''}`;
      } catch {
        // keep default
      }
      return res.redirect(`${baseFrontend}/?auth_error=${encodeURIComponent(errCode)}`);
    }

    const tokenData = await tokenRes.json();
    const token = await completeDiscordLogin(tokenData.access_token, req, res);
    res.redirect(`${baseFrontend}/dashboard#auth_token=${encodeURIComponent(token)}`);
  } catch (err) {
    console.error('Discord OAuth error:', err);
    res.redirect(`${baseFrontend}/?auth_error=${encodeURIComponent(err.message || 'oauth_exception')}`);
  }
});

// Demo / Sandbox & Key-Protected Admin/Owner Login
router.post('/demo', async (req, res) => {
  const { role = 'user', accessKey = '' } = req.body || {};

  const ADMIN_ACCESS_KEY = process.env.ADMIN_ACCESS_KEY || 'rip_roxrip_vini08';
  const OWNER_ACCESS_KEY = process.env.OWNER_ACCESS_KEY || 'novamadebyroxandvini82';

  if (role === 'admin') {
    if (String(accessKey).trim() !== ADMIN_ACCESS_KEY) {
      return res.status(403).json({ error: 'Invalid Admin access key.' });
    }
  } else if (role === 'owner') {
    if (String(accessKey).trim() !== OWNER_ACCESS_KEY) {
      return res.status(403).json({ error: 'Invalid Owner access key.' });
    }
  } else if (role !== 'user') {
    return res.status(400).json({ error: 'Invalid role.' });
  }

  let user;
  if (role === 'owner' || role === 'admin') {
    const staffId = role === 'owner' ? '100000000000000000' : '100000000000000001';
    const staffUsername = role === 'owner' ? 'nova_owner' : 'nova_admin';
    const staffName = role === 'owner' ? 'NOVA Owner' : 'NOVA Admin';
    user = await queryOne('SELECT * FROM users WHERE id = ?', [staffId]);
    if (!user) {
      const now = new Date().toISOString();
      await execute(
        `INSERT INTO users (id, username, global_name, avatar, email, role, guilds_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          staffId,
          staffUsername,
          staffName,
          role === 'owner'
            ? 'https://cdn.discordapp.com/embed/avatars/4.png'
            : 'https://cdn.discordapp.com/embed/avatars/1.png',
          null,
          role,
          '[]',
          now,
          now
        ]
      );
      user = await queryOne('SELECT * FROM users WHERE id = ?', [staffId]);
    }
  } else {
    return res.status(403).json({ error: 'Please sign in with your Discord account.' });
  }

  if (!user) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  const ban = await getBanStatus(user);
  if (ban && ban.ban_type !== 'kick') {
    const token = signToken(user);
    res.cookie('nova_token', token, getCookieOptions(req));
    return res.json({ user: null, unreadNotifications: 0, banned: true, ban });
  }

  if (ban && ban.ban_type === 'kick') {
    await execute(
      'UPDATE users SET ban_type = NULL, ban_reason = NULL, banned_until = NULL WHERE id = ?',
      [user.id]
    );
  }

  const token = signToken(user);
  res.cookie('nova_token', token, getCookieOptions(req));

  const unreadRow = await queryOne(
    'SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0',
    [user.id]
  );

  res.json({
    user: sanitizeUser(user),
    token,
    unreadNotifications: unreadRow ? Number(unreadRow.count) : 0
  });
});

router.post('/logout', async (req, res) => {
  const token = req.cookies?.nova_token;
  if (token) {
    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.decode(token);
      if (decoded?.id) {
        await execute('UPDATE users SET last_seen_at = NULL WHERE id = ?', [decoded.id]);
      }
    } catch {
      // ignore
    }
  }
  res.clearCookie('nova_token', getCookieOptions(req));
  res.json({ ok: true });
});

router.post('/heartbeat', requireAuth, async (req, res) => {
  await execute('UPDATE users SET last_seen_at = ? WHERE id = ?', [
    new Date().toISOString(),
    req.user.id
  ]);
  res.json({ ok: true });
});

router.post('/offline', async (req, res) => {
  try {
    let token = req.cookies?.nova_token || req.query?.token;
    if (!token && req.headers?.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.slice(7).trim();
    }
    if (token) {
      const jwt = require('jsonwebtoken');
      const JWT_SECRET = process.env.JWT_SECRET || 'nova_network_dev_secret_key_2026';
      const decoded = jwt.verify(String(token), JWT_SECRET);
      if (decoded?.id) {
        await execute('UPDATE users SET last_seen_at = NULL WHERE id = ?', [decoded.id]);
      }
    }
  } catch {
    // ignore invalid/expired token on beacon
  }
  res.json({ ok: true });
});

router.get('/guilds', requireAuth, (req, res) => {
  res.json({ guilds: req.user.guilds || [] });
});

module.exports = router;
