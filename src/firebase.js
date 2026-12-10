import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  setPersistence,
  indexedDBLocalPersistence,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';

// This is the Firebase web app configuration. It is safe to include in a client app;
// access to user data must be protected by Firestore Security Rules.
const firebaseConfig = {
  apiKey: 'AIzaSyAqoGRJnW7qxJb0kVhhW1qCO09lZXvwm0Q',
  authDomain: 'my-money-planner-d7a69.firebaseapp.com',
  projectId: 'my-money-planner-d7a69',
  storageBucket: 'my-money-planner-d7a69.firebasestorage.app',
  messagingSenderId: '784578309027',
  appId: '1:784578309027:web:de64fbc782df85083d8816',
  measurementId: 'G-4FJ0RS2YR1',
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const firestore = getFirestore(firebaseApp);
const isNative = Capacitor.isNativePlatform();
const authPersistenceReady = isNative
  ? setPersistence(auth, indexedDBLocalPersistence).catch((error) => {
      console.warn('Could not enable persistent Firebase auth on this device:', error);
    })
  : Promise.resolve();

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

const $ = (id) => document.getElementById(id);
const gate = $('googleAuthGate');
const signInBtn = $('googleSignInBtn');
const signOutBtn = $('googleSignOutBtn');
const emailLabel = $('accountEmail');
const message = $('googleAuthMessage');
const appShell = $('app');
const pinScreen = $('lockScreen');
const syncStatus = $('syncStatus');
const LOCAL_KEY = 'moneyPlannerV2_data';
const DATA_KEYS = ['transactions', 'budgets', 'goals', 'recurring'];

let currentUser = null;
let stopCloudListener = null;
let applyingCloud = false;
let saveTimer = null;
let lastCloudJSON = '';
let attachSequence = 0;
let cloudReady = false;

function setStatus(text, error = false) {
  if (!syncStatus) return;
  syncStatus.textContent = text;
  syncStatus.style.color = error ? 'var(--bad)' : 'var(--good)';
}
function normalize(data = {}) {
  const out = {};
  for (const key of DATA_KEYS) out[key] = Array.isArray(data[key]) ? data[key] : [];
  return out;
}
function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])]));
  }
  return value;
}
function signature(value) {
  return JSON.stringify(stable(normalize(value)));
}
function readLocal() {
  try {
    return normalize(JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}'));
  } catch {
    return normalize();
  }
}
function writeLocal(data) {
  applyingCloud = true;
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(normalize(data)));
    if (typeof window.render === 'function') window.render();
  } finally {
    applyingCloud = false;
  }
}
function hasRecords(data) {
  return DATA_KEYS.some((key) => data[key].length > 0);
}
// Merge by record ID so the first cloud connection does not discard local records.
function mergeData(local, cloud) {
  const result = {};
  for (const key of DATA_KEYS) {
    const byId = new Map();
    for (const item of [...local[key], ...cloud[key]]) {
      const id = item && item.id != null ? String(item.id) : JSON.stringify(stable(item));
      byId.set(id, item);
    }
    result[key] = [...byId.values()];
  }
  return result;
}
async function writeCloud(ref, payload, statusText = 'Cloud sync: saved') {
  const clean = normalize(payload);
  await setDoc(ref, { ...clean, updatedAt: serverTimestamp() });
  lastCloudJSON = signature(clean);
  setStatus(statusText);
}

