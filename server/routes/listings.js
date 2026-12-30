const express = require('express');
const { queryAll, queryOne, execute } = require('../db');
const { optionalAuth, requireAuth } = require('../middleware/auth');

const router = express.Router();

function extractInviteCode(url) {
  if (!url) return null;
  const match = String(url).match(/(?:discord\.gg|discord\.com\/invite|discordapp\.com\/invite)\/([a-zA-Z0-9-]+)/i);
  return match ? match[1] : null;
}

async function fetchDiscordInviteStats(inviteUrl) {
  const code = extractInviteCode(inviteUrl);
  if (!code) return null;
  try {
    const res = await fetch(`https://discord.com/api/v10/invites/${encodeURIComponent(code)}?with_counts=true`);
    if (!res.ok) return null;
    const data = await res.json();
    const guild = data.guild || {};
    const iconUrl = guild.id && guild.icon
      ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=256`
      : null;
    return {
      member_count: Number(data.approximate_member_count || 0),
      online_count: Number(data.approximate_presence_count || 0),
      icon_url: iconUrl
    };
  } catch {
    return null;
  }
}

function sendDiscordWebhook(webhookUrl, embed) {
  if (!webhookUrl || !/^https:\/\/(discord\.com|discordapp\.com)\/api\/webhooks\//i.test(webhookUrl)) {
    return;
  }
  fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'NOVA NETWORK',
      embeds: [embed]
    })
  }).catch(() => {});
}

async function formatListing(row, userId = null) {
  if (!row) return null;
  let isFavorited = false;
  let hasVoted = false;
  let vote_next_at = null;

  if (userId) {
    const fav = await queryOne('SELECT id FROM favorites WHERE listing_id = ? AND user_id = ?', [row.id, userId]);
    isFavorited = Boolean(fav);
    const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();
    const vote = await queryOne(
      'SELECT id, created_at FROM votes WHERE listing_id = ? AND user_id = ? AND created_at > ? ORDER BY created_at DESC LIMIT 1',
      [row.id, userId, twelveHoursAgo]
    );
    hasVoted = Boolean(vote);
    if (vote && vote.created_at) {
      vote_next_at = new Date(new Date(vote.created_at).getTime() + 12 * 60 * 60 * 1000).toISOString();
    }
  }

  return {
    id: row.id,
    slug: row.slug,
    type: row.type,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    category: row.category,
    tags: JSON.parse(row.tags_json || '[]'),
    screenshots: JSON.parse(row.screenshots_json || '[]'),
    icon_url: row.icon_url,
    banner_url: row.banner_url,
    invite_url: row.invite_url,
    website_url: row.website_url,
    support_url: row.support_url,
    discord_id: row.discord_id,
    guild_id: row.guild_id,
    member_count: row.member_count,
    online_count: row.online_count || 0,
    server_count: row.server_count,
    views_count: row.views_count || 0,
    webhook_url: userId && userId === row.owner_id ? row.webhook_url || '' : undefined,
    owner_id: row.owner_id,
    owner_username: row.owner_username || null,
    owner_global_name: row.owner_global_name || null,
    owner_avatar: row.owner_avatar || null,
    owner_role: row.owner_role || 'user',
    owner_verified: row.owner_role === 'owner' || Boolean(row.owner_verified),
    status: row.status,
    rejection_reason: row.rejection_reason,
    featured: Boolean(row.featured),
    verified: Boolean(row.verified),
    votes_count: row.votes_count,
    rating_avg: Number(row.rating_avg || 0),
    rating_count: row.rating_count || 0,
    isFavorited,
    hasVoted,
    vote_next_at,
    bumped_at: row.bumped_at || null,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

router.get('/categories', async (req, res) => {
  const rows = await queryAll(
    `SELECT category, COUNT(*) AS count FROM listings WHERE status = 'approved' GROUP BY category ORDER BY count DESC`
  );
  const typeRows = await queryAll(
    `SELECT type, COUNT(*) AS count FROM listings WHERE status = 'approved' GROUP BY type`
  );
  res.json({ categories: rows, types: typeRows });
});

router.get('/', optionalAuth, async (req, res) => {
  const { type, category, q, sort = 'votes', featured, limit = '24', offset = '0' } = req.query;

  const conditions = ["l.status = 'approved'"];
  const params = [];

  if (type && ['bot', 'server', 'website', 'app'].includes(type)) {
    conditions.push('l.type = ?');
    params.push(type);
  }
  if (category && category !== 'All') {
    conditions.push('l.category = ?');
    params.push(category);
  }
  if (featured === 'true' || featured === '1') {
    conditions.push('l.featured = 1');
  }
  if (q && String(q).trim()) {
    const term = `%${String(q).trim()}%`;
    conditions.push('(l.name LIKE ? OR l.tagline LIKE ? OR l.tags_json LIKE ? OR l.category LIKE ?)');
    params.push(term, term, term, term);
  }

  let orderBy = 'l.featured DESC, l.votes_count DESC';
  if (sort === 'rating') {
    orderBy = 'l.rating_avg DESC, l.rating_count DESC';
  } else if (sort === 'newest') {
    orderBy = 'l.created_at DESC';
  } else if (sort === 'bumped') {
    orderBy = 'COALESCE(l.bumped_at, l.created_at) DESC';
  } else if (sort === 'votes') {
    orderBy = 'l.votes_count DESC, l.rating_avg DESC';
  }

  const lim = Math.min(Math.max(parseInt(limit, 10) || 24, 1), 100);
  const off = Math.max(parseInt(offset, 10) || 0, 0);

  const whereClause = conditions.join(' AND ');
  const totalRow = await queryOne(`SELECT COUNT(*) AS total FROM listings l WHERE ${whereClause}`, params);

  const rows = await queryAll(
    `SELECT l.*, u.username AS owner_username, u.global_name AS owner_global_name, u.avatar AS owner_avatar,
            u.role AS owner_role, u.verified AS owner_verified
     FROM listings l
     LEFT JOIN users u ON l.owner_id = u.id
     WHERE ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...params, lim, off]
  );

  const listings = await Promise.all(rows.map((r) => formatListing(r, req.user?.id)));
  res.json({
    listings,
    total: totalRow ? Number(totalRow.total) : 0
  });
});

