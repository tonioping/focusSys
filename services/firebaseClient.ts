import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

export const getFirebaseConfig = () => {
  const storedConfig = localStorage.getItem('firebase_config');
  if (!storedConfig) return null;
  try {
    const parsed = JSON.parse(storedConfig);
    if (!parsed.apiKey) return null;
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
    // 1. Initialiser l'App
    app = getApps().length === 0 ? initializeApp(config) : getApp();
    
    // 2. Initialiser les services seulement si l'app est prête
    if (app) {
      auth = getAuth(app);
      db_fs = getFirestore(app);
      console.log("✅ Firebase : Services initialisés avec succès.");
    }
  } catch (err) {
    console.error("❌ Erreur critique d'initialisation Firebase :", err);
    // On laisse auth à null, ce qui déclenchera l'écran de config dans App.tsx
  }
}

export { app, auth, db_fs };