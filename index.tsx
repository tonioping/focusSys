
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

console.log("Démarrage de Focus System...");

const container = document.getElementById('root');

if (container) {
  const root = createRoot(container);
  root.render(<App />);
  console.log("React monté avec succès.");
} else {
  console.error("Conteneur #root introuvable dans le DOM.");
}
