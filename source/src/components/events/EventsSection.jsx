import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n';
import SectionHeading from '../ui/SectionHeading';
import { mehrabPath } from '../layout/mehrab';
import CalendarMenu from './CalendarMenu';
import {
  calendarDateInZone,
  downloadIcs,
  eventDateParts,
  formatEventDay,
  formatEventShortDay,
  formatTime,
  formatTimeRange,
  guestDate,
  toEpochMs,
} from './calendar';

const DRESS_CHIPS = {
  sindoor: 'var(--sindoor)',
  marigold: 'var(--marigold)',
  gold: 'var(--gold)',
  ivory: 'var(--ivory)',
  yellow: '#F2C94C',
  green: '#3A7A4F',
  pink: '#D97090',
};

const BADGE_W = 54;
const BADGE_H = 88;
const BADGE_OUTER = mehrabPath(BADGE_W - 2, BADGE_H - 2, { x: 1, y: 1, lobes: 3, spring: 0.3 });
const BADGE_INNER = mehrabPath(BADGE_W - 10, BADGE_H - 10, { x: 5, y: 5, lobes: 3, spring: 0.3 });

const MITHI_DAYS = new Set(['2027-01-17', '2027-01-18', '2027-01-20']);
const KARACHI_DAYS = new Set(['2027-01-30', '2027-01-31']);

const dayOf = (event) => event.start ?? event.date;
const isTimed = (event) => !!(event.start && event.end);

const directionsFor = (venue) =>
  venue?.mapUrl || (venue?.mapQuery ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(venue.mapQuery)}` : null);

function DetailIcon({ kind }) {
  const props = {
    viewBox: '0 0 16 16',
    className: 'mt-[2px] h-3.5 w-3.5 shrink-0 text-gold-light',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.4',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  if (kind === 'time') {
    return (
      <svg {...props}>
        <circle cx="8" cy="8" r="6" />
        <path d="M8 4.8v3.4l2.2 1.3" />
      </svg>
    );
  }
  if (kind === 'venue') {
    return (
      <svg {...props}>
        <path d="M8 14s-4.5-3.8-4.5-7.2a4.5 4.5 0 1 1 9 0C12.5 10.2 8 14 8 14z" />
        <circle cx="8" cy="6.8" r="1.5" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M9.5 2.5c2.6.6 4 2.9 3.5 5.5-.6 3.2-3.7 5.6-7.2 5.5C3.4 13.4 2 11.9 2.2 10c.2-2 2.4-2.8 3.9-1.8.6-2.3 1.2-4.4 3.4-5.7z" />
      <circle cx="9" cy="8" r="1.2" />
    </svg>
  );
}

function DressDots({ colors }) {
  if (!colors?.length) return null;
  return (
    <span className="ms-1.5 inline-flex translate-y-[1px] items-center gap-1 align-baseline" aria-hidden="true">
      {colors.map((c, i) => (
        <span key={i} className="inline-block h-2 w-2 rounded-full ring-1 ring-gold-light/70" style={{ backgroundColor: DRESS_CHIPS[c] || c }} />
      ))}
    </span>
  );
}

function Corner({ className }) {
  return (
    <svg viewBox="0 0 22 22" className={`pointer-events-none absolute h-[16px] w-[16px] text-gold ${className}`} fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" aria-hidden="true">
      <path d="M1.5 12.5V7a5.5 5.5 0 0 1 5.5-5.5h5.5" />
      <path d="M5 9.5V8a3 3 0 0 1 3-3h1.5" strokeOpacity="0.7" />
      <path d="M13.2 10.6l1.6 1.6-1.6 1.6-1.6-1.6z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function DateBadge({ iso, timeZone, language }) {
  const d = eventDateParts(iso, timeZone, language);
  return (
    <div className="relative shrink-0" style={{ width: BADGE_W, height: BADGE_H }}>
      <svg viewBox={`0 0 ${BADGE_W} ${BADGE_H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d={BADGE_OUTER} fill="rgba(20,4,8,0.28)" stroke="#C9A24B" strokeWidth="1.1" />
        <path d={BADGE_INNER} fill="none" stroke="#C9A24B" strokeOpacity="0.45" strokeWidth="0.7" />
        <path d="M27 9l1.9 1.9-1.9 1.9-1.9-1.9z" fill="#E2CA82" />
      </svg>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[10px] flex flex-col items-center leading-none">
        <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.14em] text-gold-light/90 rtl:text-[10.5px]">{d.weekday}</span>
        <span className="gold-foil mt-0.5 font-caps text-[23px] font-semibold leading-none">{d.day}</span>
        <span className="mt-0.5 font-caps text-[10.5px] font-semibold uppercase tracking-[0.1em] text-gold-pale rtl:text-[11.5px]">{d.month}</span>
        <span className="mt-0.5 font-sans text-[8.5px] font-medium uppercase tracking-[0.18em] text-gold-light/70 rtl:text-[10px]">{d.night || d.year}</span>
      </div>
    </div>
  );
}

