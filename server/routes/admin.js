const express = require('express');
const { queryAll, queryOne, execute } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAdmin);

router.get('/stats', (req, res) => {
  const users = queryOne('SELECT COUNT(*) AS count FROM users')?.count || 0;
  const total = queryOne('SELECT COUNT(*) AS count FROM listings')?.count || 0;
  const pending = queryOne("SELECT COUNT(*) AS count FROM listings WHERE status = 'pending'")?.count || 0;
  const approved = queryOne("SELECT COUNT(*) AS count FROM listings WHERE status = 'approved'")?.count || 0;
  const rejected = queryOne("SELECT COUNT(*) AS count FROM listings WHERE status = 'rejected'")?.count || 0;
  const votes = queryOne('SELECT COALESCE(SUM(votes_count), 0) AS total FROM listings')?.total || 0;
  const reviews = queryOne('SELECT COUNT(*) AS count FROM reviews')?.count || 0;

  res.json({ users, total, pending, approved, rejected, votes, reviews });
});

router.get('/listings', (req, res) => {
  const { status } = req.query;
  let where = '';
  const params = [];
  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    where = 'WHERE l.status = ?';
    params.push(status);
  }

  const rows = queryAll(
    `SELECT l.*, u.username AS owner_username, u.global_name AS owner_global_name, u.avatar AS owner_avatar
     FROM listings l
     LEFT JOIN users u ON l.owner_id = u.id
     ${where}
     ORDER BY CASE l.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, l.created_at DESC`,
    params
  );

  const listings = rows.map((r) => ({
    ...r,
    tags: JSON.parse(r.tags_json || '[]'),
    featured: Boolean(r.featured)
  }));

  res.json({ listings });
});

router.post('/listings/:id/approve', (req, res) => {
  const listing = queryOne('SELECT * FROM listings WHERE id = ?', [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  const now = new Date().toISOString();
  execute(
    "UPDATE listings SET status = 'approved', rejection_reason = NULL, updated_at = ? WHERE id = ?",
    [now, listing.id]
  );

  execute(
    `INSERT INTO notifications (user_id, type, title, message, link, is_read, created_at)
     VALUES (?, 'approval', ?, ?, ?, 0, ?)`,
    [
      listing.owner_id,
      'Submission Approved!',
      `Great news! "${listing.name}" has been approved and is now live on NOVA NETWORK.`,
      `/listing/${listing.slug}`,
      now
    ]
  );

  res.json({ ok: true, status: 'approved' });
});

router.post('/listings/:id/reject', (req, res) => {
  const listing = queryOne('SELECT * FROM listings WHERE id = ?', [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  const reason = String(req.body?.reason || 'Does not meet platform guidelines.').trim();
  const now = new Date().toISOString();

  execute(
    "UPDATE listings SET status = 'rejected', rejection_reason = ?, featured = 0, updated_at = ? WHERE id = ?",
    [reason, now, listing.id]
  );

  execute(
    `INSERT INTO notifications (user_id, type, title, message, link, is_read, created_at)
     VALUES (?, 'rejection', ?, ?, '/dashboard', 0, ?)`,
    [
      listing.owner_id,
      'Submission Needs Changes',
      `"${listing.name}" was not approved: ${reason}`,
      now
    ]
  );

  res.json({ ok: true, status: 'rejected', rejection_reason: reason });
});

router.post('/listings/:id/feature', (req, res) => {
  const listing = queryOne('SELECT * FROM listings WHERE id = ?', [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  const nextFeatured = listing.featured ? 0 : 1;
  execute('UPDATE listings SET featured = ?, updated_at = ? WHERE id = ?', [
    nextFeatured,
    new Date().toISOString(),
    listing.id
  ]);

  res.json({ ok: true, featured: Boolean(nextFeatured) });
});

module.exports = router;
