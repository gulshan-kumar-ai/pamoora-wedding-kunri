/** Date formatting (English, Urdu, Sindhi) and calendar links (Google Calendar + downloadable .ics). */

/* Urdu and Sindhi names are written out here rather than left to the browser,
   which may not know Sindhi and words Urdu times inconsistently. */
const NAMES = {
  ur: {
    weekdays: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
    months: ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'],
    periods: { morning: 'صبح', noon: 'دوپہر', evening: 'شام', night: 'رات' },
    to: 'تا',
  },
  sd: {
    weekdays: ['آچر', 'سومر', 'اڱارو', 'اربع', 'خميس', 'جمعو', 'ڇنڇر'],
    months: ['جنوري', 'فيبروري', 'مارچ', 'اپريل', 'مئي', 'جون', 'جولاءِ', 'آگسٽ', 'سيپٽمبر', 'آڪٽوبر', 'نومبر', 'ڊسمبر'],
    periods: { morning: 'صبح', noon: 'منجهند', evening: 'شام', night: 'رات' },
    to: 'کان',
  },
};

const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/* Languages in Latin letters: English, and Italian (the Italian card; 24-hour times) */
const localeOf = (lang) => (lang === 'it' ? 'it-IT' : 'en-GB');
const shortWeekday = (d, lang) => (lang === 'it' ? ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'] : WEEKDAYS_EN)[d.weekday];
const nightWord = (lang) => (lang === 'it' ? 'notte' : 'night');

/** Calendar fields of an instant as seen in `timeZone`, or of a bare YYYY-MM-DD date. */
function parts(iso, timeZone) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m, d] = iso.split('-').map(Number);
    return { year: y, month: m - 1, day: d, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay(), hour: 0, minute: 0 };
  }
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  });
  const p = Object.fromEntries(f.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return {
    year: Number(p.year),
    month: Number(p.month) - 1,
    day: Number(p.day),
    weekday: WEEKDAYS_EN.indexOf(p.weekday),
    hour: Number(p.hour) % 24,
    minute: Number(p.minute),
  };
}

/** Thursday, 14 January 2027 · جمعرات، 14 جنوری 2027 */
export function formatDay(iso, timeZone, lang = 'en') {
  const n = NAMES[lang];
  if (!n) {
    return new Intl.DateTimeFormat(localeOf(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone }).format(new Date(iso));
  }
  const d = parts(iso, timeZone);
  return `${n.weekdays[d.weekday]}، ${d.day} ${n.months[d.month]} ${d.year}`;
}

/** 19 January 2027 · 19 جنوری 2027: a day without its weekday (takes YYYY-MM-DD or a time) */
export function formatDate(iso, timeZone, lang = 'en') {
  const d = parts(iso, timeZone);
  const n = NAMES[lang];
  const month = n ? n.months[d.month] : new Intl.DateTimeFormat(localeOf(lang), { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(d.year, d.month, 1)));
  return `${d.day} ${month} ${d.year}`;
}

/** 19 January · 19 جنوری: day and month without year (for map pins, in `timeZone`). */
export function formatMonthDay(iso, timeZone, lang = 'en') {
  const d = parts(iso, timeZone);
  const n = NAMES[lang];
  const month = n ? n.months[d.month] : new Intl.DateTimeFormat(localeOf(lang), { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(d.year, d.month, 1)));
  return `${d.day} ${month}`;
}

/** Epoch ms for an ISO timestamp or a bare YYYY-MM-DD date (at midnight in `timeZone`). */
export function toEpochMs(iso, timeZone = 'Asia/Karachi') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return new Date(iso).getTime();
  const [y, m, d] = iso.split('-').map(Number);
  const utcMid = Date.UTC(y, m - 1, d);
  const seen = parts(new Date(utcMid).toISOString(), timeZone);
  const seenMid = Date.UTC(seen.year, seen.month, seen.day, seen.hour, seen.minute);
  return utcMid - (seenMid - utcMid);
}

/** Thu 14 Jan · جمعرات 14 جنوری (the arrival-date choices; takes YYYY-MM-DD) */
export function formatShortDay(isoDate, lang = 'en') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate || '')) return '';
  const d = parts(isoDate);
  const n = NAMES[lang];
  if (!n) {
    const month = new Intl.DateTimeFormat(localeOf(lang), { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(d.year, d.month, 1)));
    return `${shortWeekday(d, lang)} ${d.day} ${month}`;
  }
  return `${n.weekdays[d.weekday]} ${d.day} ${n.months[d.month]}`;
}

/** A span of days (YYYY-MM-DD): 16–19 Jan · 16 تا 19 جنوری · 30 Jan – 2 Feb, kept on one line */
export function formatDayRange(from, to, lang = 'en') {
  return dayRange(from, to, lang).replace(/ /g, '\u00A0').replace('–', '–\u2060');
}

