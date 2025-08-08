const { getDatabase } = require('../lib/db');
const { generateUtmParams, appendUtmToUrl } = require('../lib/utm');
const { shortenIfPossible } = require('../lib/bitly');

module.exports = function registerPostRoutes(app) {
  const db = getDatabase();

  app.get('/api/posts', (req, res) => {
    const rows = db.prepare('SELECT * FROM posts ORDER BY COALESCE(scheduled_at, created_at) DESC').all();
    res.json(rows);
  });

  app.get('/api/posts/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  });

  app.post('/api/posts', async (req, res) => {
    const {
      caption = '',
      media_url = '',
      affiliate_url = '',
      include_disclosure = true,
      utm = {},
      scheduled_at = null,
      target = 'webhook',
      use_bitly = false,
    } = req.body || {};

    try {
      const utmParams = generateUtmParams(utm);
      const linkWithUtm = affiliate_url ? appendUtmToUrl(affiliate_url, utmParams) : '';
      const finalLink = use_bitly && linkWithUtm ? (await shortenIfPossible(linkWithUtm)).url : linkWithUtm;

      const result = db.prepare(`
        INSERT INTO posts (caption, media_url, affiliate_url, include_disclosure, utm_params, shortened_url, scheduled_at, status, target)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        caption,
        media_url,
        affiliate_url,
        include_disclosure ? 1 : 0,
        utmParams,
        finalLink || null,
        scheduled_at,
        scheduled_at ? 'scheduled' : 'queued',
        target
      );

      const row = db.prepare('SELECT * FROM posts WHERE id = ?').get(result.lastInsertRowid);
      res.json(row);
    } catch (err) {
      res.status(500).json({ error: 'Failed to create post' });
    }
  });

  app.put('/api/posts/:id', (req, res) => {
    const { caption, media_url, affiliate_url, include_disclosure, scheduled_at, target } = req.body || {};
    const existing = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Not found' });
    db.prepare(`
      UPDATE posts SET caption = ?, media_url = ?, affiliate_url = ?, include_disclosure = ?, scheduled_at = ?, target = ? WHERE id = ?
    `).run(
      caption ?? existing.caption,
      media_url ?? existing.media_url,
      affiliate_url ?? existing.affiliate_url,
      typeof include_disclosure === 'boolean' ? (include_disclosure ? 1 : 0) : existing.include_disclosure,
      scheduled_at ?? existing.scheduled_at,
      target ?? existing.target,
      existing.id
    );
    const row = db.prepare('SELECT * FROM posts WHERE id = ?').get(existing.id);
    res.json(row);
  });

  app.delete('/api/posts/:id', (req, res) => {
    db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });
};