/* firebase-messaging-sw.js
   Must live at the SITE ROOT (e.g. https://yourbusiness.netlify.app/firebase-messaging-sw.js)
   Handles push notifications while the app is closed/backgrounded.
   - Receiving a push NEVER opens the app — it only shows the OS notification.
   - Tapping the notification opens/focuses the app and tells it to show the
     in-app notification card (coffee-brown / champagne-ivory, full-screen card).
*/
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

// ⚠️ Keep this in sync with PLATFORM_CONFIG.firebase in index.html
firebase.initializeApp({
  apiKey: "AIzaSyA_RzUGJNlPa8ImRFe0343bNePCGLgUOMY",
  authDomain: "business-notifications-8eeb5.firebaseapp.com",
  projectId: "business-notifications-8eeb5",
  storageBucket: "business-notifications-8eeb5.firebasestorage.app",
  messagingSenderId: "26513154014",
  appId: "1:26513154014:web:cf382934019262c200074f"
});

const messaging = firebase.messaging();
let lastPayload = null;

// Background message: show a plain OS notification only. Do NOT open/focus the app here.
messaging.onBackgroundMessage((payload) => {
  lastPayload = payload;
  const data = payload.data || {};
  const title = data.title || (payload.notification && payload.notification.title) || 'New notification';
  const options = {
    body: data.body || (payload.notification && payload.notification.body) || '',
    icon: data.iconUrl || undefined,
    image: data.imageUrl || (payload.notification && payload.notification.image) || undefined,
    data: data, // carries imageUrl, docUrl, title, body through to the click handler
    tag: data.businessId ? data.businessId + '-notify' : 'notify'
  };
  self.registration.showNotification(title, options);
});

// Notification click: focus an existing tab if open, otherwise open exactly one
// window at the site root — never a deep link — then hand the payload to the
// page so it can render the in-app card itself.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const payload = { title: event.notification.title, ...event.notification.data };

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({ type: 'SHOW_NOTIFY_CARD', payload: { data: payload } });
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/').then((newClient) => {
          // give the page a moment to finish loading before posting
          setTimeout(() => {
            if (newClient) newClient.postMessage({ type: 'SHOW_NOTIFY_CARD', payload: { data: payload } });
          }, 1200);
        });
      }
    })
  );
});