function dayRange(from, to, lang) {
  const a = parts(from);
  const b = parts(to);
  const n = NAMES[lang];
  const month = (d) =>
    n ? n.months[d.month] : new Intl.DateTimeFormat(localeOf(lang), { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(d.year, d.month, 1)));
  const sameMonth = a.month === b.month && a.year === b.year;
  if (n) return sameMonth ? `${a.day} ${n.to} ${b.day} ${month(b)}` : `${a.day} ${month(a)} ${n.to} ${b.day} ${month(b)}`;
  return sameMonth ? `${a.day}–${b.day} ${month(b)}` : `${a.day} ${month(a)} – ${b.day} ${month(b)}`;
}

/* An event starting after midnight (before 4 am) is "that night" to a guest: the Mehndi at 00:00 on
   Monday the 18th is Sunday night. On screen such events are dated to the evening before, so nobody
   arrives a day late; calendar files keep the exact time. */
const NIGHT_ENDS_HOUR = 4;
const NIGHT_OF = { ur: (w) => `${w} کی رات`, sd: (w) => `${w} جي رات` };
const startsAfterMidnight = (iso, timeZone) => !/^\d{4}-\d{2}-\d{2}$/.test(iso) && parts(iso, timeZone).hour < NIGHT_ENDS_HOUR;
/** Exact calendar YYYY-MM-DD in `timeZone` (use this for "today" / midnight-safe comparisons). */
export function calendarDateInZone(iso, timeZone) {
  const d = parts(iso, timeZone);
  return `${d.year}-${String(d.month + 1).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
}
/** YYYY-MM-DD of the day a guest would name for this start (or for a bare YYYY-MM-DD date). */
export function guestDate(iso, timeZone) {
  const at = startsAfterMidnight(iso, timeZone) ? new Date(Date.parse(iso) - 6 * 3600 * 1000).toISOString() : iso;
  return calendarDateInZone(at, timeZone);
}

/** An event's day: "Sunday night, 17 January 2027" for one starting at midnight on the 18th, else as formatDay. */
export function formatEventDay(iso, timeZone, lang = 'en') {
  if (!startsAfterMidnight(iso, timeZone)) return formatDay(iso, timeZone, lang);
  const d = parts(guestDate(iso, timeZone));
  const n = NAMES[lang];
  if (!n) {
    const month = new Intl.DateTimeFormat(localeOf(lang), { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(d.year, d.month, 1)));
    const weekday = new Intl.DateTimeFormat(localeOf(lang), { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(d.year, d.month, d.day)));
    return `${weekday} ${nightWord(lang)}, ${d.day} ${month} ${d.year}`;
  }
  return `${NIGHT_OF[lang](n.weekdays[d.weekday])}، ${d.day} ${n.months[d.month]} ${d.year}`;
}

/** Short form for lists: "Sun 17 Jan" or, after midnight, "Sun 17 Jan, night". */
export function formatEventShortDay(iso, timeZone, lang = 'en') {
  const day = formatShortDay(guestDate(iso, timeZone), lang);
  if (!startsAfterMidnight(iso, timeZone)) return day;
  return NAMES[lang] ? `${day}، ${NAMES[lang].periods.night}` : `${day}, ${nightWord(lang)}`;
}

/** An event's day in pieces, for the date badge on its card: { weekday: 'Sat', day: 16, month: 'Jan',
 *  night: '' }, or night: 'night' (رات) for one starting after midnight, dated to the evening before. */
export function eventDateParts(iso, timeZone, lang = 'en') {
  const d = parts(guestDate(iso, timeZone));
  const n = NAMES[lang];
  return {
    weekday: n ? n.weekdays[d.weekday] : shortWeekday(d, lang),
    day: d.day,
    month: n ? n.months[d.month] : new Intl.DateTimeFormat(localeOf(lang), { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(d.year, d.month, 1))),
    year: d.year,
    night: startsAfterMidnight(iso, timeZone) ? (n ? n.periods.night : nightWord(lang)) : '',
  };
}

/** 7:00 PM · Midnight · شام 7:00 · رات 11:30 */
export function formatTime(iso, timeZone, lang = 'en') {
  const n = NAMES[lang];
  if (!n) {
    const { hour, minute } = parts(iso, timeZone);
    if (lang === 'it') return `${hour}:${String(minute).padStart(2, '0')}`;
    if (hour === 0 && minute === 0) return 'Midnight';
    return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone }).format(new Date(iso));
  }
  const { hour, minute } = parts(iso, timeZone);
  const period = hour >= 4 && hour < 12 ? 'morning' : hour >= 12 && hour < 16 ? 'noon' : hour >= 16 && hour < 20 ? 'evening' : 'night';
  return `${n.periods[period]} ${hour % 12 || 12}:${String(minute).padStart(2, '0')}`;
}

export const formatTimeRange = (start, end, timeZone, lang) => `${formatTime(start, timeZone, lang)} – ${formatTime(end, timeZone, lang)}`;

/** 2027-02-12T10:00:00+05:00 → 20270212T050000Z */
const toUtcStamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/* An event whose time is not announced yet is saved as an all-day entry on its `date` (YYYY-MM-DD).
   Calendars take the end of an all-day entry as the next day. */
const dayStamp = (date) => date.replace(/-/g, '');
function dayAfter(date) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

/* The celebrations are all in Pakistan: calendars get its own clock time and zone, so an entry reads
   12:00 PM there whatever the guest's phone is set to. */
export const CALENDAR_ZONE = 'Asia/Karachi';

/** 2027-01-18T12:00:00+05:00 → 20270118T120000, as the clocks in Pakistan show it */
function toLocalStamp(iso) {
  const d = parts(iso, CALENDAR_ZONE);
  const two = (n) => String(n).padStart(2, '0');
  return `${d.year}${two(d.month + 1)}${two(d.day)}T${two(d.hour)}${two(d.minute)}00`;
}

/** A calendar needs an end. While the family has not confirmed one, an entry takes this long, and its
 *  notes say so (calEndTba); the invitation itself shows only the start. */
export const PLACEHOLDER_MINUTES = 60;
export const hasConfirmedEnd = ({ start, end }) => !!(start && end && Date.parse(end) > Date.parse(start));
export const calendarEnd = (event) =>
  hasConfirmedEnd(event) ? event.end : new Date(Date.parse(event.start) + PLACEHOLDER_MINUTES * 60_000).toISOString();

export function googleCalendarUrl({ title, start, end, date, details, location }) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: date ? `${dayStamp(date)}/${dayStamp(dayAfter(date))}` : `${toLocalStamp(start)}/${toLocalStamp(calendarEnd({ start, end }))}`,
    ctz: CALENDAR_ZONE,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

const escapeIcs = (s = '') => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

/** Fold long lines at 75 octets as RFC 5545 requires (never splitting a UTF-8 character). */
const fold = (line) => {
  const enc = new TextEncoder();
  const out = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = enc.encode(ch).length;
    const limit = out.length ? 74 : 75; // continuation lines start with a space
    if (bytes + size > limit) {
      out.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  out.push(current);
  return out.join('\r\n ');
};

const vevent = ({ id, title, start, end, date, details, location, tentative = false }) => [
  'BEGIN:VEVENT',
  `UID:${id}@double-royal-union`,
  `DTSTAMP:${toUtcStamp(new Date().toISOString())}`,
  ...(date
    ? [`DTSTART;VALUE=DATE:${dayStamp(date)}`, `DTEND;VALUE=DATE:${dayStamp(dayAfter(date))}`]
    : [`DTSTART;TZID=${CALENDAR_ZONE}:${toLocalStamp(start)}`, `DTEND;TZID=${CALENDAR_ZONE}:${toLocalStamp(calendarEnd({ start, end }))}`]),
  `SUMMARY:${escapeIcs(title)}`,
  `DESCRIPTION:${escapeIcs(details)}`,
  `LOCATION:${escapeIcs(location)}`,
  `STATUS:${tentative ? 'TENTATIVE' : 'CONFIRMED'}`,
  'BEGIN:VALARM',
  'TRIGGER:-PT3H',
  'ACTION:DISPLAY',
  `DESCRIPTION:${escapeIcs(title)}`,
  'END:VALARM',
  'END:VEVENT',
];

/* Pakistan Standard Time: five hours ahead all year, no daylight saving */
const VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  `TZID:${CALENDAR_ZONE}`,
  'BEGIN:STANDARD',
  'DTSTART:19700101T000000',
  'TZOFFSETFROM:+0500',
  'TZOFFSETTO:+0500',
  'TZNAME:PKT',
  'END:STANDARD',
  'END:VTIMEZONE',
];

/** One .ics calendar holding one or more events, each of them once however often it is listed. */
export function buildIcs(events, calendarName = '') {
  const list = [...new Map((Array.isArray(events) ? events : [events]).map((e) => [e.id, e])).values()];
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//A Double Royal Union//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...(calendarName ? [`X-WR-CALNAME:${escapeIcs(calendarName)}`] : []),
    `X-WR-TIMEZONE:${CALENDAR_ZONE}`,
    ...VTIMEZONE,
    ...list.flatMap(vevent),
    'END:VCALENDAR',
  ];
  return `${lines.map(fold).join('\r\n')}\r\n`;
}

/** Download a single event (`event`) or several (`[...]`, with a file name) as an .ics file. */
export function downloadIcs(events, fileName, calendarName) {
  const name = fileName ?? `${(Array.isArray(events) ? events[0] : events).id}.ics`;
  const blob = new Blob([buildIcs(events, calendarName)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