router.get('/mine', requireAuth, async (req, res) => {
  const rows = await queryAll(
    `SELECT l.*, u.username AS owner_username, u.global_name AS owner_global_name, u.avatar AS owner_avatar
     FROM listings l
     LEFT JOIN users u ON l.owner_id = u.id
     WHERE l.owner_id = ?
     ORDER BY l.created_at DESC`,
    [req.user.id]
  );
  const listings = await Promise.all(rows.map((r) => formatListing(r, req.user.id)));
  res.json({ listings });
});

router.get('/favorites', requireAuth, async (req, res) => {
  const rows = await queryAll(
    `SELECT l.*, u.username AS owner_username, u.global_name AS owner_global_name, u.avatar AS owner_avatar
     FROM favorites f
     JOIN listings l ON f.listing_id = l.id
     LEFT JOIN users u ON l.owner_id = u.id
     WHERE f.user_id = ? AND l.status = 'approved'
     ORDER BY f.created_at DESC`,
    [req.user.id]
  );
  const listings = await Promise.all(rows.map((r) => formatListing(r, req.user.id)));
  res.json({ listings });
});

router.get('/:slug', optionalAuth, async (req, res) => {
  const row = await queryOne(
    `SELECT l.*, u.username AS owner_username, u.global_name AS owner_global_name, u.avatar AS owner_avatar,
            u.role AS owner_role, u.verified AS owner_verified
     FROM listings l
     LEFT JOIN users u ON l.owner_id = u.id
     WHERE l.slug = ?`,
    [req.params.slug]
  );

  if (!row) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  if (row.status !== 'approved') {
    const isOwner = req.user && req.user.id === row.owner_id;
    const isAdmin = req.user && ['admin', 'owner', 'moderator', 'web_developer'].includes(req.user.role);
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'This listing is not publicly available.' });
    }
  }

  if (row.status === 'approved') {
    await execute('UPDATE listings SET views_count = views_count + 1 WHERE id = ?', [row.id]);
    row.views_count = (row.views_count || 0) + 1;
  }

  const reviews = await queryAll(
    `SELECT r.*, u.username, u.global_name, u.avatar
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.listing_id = ?
     ORDER BY r.created_at DESC`,
    [row.id]
  );

  res.json({
    listing: await formatListing(row, req.user?.id),
    reviews
  });
});

