
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';

// Enregistrement du Service Worker pour la PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(registration => {
      console.log('🚀 Service Worker enregistré avec succès:', registration.scope);
    }, err => {
      console.log('❌ Échec de l\'enregistrement du Service Worker:', err);
    });
  });
}

console.log("🚀 Lancement de l'application Focus...");

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  );
} else {
  console.error("❌ Erreur critique : Élément #root non trouvé dans le DOM.");
}
