MY MONEY PLANNER V2 - CROSS-PLATFORM STARTER
===========================================

This folder is a first conversion of your uploaded index.html into a Vite + Capacitor project.
It keeps your planner UI, local storage keys, Firestore document path and existing Firebase web config.
It changes Firebase SDK imports to npm packages so the app can be bundled for native WebViews.

APP IDENTIFIERS
Android package: com.nasim.mymoneyplanner
iOS bundle ID:   com.nasim.mymoneyplanner
Firebase project: my-money-planner-d7a69

IMPORTANT STATUS
- This is a project scaffold, not a tested release APK/IPA.
- Native Google sign-in is wired through @capacitor-firebase/authentication, with its ID token exchanged
  into the Firebase JavaScript SDK so the existing Firestore code uses the Firebase JS auth session.
- Native OAuth setup is NOT complete until Firebase Android/iOS app registrations and Google OAuth
  client configuration files/IDs are added.
- Do not upload service-account JSON files, private keys, signing keys or real finance backups to GitHub.
- Keep the existing live GitHub Pages website unchanged until web build and sync tests pass.

WINDOWS PREREQUISITES
1. Install Node.js LTS (includes npm).
2. Install Android Studio and its Android SDK.
3. Open this folder in Terminal / PowerShell.
4. Run: npm install
5. Run: npm run build
6. Run: npx cap add android
7. Run: npx cap sync android
8. Run: npx cap open android

For iOS, on a cloud Mac or a Mac with Xcode:
1. Run npm install
2. Run npm run build
3. Run npx cap add ios
4. Run npx cap sync ios
5. Add Firebase's GoogleService-Info.plist to ios/App/App and complete Google URL scheme setup.
6. Open the iOS project in Xcode and configure signing.

FIREBASE SETUP STILL REQUIRED
Android:
- In Firebase Console, register an Android app with package com.nasim.mymoneyplanner.
- Add the SHA-1 certificate fingerprints for debug and later Play App Signing.
- Download google-services.json and put it in android/app/.
- Enable Google provider in Firebase Authentication.

iOS:
- Register an iOS app with bundle ID com.nasim.mymoneyplanner.
- Download GoogleService-Info.plist and add it to ios/App/App in Xcode.
- Add the iOS OAuth reversed client ID URL scheme as required by the Google Sign-In setup.
- Enable Google provider in Firebase Authentication.

WEB
- The Vite build output is dist/.
- Deploy the contents of dist/ to GitHub Pages only after verifying login, backup/restore,
  transaction CRUD and Firestore sync on a staging copy.
- Existing PWA manifest/service worker/icon assets were not included in the uploaded file. Copy the
  current working manifest.webmanifest, sw.js and icons/ directory from your live repo before release.

DATA SAFETY
The current app stores PIN and planner records in browser localStorage. The PIN is not encryption.
Test with dummy records first and export a JSON backup before changing app builds.
The current merge-by-ID logic unions records; it cannot reliably resolve concurrent edits/deletes to
an already-existing record. Before production rollout, add versioned conflict handling / tombstones.

NEXT STEP
Install Node.js LTS and Android Studio on Windows. Then we can run the first Android build and resolve
any build errors one at a time. iOS requires macOS + Xcode, so use a cloud Mac build service later.
