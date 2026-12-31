const express = require('express');
const { queryAll, queryOne, execute } = require('../db');
const { requireAdmin, getBanStatus } = require('../middleware/auth');

const router = express.Router();

router.use(requireAdmin);

async function recordAudit(actor, action, targetName, details = '') {
  try {
    await execute(
      'INSERT INTO audit_logs (actor_id, actor_name, action, target_name, details, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [
        actor.id,
        actor.global_name || actor.username,
        action,
        targetName,
        String(details || '').slice(0, 300),
        new Date().toISOString()
      ]
    );
  } catch {
    // non-fatal
  }
}

router.get('/audit-logs', async (req, res) => {
  const logs = await queryAll(
    'SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100'
  );
  res.json({ logs });
});

router.get('/active-members', async (req, res) => {
  const activeCutoff = new Date(Date.now() - 45 * 1000).toISOString();
  const rows = await queryAll(
    `SELECT id, username, global_name, avatar, role, verified, last_seen_at
     FROM users
     WHERE last_seen_at IS NOT NULL AND last_seen_at > ?
     ORDER BY last_seen_at DESC`,
    [activeCutoff]
  );
  const members = rows.map((u) => ({
    ...u,
    verified: u.role === 'owner' || Boolean(u.verified)
  }));
  res.json({ members });
});

router.get('/bug-reports', async (req, res) => {
  const rows = await queryAll(
    `SELECT * FROM bug_reports
     ORDER BY CASE status WHEN 'open' THEN 0 ELSE 1 END, created_at DESC`
  );
  const bugReports = rows.map((r) => ({
    ...r,
    screenshots: JSON.parse(r.screenshots_json || '[]')
  }));
  res.json({ bugReports });
});

router.post('/bug-reports/:id/resolve', async (req, res) => {
  const row = await queryOne('SELECT * FROM bug_reports WHERE id = ?', [req.params.id]);
  if (!row) {
    return res.status(404).json({ error: 'Bug report not found.' });
  }
  await execute("UPDATE bug_reports SET status = 'resolved' WHERE id = ?", [row.id]);
  await recordAudit(req.user, 'RESOLVE_BUG', row.title);
  res.json({ ok: true });
});

router.delete('/bug-reports/:id', async (req, res) => {
  const row = await queryOne('SELECT * FROM bug_reports WHERE id = ?', [req.params.id]);
  if (!row) {
    return res.status(404).json({ error: 'Bug report not found.' });
  }
  await execute('DELETE FROM bug_reports WHERE id = ?', [row.id]);
  await recordAudit(req.user, 'DELETE_BUG', row.title);
  res.json({ ok: true });
});

router.put('/site-settings', async (req, res) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Only Owners can update site announcement and maintenance settings.' });
  }

  const {
    announcement_text = '',
    announcement_type = 'promo',
    maintenance_mode = false,
    maintenance_message = ''
  } = req.body || {};

  const entries = [
    ['announcement_text', String(announcement_text).trim()],
    ['announcement_type', ['info', 'promo', 'warning'].includes(announcement_type) ? announcement_type : 'promo'],
    ['maintenance_mode', maintenance_mode ? 'true' : 'false'],
    [
      'maintenance_message',
      String(maintenance_message).trim() ||
        'NOVA NETWORK is currently undergoing scheduled maintenance. Please check back shortly.'
    ]
  ];

  for (const [k, v] of entries) {
    const existing = await queryOne('SELECT key FROM site_settings WHERE key = ?', [k]);
    if (existing) {
      await execute('UPDATE site_settings SET value = ? WHERE key = ?', [v, k]);
    } else {
      await execute('INSERT INTO site_settings (key, value) VALUES (?, ?)', [k, v]);
    }
  }

  res.json({
    ok: true,
    announcement_text: entries[0][1],
    announcement_type: entries[1][1],
    maintenance_mode: entries[2][1] === 'true',
    maintenance_message: entries[3][1]
  });
});

