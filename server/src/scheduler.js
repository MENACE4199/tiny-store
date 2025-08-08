const cron = require('node-cron');
const { getDatabase } = require('./lib/db');
const { publishViaWebhook } = require('./lib/publishers/webhook');
const { publishViaBuffer } = require('./lib/publishers/buffer');

async function processDuePosts() {
  const db = getDatabase();
  const nowIso = new Date().toISOString();
  const due = db.prepare(`
    SELECT * FROM posts
    WHERE status IN ('scheduled','queued')
      AND (scheduled_at IS NULL OR scheduled_at <= ?)
    ORDER BY COALESCE(scheduled_at, created_at) ASC
    LIMIT 5
  `).all(nowIso);

  for (const post of due) {
    try {
      db.prepare('UPDATE posts SET status = ? WHERE id = ?').run('sending', post.id);
      const text = post.include_disclosure ? `${post.caption} \n\n#ad` : post.caption;

      let result;
      if (post.target === 'buffer') {
        result = await publishViaBuffer({
          text,
          media_url: post.media_url,
          link: post.shortened_url || post.affiliate_url,
          scheduled_at: post.scheduled_at || null,
        });
      } else {
        const payload = {
          caption: text,
          media_url: post.media_url,
          link: post.shortened_url || post.affiliate_url,
          utm_params: post.utm_params,
          post_id: post.id,
        };
        result = await publishViaWebhook(payload);
      }

      db.prepare('UPDATE posts SET status = ?, published_at = CURRENT_TIMESTAMP, response = ? WHERE id = ?')
        .run('sent', JSON.stringify(result.data).slice(0, 5000), post.id);
    } catch (err) {
      db.prepare('UPDATE posts SET status = ?, response = ? WHERE id = ?')
        .run('failed', (err && err.message ? err.message : 'error').slice(0, 1000), post.id);
    }
  }
}

function startScheduler() {
  // every minute
  cron.schedule('* * * * *', () => {
    processDuePosts();
  });
}

module.exports = { startScheduler, processDuePosts };