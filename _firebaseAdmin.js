// Shared Firebase Admin SDK initializer.
// Set these three in Netlify → Site settings → Environment variables:
//   FIREBASE_PROJECT_ID
//   FIREBASE_CLIENT_EMAIL
//   FIREBASE_PRIVATE_KEY   (paste the full private key; keep the \n escapes)
// These come from Firebase Console → Project Settings → Service Accounts → Generate new private key.
const admin = require('firebase-admin');

let initialized = false;

function getAdmin() {
  if (!initialized) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
      }),
    });
    initialized = true;
  }
  return admin;
}

module.exports = { getAdmin };
