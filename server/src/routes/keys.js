const { getDatabase } = require('../lib/db');
const { encryptSecret, decryptSecret } = require('../lib/crypto');

module.exports = function registerKeyRoutes(app) {
  const db = getDatabase();

  // List configured keys (names only)
  app.get('/api/keys', (req, res) => {
    const rows = db.prepare('SELECT id, name, created_at, updated_at FROM api_keys ORDER BY name').all();
    res.json(rows);
  });

  // Get a key presence (no secret returned)
  app.get('/api/keys/:name', (req, res) => {
    const { name } = req.params;
    const row = db.prepare('SELECT id, name, created_at, updated_at FROM api_keys WHERE name = ?').get(name);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  });

  // Upsert an API key (encrypt)
  app.post('/api/keys', (req, res) => {
    const { name, value } = req.body;
    if (!name || !value) return res.status(400).json({ error: 'name and value required' });
    try {
      const enc = encryptSecret(value);
      const existing = db.prepare('SELECT id FROM api_keys WHERE name = ?').get(name);
      if (existing) {
        db.prepare('UPDATE api_keys SET encrypted_value = ?, iv = ?, tag = ? WHERE id = ?')
          .run(enc.ciphertext, enc.iv, enc.tag, existing.id);
      } else {
        db.prepare('INSERT INTO api_keys (name, encrypted_value, iv, tag) VALUES (?, ?, ?, ?)')
          .run(name, enc.ciphertext, enc.iv, enc.tag);
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to encrypt/store key' });
    }
  });

  // Settings: simple key/value
  app.get('/api/settings', (req, res) => {
    const rows = db.prepare('SELECT key, value FROM settings').all();
    res.json(rows);
  });

  app.post('/api/settings', (req, res) => {
    const { key, value } = req.body;
    if (!key) return res.status(400).json({ error: 'key required' });
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
      .run(key, value ?? '');
    res.json({ ok: true });
  });
};