MY MONEY PLANNER V2 — UPDATED WEB PWA

Files:
- index.html: complete app with Google sign-in and per-user Firestore cloud sync
- manifest.webmanifest: corrected relative paths for GitHub Pages project sites
- sw.js: service worker for offline app-shell caching
- icons/: PWA icons
- firestore.rules: copy these rules into Firebase Console > Firestore Database > Rules

IMPORTANT SETUP:
1. Replace the repository's root index.html, manifest.webmanifest and sw.js with these files.
2. Keep the icons folder at the repository root.
3. In Firebase Console, create/enable a Cloud Firestore database.
4. Open Firestore Database > Rules, paste firestore.rules, and Publish.
5. In Firebase Authentication > Settings > Authorized domains, add:
   nasimft.github.io
6. Confirm Google is enabled under Firebase Authentication > Sign-in method.
7. GitHub Pages must serve the app over HTTPS.

Cloud sync:
- Each Google account gets a private document at users/{uid}/planner/main.
- Firestore rules restrict access to the signed-in user's own document.
- On a device's first sign-in, local records are uploaded if no cloud record exists.
- If cloud and local records both exist and differ, the app asks which copy to use.
- Changes sync between devices after sign-in.

SECURITY:
- Firebase web config/API key is a public client identifier, not a server secret.
- Never publish financial backups, passwords, service-account keys, or private credentials.
- Google sign-in is not bank-grade authentication; protect your Google account.
- The local PIN is only a screen lock, not encryption.


SMART WELCOME SETUP UPDATE
- First-time Google sign-in shows an optional setup questionnaire.
- Users can set their display name, monthly income, savings target, money goal and reminder preference.
- Answers are saved locally in this browser and can be edited in Settings > Personal setup.
- Notification permission is requested only when the user enables reminders. Browser notification scheduling is not guaranteed while the app is closed; OS/browser support and permissions apply.
