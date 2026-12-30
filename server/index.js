require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');

const { initDb, queryAll, queryOne, USE_POSTGRES } = require('./db');
const { seedDatabase } = require('./seed');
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
  app.use(express.json({ limit: '2mb' }));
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
