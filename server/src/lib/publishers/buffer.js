const axios = require('axios');
const { getDatabase } = require('../db');
const { decryptSecret } = require('../crypto');

function getBufferToken() {
  const db = getDatabase();
  const row = db.prepare('SELECT encrypted_value, iv, tag FROM api_keys WHERE name = ?').get('buffer_token');
  if (!row) return null;
  try {
    return decryptSecret({ ciphertext: row.encrypted_value, iv: row.iv, tag: row.tag });
  } catch (e) {
    return null;
  }
}

function getBufferProfileId() {
  const db = getDatabase();
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('buffer_profile_id');
  return row ? row.value : null;
}

async function publishViaBuffer({ text, media_url, link, scheduled_at }) {
  const token = getBufferToken();
  const profileId = getBufferProfileId();
  if (!token || !profileId) {
    throw new Error('Buffer token or profile ID not configured');
  }
  // Buffer API v2 (hypothetical simplified) - real endpoint may vary; adjust in README
  const payload = {
    profile_id: profileId,
    text,
    media: media_url ? [{ url: media_url }] : [],
    link,
    scheduled_at
  };
  const resp = await axios.post('https://api.buffer.com/2/updates/create.json', payload, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    timeout: 15000
  });
  return { status: resp.status, data: resp.data };
}

module.exports = { publishViaBuffer };