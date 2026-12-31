const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'nova.sqlite');

const USE_POSTGRES = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());

let db = null;
let pgPool = null;

function toPgSql(sql) {
  let idx = 0;
  let converted = sql.replace(/\?/g, () => `$${++idx}`);
  converted = converted.replace(/\bLIKE\b/g, 'ILIKE');
  return converted;
}

async function initDb() {
  if (USE_POSTGRES) {
    if (pgPool) return pgPool;
    const { Pool } = require('pg');
    pgPool = new Pool({
      connectionString: process.env.DATABASE_URL.trim(),
      ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false }
    });

    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        global_name TEXT,
        avatar TEXT,
        email TEXT,
        role TEXT NOT NULL DEFAULT 'user',
        verified INTEGER NOT NULL DEFAULT 0,
        guilds_json TEXT NOT NULL DEFAULT '[]',
        ban_type TEXT DEFAULT NULL,
        ban_reason TEXT DEFAULT NULL,
        banned_until TEXT DEFAULT NULL,
        last_seen_at TEXT DEFAULT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS listings (
        id SERIAL PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('bot', 'server', 'website', 'app')),
        name TEXT NOT NULL,
        tagline TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        tags_json TEXT NOT NULL DEFAULT '[]',
        screenshots_json TEXT NOT NULL DEFAULT '[]',
        icon_url TEXT,
        banner_url TEXT,
        invite_url TEXT,
        website_url TEXT,
        support_url TEXT,
        discord_id TEXT,
        guild_id TEXT,
        member_count INTEGER DEFAULT 0,
        online_count INTEGER NOT NULL DEFAULT 0,
        server_count INTEGER DEFAULT 0,
        views_count INTEGER NOT NULL DEFAULT 0,
        webhook_url TEXT DEFAULT NULL,
        owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
        rejection_reason TEXT,
        featured INTEGER NOT NULL DEFAULT 0,
        verified INTEGER NOT NULL DEFAULT 0,
        votes_count INTEGER NOT NULL DEFAULT 0,
        rating_avg REAL NOT NULL DEFAULT 0,
        rating_count INTEGER NOT NULL DEFAULT 0,
        bumped_at TEXT DEFAULT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS votes (
        id SERIAL PRIMARY KEY,
        listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TEXT NOT NULL,
        UNIQUE(listing_id, user_id)
      );

      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
        comment TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE(listing_id, user_id)
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        link TEXT,
        is_read INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS reports (
        id SERIAL PRIMARY KEY,
        listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
        reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        reason TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'open',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        actor_id TEXT NOT NULL,
        actor_name TEXT NOT NULL,
        action TEXT NOT NULL,
        target_name TEXT NOT NULL,
        details TEXT DEFAULT '',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS bug_reports (
        id SERIAL PRIMARY KEY,
        user_id TEXT DEFAULT NULL,
        reporter_name TEXT NOT NULL,
        title TEXT NOT NULL,
        page TEXT NOT NULL,
        severity TEXT NOT NULL DEFAULT 'medium',
        description TEXT NOT NULL,
        screenshots_json TEXT NOT NULL DEFAULT '[]',
        status TEXT NOT NULL DEFAULT 'open',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS dev_announcements (
        id SERIAL PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        channel TEXT NOT NULL DEFAULT 'dev',
        tag TEXT NOT NULL DEFAULT 'Update',
        message TEXT NOT NULL,
        pinned INTEGER NOT NULL DEFAULT 0,
        poll_json TEXT DEFAULT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS dev_announcement_poll_votes (
        id SERIAL PRIMARY KEY,
        announcement_id INTEGER NOT NULL REFERENCES dev_announcements(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        option_index INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE(announcement_id, user_id)
      );

      CREATE TABLE IF NOT EXISTS dev_announcement_reactions (
        id SERIAL PRIMARY KEY,
        announcement_id INTEGER NOT NULL REFERENCES dev_announcements(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        emoji TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE(announcement_id, user_id, emoji)
      );

      ALTER TABLE users ADD COLUMN IF NOT EXISTS verified INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS ban_type TEXT DEFAULT NULL;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS ban_reason TEXT DEFAULT NULL;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS banned_until TEXT DEFAULT NULL;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen_at TEXT DEFAULT NULL;

      ALTER TABLE listings ADD COLUMN IF NOT EXISTS views_count INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS online_count INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS webhook_url TEXT DEFAULT NULL;
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS bumped_at TEXT DEFAULT NULL;
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS verified INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS screenshots_json TEXT NOT NULL DEFAULT '[]';
      ALTER TABLE dev_announcements ADD COLUMN IF NOT EXISTS channel TEXT NOT NULL DEFAULT 'dev';
      ALTER TABLE dev_announcements ADD COLUMN IF NOT EXISTS pinned INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE dev_announcements ADD COLUMN IF NOT EXISTS poll_json TEXT DEFAULT NULL;
    `);

    console.log('Connected to PostgreSQL cloud database');
    return pgPool;
  }

  if (db) return db;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON;');

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      global_name TEXT,
      avatar TEXT,
      email TEXT,
      role TEXT NOT NULL DEFAULT 'user',
      guilds_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('bot', 'server', 'website', 'app')),
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      icon_url TEXT,
      banner_url TEXT,
      invite_url TEXT,
      website_url TEXT,
      support_url TEXT,
      discord_id TEXT,
      guild_id TEXT,
      member_count INTEGER DEFAULT 0,
      server_count INTEGER DEFAULT 0,
      owner_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
      rejection_reason TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      votes_count INTEGER NOT NULL DEFAULT 0,
      rating_avg REAL NOT NULL DEFAULT 0,
      rating_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      listing_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      listing_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(listing_id, user_id),
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      listing_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(listing_id, user_id),
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      link TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      listing_id INTEGER NOT NULL,
      reporter_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      action TEXT NOT NULL,
      target_name TEXT NOT NULL,
      details TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bug_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT DEFAULT NULL,
      reporter_name TEXT NOT NULL,
      title TEXT NOT NULL,
      page TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'medium',
      description TEXT NOT NULL,
      screenshots_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS dev_announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      channel TEXT NOT NULL DEFAULT 'dev',
      tag TEXT NOT NULL DEFAULT 'Update',
      message TEXT NOT NULL,
      pinned INTEGER NOT NULL DEFAULT 0,
      poll_json TEXT DEFAULT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS dev_announcement_poll_votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      announcement_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      option_index INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(announcement_id, user_id),
      FOREIGN KEY (announcement_id) REFERENCES dev_announcements(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS dev_announcement_reactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      announcement_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      emoji TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(announcement_id, user_id, emoji),
      FOREIGN KEY (announcement_id) REFERENCES dev_announcements(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const ensureColumn = (table, column, definition) => {
    const stmt = db.prepare(`PRAGMA table_info(${table})`);
    const cols = [];
    while (stmt.step()) cols.push(stmt.getAsObject());
    stmt.free();
    if (!cols.some((c) => c.name === column)) {
      db.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
  };

  ensureColumn('users', 'ban_type', 'TEXT DEFAULT NULL');
  ensureColumn('users', 'ban_reason', 'TEXT DEFAULT NULL');
  ensureColumn('users', 'banned_until', 'TEXT DEFAULT NULL');
  ensureColumn('users', 'last_seen_at', 'TEXT DEFAULT NULL');
  ensureColumn('users', 'verified', 'INTEGER NOT NULL DEFAULT 0');

  ensureColumn('listings', 'views_count', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn('listings', 'online_count', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn('listings', 'webhook_url', 'TEXT DEFAULT NULL');
  ensureColumn('listings', 'bumped_at', 'TEXT DEFAULT NULL');
  ensureColumn('listings', 'verified', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn('listings', 'screenshots_json', "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('dev_announcements', 'channel', "TEXT NOT NULL DEFAULT 'dev'");
  ensureColumn('dev_announcements', 'pinned', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn('dev_announcements', 'poll_json', 'TEXT DEFAULT NULL');

  saveDb();
  console.log('Connected to local SQLite database');
  return db;
}

function saveDb() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

async function queryAll(sql, params = []) {
  if (USE_POSTGRES) {
    const res = await pgPool.query(toPgSql(sql), params);
    return res.rows;
  }
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

async function queryOne(sql, params = []) {
  const rows = await queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

async function execute(sql, params = []) {
  if (USE_POSTGRES) {
    let pgSql = toPgSql(sql).trim();
    const isSerialInsert = /^INSERT\s+INTO\s+(listings|votes|favorites|reviews|notifications|reports|audit_logs|bug_reports|dev_announcements|dev_announcement_reactions|dev_announcement_poll_votes)\b/i.test(
      pgSql
    );
    if (isSerialInsert && !/\bRETURNING\b/i.test(pgSql)) {
      pgSql = `${pgSql} RETURNING id`;
    }
    const res = await pgPool.query(pgSql, params);
    return { lastInsertRowid: res.rows?.[0]?.id ?? null };
  }
  db.run(sql, params);
  const stmt = db.prepare('SELECT last_insert_rowid() AS id');
  let lastId = null;
  if (stmt.step()) {
    lastId = stmt.getAsObject().id;
  }
  stmt.free();
  saveDb();
  return { lastInsertRowid: lastId };
}

module.exports = {
  initDb,
  saveDb,
  queryAll,
  queryOne,
  execute,
  USE_POSTGRES
};
