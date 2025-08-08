const crypto = require('crypto');

function getMasterKey() {
  const key = process.env.MASTER_KEY;
  if (!key) {
    throw new Error('MASTER_KEY is required in environment for encryption');
  }
  // Accept base64 or hex or raw 32-bytes string
  if (key.length === 44 && key.endsWith('=')) {
    return Buffer.from(key, 'base64');
  }
  if (key.length === 64 && /^[0-9a-fA-F]+$/.test(key)) {
    return Buffer.from(key, 'hex');
  }
  const buf = Buffer.from(key);
  if (buf.length !== 32) {
    throw new Error('MASTER_KEY must be 32 bytes (use base64, hex, or 32-char binary via env)');
  }
  return buf;
}

function encryptSecret(plaintext) {
  const key = getMasterKey();
  const iv = crypto.randomBytes(12); // recommended size for GCM
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return { ciphertext: ciphertext.toString('base64'), iv: iv.toString('base64'), tag: tag.toString('base64') };
}

function decryptSecret({ ciphertext, iv, tag }) {
  const key = getMasterKey();
  const ivBuf = Buffer.from(iv, 'base64');
  const tagBuf = Buffer.from(tag, 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, ivBuf);
  decipher.setAuthTag(tagBuf);
  const plaintext = Buffer.concat([decipher.update(Buffer.from(ciphertext, 'base64')), decipher.final()]);
  return plaintext.toString('utf8');
}

module.exports = { encryptSecret, decryptSecret };