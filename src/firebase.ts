import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Signed-in user if there is one (restored from the browser), without creating a new one.
export const currentUid = async (): Promise<string | null> => {
  await auth.authStateReady();
  return auth.currentUser?.uid ?? null;
};

// Creators get a silent anonymous account so only they can edit their invitation.
// It is kept in the browser, so the same person keeps edit rights after a reload.
export const ensureUser = async (): Promise<string> => {
  const uid = await currentUid();
  if (uid) return uid;
  try {
    const cred = await signInAnonymously(auth);
    return cred.user.uid;
  } catch (e) {
    // Anonymous sign-in not enabled in the Firebase console yet: keep the old
    // behaviour so sharing still works under the old (open) rules.
    console.warn('Anonymous sign-in unavailable, saving without an owner', e);
    return 'anonymous';
  }
};
