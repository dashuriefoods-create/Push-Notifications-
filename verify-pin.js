// Verifies the admin PIN against a Netlify environment variable.
// Set ADMIN_PIN in Netlify → Site settings → Environment variables.
// If ADMIN_PIN is not set, it falls back to the default 1905.
const crypto = require('crypto');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  try {
    const { pin } = JSON.parse(event.body || '{}');
    const correctPin = process.env.ADMIN_PIN || '1905';

    if (pin === correctPin) {
      // Short-lived session token so the browser doesn't need to keep the raw PIN around.
      const secret = process.env.SESSION_SECRET || 'ipoto-notify-default-secret';
      const expiry = Date.now() + 1000 * 60 * 60 * 4; // 4 hours
      const token = Buffer.from(`${expiry}.${crypto.createHmac('sha256', secret).update(String(expiry)).digest('hex')}`).toString('base64');
      return { statusCode: 200, body: JSON.stringify({ ok: true, token }) };
    }
    return { statusCode: 200, body: JSON.stringify({ ok: false }) };
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ ok: false, error: 'Bad request' }) };
  }
};