const muhuratText = (event, timeZone, language) =>
  event.muhurat && (typeof event.muhurat === 'string' ? event.muhurat : formatTimeRange(event.muhurat.start, event.muhurat.end, timeZone, language));

function toCalendarEvent(event, venue, { t, language, timeZone, confirmed }) {
  const muhurat = muhuratText(event, timeZone, language);
  return {
    id: event.id,
    title: event.title,
    ...(event.start ? { start: event.start, end: event.end } : { date: event.date }),
    location: venue ? `${venue.name ?? t('venueTba')}${t('comma')}${venue.address}` : '',
    tentative: !confirmed || !event.start,
    details: [
      event.description,
      event.hostedBy && t('calHosted', { v: event.hostedBy }),
      event.dressCode && t('calDress', { v: event.dressCode }),
      muhurat && t('calMuhurat', { v: muhurat }),
      event.start && !event.end && event.route && `${t('arrives', { place: event.route.to })}: ${t('timeTba')}`,
      !event.start && t('calTimeTba'),
      event.start && !confirmed && t('calProvisional'),
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

/** Subtle marker colour by event type: ritual (gold), festive music/haldi (marigold), procession/feast (sindoor-gold). */
function markerTone(motif, hasRoute) {
  if (hasRoute) return 'border-gold-pale bg-sindoor';
  if (motif === 'dhol') return 'border-gold-light bg-marigold';
  return 'border-gold-light bg-gold/80';
}

function EventRow({ event, venue, calEvent, timeZone, confirmed, flag, last, calendarName }) {
  const { t, language } = useLanguage();
  const time = event.start
    ? isTimed(event) && !event.route
      ? formatTimeRange(event.start, event.end, timeZone, language)
      : formatTime(event.start, timeZone, language)
    : t('timeTba');
  const place = venue ? venue.name ?? `${t('venueTba')}${t('comma')}${venue.town ?? t('kunri')}` : '';
  const directions = directionsFor(venue);

  const openVenue = () => {
    window.dispatchEvent(new CustomEvent('venue:select', { detail: { venueId: event.venueId } }));
    document.getElementById('venues')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <li id={`event-${event.id}`} className="grid scroll-mt-24 grid-cols-[4.25rem_1.25rem_minmax(0,1fr)] rtl:grid-cols-[5.35rem_1.25rem_minmax(0,1fr)] sm:grid-cols-[4.8rem_1.5rem_minmax(0,1fr)] sm:rtl:grid-cols-[5.9rem_1.5rem_minmax(0,1fr)]">
      <p className="whitespace-nowrap pt-[0.18rem] text-end font-sans text-[12.5px] font-semibold leading-tight tabular-nums text-gold-light sm:text-[13.5px]">
        <span className="sr-only">{t('time')}: </span>
        {time}
      </p>

      <span aria-hidden="true" className="relative flex justify-center">
        {!last && <span className="absolute bottom-0 top-[0.95rem] w-px bg-gradient-to-b from-gold/65 to-gold/20" />}
        <span className={`relative mt-[0.42rem] h-[9px] w-[9px] rotate-45 border shadow-[0_0_0_3px_rgba(98,16,42,0.95)] ${markerTone(event.motif, !!event.route)}`} />
      </span>

      <div className={`min-w-0 ${last ? '' : 'pb-3 sm:pb-3.5'}`}>
        {flag && (
          <span className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-gold-light bg-gradient-to-b from-gold-pale to-gold-light px-2.5 py-0.5 font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-crimson-dark rtl:tracking-normal">
            <span className="h-1.5 w-1.5 rounded-full bg-sindoor" aria-hidden="true" />
            {flag}
          </span>
        )}
        <h4 className="text-balance font-display text-[1.15rem] font-semibold leading-[1.18] text-gold-pale sm:text-[1.24rem]">
          {event.title}
          {event.start && !confirmed && (
            <span className="ms-2 inline-block rounded-full bg-marigold/20 px-2 py-0.5 align-middle font-sans text-[12px] font-semibold text-marigold">
              {t('provisional')}
            </span>
          )}
        </h4>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-sans text-[13px] text-ivory/95">
          {event.route ? (
            <span className="inline-flex items-center gap-1.5">
              <DetailIcon kind="venue" />
              {t('departs', { place: venue?.name ?? event.route.from })} → {event.route.to}
            </span>
          ) : (
            place && (
              <button
                type="button"
                onClick={openVenue}
                className="-my-2 inline-flex min-h-[44px] items-center gap-1.5 py-2 text-start transition hover:text-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                title={t('venueInfoLink')}
              >
                <DetailIcon kind="venue" />
                <span className="underline decoration-gold/35 underline-offset-2">{place}</span>
              </button>
            )
          )}
          {event.dressCode && (
            <span className="inline-flex items-center gap-1 text-ivory/90">
              <DetailIcon kind="dress" />
              {event.dressCode}
              <DressDots colors={event.dressColors} />
            </span>
          )}
        </div>

        {/* Single compact inline action row with 44px touch targets */}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
          {directions && (
            <a
              href={directions}
              target="_blank"
              rel="noopener noreferrer"
              className="-my-2 inline-flex min-h-[44px] items-center gap-1 py-2 font-sans text-[12.5px] font-medium text-gold-light underline decoration-gold/45 underline-offset-2 transition hover:text-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {t('directions')}
            </a>
          )}
          <button
            type="button"
            onClick={() => downloadIcs(calEvent, `${event.id}.ics`, calendarName)}
            className="-my-2 inline-flex min-h-[44px] items-center gap-1 py-2 font-sans text-[12.5px] font-medium text-gold-light underline decoration-gold/45 underline-offset-2 transition hover:text-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {t('addEventCalendar')}
          </button>
        </div>
      </div>
    </li>
  );
}

function DayPanel({ day, venueById, calById, timeZone, confirmed, pointer, calendarName }) {
  const { t, language } = useLanguage();
  const arrow = language === 'en' ? '→' : '←';
  const routes = day.items.filter(({ event }) => event.route).map(({ event }) => event.route);
  const towns = [
    ...new Set(
      day.items
        .map(({ event }) => (event.route ? `${event.route.from} ${arrow} ${event.route.to}` : venueById[event.venueId]?.town))
        .filter(Boolean),
    ),
  ].filter((town) => !routes.some((r) => r.from === town));

  return (
    <article aria-labelledby={`events-day-${day.day}`} className="event-card relative h-full rounded-[16px] border border-gold/70 p-4 sm:p-5">
      <span aria-hidden="true" className="pointer-events-none absolute inset-[5px] rounded-[12px] border border-gold/30" />
      <Corner className="start-[3px] top-[3px] rtl:-scale-x-100" />
      <Corner className="end-[3px] top-[3px] -scale-x-100 rtl:scale-x-100" />
      <Corner className="bottom-[3px] start-[3px] -scale-y-100 rtl:-scale-100" />
      <Corner className="bottom-[3px] end-[3px] -scale-100 rtl:-scale-y-100" />

      <header className="relative flex items-center gap-3.5 border-b border-gold/30 pb-3.5 sm:gap-4">
        <DateBadge iso={dayOf(day.items[0].event)} timeZone={timeZone} language={language} />
        <div className="min-w-0">
          <p className="font-caps text-[12px] font-bold tracking-[0.22em] text-gold rtl:font-sans rtl:text-[13px] rtl:tracking-normal">{t('dayN', { n: day.n })}</p>
          <h3 id={`events-day-${day.day}`} className="mt-0.5 text-balance font-display text-[1.32rem] font-semibold leading-tight text-gold-pale sm:text-[1.45rem]">
            {day.label}
          </h3>
          {towns.length > 0 && (
            <p className="mt-0.5 flex items-start gap-1.5 font-sans text-[13px] font-medium text-ivory/80">
              <DetailIcon kind="venue" />
              <span>{towns.join(' · ')}</span>
            </p>
          )}
        </div>
      </header>

      <ol className="relative mt-4" aria-labelledby={`events-day-${day.day}`}>
        {day.items.map(({ event }, i) => (
          <EventRow
            key={event.id}
            event={event}
            venue={venueById[event.venueId]}
            calEvent={calById[event.id]}
            timeZone={timeZone}
            confirmed={confirmed}
            calendarName={calendarName}
            flag={pointer?.event.id === event.id ? pointer.text : ''}
            last={i === day.items.length - 1}
          />
        ))}
      </ol>
    </article>
  );
}

function useTodayPointer(events, timeZone, t) {
  const today = calendarDateInZone(new Date().toISOString(), timeZone);
  const items = events.map((e) => ({ e, day: guestDate(dayOf(e), timeZone) }));
  const now = items.find((i) => i.day === today);
  if (now) return { event: now.e, text: t('happeningNow') };
  const next = items.filter((i) => i.day > today).sort((a, b) => a.day.localeCompare(b.day))[0];
  if (!next) return null;
  const ms = toEpochMs(dayOf(next.e), timeZone) - Date.now();
  const n = Math.floor(ms / 86_400_000);
  if (n < 0 || n > 365) return null;
  if (n === 0) return { event: next.e, text: t('nextUp') };
  const when = n === 1 ? t('in1Day') : t('inNDays', { n });
  return { event: next.e, text: t('nextUp') + ' · ' + when };
}

export default function EventsSection({ wedding }) {
  const { events, venues, timeZone, timingsConfirmed } = wedding;
  const { t, language } = useLanguage();
  const [filter, setFilter] = useState('all'); // 'all' | 'mithi' | 'karachi'
  const pointer = useTodayPointer(events, timeZone, t);
  const venueById = useMemo(() => Object.fromEntries(venues.map((v) => [v.id, v])), [venues]);
  const confirmed = !!timingsConfirmed;
  const inAppBrowser = typeof navigator !== 'undefined' && /; wv\)|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);

  const filteredEvents = useMemo(() => {
    if (filter === 'mithi') return events.filter((e) => MITHI_DAYS.has(guestDate(dayOf(e), timeZone)));
    if (filter === 'karachi') return events.filter((e) => KARACHI_DAYS.has(guestDate(dayOf(e), timeZone)));
    return events;
  }, [events, filter, timeZone]);

  const calendarEvents = useMemo(
    () =>
      filteredEvents.map((e) => ({
        ...toCalendarEvent(e, venueById[e.venueId], { t, language, timeZone, confirmed }),
        short: e.short,
        day: formatEventShortDay(dayOf(e), timeZone, language),
      })),
    [filteredEvents, venueById, t, language, timeZone, confirmed],
  );
  const calById = useMemo(() => Object.fromEntries(calendarEvents.map((c) => [c.id, c])), [calendarEvents]);

  // Day numbers stay consistent (Day 1..5 across the full schedule)
  const days = useMemo(() => {
    const allDays = [...new Set(events.map((e) => guestDate(dayOf(e), timeZone)))].sort();
    const map = new Map();
    filteredEvents.forEach((event, index) => {
      const day = guestDate(dayOf(event), timeZone);
      if (!map.has(day)) {
        map.set(day, {
          day,
          n: allDays.indexOf(day) + 1,
          label: formatEventDay(dayOf(event), timeZone, language),
          items: [],
        });
      }
      map.get(day).items.push({ event, index });
    });
    return [...map.values()].sort((x, y) => x.day.localeCompare(y.day));
  }, [events, filteredEvents, timeZone, language]);

  const filters = [
    { id: 'all', label: t('filterAll'), count: events.length },
    { id: 'mithi', label: t('filterMithi'), count: events.filter((e) => MITHI_DAYS.has(guestDate(dayOf(e), timeZone))).length },
    { id: 'karachi', label: t('filterKarachi'), count: events.filter((e) => KARACHI_DAYS.has(guestDate(dayOf(e), timeZone))).length },
  ];

  const calLabel =
    filter === 'all'
      ? t('allToCalendar', { n: calendarEvents.length })
      : t('addFilteredToCalendar', {
          count: calendarEvents.length,
          filter: filter === 'mithi' ? t('filterMithi') : t('filterKarachi'),
        });
  const fileName =
    filter === 'mithi' ? 'pamoora-mithi-baraat.ics' : filter === 'karachi' ? 'pamoora-karachi-baraat.ics' : 'pamoora-wedding.ics';

  return (
    <section id="events" className="relative scroll-mt-20 bg-ivory px-4 py-10 sm:px-8 sm:py-14" aria-labelledby="events-heading">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.3] [background-image:radial-gradient(rgba(212,175,55,0.35)_1px,transparent_1px)] [background-size:22px_22px]"
      />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading id="events-heading" eyebrow={t('celebrationsEyebrow')} title={t('celebrationsTitle')} />

        {/* Compact Filter Controls */}
        <div className="mt-6 flex flex-col items-center gap-2.5">
          <div role="group" aria-label={t('celebrationsTitle')} className="inline-flex flex-wrap justify-center gap-1.5 rounded-2xl border border-gold/60 bg-ivory-deep/85 p-1.5 sm:rounded-full">
            {filters.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 font-sans text-[13.5px] font-semibold transition sm:rounded-full sm:px-5 ${
                    active
                      ? 'bg-crimson text-ivory shadow-sm'
                      : 'text-charcoal hover:bg-gold-pale/70 hover:text-crimson'
                  }`}
                >
                  <span>{f.label}</span>
                  <span className={`rounded-full px-1.5 py-0.5 text-[12px] tabular-nums ${active ? 'bg-white/20 text-ivory' : 'bg-gold/25 text-crimson'}`}>
                    {f.count}
                  </span>
                </button>
              );
            })}
          </div>
          {filter !== 'all' && (
            <p className="font-sans text-[13.5px] font-medium text-charcoal-soft">
              {filter === 'mithi' ? t('filterMithiHint') : t('filterKarachiHint')}
            </p>
          )}
        </div>

        {pointer && filter === 'all' && (
          <p className="mt-4 text-center">
            <a
              href={`#event-${pointer.event.id}`}
              onClick={(e) => {
                const target = document.getElementById(`event-${pointer.event.id}`);
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/60 bg-ivory px-4 py-2 font-sans text-[13px] font-semibold text-crimson transition hover:border-gold hover:bg-gold-pale/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-marigold-deep" aria-hidden="true" />
              {pointer.text} · {pointer.event.short}
            </a>
          </p>
        )}

        <div className="mx-auto mt-6 grid max-w-5xl gap-4 md:grid-cols-2 md:gap-5 md:[&>*:last-child:nth-child(odd)]:col-span-2 md:[&>*:last-child:nth-child(odd)]:mx-auto md:[&>*:last-child:nth-child(odd)]:w-full md:[&>*:last-child:nth-child(odd)]:max-w-[calc(50%-0.75rem)]">
          {days.map((d) => (
            <div key={d.day}>
              <DayPanel
                day={d}
                venueById={venueById}
                calById={calById}
                timeZone={timeZone}
                confirmed={confirmed}
                pointer={pointer}
                calendarName={wedding.subtitle}
              />
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          <CalendarMenu
            events={calendarEvents}
            label={calLabel}
            fileName={fileName}
            calendarName={wedding.subtitle}
          />
          {inAppBrowser && (
            <p className="max-w-md rounded-xl bg-saffron/10 px-4 py-2 font-sans text-sm leading-relaxed text-charcoal">{t('inAppCalendarHint')}</p>
          )}
        </div>
      </div>
    </section>
  );
}