function parseScreenshots(input) {
  const list = Array.isArray(input)
    ? input
    : String(input || '')
        .split(/[\n,]+/)
        .map((s) => s.trim());
  return list
    .filter((u) => /^https?:\/\/.+/i.test(u))
    .slice(0, 4);
}

router.post('/', requireAuth, async (req, res) => {
  try {
  const {
    type,
    name,
    tagline,
    description,
    category,
    tags = [],
    screenshots = [],
    icon_url,
    banner_url,
    invite_url,
    website_url,
    support_url,
    discord_id,
    guild_id,
    member_count = 0,
    server_count = 0
  } = req.body || {};

  if (!['bot', 'server', 'website', 'app'].includes(type)) {
    return res.status(400).json({ error: 'Invalid listing type.' });
  }
  if (!name || !tagline || !description || !category) {
    return res.status(400).json({ error: 'Name, tagline, description, and category are required.' });
  }

  const isOwnerUser = req.user.role === 'owner';

  let isVerifiedGuild = false;
  if (type === 'server' && guild_id) {
    const userGuilds = req.user.guilds || [];
    const ownsGuild = userGuilds.some((g) => g.id === guild_id);
    if (!ownsGuild && !isOwnerUser) {
      return res.status(403).json({ error: 'Selected Discord server is not in your eligible servers.' });
    }
    isVerifiedGuild = true;
  }

  let resolvedInviteUrl = invite_url?.trim() || null;
  if (!resolvedInviteUrl && type === 'bot' && discord_id?.trim()) {
    resolvedInviteUrl = `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(discord_id.trim())}&scope=bot%20applications.commands&permissions=0`;
  }

  // Prevent duplicate spam for regular users; Owners can upload duplicates freely
  if (!isOwnerUser) {
    if (type === 'server' && guild_id) {
      const dupGuild = await queryOne(
        "SELECT id FROM listings WHERE type = 'server' AND guild_id = ?",
        [String(guild_id)]
      );
      if (dupGuild) {
        return res.status(409).json({
          error: 'This Discord server is already listed on NOVA NETWORK. Each server can only be posted once.'
        });
      }
    }
    if (resolvedInviteUrl) {
      const dupInvite = await queryOne(
        'SELECT id FROM listings WHERE LOWER(invite_url) = LOWER(?)',
        [resolvedInviteUrl]
      );
      if (dupInvite) {
        return res.status(409).json({
          error: 'A listing with this invite link already exists on NOVA NETWORK.'
        });
      }
    }
    if (type === 'bot' && discord_id?.trim()) {
      const dupBot = await queryOne(
        "SELECT id FROM listings WHERE type = 'bot' AND discord_id = ?",
        [discord_id.trim()]
      );
      if (dupBot) {
        return res.status(409).json({
          error: 'This Discord bot is already listed on NOVA NETWORK.'
        });
      }
    }
    if (type === 'website' && website_url?.trim()) {
      const dupWeb = await queryOne(
        "SELECT id FROM listings WHERE type = 'website' AND LOWER(website_url) = LOWER(?)",
        [website_url.trim()]
      );
      if (dupWeb) {
        return res.status(409).json({
          error: 'This website is already listed on NOVA NETWORK.'
        });
      }
    }
  }

  const initialStatus = 'approved';

  let baseSlug = slugify(name) || `listing-${Date.now()}`;
  let slug = baseSlug;
  let counter = 1;
  while (await queryOne('SELECT id FROM listings WHERE slug = ?', [slug])) {
    slug = `${baseSlug}-${counter++}`;
  }

  const cleanTags = Array.isArray(tags)
    ? tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6)
    : String(tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 6);

  const cleanScreenshots = parseScreenshots(screenshots);
  const defaultIcon = `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(name)}&backgroundColor=6366f1`;
  const now = new Date().toISOString();

  const { lastInsertRowid } = await execute(
    `INSERT INTO listings (
      slug, type, name, tagline, description, category, tags_json, screenshots_json,
      icon_url, banner_url, invite_url, website_url, support_url,
      discord_id, guild_id, member_count, server_count, owner_id,
      status, featured, votes_count, rating_avg, rating_count, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, ?, ?)`,
    [
      slug,
      type,
      name.trim(),
      tagline.trim(),
      description.trim(),
      category.trim(),
      JSON.stringify(cleanTags),
      JSON.stringify(cleanScreenshots),
      icon_url?.trim() || defaultIcon,
      banner_url?.trim() || null,
      resolvedInviteUrl,
      website_url?.trim() || null,
      support_url?.trim() || null,
      discord_id?.trim() || null,
      guild_id || null,
      Number(member_count) || 0,
      Number(server_count) || 0,
      req.user.id,
      initialStatus,
      now,
      now
    ]
  );

  // Notify admins/owners of new published listing
  const staff = await queryAll("SELECT id FROM users WHERE role IN ('admin', 'owner')");
  for (const s of staff) {
    if (s.id === req.user.id) continue;
    await execute(
      `INSERT INTO notifications (user_id, type, title, message, link, is_read, created_at)
       VALUES (?, 'system', ?, ?, ?, 0, ?)`,
      [
        s.id,
        'New Listing Published',
        `${req.user.global_name || req.user.username} published "${name.trim()}" (${type}).`,
        `/listing/${slug}`,
        now
      ]
    );
  }

  const created = await queryOne(
    `SELECT l.*, u.username AS owner_username, u.global_name AS owner_global_name, u.avatar AS owner_avatar
     FROM listings l LEFT JOIN users u ON l.owner_id = u.id WHERE l.id = ?`,
    [lastInsertRowid]
  );

  res.status(201).json({ listing: await formatListing(created, req.user.id) });
  } catch (err) {
    console.error('Create listing error:', err);
    res.status(500).json({ error: err.message || 'Failed to publish listing.' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const listing = await queryOne(
    'SELECT l.*, u.role AS owner_role FROM listings l LEFT JOIN users u ON l.owner_id = u.id WHERE l.id = ?',
    [req.params.id]
  );
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  if (listing.owner_role === 'owner' && req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Only an Owner can edit a project uploaded by an Owner.' });
  }
  if (listing.owner_id !== req.user.id && !['admin', 'owner', 'moderator', 'web_developer'].includes(req.user.role)) {
    return res.status(403).json({ error: 'You do not have permission to edit this listing.' });
  }

  const {
    name,
    tagline,
    description,
    category,
    tags,
    screenshots,
    icon_url,
    banner_url,
    invite_url,
    website_url,
    support_url,
    webhook_url
  } = req.body || {};

  if (!name || !tagline || !description || !category) {
    return res.status(400).json({ error: 'Name, tagline, description, and category are required.' });
  }

  const cleanTags = Array.isArray(tags)
    ? tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6)
    : String(tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 6);

  const cleanScreenshots =
    screenshots !== undefined ? parseScreenshots(screenshots) : JSON.parse(listing.screenshots_json || '[]');

  const now = new Date().toISOString();
  await execute(
    `UPDATE listings SET
      name = ?, tagline = ?, description = ?, category = ?, tags_json = ?, screenshots_json = ?,
      icon_url = ?, banner_url = ?, invite_url = ?, website_url = ?, support_url = ?,
      webhook_url = ?, updated_at = ?
     WHERE id = ?`,
    [
      String(name).trim(),
      String(tagline).trim(),
      String(description).trim(),
      String(category).trim(),
      JSON.stringify(cleanTags),
      JSON.stringify(cleanScreenshots),
      icon_url?.trim() || listing.icon_url,
      banner_url?.trim() || null,
      invite_url?.trim() || null,
      website_url?.trim() || null,
      support_url?.trim() || null,
      webhook_url?.trim() || null,
      now,
      listing.id
    ]
  );

  const updated = await queryOne(
    `SELECT l.*, u.username AS owner_username, u.global_name AS owner_global_name, u.avatar AS owner_avatar
     FROM listings l LEFT JOIN users u ON l.owner_id = u.id WHERE l.id = ?`,
    [listing.id]
  );
  if (['admin', 'owner'].includes(req.user.role) && listing.owner_id !== req.user.id) {
    await execute(
      'INSERT INTO audit_logs (actor_id, actor_name, action, target_name, details, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [
        req.user.id,
        req.user.global_name || req.user.username,
        'EDIT_LISTING',
        String(name).trim(),
        `Edited ${listing.type}`,
        now
      ]
    ).catch(() => {});
  }
  res.json({ listing: await formatListing(updated, req.user.id) });
});

