require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');

const { initDb, queryAll, USE_POSTGRES } = require('./db');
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

  app.use('/api/auth', authRoutes);
  app.use('/api/listings', listingsRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/api/admin', adminRoutes);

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
