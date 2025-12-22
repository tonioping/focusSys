import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

export const getFirebaseConfig = () => {
  const storedConfig = localStorage.getItem('firebase_config');
  if (!storedConfig) return null;
  try {
    const parsed = JSON.parse(storedConfig);
    // On vérifie que les champs essentiels sont là
    if (!parsed.apiKey || !parsed.projectId) return null;
    return parsed;
  } catch (e) {
    localStorage.removeItem('firebase_config');
    return null;
  }
};

export const saveFirebaseConfig = (config: any) => {
  localStorage.setItem('firebase_config', JSON.stringify(config));
};

export const clearFirebaseConfig = () => {
  localStorage.clear();
  window.location.reload();
};

const config = getFirebaseConfig();

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db_fs: Firestore | null = null;

if (config) {
  try {
    // Initialisation séquentielle stricte
    app = getApps().length === 0 ? initializeApp(config) : getApp();
    if (app) {
      auth = getAuth(app);
      db_fs = getFirestore(app);
      console.log("✅ Firebase connecté");
    }
  } catch (err) {
    console.error("❌ Échec initialisation Firebase:", err);
  }
}

export { app, auth, db_fs };