router.post('/:id/sync-invite', requireAuth, async (req, res) => {
  const listing = await queryOne('SELECT * FROM listings WHERE id = ?', [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  if (listing.owner_id !== req.user.id && !['admin', 'owner', 'moderator', 'web_developer'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Not authorized.' });
  }
  const stats = await fetchDiscordInviteStats(listing.invite_url);
  if (!stats) {
    return res.status(400).json({ error: 'Could not fetch live stats from that Discord invite link.' });
  }

  await execute(
    'UPDATE listings SET member_count = ?, online_count = ?, icon_url = COALESCE(?, icon_url), updated_at = ? WHERE id = ?',
    [stats.member_count, stats.online_count, stats.icon_url, new Date().toISOString(), listing.id]
  );

  res.json({ ok: true, member_count: stats.member_count, online_count: stats.online_count });
});

router.post('/:id/bump', requireAuth, async (req, res) => {
  const listing = await queryOne('SELECT * FROM listings WHERE id = ?', [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  if (listing.owner_id !== req.user.id && !['admin', 'owner', 'moderator', 'web_developer'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Only the listing owner can bump it.' });
  }
  if (listing.bumped_at && req.user.role !== 'owner') {
    const nextAllowed = new Date(listing.bumped_at).getTime() + 6 * 60 * 60 * 1000;
    if (nextAllowed > Date.now()) {
      const minsLeft = Math.ceil((nextAllowed - Date.now()) / 60000);
      return res.status(429).json({
        error: `You can bump "${listing.name}" again in ${Math.floor(minsLeft / 60)}h ${minsLeft % 60}m.`
      });
    }
  }
  const now = new Date().toISOString();
  await execute('UPDATE listings SET bumped_at = ?, updated_at = ? WHERE id = ?', [now, now, listing.id]);
  res.json({ ok: true, bumped_at: now });
});

router.post('/:id/test-webhook', requireAuth, async (req, res) => {
  const listing = await queryOne('SELECT * FROM listings WHERE id = ?', [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  if (listing.owner_id !== req.user.id && !['admin', 'owner', 'moderator', 'web_developer'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Not authorized.' });
  }
  const targetUrl = String(req.body?.webhook_url || listing.webhook_url || '').trim();
  if (!/^https:\/\/(discord\.com|discordapp\.com)\/api\/webhooks\//i.test(targetUrl)) {
    return res.status(400).json({ error: 'Please enter a valid Discord Webhook URL first.' });
  }
  try {
    const hookRes = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'NOVA NETWORK',
        embeds: [
          {
            title: `Webhook Connected: ${listing.name}`,
            description: 'Test alert succeeded! You will receive live vote and review notifications here.',
            color: 0xa855f7,
            timestamp: new Date().toISOString()
          }
        ]
      })
    });
    if (!hookRes.ok) {
      return res.status(400).json({ error: `Discord returned status ${hookRes.status}. Check your webhook URL.` });
    }
    res.json({ ok: true });
  } catch {
    res.status(400).json({ error: 'Failed to reach Discord webhook URL.' });
  }
});

router.post('/:id/report', requireAuth, async (req, res) => {
  const listing = await queryOne('SELECT * FROM listings WHERE id = ?', [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  const reason = String(req.body?.reason || '').trim();
  if (reason.length < 4) {
    return res.status(400).json({ error: 'Please provide a brief reason (at least 4 characters).' });
  }
  await execute(
    "INSERT INTO reports (listing_id, reporter_id, reason, status, created_at) VALUES (?, ?, ?, 'open', ?)",
    [listing.id, req.user.id, reason, new Date().toISOString()]
  );
  res.json({ ok: true });
});

router.delete('/:id', requireAuth, async (req, res) => {
  const listing = await queryOne(
    'SELECT l.*, u.role AS owner_role FROM listings l LEFT JOIN users u ON l.owner_id = u.id WHERE l.id = ?',
    [req.params.id]
  );
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  if (listing.owner_role === 'owner' && req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Only an Owner can delete a project uploaded by an Owner.' });
  }
  if (listing.owner_id !== req.user.id && !['admin', 'owner', 'moderator', 'web_developer'].includes(req.user.role)) {
    return res.status(403).json({ error: 'You do not have permission to delete this listing.' });
  }
  await execute('DELETE FROM listings WHERE id = ?', [listing.id]);
  if (['admin', 'owner'].includes(req.user.role) && listing.owner_id !== req.user.id) {
    await execute(
      'INSERT INTO audit_logs (actor_id, actor_name, action, target_name, details, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [
        req.user.id,
        req.user.global_name || req.user.username,
        'DELETE_LISTING',
        listing.name,
        `Deleted ${listing.type}`,
        new Date().toISOString()
      ]
    ).catch(() => {});
  }
  res.json({ ok: true });
});

router.post('/:id/vote', requireAuth, async (req, res) => {
  const listing = await queryOne("SELECT * FROM listings WHERE id = ? AND status = 'approved'", [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Approved listing not found.' });
  }

  const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();
  const recentVote = await queryOne(
    'SELECT id FROM votes WHERE listing_id = ? AND user_id = ? AND created_at > ?',
    [listing.id, req.user.id, twelveHoursAgo]
  );

  if (recentVote) {
    return res.status(429).json({ error: 'You have already voted for this listing in the last 12 hours.' });
  }

  const now = new Date().toISOString();
  await execute('INSERT INTO votes (listing_id, user_id, created_at) VALUES (?, ?, ?)', [
    listing.id,
    req.user.id,
    now
  ]);
  await execute('UPDATE listings SET votes_count = votes_count + 1 WHERE id = ?', [listing.id]);

  if (listing.owner_id !== req.user.id) {
    await execute(
      `INSERT INTO notifications (user_id, type, title, message, link, is_read, created_at)
       VALUES (?, 'vote', ?, ?, ?, 0, ?)`,
      [
        listing.owner_id,
        'New Upvote Received!',
        `${req.user.global_name || req.user.username} upvoted "${listing.name}".`,
        `/listing/${listing.slug}`,
        now
      ]
    );
  }

  if (listing.webhook_url) {
    sendDiscordWebhook(listing.webhook_url, {
      title: `New Upvote on ${listing.name}!`,
      description: `**${req.user.global_name || req.user.username}** just upvoted **${listing.name}**.`,
      color: 0xa855f7,
      timestamp: now
    });
  }

  const updated = await queryOne('SELECT votes_count FROM listings WHERE id = ?', [listing.id]);
  const vote_next_at = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
  res.json({ votes_count: updated.votes_count, hasVoted: true, vote_next_at });
});

router.post('/:id/favorite', requireAuth, async (req, res) => {
  const listing = await queryOne("SELECT * FROM listings WHERE id = ? AND status = 'approved'", [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Approved listing not found.' });
  }

  const existing = await queryOne('SELECT id FROM favorites WHERE listing_id = ? AND user_id = ?', [
    listing.id,
    req.user.id
  ]);

  if (existing) {
    await execute('DELETE FROM favorites WHERE id = ?', [existing.id]);
    return res.json({ favorited: false });
  }

  await execute('INSERT INTO favorites (listing_id, user_id, created_at) VALUES (?, ?, ?)', [
    listing.id,
    req.user.id,
    new Date().toISOString()
  ]);
  res.json({ favorited: true });
});

router.post('/:id/reviews', requireAuth, async (req, res) => {
  const listing = await queryOne("SELECT * FROM listings WHERE id = ? AND status = 'approved'", [req.params.id]);
  if (!listing) {
    return res.status(404).json({ error: 'Approved listing not found.' });
  }

  const { rating, comment } = req.body || {};
  const numRating = Number(rating);
  if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
  }
  if (!comment || String(comment).trim().length < 3) {
    return res.status(400).json({ error: 'Please write a review comment (at least 3 characters).' });
  }

  const now = new Date().toISOString();
  const existing = await queryOne('SELECT id FROM reviews WHERE listing_id = ? AND user_id = ?', [
    listing.id,
    req.user.id
  ]);

  if (existing) {
    await execute('UPDATE reviews SET rating = ?, comment = ?, updated_at = ? WHERE id = ?', [
      numRating,
      String(comment).trim(),
      now,
      existing.id
    ]);
  } else {
    await execute(
      'INSERT INTO reviews (listing_id, user_id, rating, comment, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [listing.id, req.user.id, numRating, String(comment).trim(), now, now]
    );
  }

  const stats = await queryOne(
    'SELECT AVG(rating) AS avg_rating, COUNT(*) AS cnt FROM reviews WHERE listing_id = ?',
    [listing.id]
  );

  const avg = stats && stats.avg_rating ? Number(Number(stats.avg_rating).toFixed(1)) : 0;
  const cnt = stats ? Number(stats.cnt) : 0;

  await execute('UPDATE listings SET rating_avg = ?, rating_count = ? WHERE id = ?', [avg, cnt, listing.id]);

  if (listing.owner_id !== req.user.id && !existing) {
    await execute(
      `INSERT INTO notifications (user_id, type, title, message, link, is_read, created_at)
       VALUES (?, 'review', ?, ?, ?, 0, ?)`,
      [
        listing.owner_id,
        'New Review Posted',
        `${req.user.global_name || req.user.username} rated "${listing.name}" ${numRating}/5 stars.`,
        `/listing/${listing.slug}`,
        now
      ]
    );
  }

  if (listing.webhook_url) {
    sendDiscordWebhook(listing.webhook_url, {
      title: `New ${numRating}★ Review on ${listing.name}`,
      description: `"${String(comment).trim().slice(0, 200)}"\n\n— **${req.user.global_name || req.user.username}**`,
      color: 0xd946ef,
      timestamp: now
    });
  }

  const reviews = await queryAll(
    `SELECT r.*, u.username, u.global_name, u.avatar
     FROM reviews r JOIN users u ON r.user_id = u.id
     WHERE r.listing_id = ? ORDER BY r.created_at DESC`,
    [listing.id]
  );

  res.json({ rating_avg: avg, rating_count: cnt, reviews });
});

module.exports = router;
