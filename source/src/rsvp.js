/**
 * RSVP data and delivery.
 *
 *  · Google Sheet (rsvp.endpoint): the reply is POSTed as JSON to the Apps Script in
 *    rsvp/google-apps-script.gs (or any endpoint that takes JSON). Each reply carries
 *    an id, so an edited reply updates its row instead of adding a second one.
 *  · WhatsApp (while there is no endpoint): the reply is written out as a message and
 *    opened in WhatsApp, addressed to the family number (rsvp.whatsapp), or for the
 *    guest to send to whoever invited them.
 */
import { wedding as english } from './config/wedding';
import { formatShortDay } from './components/events/calendar';

export const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const emptyValues = (guest) => ({
  name: guest?.to ?? '',
  attending: null, // 'yes' | 'no'
  weddings: [], // rsvp.weddings ids
  guests: guest?.n ?? 1,
  arrivalDate: '', // one of rsvp.arrivalDates, or '' (not travelling, or not sure yet)
  pickup: 'none', // 'none' | a rsvp.pickupFrom id
  note: '',
});

/** The celebrations an earlier reply's chosen events or wedding ids fall in. */
function mapLegacyWeddings(ids) {
  if (!Array.isArray(ids)) return [];
  const mapped = new Set();
  for (const id of ids) {
    if (english.rsvp.weddings.some((w) => w.id === id)) mapped.add(id);
    else if (id === 'grouve-payal') {
      mapped.add('kunri');
      mapped.add('mithi');
    } else if (id === 'gulshan-prena') {
      mapped.add('karachi');
    }
  }
  return [...mapped];
}

function weddingsOfEvents(eventIds) {
  if (!Array.isArray(eventIds)) return [];
  const days = english.events.filter((e) => eventIds.includes(e.id)).map((e) => (e.start ?? e.date).slice(0, 10));
  return english.rsvp.weddings.filter((w) => days.some((d) => d >= w.from && d <= w.to)).map((w) => w.id);
}

/**
 * Bring a reply saved by an earlier version of the page into today's shape. The very
 * first replies were stored as bare values on the guest's phone only, so they are marked
 * undelivered and the guest is asked to send them.
 */
export function normalizeSaved(saved, guest) {
  if (!saved) return null;
  const old = saved.values ?? saved;
  const base = emptyValues(guest);
  const { rsvp } = english;
  const guests = Number(old.guests);
  const values = {
    name: typeof old.name === 'string' ? old.name : base.name,
    attending: old.attending === 'no' ? 'no' : 'yes',
    weddings: Array.isArray(old.weddings)
      ? mapLegacyWeddings(old.weddings)
      : weddingsOfEvents(old.events),
    guests: Number.isFinite(guests) ? Math.max(1, Math.min(rsvp.maxGuests, Math.round(guests))) : base.guests,
    arrivalDate: rsvp.arrivalDates.includes(old.arrivalDate) ? old.arrivalDate : '',
    pickup: rsvp.pickupFrom.some((p) => p.id === old.pickup) ? old.pickup : 'none',
    note: typeof old.note === 'string' ? old.note : '',
  };
  return saved.values ? { ...saved, values } : { id: newId(), delivered: null, values };
}

/** Field errors in the order the fields appear, so the first one can be focused. */
export function validate(v, t) {
  const e = {};
  if (v.name.trim().length < 2) e.name = t('errName');
  if (!v.attending) e.attending = t('errAttending');
  if (v.attending === 'yes' && v.weddings.length === 0) e.weddings = t('errWeddings');
  return e;
}

/** Label for each chosen celebration, in the order of rsvp.weddings. */
export const weddingNames = (ids, wedding, t) =>
  wedding.rsvp.weddings
    .filter((w) => ids.includes(w.id))
    .map((w) => {
      if (w.labelKey && t) return t(w.labelKey);
      if (w.couple != null) {
        const c = wedding.couples[w.couple];
        return `${c.groom} & ${c.bride}`;
      }
      return w.id;
    });

/** One row for the Google Sheet, always in English so the sheet stays consistent. */
export function sheetPayload({ id, values: v, guest, language, honeypot = '' }) {
  const yes = v.attending === 'yes';
  const pickup = english.rsvp.pickupFrom.find((p) => p.id === v.pickup);
  const enLabels = {
    kunri: 'Kunri Celebrations',
    mithi: 'Mithi Baraat',
    karachi: 'Karachi Baraat',
  };
  return {
    id,
    submittedAt: new Date().toISOString(),
    attending: yes ? 'Yes' : 'No',
    name: v.name.trim(),
    weddings: yes ? v.weddings.map((id) => enLabels[id] || id).join(', ') : '',
    guests: yes ? v.guests : 0,
    arrivalDate: yes && v.arrivalDate ? formatShortDay(v.arrivalDate, 'en') : '',
    pickup: yes ? (pickup ? pickup.label : 'None') : '',
    note: v.note.trim(),
    invitedAs: guest?.to ?? '',
    language,
    website: honeypot,
  };
}

/**
 * The reply as a WhatsApp message, in the guest's language:
 *
 *   🙏 RSVP — #JudwaaKiShaadi
 *   Name: …
 *   Attending: Yes
 *   Weddings: Grouve & Payal, Gulshan & Prena
 *   Guests: 3
 *   Arriving: Sat 16 Jan
 *   Pickup: Hyderabad
 *   Message: …
 */
export function whatsAppText({ values: v, wedding, t, language }) {
  const yes = v.attending === 'yes';
  const pickup = wedding.rsvp.pickupFrom.find((p) => p.id === v.pickup);
  const hashtag = wedding.footer?.hashtag;
  return [
    `🙏 ${t('waTitle')}${hashtag ? ` — ${hashtag}` : ''}`,
    `${t('waName')}: ${v.name.trim()}`,
    `${t('waAttending')}: ${yes ? t('yes') : t('no')}`,
    yes && `${t('sumWeddings')}: ${weddingNames(v.weddings, wedding, t).join(t('comma'))}`,
    yes && `${t('sumGuests')}: ${v.guests}`,
    yes && v.arrivalDate && `${t('sumArrival')}: ${formatShortDay(v.arrivalDate, language)}`,
    yes && `${t('sumPickup')}: ${pickup ? pickup.label : t('pickupNoneShort')}`,
    v.note.trim() && `${t('waMessage')}: ${v.note.trim()}`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** wa.me link: to the family number if there is one, otherwise WhatsApp asks the guest whom to send it to. */
export const whatsAppLink = (number, text) => `https://wa.me/${number ? String(number).replace(/\D/g, '') : ''}?text=${encodeURIComponent(text)}`;

/**
 * POST a reply to the configured endpoint. Resolves only when the endpoint
 * confirms it; anything else (offline, timeout, a sign-in page because the
 * script was deployed for "Only myself") rejects, so the guest is offered WhatsApp.
 */
export async function postToEndpoint(endpoint, payload) {
  const appsScript = /script\.google(usercontent)?\.com/.test(endpoint);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'omit',
      // Apps Script cannot answer a CORS preflight, so send it a "simple" text/plain request (still JSON)
      headers: appsScript ? { 'Content-Type': 'text/plain;charset=utf-8' } : { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`RSVP failed: ${res.status}`);
    if (appsScript) {
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || 'RSVP was not accepted');
    }
  } finally {
    clearTimeout(timer);
  }
}
