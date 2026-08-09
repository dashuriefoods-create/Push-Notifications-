const crypto = require('crypto');

function verifySessionToken(token) {
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const [expiry, sig] = decoded.split('.');
    const secret = process.env.SESSION_SECRET || 'ipoto-notify-default-secret';
    const expected = crypto.createHmac('sha256', secret).update(String(expiry)).digest('hex');
    if (sig !== expected) return false;
    if (Date.now() > Number(expiry)) return false;
    return true;
  } catch (e) {
    return false;
  }
}

module.exports = { verifySessionToken };
