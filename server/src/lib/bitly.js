const axios = require('axios');
const { getDatabase } = require('./db');
const { decryptSecret } = require('./crypto');

function getBitlyToken() {
  const db = getDatabase();
  const row = db.prepare('SELECT encrypted_value, iv, tag FROM api_keys WHERE name = ?').get('bitly_token');
  if (!row) return null;
  try {
    const token = decryptSecret({ ciphertext: row.encrypted_value, iv: row.iv, tag: row.tag });
    return token;
  } catch (e) {
    return null;
  }
}

async function shortenIfPossible(longUrl) {
  const token = getBitlyToken();
  if (!token) return { url: longUrl, shortened: false };
  try {
    const resp = await axios.post('https://api-ssl.bitly.com/v4/shorten', { long_url: longUrl }, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
    });
    if (resp.data && resp.data.link) {
      return { url: resp.data.link, shortened: true };
    }
    return { url: longUrl, shortened: false };
  } catch (err) {
    return { url: longUrl, shortened: false };
  }
}

module.exports = { shortenIfPossible };