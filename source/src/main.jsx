import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { getBoot } from './guest';
import { wedding } from './config/wedding';
import { LANGUAGES } from './strings';

const rootEl = document.getElementById('root');
const boot = getBoot(wedding.rsvp.maxGuests);
const hasStaticGate =
  boot.showGate &&
  document.documentElement.lang === LANGUAGES[0].code &&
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

// Never let a service worker cache stale modules on localhost / dev; register versioned SW in production HTTP builds.
// The Italian and party cards have none of their own: two workers on one site would clear each other's caches.
if (!['it', 'party'].includes(import.meta.env.MODE) && typeof window !== 'undefined' && 'serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  const isLocalHost = import.meta.env.DEV || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
  window.addEventListener('load', () => {
    if (isLocalHost) {
      const hadController = !!navigator.serviceWorker.controller;
      Promise.all([
        navigator.serviceWorker.getRegistrations().then((regs) => Promise.all(regs.map((r) => r.unregister()))),
        'caches' in window ? caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))) : Promise.resolve(),
      ])
        .then(() => {
          if (hadController) window.location.reload();
        })
        .catch(() => {});
      return;
    }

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