async function attachCloud(user) {
  const sequence = ++attachSequence;
  if (stopCloudListener) stopCloudListener();
  stopCloudListener = null;
  clearTimeout(saveTimer);
  cloudReady = false;
  const ref = doc(firestore, 'users', user.uid, 'planner', 'main');
  setStatus('Cloud sync: connecting…');

  try {
    const snap = await getDoc(ref);
    if (sequence !== attachSequence || currentUser?.uid !== user.uid) return;

    const local = readLocal();
    const cloud = snap.exists() ? normalize(snap.data()) : normalize();
    let chosen;
    if (!snap.exists() || (!hasRecords(cloud) && hasRecords(local))) {
      chosen = local;
      await writeCloud(ref, chosen, 'Cloud sync: backed up');
    } else if (!hasRecords(local) && hasRecords(cloud)) {
      chosen = cloud;
      writeLocal(chosen);
      lastCloudJSON = signature(chosen);
      setStatus('Cloud sync: restored');
    } else {
      chosen = mergeData(local, cloud);
      writeLocal(chosen);
      if (signature(chosen) !== signature(cloud)) {
        await writeCloud(ref, chosen, 'Cloud sync: merged and saved');
      } else {
        lastCloudJSON = signature(chosen);
        setStatus('Cloud sync: connected');
      }
    }

    if (sequence !== attachSequence || currentUser?.uid !== user.uid) return;
    cloudReady = true;
    stopCloudListener = onSnapshot(
      ref,
      (remoteSnap) => {
        if (sequence !== attachSequence || !remoteSnap.exists()) return;
        const remote = normalize(remoteSnap.data());
        const remoteSig = signature(remote);
        if (remoteSig === lastCloudJSON) {
          setStatus('Cloud sync: up to date');
          return;
        }
        const localNow = readLocal();
        const combined = mergeData(localNow, remote);
        const combinedSig = signature(combined);
        if (combinedSig !== signature(localNow)) writeLocal(combined);
        if (combinedSig !== remoteSig) {
          writeCloud(ref, combined, 'Cloud sync: changes merged').catch((error) => {
            setStatus(`Cloud sync error: ${error.message}`, true);
          });
        } else {
          lastCloudJSON = remoteSig;
          setStatus('Cloud sync: up to date');
        }
      },
      (error) => setStatus(`Cloud sync error: ${error.message}`, true),
    );
  } catch (error) {
    if (sequence === attachSequence) {
      cloudReady = false;
      setStatus(`Cloud sync error: ${error.message}`, true);
      console.error('Firestore connection failed:', error);
    }
  }
}

function uploadLocal() {
  if (!currentUser || applyingCloud || !cloudReady) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const user = currentUser;
    if (!user || !cloudReady) return;
    const payload = readLocal();
    if (signature(payload) === lastCloudJSON) return;
    setStatus('Cloud sync: saving…');
    try {
      await writeCloud(doc(firestore, 'users', user.uid, 'planner', 'main'), payload);
    } catch (error) {
      setStatus(`Cloud sync error: ${error.message}`, true);
      console.error('Planner cloud save failed:', error);
    }
  }, 600);
}
window.addEventListener('planner-data-changed', uploadLocal);

if (signInBtn) {
  signInBtn.addEventListener('click', async () => {
    signInBtn.disabled = true;
    if (message) message.textContent = 'Opening Google sign-in…';
    try {
      await authPersistenceReady;
      if (isNative) {
        // Native Google UI returns a Google ID token; Firebase JS Auth then creates
        // the session used by the Firebase JavaScript Firestore SDK below.
        const result = await FirebaseAuthentication.signInWithGoogle({ skipNativeAuth: true });
        const idToken = result?.credential?.idToken;
        if (!idToken) throw new Error('Google Sign-In returned no ID token. Check the Android Firebase app and Google OAuth setup.');
        await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
      } else {
        await signInWithPopup(auth, provider);
      }
    } catch (error) {
      console.error('Google sign-in error:', error);
      if (message) {
        message.textContent = error.code === 'auth/unauthorized-domain'
          ? 'This website domain is not authorised in Firebase Authentication.'
          : (error.message || 'Unable to sign in. Please try again.');
      }
    } finally {
      signInBtn.disabled = false;
    }
  });
}

if (signOutBtn) {
  signOutBtn.addEventListener('click', async () => {
    try {
      if (isNative) await FirebaseAuthentication.signOut();
      await signOut(auth);
    } catch (error) {
      alert(`Sign out failed: ${error.message}`);
    }
  });
}

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  cloudReady = false;
  if (stopCloudListener) stopCloudListener();
  stopCloudListener = null;
  clearTimeout(saveTimer);
  if (user) {
    if (gate) gate.hidden = true;
    if (signOutBtn) signOutBtn.hidden = false;
    if (emailLabel) emailLabel.textContent = user.displayName
      ? `${user.displayName} · ${user.email || ''}`
      : (user.email || 'Signed in');
    window.checkLock?.();
    attachCloud(user);
    window.dispatchEvent(new Event('planner-profile-check'));
  } else {
    ++attachSequence;
    if (gate) gate.hidden = false;
    if (signOutBtn) signOutBtn.hidden = true;
    if (emailLabel) emailLabel.textContent = '';
    appShell?.classList.add('hidden');
    pinScreen?.classList.add('hidden');
    setStatus('Cloud sync: signed out');
  }
});

// Service workers are useful for the website/PWA, but avoid stale cached bundles
// inside the native Capacitor WebView.
if ('serviceWorker' in navigator) {
  if (isNative) {
    navigator.serviceWorker.getRegistrations()
      .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
      .catch((error) => console.warn('Could not clear old service workers:', error));
  } else {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .catch((error) => console.warn('Service worker registration failed:', error));
    });
  }
}
