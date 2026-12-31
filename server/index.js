require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');

const { initDb, queryAll, queryOne, execute, USE_POSTGRES } = require('./db');
const { seedDatabase } = require('./seed');
const { optionalAuth, requireAuth } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const listingsRoutes = require('./routes/listings');
const notificationsRoutes = require('./routes/notifications');
const adminRoutes = require('./routes/admin');

const PORT = process.env.PORT || 3000;

async function startServer() {
  await initDb();
  await seedDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));
  app.use(cookieParser());

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'NOVA NETWORK',
      database: USE_POSTGRES ? 'postgresql' : 'sqlite'
    });
  });

  app.get('/api/site/status', async (req, res) => {
    try {
      const rows = await queryAll('SELECT key, value FROM site_settings');
      const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
      res.json({
        announcement_text: map.announcement_text || '',
        announcement_type: map.announcement_type || 'promo',
        maintenance_mode: map.maintenance_mode === 'true',
        maintenance_message:
          map.maintenance_message ||
          'NOVA NETWORK is currently undergoing scheduled maintenance. Please check back shortly.'
      });
    } catch {
      res.json({
        announcement_text: '',
        announcement_type: 'promo',
        maintenance_mode: false,
        maintenance_message: ''
      });
    }
  });

  app.get('/api/users/:username', async (req, res) => {
    try {
      const target = await queryOne(
        'SELECT id, username, global_name, avatar, role, verified, created_at FROM users WHERE username = ?',
        [req.params.username]
      );
      if (!target) {
        return res.status(404).json({ error: 'Creator profile not found.' });
      }
      target.verified = target.role === 'owner' || Boolean(target.verified);
      const rows = await queryAll(
        `SELECT l.*, u.username AS owner_username, u.global_name AS owner_global_name, u.avatar AS owner_avatar,
                u.role AS owner_role, u.verified AS owner_verified
         FROM listings l
         LEFT JOIN users u ON l.owner_id = u.id
         WHERE l.owner_id = ? AND l.status = 'approved'
         ORDER BY l.votes_count DESC, l.created_at DESC`,
        [target.id]
      );
      const listings = rows.map((r) => ({
        ...r,
        tags: JSON.parse(r.tags_json || '[]'),
        featured: Boolean(r.featured),
        verified: Boolean(r.verified),
        owner_verified: r.owner_role === 'owner' || Boolean(r.owner_verified),
        rating_avg: Number(r.rating_avg || 0),
        rating_count: r.rating_count || 0
      }));
      const totalVotes = listings.reduce((acc, l) => acc + (l.votes_count || 0), 0);
      const totalViews = listings.reduce((acc, l) => acc + (l.views_count || 0), 0);
      res.json({
        profile: target,
        stats: { count: listings.length, totalVotes, totalViews },
        listings
      });
    } catch (err) {
      res.status(500).json({ error: 'Failed to load creator profile.' });
    }
  });

  app.post('/api/bug-reports', optionalAuth, async (req, res) => {
    try {
      const {
        title,
        page = 'General',
        severity = 'medium',
        description,
        screenshots = [],
        contact
      } = req.body || {};

      if (!title || String(title).trim().length < 3) {
        return res.status(400).json({ error: 'Please enter a short bug title.' });
      }
      if (!description || String(description).trim().length < 5) {
        return res.status(400).json({ error: 'Please describe the bug.' });
      }

      const cleanShots = (Array.isArray(screenshots) ? screenshots : [])
        .map((s) => String(s || '').trim())
        .filter((s) => /^https?:\/\/.+/i.test(s) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s))
        .slice(0, 5);

      const reporterName = req.user
        ? req.user.global_name || req.user.username
        : String(contact || 'Guest Visitor').trim() || 'Guest Visitor';

      const cleanSeverity = ['low', 'medium', 'high', 'critical'].includes(severity)
        ? severity
        : 'medium';
      const now = new Date().toISOString();

      await execute(
        `INSERT INTO bug_reports (user_id, reporter_name, title, page, severity, description, screenshots_json, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?)`,
        [
          req.user ? req.user.id : null,
          reporterName,
          String(title).trim().slice(0, 140),
          String(page).trim().slice(0, 60),
          cleanSeverity,
          String(description).trim().slice(0, 3000),
          JSON.stringify(cleanShots),
          now
        ]
      );

      res.status(201).json({ ok: true });
    } catch (err) {
      console.error('Bug report error:', err);
      res.status(500).json({ error: 'Failed to submit bug report.' });
    }
  });

  app.get('/api/dev-announcements', optionalAuth, async (req, res) => {
    try {
      const rows = await queryAll(
        `SELECT d.*, u.username, u.global_name, u.avatar, u.role, u.verified
         FROM dev_announcements d
         JOIN users u ON d.user_id = u.id
         ORDER BY d.created_at DESC
         LIMIT 100`
      );
      const allReactions = await queryAll(
        'SELECT announcement_id, user_id, emoji FROM dev_announcement_reactions'
      );
      const messages = rows.map((r) => {
        const counts = {};
        const userReactions = [];
        for (const rx of allReactions) {
          if (Number(rx.announcement_id) === Number(r.id)) {
            counts[rx.emoji] = (counts[rx.emoji] || 0) + 1;
            if (req.user && rx.user_id === req.user.id) {
              userReactions.push(rx.emoji);
            }
          }
        }
        return {
          ...r,
          verified: r.role === 'owner' || Boolean(r.verified),
          reactions: counts,
          userReactions
        };
      });
      res.json({ messages });
    } catch {
      res.status(500).json({ error: 'Failed to load dev announcements.' });
    }
  });

  app.post('/api/dev-announcements/:id/react', requireAuth, async (req, res) => {
    const emoji = String(req.body?.emoji || '').trim();
    if (!emoji || emoji.length > 16) {
      return res.status(400).json({ error: 'Invalid reaction emoji.' });
    }
    const post = await queryOne('SELECT id FROM dev_announcements WHERE id = ?', [req.params.id]);
    if (!post) {
      return res.status(404).json({ error: 'Announcement not found.' });
    }
    const existing = await queryOne(
      'SELECT id FROM dev_announcement_reactions WHERE announcement_id = ? AND user_id = ? AND emoji = ?',
      [post.id, req.user.id, emoji]
    );
    if (existing) {
      await execute('DELETE FROM dev_announcement_reactions WHERE id = ?', [existing.id]);
      return res.json({ ok: true, reacted: false });
    }
    await execute(
      'INSERT INTO dev_announcement_reactions (announcement_id, user_id, emoji, created_at) VALUES (?, ?, ?, ?)',
      [post.id, req.user.id, emoji, new Date().toISOString()]
    );
    res.json({ ok: true, reacted: true });
  });

  app.post('/api/dev-announcements', requireAuth, async (req, res) => {
    if (!['owner', 'admin', 'moderator', 'web_developer'].includes(req.user.role)) {
      return res.status(403).json({
        error: 'Only Owners, Admins, and Moderators can post in Dev Announcements.'
      });
    }
    const { message, tag = 'Update' } = req.body || {};
    if (!message || String(message).trim().length < 2) {
      return res.status(400).json({ error: 'Please write a message.' });
    }
    const cleanTag = ['Update', 'Patch', 'Notice', 'Chat'].includes(tag) ? tag : 'Update';
    const now = new Date().toISOString();
    await execute(
      'INSERT INTO dev_announcements (user_id, tag, message, created_at) VALUES (?, ?, ?, ?)',
      [req.user.id, cleanTag, String(message).trim().slice(0, 2000), now]
    );
    res.status(201).json({ ok: true });
  });

  app.delete('/api/dev-announcements/:id', requireAuth, async (req, res) => {
    const row = await queryOne('SELECT * FROM dev_announcements WHERE id = ?', [req.params.id]);
    if (!row) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    if (row.user_id !== req.user.id && req.user.role !== 'owner') {
      return res.status(403).json({ error: 'Not authorized to delete this message.' });
    }
    await execute('DELETE FROM dev_announcements WHERE id = ?', [row.id]);
    res.json({ ok: true });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/listings', listingsRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/api/admin', adminRoutes);

  app.use((err, req, res, next) => {
    console.error('Unhandled server error:', err);
    if (res.headersSent) return next(err);
    res.status(500).json({ error: err?.message || 'Internal server error.' });
  });

  // Serve built frontend in production or single-port mode
  const distPath = path.join(__dirname, '..', 'client', 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API endpoint not found.' });
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`NOVA NETWORK server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
