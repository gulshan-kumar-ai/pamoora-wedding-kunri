import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { getBoot } from './guest';
import { wedding } from './config/wedding';

const rootEl = document.getElementById('root');
const boot = getBoot(wedding.rsvp.maxGuests);
const hasStaticGate =
  boot.showGate &&
  document.documentElement.lang === 'en' &&
  !!rootEl?.querySelector('[data-static-gate]');

if (hasStaticGate) {
  ReactDOM.hydrateRoot(rootEl, <App />);
} else {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}

// Register versioned service worker for fast repeat opens while ensuring fresh updates.
if (typeof window !== 'undefined' && 'serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    const hadController = !!navigator.serviceWorker.controller;
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    navigator.serviceWorker
      .register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  });
}
