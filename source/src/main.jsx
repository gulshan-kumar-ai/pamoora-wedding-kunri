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

// No service worker any more: unregister any legacy SW and clean old caches.
try {
  navigator.serviceWorker
    ?.getRegistrations()
    .then((registrations) => registrations.forEach((registration) => registration.unregister()))
    .catch(() => {});
  window.caches
    ?.keys()
    .then((keys) => keys.filter((key) => key.startsWith('pamoora-wedding')).forEach((key) => caches.delete(key)))
    .catch(() => {});
} catch {
  /* service workers unavailable here */
}
