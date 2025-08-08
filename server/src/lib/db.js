const path = require('path');
const Database = require('better-sqlite3');

let dbSingleton = null;

function getDatabase() {
  if (dbSingleton) return dbSingleton;
  const dbPath = process.env.SQLITE_FILE || path.join(__dirname, '..', '..', 'data', 'app.db');

  // Ensure directory exists
  const fs = require('fs');
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  // Create tables
  db.prepare(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS api_keys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      encrypted_value TEXT NOT NULL,
      iv BLOB NOT NULL,
      tag BLOB NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      caption TEXT,
      media_url TEXT,
      affiliate_url TEXT,
      include_disclosure INTEGER DEFAULT 1,
      utm_params TEXT,
      shortened_url TEXT,
      scheduled_at DATETIME,
      published_at DATETIME,
      status TEXT DEFAULT 'scheduled', -- scheduled|queued|sent|failed
      target TEXT DEFAULT 'webhook', -- webhook|buffer
      response TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  // Triggers to update updated_at
  db.prepare(`
    CREATE TRIGGER IF NOT EXISTS trg_api_keys_updated_at
    AFTER UPDATE ON api_keys
    FOR EACH ROW BEGIN
      UPDATE api_keys SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
    END;
  `).run();

  db.prepare(`
    CREATE TRIGGER IF NOT EXISTS trg_posts_updated_at
    AFTER UPDATE ON posts
    FOR EACH ROW BEGIN
      UPDATE posts SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
    END;
  `).run();

  dbSingleton = db;
  return dbSingleton;
}

module.exports = { getDatabase };