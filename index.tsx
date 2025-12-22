
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const container = document.getElementById('root');

if (!container) {
  console.error("Le conteneur #root est introuvable.");
} else {
  try {
    const root = createRoot(container);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (err) {
    container.innerHTML = `<div style="padding: 20px; color: white; font-family: sans-serif;">
      <h2>Erreur de démarrage</h2>
      <pre>${err instanceof Error ? err.message : String(err)}</pre>
      <button onclick="window.location.reload()">Réessayer</button>
    </div>`;
  }
}
