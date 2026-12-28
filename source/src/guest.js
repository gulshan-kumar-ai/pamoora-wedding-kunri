/**
 * Personal links, first-visit state and the RSVP "replied" flag.
 *
 *   ?to=Sharma+Family   greets the guest by name on the opening doors and pre-fills the RSVP
 *   &n=4                pre-fills the number of guests
 *   ?intro              no longer needed: the opening doors show on every visit
 *   #events #venues #rsvp #invitation   open straight at that section
 *
 * The guest details are remembered on the device, then removed from the address
 * bar so a link copied from the browser does not carry someone else's name.
 */

import { wedding } from './config/wedding';

export const RSVP_KEY = wedding.rsvp.storageKey ?? 'double-royal-union-rsvp';
export const RSVP_EVENT = 'rsvp:change';
/** Sent by the dock's RSVP button: the RSVP section opens its form. */
export const RSVP_OPEN = 'rsvp:open';
export const SECTION_IDS = ['invitation', 'events', 'venues', 'rsvp'];

const GUEST_KEY = 'pamoora-guest';
const OPENED_KEY = 'pamoora-opened';

const store = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* private mode or storage disabled: the invite still works, it just won't remember */
    }
  },
};

const MAX_NAME_LEN = 64;

function cleanName(s) {
  const normalized = String(s || '').replace(/\s+/g, ' ').trim();
  if (normalized.length <= MAX_NAME_LEN) return normalized;
  const slice = normalized.slice(0, MAX_NAME_LEN + 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > 0 ? slice.slice(0, lastSpace) : normalized.slice(0, MAX_NAME_LEN);
  return cut.replace(/[,;:\s]+$/, '');
}

function readGuest(maxGuests) {
  const params = new URLSearchParams(window.location.search);
  const to = cleanName(params.get('to') || '');
  const n = Number.parseInt(params.get('n') || '', 10);
  if (to) {
    const guest = { to, n: Number.isFinite(n) ? Math.max(1, Math.min(maxGuests, n)) : null };
    store.set(GUEST_KEY, JSON.stringify(guest));
    return guest;
  }
  try {
    const saved = JSON.parse(store.get(GUEST_KEY) || 'null');
    return saved?.to ? saved : null;
  } catch {
    return null;
  }
}

const openedKey = (guest) => `${OPENED_KEY}:${guest?.to ?? ''}`;

export function markOpened(guest) {
  store.set(openedKey(guest), '1');
}

let boot = null;

/**
 * Worked out once per page load (outside React, so StrictMode's double render
 * can't consume the "first load this session" flag twice).
 */
export function getBoot(maxGuests) {
  if (boot) return boot;
  const params = new URLSearchParams(window.location.search);
  const guest = readGuest(maxGuests);
  const hashId = window.location.hash.slice(1);
  // Show the opening envelope on every reload and every link open so guests always begin at the first screen.
  const showGate = true;

  // Every opening of the link, and every reload, starts at the top of the card: the browser does not
  // put the guest back where they were.
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  boot = {
    guest,
    showGate,
    returning: false,
    hash: SECTION_IDS.includes(hashId) ? hashId : null,
  };

  if (['to', 'n', 'intro', 'chowk'].some((k) => params.has(k))) {
    ['to', 'n', 'intro', 'chowk'].forEach((k) => params.delete(k));
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  }
  return boot;
}

export function readRsvp() {
  try {
    return JSON.parse(store.get(RSVP_KEY) || 'null');
  } catch {
    return null;
  }
}

/** Saves { id, values, delivered: 'sheet' | 'whatsapp' | null, submittedAt } and tells the page. */
export function saveRsvp(record) {
  store.set(RSVP_KEY, JSON.stringify(record));
  window.dispatchEvent(new Event(RSVP_EVENT));
}

/** True once this guest's reply has been sent (not merely saved on the phone). */
export const hasReplied = () => !!readRsvp()?.delivered;
