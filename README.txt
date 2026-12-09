# My Money Planner V2 — Web / PWA package

## What's included
- `index.html`: the existing My Money Planner V2 HTML app, adapted for PWA installation.
- `manifest.webmanifest`: app name, display mode and icons.
- `sw.js`: basic offline app-shell caching.
- `icons/`: 192px, 512px and Apple touch icons.

## Free publishing with GitHub Pages
1. Create/sign in to a GitHub account.
2. Create a new public repository, e.g. `my-money-planner`.
3. Upload the contents of this folder (not the ZIP itself) to the repository root.
4. In the repository, open Settings → Pages.
5. Under Build and deployment, choose Deploy from a branch.
6. Choose branch `main` and folder `/ (root)`, then Save.
7. Wait for GitHub Pages to publish and open the provided HTTPS URL.

## Install
- Android / Chrome: open the HTTPS site and choose Install app (or browser menu → Install app / Add to Home screen).
- iPhone / Safari: open the HTTPS site → Share → Add to Home Screen.

## Important data and privacy note
This planner currently stores transactions, budgets, goals, recurring items and PIN in browser `localStorage`. That means data is stored separately in each browser/device and is NOT automatically synced between Android, iPhone, desktop, or the Android APK. The PIN is a simple local screen lock, not encryption. The app has CSV export and JSON backup/restore; back up data before changing devices or clearing browser data.

This package does not add accounts, cloud backup, multi-device sync, bank connections, or server-side encryption. Those require a secure backend and a privacy/security design before collecting real financial data.
