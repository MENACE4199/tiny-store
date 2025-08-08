const axios = require('axios');
const { getDatabase } = require('../db');
const { decryptSecret } = require('../crypto');

function getWebhookUrl() {
  const db = getDatabase();
  const row = db.prepare('SELECT encrypted_value, iv, tag FROM api_keys WHERE name = ?').get('webhook_url');
  if (!row) return null;
  try {
    return decryptSecret({ ciphertext: row.encrypted_value, iv: row.iv, tag: row.tag });
  } catch (e) {
    return null;
  }
}

async function publishViaWebhook(payload) {
  const url = getWebhookUrl();
  if (!url) {
    throw new Error('Webhook URL not configured');
  }
  // Payload should be consumable by Zapier/Make/n8n
  const resp = await axios.post(url, payload, { timeout: 15000 });
  return { status: resp.status, data: resp.data };
}

module.exports = { publishViaWebhook };