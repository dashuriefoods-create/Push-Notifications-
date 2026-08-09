// Sends a push notification to everyone subscribed to the chosen topic
// (businessId_category_subcategory), and saves it as an "advert" in Firestore
// so it also shows up in the landing page's Latest Specials feed.
//
// Sending here NEVER opens anyone's app — FCM only shows the OS notification.
// The app only opens/shows the in-app card if the person taps the notification
// (handled in firebase-messaging-sw.js).
const { getAdmin } = require('./_firebaseAdmin');
const { verifySessionToken } = require('./_verifySession');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  try {
    const body = JSON.parse(event.body || '{}');
    const { token, businessId, category, subcategory, topic, title, message, body: msgBody, imageUrl, docUrl } = body;
    const text = msgBody || message; // support either key

    if (!verifySessionToken(token)) {
      return { statusCode: 401, body: JSON.stringify({ ok: false, error: 'Not authorized. Please log in again.' }) };
    }
    if (!businessId || !topic || !title || !text) {
      return { statusCode: 400, body: JSON.stringify({ ok: false, error: 'Missing required fields' }) };
    }

    const admin = getAdmin();
    const messaging = admin.messaging();
    const db = admin.firestore();

    const dataPayload = {
      title, body: text, businessId,
      category: category || '', subcategory: subcategory || '',
      imageUrl: imageUrl || '', docUrl: docUrl || '',
    };

    await messaging.send({
      topic,
      // Sending as a DATA-ONLY message (no top-level "notification" key) puts the
      // service worker fully in control, so it can decide exactly how/when the
      // OS notification appears, and guarantees the app is never auto-opened.
      data: dataPayload,
      webpush: {
        headers: { Urgency: 'high' },
      },
    });

    await db.collection('notify_adverts').add({
      businessId, title, body: text,
      category: category || '', subcategory: subcategory || '',
      imageUrl: imageUrl || '', docUrl: docUrl || '',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch (e) {
    console.error(e);
    return { statusCode: 500, body: JSON.stringify({ ok: false, error: 'Send failed. Check Firebase Admin env vars.' }) };
  }
};