router.get('/stats', async (req, res) => {
  const users = Number((await queryOne('SELECT COUNT(*) AS count FROM users'))?.count || 0);
  const total = Number((await queryOne('SELECT COUNT(*) AS count FROM listings'))?.count || 0);
  const pending = Number((await queryOne("SELECT COUNT(*) AS count FROM listings WHERE status = 'pending'"))?.count || 0);
  const approved = Number((await queryOne("SELECT COUNT(*) AS count FROM listings WHERE status = 'approved'"))?.count || 0);
  const rejected = Number((await queryOne("SELECT COUNT(*) AS count FROM listings WHERE status = 'rejected'"))?.count || 0);
  const votes = Number((await queryOne('SELECT COALESCE(SUM(votes_count), 0) AS total FROM listings'))?.total || 0);
  const views = Number((await queryOne('SELECT COALESCE(SUM(views_count), 0) AS total FROM listings'))?.total || 0);
  const reviews = Number((await queryOne('SELECT COUNT(*) AS count FROM reviews'))?.count || 0);
  const openReports = Number((await queryOne("SELECT COUNT(*) AS count FROM reports WHERE status = 'open'"))?.count || 0);

  const activeCutoff = new Date(Date.now() - 45 * 1000).toISOString();
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const activeNow = Number((await queryOne('SELECT COUNT(*) AS count FROM users WHERE last_seen_at > ?', [activeCutoff]))?.count || 0);
  const activeToday = Number((await queryOne('SELECT COUNT(*) AS count FROM users WHERE last_seen_at > ?', [oneDayAgo]))?.count || 0);
  const bannedCount = Number((await queryOne("SELECT COUNT(*) AS count FROM users WHERE ban_type IN ('ban', 'timeout')"))?.count || 0);
  const botsCount = Number((await queryOne("SELECT COUNT(*) AS count FROM listings WHERE type = 'bot'"))?.count || 0);
  const serversCount = Number((await queryOne("SELECT COUNT(*) AS count FROM listings WHERE type = 'server'"))?.count || 0);

  res.json({
    users,
    total,
    pending,
    approved,
    rejected,
    votes,
    views,
    reviews,
    openReports,
    activeNow,
    activeToday,
    bannedCount,
    botsCount,
    serversCount
  });
});

router.get('/users', async (req, res) => {
  const rows = await queryAll(
    `SELECT id, username, global_name, avatar, role, verified, guilds_json, ban_type, ban_reason, banned_until, last_seen_at, created_at
     FROM users
     ORDER BY CASE role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 WHEN 'moderator' THEN 2 WHEN 'web_developer' THEN 3 ELSE 4 END, COALESCE(last_seen_at, created_at) DESC`
  );

  const users = [];
  for (const u of rows) {
    const guilds = JSON.parse(u.guilds_json || '[]');
    const activeBan = await getBanStatus(u);
    users.push({
      id: u.id,
      username: u.username,
      global_name: u.global_name,
      avatar: u.avatar,
      role: u.role,
      verified: u.role === 'owner' || Boolean(u.verified),
      guilds_count: guilds.length,
      ban_type: activeBan ? activeBan.ban_type : null,
      ban_reason: activeBan ? activeBan.ban_reason : null,
      banned_until: activeBan ? activeBan.banned_until : null,
      last_seen_at: u.last_seen_at,
      created_at: u.created_at
    });
  }

  res.json({ users });
});

