# SALCOMS Notify — Multi-Business Push Notification Platform

## What's in here

```
public/
  index.html                    → landing page TEMPLATE (copy per business, edit BUSINESS_CONFIG)
  firebase-messaging-sw.js      → service worker, handles background push (must stay at site root)
  business-requirements.html    → public intake form for new businesses (uses Netlify Forms, no backend needed)
  admin-x7f2k9/index.html       → hidden admin panel (PIN-gated, not linked from anywhere)
  robots.txt                    → blocks the admin path from search engines
netlify/functions/
  verify-pin.js                 → checks the PIN against the ADMIN_PIN env var (default 1905)
  subscribe-topic.js            → subscribes a device to chosen notification topics
  send-notification.js          → sends the push + saves it to the landing page's specials feed
  _firebaseAdmin.js              → shared Firebase Admin SDK setup
  _verifySession.js              → shared session-token check
netlify.toml, package.json
```

## One-time setup

**1. Firebase project** — using `business-notifications-8eeb5`
- ✅ Web config is already wired into `public/index.html` and `public/firebase-messaging-sw.js`
- In the Firebase Console for `business-notifications-8eeb5`, make sure **Cloud Messaging** and **Firestore** are enabled (create a Firestore database in production mode if it doesn't have one yet)
- Project Settings → Cloud Messaging → "Web Push certificates" → generate a **VAPID key** → paste it into `vapidKey` in `public/index.html` (still a placeholder)
- Project Settings → Service Accounts → **Generate new private key**, or create a scoped service account in this same project (Firebase Cloud Messaging API Admin + Cloud Datastore User roles) — you'll need its `project_id`, `client_email`, and `private_key` for the Netlify env vars below

**2. Cloudinary** (free tier is fine)
- Create an account at cloudinary.com
- Settings → Upload → **Add upload preset** → set **Signing Mode: Unsigned** → save, note the preset name
- Note your **Cloud name** from the dashboard

**3. Netlify environment variables**
Site settings → Environment variables → add:
| Key | Value |
|---|---|
| `ADMIN_PIN` | your admin PIN (defaults to `1905` if not set) |
| `SESSION_SECRET` | any random long string |
| `FIREBASE_PROJECT_ID` | from the service account JSON |
| `FIREBASE_CLIENT_EMAIL` | from the service account JSON |
| `FIREBASE_PRIVATE_KEY` | from the service account JSON (paste as-is, keep the `\n`s) |

**4. Fill in the placeholders in the code**
- `public/index.html` → `PLATFORM_CONFIG.firebase` and `vapidKey`
- `public/firebase-messaging-sw.js` → the same Firebase web config
- `public/admin-x7f2k9/index.html` and `public/business-requirements.html` → `CLOUDINARY_CLOUD_NAME` and `CLOUDINARY_UPLOAD_PRESET`

**5. Deploy to Netlify** (drag-and-drop the folder, or connect the repo). Netlify will pick up `netlify.toml` automatically and install `firebase-admin` for the functions.

## Adding a new business

1. Send them the link to `business-requirements.html` — they fill it in, submission lands in **Netlify → Forms** on your dashboard.
2. Duplicate `public/index.html` into a new folder, e.g. `public/spaza-king/index.html`.
3. Edit the `BUSINESS_CONFIG` block at the top with their name, colours, logo URL, and categories.
4. Deploy — their page is live at `yoursite.netlify.app/spaza-king/`.

## Sending a notification

1. Go to `yoursite.netlify.app/admin-x7f2k9/` (bookmark it — it's intentionally not linked anywhere public).
2. Enter the PIN.
3. Enter the exact **Business ID**, category, and (optional) subcategory that match what's in that business's `BUSINESS_CONFIG`.
4. Add a title, message, optional image and/or document, and send.

## How the notification card behaves

- Sending a notification **never opens anyone's app** — devices just get a normal OS notification.
- Tapping that notification opens/focuses the app and shows a **full-screen coffee-brown card with champagne-ivory text**, large fonts, image/document if attached, and an ✕ to close. This is fixed across every business — it doesn't follow each business's custom colours, so it reads consistently.
- If someone has the app open already (foreground), the same card appears instantly without any OS notification.

## Keeping the admin panel private

- It isn't linked from any page and is blocked in `robots.txt`.
- The PIN gate stops casual access. For stronger protection, Netlify's paid plans offer **Password Protection / Visitor Access** at the site or path level — worth turning on for `/admin-x7f2k9/` if this handles real business data.
- Consider renaming the `admin-x7f2k9` folder to something only you know before going live.

## Known limits of this first build

- Business requirements submissions go to Netlify Forms (not Firestore), so you'll copy the details into each business's `BUSINESS_CONFIG` by hand — matches how you've customised other client apps.
- The admin panel doesn't auto-list existing businesses/categories; you type the Business ID/category to match the landing page. If you want a dropdown pulled from Firestore instead, that's a small follow-up.
