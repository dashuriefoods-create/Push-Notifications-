// Subscribes a device's FCM token to the topics (category/subcategory combos)
// the user chose on the landing page. Runs server-side because topic
// subscription requires the Firebase Admin SDK (not available in browser JS).
const { getAdmin } = require('./_firebaseAdmin');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  try {
    const { token, topics } = JSON.parse(event.body || '{}');
    if (!token || !Array.isArray(topics)) {
      return { statusCode: 400, body: JSON.stringify({ ok: false, error: 'Missing token or topics' }) };
    }
    const admin = getAdmin();
    const messaging = admin.messaging();

    // Unsubscribe from all previously-known topics for this device isn't tracked
    // here for simplicity — each save just (re)subscribes to the current selection.
    await Promise.all(topics.map((t) => messaging.subscribeToTopic(token, t)));

    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch (e) {
    console.error(e);
    return { statusCode: 500, body: JSON.stringify({ ok: false, error: 'Subscribe failed. Check Firebase Admin env vars.' }) };
  }
};