router.post('/users/:id/moderate', async (req, res) => {
  const target = await queryOne('SELECT * FROM users WHERE id = ?', [req.params.id]);
  if (!target) {
    return res.status(404).json({ error: 'User not found.' });
  }
  if (target.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot moderate yourself.' });
  }
  if (
    target.role === 'owner' ||
    ['rox_gamingyt._89676', 'daring_lynx_05522'].includes(String(target.username || '').toLowerCase())
  ) {
    return res.status(403).json({ error: 'Owners cannot be banned, timed out, or kicked.' });
  }
  if (target.role === 'admin' && req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Only an Owner can moderate an Admin.' });
  }

  const { action, durationMinutes = 0, reason = '' } = req.body || {};
  if (!['ban', 'timeout', 'kick', 'unban'].includes(action)) {
    return res.status(400).json({ error: 'Invalid moderation action.' });
  }

  if (action === 'unban') {
    await execute(
      'UPDATE users SET ban_type = NULL, ban_reason = NULL, banned_until = NULL WHERE id = ?',
      [target.id]
    );
    await recordAudit(req.user, 'UNBAN_USER', target.global_name || target.username, 'Cleared restriction');
    return res.json({ ok: true, action: 'unban' });
  }

  const cleanReason = String(reason || '').trim() ||
    (action === 'timeout'
      ? 'Timed out by NOVA NETWORK staff.'
      : action === 'kick'
      ? 'Kicked from session by NOVA NETWORK staff.'
      : 'Banned from NOVA NETWORK.');

  let bannedUntil = null;
  const mins = Number(durationMinutes) || 0;
  if (action === 'timeout') {
    const safeMins = mins > 0 ? mins : 60;
    bannedUntil = new Date(Date.now() + safeMins * 60 * 1000).toISOString();
  } else if (action === 'ban' && mins > 0) {
    bannedUntil = new Date(Date.now() + mins * 60 * 1000).toISOString();
  }

  await execute(
    'UPDATE users SET ban_type = ?, ban_reason = ?, banned_until = ? WHERE id = ?',
    [action, cleanReason, bannedUntil, target.id]
  );

  await recordAudit(
    req.user,
    `${action.toUpperCase()}_USER`,
    target.global_name || target.username,
    cleanReason
  );

  res.json({
    ok: true,
    action,
    ban_type: action,
    ban_reason: cleanReason,
    banned_until: bannedUntil
  });
});

router.post('/users/:id/role', async (req, res) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Only Owners can change user roles.' });
  }
  const target = await queryOne('SELECT * FROM users WHERE id = ?', [req.params.id]);
  if (!target) {
    return res.status(404).json({ error: 'User not found.' });
  }
  if (String(target.username || '').toLowerCase() === 'rox_gamingyt._89676') {
    return res.status(403).json({ error: 'The primary Owner (rox_gamingyt._89676) cannot be demoted.' });
  }
  if (
    target.role === 'owner' &&
    String(req.user.username || '').toLowerCase() !== 'rox_gamingyt._89676'
  ) {
    return res.status(403).json({ error: 'Only rox_gamingyt._89676 can remove an Owner role.' });
  }
  const { role } = req.body || {};
  const allowedRoles = ['user', 'web_developer', 'moderator', 'admin', 'owner'];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ error: 'Invalid role selected.' });
  }

  await execute('UPDATE users SET role = ?, updated_at = ? WHERE id = ?', [
    role,
    new Date().toISOString(),
    target.id
  ]);

  await recordAudit(req.user, 'CHANGE_ROLE', target.global_name || target.username, `Set role to ${role}`);

  res.json({ ok: true, role });
});

router.post('/users/:id/verify', async (req, res) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Only Owners can grant or remove Verified badges.' });
  }
  const target = await queryOne('SELECT * FROM users WHERE id = ?', [req.params.id]);
  if (!target) {
    return res.status(404).json({ error: 'User not found.' });
  }
  if (target.role === 'owner') {
    return res.status(400).json({ error: 'Owners always have the Verified badge.' });
  }
  const nextVerified = target.verified ? 0 : 1;
  const now = new Date().toISOString();
  await execute('UPDATE users SET verified = ?, updated_at = ? WHERE id = ?', [
    nextVerified,
    now,
    target.id
  ]);

  await recordAudit(
    req.user,
    nextVerified ? 'VERIFY_USER' : 'UNVERIFY_USER',
    target.global_name || target.username
  );

  if (nextVerified) {
    await execute(
      `INSERT INTO notifications (user_id, type, title, message, link, is_read, created_at)
       VALUES (?, 'system', ?, ?, '/dashboard', 0, ?)`,
      [
        target.id,
        'Verified Badge Granted!',
        'An Owner has granted you the official NOVA NETWORK Verified badge.',
        now
      ]
    );
  }

  res.json({ ok: true, verified: Boolean(nextVerified) });
});

router.post('/listings/:id/verify', async (req, res) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Only Owners can verify listings.' });
  }
  const listing = await queryOne('SELECT * FROM listings WHERE id = ?', [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  const nextVerified = listing.verified ? 0 : 1;
  const now = new Date().toISOString();
  await execute('UPDATE listings SET verified = ?, updated_at = ? WHERE id = ?', [
    nextVerified,
    now,
    listing.id
  ]);

  await recordAudit(
    req.user,
    nextVerified ? 'VERIFY_LISTING' : 'UNVERIFY_LISTING',
    listing.name
  );

  res.json({ ok: true, verified: Boolean(nextVerified) });
});

router.get('/reports', async (req, res) => {
  const rows = await queryAll(
    `SELECT r.*, l.name AS listing_name, l.slug AS listing_slug, l.type AS listing_type,
            u.username AS reporter_username, u.global_name AS reporter_global_name
     FROM reports r
     JOIN listings l ON r.listing_id = l.id
     JOIN users u ON r.reporter_id = u.id
     ORDER BY CASE r.status WHEN 'open' THEN 0 ELSE 1 END, r.created_at DESC`
  );
  res.json({ reports: rows });
});

router.post('/reports/:id/resolve', async (req, res) => {
  const report = await queryOne('SELECT * FROM reports WHERE id = ?', [req.params.id]);
  if (!report) {
    return res.status(404).json({ error: 'Report not found.' });
  }
  const { action = 'dismiss' } = req.body || {};
  if (action === 'delete_listing') {
    const targetListing = await queryOne(
      'SELECT l.id, u.role AS owner_role FROM listings l LEFT JOIN users u ON l.owner_id = u.id WHERE l.id = ?',
      [report.listing_id]
    );
    if (targetListing?.owner_role === 'owner' && req.user.role !== 'owner') {
      return res.status(403).json({ error: 'Only an Owner can delete a listing created by an Owner.' });
    }
    await execute('DELETE FROM listings WHERE id = ?', [report.listing_id]);
  }
  await execute("UPDATE reports SET status = 'resolved' WHERE id = ?", [report.id]);
  res.json({ ok: true });
});

router.get('/listings', async (req, res) => {
  const { status } = req.query;
  let where = '';
  const params = [];
  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    where = 'WHERE l.status = ?';
    params.push(status);
  }

  const rows = await queryAll(
    `SELECT l.*, u.username AS owner_username, u.global_name AS owner_global_name, u.avatar AS owner_avatar, u.role AS owner_role
     FROM listings l
     LEFT JOIN users u ON l.owner_id = u.id
     ${where}
     ORDER BY CASE l.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, l.created_at DESC`,
    params
  );

  const listings = rows.map((r) => ({
    ...r,
    tags: JSON.parse(r.tags_json || '[]'),
    featured: Boolean(r.featured),
    verified: Boolean(r.verified)
  }));

  res.json({ listings });
});

router.post('/listings/:id/approve', async (req, res) => {
  const listing = await queryOne('SELECT * FROM listings WHERE id = ?', [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  const now = new Date().toISOString();
  await execute(
    "UPDATE listings SET status = 'approved', rejection_reason = NULL, updated_at = ? WHERE id = ?",
    [now, listing.id]
  );

  await execute(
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

router.post('/listings/:id/reject', async (req, res) => {
  const listing = await queryOne(
    'SELECT l.*, u.role AS owner_role FROM listings l LEFT JOIN users u ON l.owner_id = u.id WHERE l.id = ?',
    [req.params.id]
  );
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  if (listing.owner_role === 'owner' && req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Only an Owner can reject a listing created by an Owner.' });
  }

  const reason = String(req.body?.reason || 'Does not meet platform guidelines.').trim();
  const now = new Date().toISOString();

  await execute(
    "UPDATE listings SET status = 'rejected', rejection_reason = ?, featured = 0, updated_at = ? WHERE id = ?",
    [reason, now, listing.id]
  );

  await execute(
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

router.post('/listings/:id/feature', async (req, res) => {
  const listing = await queryOne('SELECT * FROM listings WHERE id = ?', [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  const nextFeatured = listing.featured ? 0 : 1;
  await execute('UPDATE listings SET featured = ?, updated_at = ? WHERE id = ?', [
    nextFeatured,
    new Date().toISOString(),
    listing.id
  ]);

  res.json({ ok: true, featured: Boolean(nextFeatured) });
});

module.exports = router;
