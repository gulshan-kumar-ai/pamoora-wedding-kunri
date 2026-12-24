import { useMemo } from 'react';
import { useLanguage } from '../../i18n';
import SectionHeading from '../ui/SectionHeading';
import { mehrabPath } from '../layout/mehrab';
import AddToCalendar from './AddToCalendar';
import CalendarMenu from './CalendarMenu';
import { toCalendarEvent } from './calendarEvent';
import {
  calendarDateInZone,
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
    <div className="relative h-[74px] w-[46px] shrink-0 sm:h-[88px] sm:w-[54px]">
      <svg viewBox={`0 0 ${BADGE_W} ${BADGE_H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d={BADGE_OUTER} fill="rgba(20,4,8,0.28)" stroke="#C9A24B" strokeWidth="1.1" />
        <path d={BADGE_INNER} fill="none" stroke="#C9A24B" strokeOpacity="0.45" strokeWidth="0.7" />
        <path d="M27 9l1.9 1.9-1.9 1.9-1.9-1.9z" fill="#E2CA82" />
      </svg>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[7px] flex flex-col items-center leading-none sm:bottom-[10px]">
        <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.1em] text-gold-pale rtl:text-[9px] sm:text-[10px] sm:tracking-[0.12em]">{d.weekday}</span>
        <span className="gold-foil mt-0.5 font-caps text-[19px] font-semibold leading-none sm:text-[23px]">{d.day}</span>
        <span className="mt-0.5 font-caps text-[9px] font-semibold uppercase tracking-[0.08em] text-gold-pale rtl:text-[10px] sm:text-[10.5px] sm:tracking-[0.1em]">{d.month}</span>
        <span className="mt-0.5 font-sans text-[8px] font-medium uppercase tracking-[0.1em] text-gold-light rtl:text-[8.5px] sm:text-[9.5px] sm:tracking-[0.12em]">{d.night || d.year}</span>
      </div>
    </div>
  );
}

/** Subtle marker colour by event type: ritual (gold), festive music/haldi (marigold), procession/feast (sindoor-gold). */
function markerTone(motif, hasRoute) {
  if (hasRoute) return 'border-gold-pale bg-sindoor';
  if (motif === 'dhol') return 'border-gold-light bg-marigold';
  return 'border-gold-light bg-gold/80';
}

const Star = ({ className }) => (
  <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden="true">
    <path d="M8 .8l1.9 4.6 5 .4-3.8 3.2 1.2 4.9L8 11.3l-4.3 2.6 1.2-4.9L1.1 5.8l5-.4z" />
  </svg>
);

/** The main event for all guests (`featured` in the config): one large gold card above the days. */
function FeaturedEvent({ event, venue, calEvent, timeZone, confirmed, calendarName }) {
  const { t, language } = useLanguage();
  const d = eventDateParts(dayOf(event), timeZone, language);
  const directions = directionsFor(venue);
  const time = event.start ? formatTime(event.start, timeZone, language) : t('timeTba');
  const button =
    'inline-flex min-h-[42px] items-center justify-center rounded-full border px-3 py-1.5 font-sans text-[12.5px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-2 sm:min-h-[50px] sm:px-6 sm:py-2.5 sm:text-[15px]';
  return (
    <article
      aria-labelledby="featured-event-title"
      className="relative mx-auto mt-3.5 max-w-5xl rounded-[1.35rem] bg-[linear-gradient(135deg,#F6E6A6,#C9A24B_30%,#FBF0C4_52%,#B8913A_76%,#EED79A)] p-[3px] shadow-[0_24px_48px_-20px_rgba(110,40,15,0.55),0_0_0_5px_rgba(212,175,55,0.14)] sm:mt-5 sm:rounded-[1.75rem] sm:p-[5px] sm:shadow-[0_30px_60px_-22px_rgba(110,40,15,0.6),0_0_0_7px_rgba(212,175,55,0.16)]"
    >
      <div className="relative overflow-hidden rounded-[1.18rem] bg-[radial-gradient(90%_130%_at_50%_0%,#FFFDF4_0%,#FBEFCB_60%,#F1D995_100%)] px-4 pb-4 pt-4 sm:rounded-[1.5rem] sm:px-9 sm:pb-7 sm:pt-7">
        <span aria-hidden="true" className="pointer-events-none absolute inset-1.5 rounded-[0.95rem] border border-crimson/25 sm:inset-2 sm:rounded-[1.15rem]" />
        <div className="relative flex flex-col items-center gap-2.5 text-center sm:gap-4 md:flex-row md:gap-9 md:text-start">
          <div className="order-2 flex w-[6.75rem] shrink-0 flex-col items-center rounded-[1.05rem] border-2 border-gold bg-[radial-gradient(120%_120%_at_50%_0%,#9B1F33,#5E0F1E)] px-2.5 py-2 text-gold-pale shadow-[0_14px_26px_-12px_rgba(94,15,30,0.75)] sm:w-[8.5rem] sm:rounded-[1.4rem] sm:px-3 sm:py-3 md:order-1 md:w-40 md:py-6">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] rtl:tracking-normal sm:text-[14px]">{d.weekday}</span>
            <span className="gold-foil my-0.5 font-caps text-[2.35rem] font-semibold leading-none sm:my-1 sm:text-[3.4rem] md:text-[4.4rem]">{d.day}</span>
            <span className="font-sans text-[12.5px] font-semibold sm:text-[15px]">
              {d.month} {d.year}
            </span>
            <span className="mt-1.5 rounded-full bg-gold-pale px-2.5 py-0.5 font-sans text-[12px] font-bold text-crimson-dark sm:mt-2 sm:px-3.5 sm:py-1 sm:text-[15px]">{time}</span>
          </div>
          <div className="order-1 min-w-0 flex-1 md:order-2">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(180deg,#B3253D,#8A1A2C)] px-3 py-1 font-sans text-[11.5px] font-semibold text-white shadow-md sm:gap-2 sm:px-4 sm:py-1.5 sm:text-[13.5px]">
              <Star className="h-3 w-3 text-[#F6E6A6] sm:h-3.5 sm:w-3.5" />
              {t('mainEvent')}
              <Star className="h-3 w-3 text-[#F6E6A6] sm:h-3.5 sm:w-3.5" />
            </p>
            <h3 id="featured-event-title" className="nastaliq mt-2 text-balance font-display text-[clamp(1.65rem,5.5vw,2.2rem)] font-bold leading-[1.06] text-crimson sm:mt-3 sm:text-[clamp(2.3rem,5vw,3.9rem)]">
              {event.title}
            </h3>
            <p className="mt-1 font-display text-[1.05rem] font-semibold italic leading-snug text-charcoal rtl:not-italic sm:mt-2 sm:text-[1.5rem]">{t('forAllGuests')}</p>
            <p className="mx-auto mt-1 max-w-[20rem] font-sans text-[13.5px] leading-[1.48] text-charcoal sm:mx-0 sm:mt-2 sm:max-w-none sm:text-[15.5px] sm:leading-relaxed">{event.description}</p>
            {event.start && !confirmed && <p className="mt-1.5 font-sans text-xs font-semibold text-crimson sm:mt-2 sm:text-sm">{t('provisional')}</p>}
          </div>
        </div>
        <div className="relative mt-3 flex flex-col items-center gap-2.5 border-t border-crimson/20 pt-3 text-center sm:mt-4 sm:gap-3.5 sm:pt-4 md:flex-row md:justify-between md:text-start">
          <div>
            <p className="font-display text-[1.15rem] font-semibold leading-tight text-crimson sm:text-[1.4rem]">{venue?.name ?? t('venueTba')}</p>
            {venue && <p className="mt-0.5 font-sans text-[12.5px] text-charcoal sm:text-[14.5px]">{venue.address}</p>}
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center sm:gap-2.5 md:max-w-[26rem] md:justify-end">
            {directions && (
              <a href={directions} target="_blank" rel="noopener noreferrer" aria-label={`${t('directions')}: ${venue.name}`} className={`${button} border-gold bg-[linear-gradient(180deg,#B3253D,#8A1A2C)] text-white shadow-[0_8px_16px_-6px_rgba(138,26,44,0.75)] hover:brightness-110`}>
                {t('directions')}
              </a>
            )}
            <AddToCalendar event={calEvent} calendarName={calendarName} className={`${button} border-crimson/60 bg-white/70 text-crimson hover:bg-white`} />
          </div>
        </div>
      </div>
    </article>
  );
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
    <li id={`event-${event.id}`} className="grid scroll-mt-24 grid-cols-[3.75rem_1rem_minmax(0,1fr)] rtl:grid-cols-[4.65rem_1rem_minmax(0,1fr)] sm:grid-cols-[4.8rem_1.5rem_minmax(0,1fr)] sm:rtl:grid-cols-[5.9rem_1.5rem_minmax(0,1fr)]">
      <p className="whitespace-nowrap pt-[0.16rem] text-end font-sans text-[11.5px] font-semibold leading-tight tabular-nums text-gold-light sm:pt-[0.18rem] sm:text-[13.5px]">
        <span className="sr-only">{t('time')}: </span>
        {time}
      </p>

      <span aria-hidden="true" className="relative flex justify-center">
        {!last && <span className="absolute bottom-0 top-[0.85rem] w-px bg-gradient-to-b from-gold/65 to-gold/20 sm:top-[0.95rem]" />}
        <span className={`relative mt-[0.38rem] h-[8px] w-[8px] rotate-45 border shadow-[0_0_0_2.5px_rgba(98,16,42,0.95)] sm:mt-[0.42rem] sm:h-[9px] sm:w-[9px] sm:shadow-[0_0_0_3px_rgba(98,16,42,0.95)] ${markerTone(event.motif, !!event.route)}`} />
      </span>

      <div
        className={`min-w-0 ${
          event.featured
            ? 'mb-2.5 rounded-xl border-[1.5px] border-gold-light bg-[linear-gradient(120deg,rgba(246,230,166,0.26),rgba(212,175,55,0.1))] px-3 py-2.5 shadow-[0_0_22px_-4px_rgba(246,230,166,0.45)] sm:mb-3 sm:px-3.5 sm:py-3'
            : last
              ? ''
              : 'pb-1.5 sm:pb-2.5'
        }`}
      >
        {event.featured && (
          <span className="mb-1 me-2 inline-flex items-center gap-1 rounded-full bg-gradient-to-b from-gold-pale to-gold-light px-2 py-0.5 font-sans text-[11px] font-bold text-crimson-dark sm:mb-1.5 sm:gap-1.5 sm:px-2.5 sm:text-[12.5px]">
            <Star className="h-2.5 w-2.5 text-sindoor sm:h-3 sm:w-3" />
            {t('mainEvent')}
          </span>
        )}
        {flag && (
          <span className="mb-1 inline-flex items-center gap-1 rounded-full border border-gold-light bg-gradient-to-b from-gold-pale to-gold-light px-2 py-0.5 font-sans text-[10.5px] font-semibold uppercase tracking-[0.1em] text-crimson-dark rtl:tracking-normal sm:gap-1.5 sm:px-2.5 sm:text-[12px] sm:tracking-[0.12em]">
            <span className="h-1.5 w-1.5 rounded-full bg-sindoor" aria-hidden="true" />
            {flag}
          </span>
        )}
        <h4 className={`text-balance font-display leading-[1.16] text-gold-pale ${event.featured ? 'text-[1.25rem] font-bold sm:text-[1.7rem]' : 'text-[1.05rem] font-semibold sm:text-[1.24rem]'}`}>
          {event.title}
          {event.start && !confirmed && (
            <span className="ms-2 inline-block rounded-full bg-marigold/20 px-2 py-0.5 align-middle font-sans text-[11px] font-semibold text-marigold sm:text-[12px]">
              {t('provisional')}
            </span>
          )}
        </h4>

        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0 font-sans text-[12px] text-ivory sm:gap-x-3 sm:text-[13px]">
          {event.route ? (
            <span className="inline-flex items-center gap-1.5">
              <DetailIcon kind="venue" />
              {t('departs', { place: venue?.name ?? event.route.from })} {language === 'en' ? '→' : '←'} {event.route.to}
            </span>
          ) : (
            place && (
              <button
                type="button"
                onClick={openVenue}
                className="-my-2 inline-flex min-h-[40px] items-center gap-1 py-1.5 text-start transition hover:text-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:min-h-[44px] sm:gap-1.5 sm:py-2"
                title={t('venueInfoLink')}
              >
                <DetailIcon kind="venue" />
                <span className="underline decoration-gold/35 underline-offset-2">{place}</span>
              </button>
            )
          )}
          {event.dressCode && (
            <span className="inline-flex items-center gap-1 text-ivory">
              <DetailIcon kind="dress" />
              {event.dressCode}
              <DressDots colors={event.dressColors} />
            </span>
          )}
        </div>

        {/* Single compact inline action row */}
        <div className="mt-0 flex flex-wrap items-center gap-x-3.5 gap-y-0 sm:mt-0.5 sm:gap-x-4">
          {directions && (
            <a
              href={directions}
              target="_blank"
              rel="noopener noreferrer"
              className="-my-1.5 inline-flex min-h-[38px] items-center gap-1 py-1.5 font-sans text-[12px] font-medium text-gold-light underline decoration-gold/45 underline-offset-2 transition hover:text-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:-my-2 sm:min-h-[44px] sm:py-2 sm:text-[13px]"
            >
              {t('directions')}
            </a>
          )}
          <AddToCalendar
            dark
            event={calEvent}
            calendarName={calendarName}
            className="-my-1.5 inline-flex min-h-[38px] items-center gap-1 py-1.5 font-sans text-[12px] font-medium text-gold-light underline decoration-gold/45 underline-offset-2 transition hover:text-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:-my-2 sm:min-h-[44px] sm:py-2 sm:text-[13px]"
          />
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
    <article aria-labelledby={`events-day-${day.day}`} className="event-card relative h-full rounded-[14px] border border-gold/70 px-3.5 py-3 sm:rounded-[16px] sm:px-5 sm:py-4">
      <span aria-hidden="true" className="pointer-events-none absolute inset-[4px] rounded-[10px] border border-gold/30 sm:inset-[5px] sm:rounded-[12px]" />
      <Corner className="start-[3px] top-[3px] rtl:-scale-x-100" />
      <Corner className="end-[3px] top-[3px] -scale-x-100 rtl:scale-x-100" />
      <Corner className="bottom-[3px] start-[3px] -scale-y-100 rtl:-scale-100" />
      <Corner className="bottom-[3px] end-[3px] -scale-100 rtl:-scale-y-100" />

      <header className="relative flex items-center gap-2.5 border-b border-gold/30 pb-2 sm:gap-4 sm:pb-2.5">
        <DateBadge iso={dayOf(day.items[0].event)} timeZone={timeZone} language={language} />
        <div className="min-w-0">
          <p className="font-caps text-[11px] font-bold tracking-[0.2em] text-gold rtl:font-sans rtl:text-[12px] rtl:tracking-normal sm:text-[12px] sm:tracking-[0.22em]">{t('dayN', { n: day.n })}</p>
          <h3 id={`events-day-${day.day}`} className="mt-0.5 text-balance font-display text-[1.12rem] font-semibold leading-tight text-gold-pale sm:text-[1.45rem]">
            {day.label}
          </h3>
          {towns.length > 0 && (
            <p className="mt-0.5 flex items-start gap-1.5 font-sans text-[12px] font-medium text-ivory/95 sm:text-[13px]">
              <DetailIcon kind="venue" />
              <span>{towns.join(' · ')}</span>
            </p>
          )}
        </div>
      </header>

      <ol className="relative mt-2.5 sm:mt-3" aria-labelledby={`events-day-${day.day}`}>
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
  const pointer = useTodayPointer(events, timeZone, t);
  const featured = events.find((e) => e.featured);
  const venueById = useMemo(() => Object.fromEntries(venues.map((v) => [v.id, v])), [venues]);
  const confirmed = !!timingsConfirmed;
  const inAppBrowser = typeof navigator !== 'undefined' && /; wv\)|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);

  const calendarEvents = useMemo(
    () =>
      events.map((e) => ({
        ...toCalendarEvent(e, venueById[e.venueId], { t, language, timeZone, confirmed }),
        short: e.short,
        day: formatEventShortDay(dayOf(e), timeZone, language),
      })),
    [events, venueById, t, language, timeZone, confirmed],
  );
  const calById = useMemo(() => Object.fromEntries(calendarEvents.map((c) => [c.id, c])), [calendarEvents]);

  // Day numbers stay consistent (Day 1..5 across the full schedule)
  const days = useMemo(() => {
    const allDays = [...new Set(events.map((e) => guestDate(dayOf(e), timeZone)))].sort();
    const map = new Map();
    events.forEach((event, index) => {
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
  }, [events, timeZone, language]);

  return (
    <section id="events" className="relative scroll-mt-20 bg-ivory px-3.5 pb-7 pt-14 sm:px-8 sm:pb-11 sm:pt-12" aria-labelledby="events-heading">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.3] [background-image:radial-gradient(rgba(212,175,55,0.35)_1px,transparent_1px)] [background-size:22px_22px]"
      />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading id="events-heading" eyebrow={t('celebrationsEyebrow')} title={t('celebrationsTitle')} />

        {pointer && (
          <p className="mt-2.5 text-center sm:mt-4">
            <a
              href={`#event-${pointer.event.id}`}
              onClick={(e) => {
                const target = document.getElementById(`event-${pointer.event.id}`);
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-gold/60 bg-ivory px-3.5 py-1.5 font-sans text-[12px] font-semibold text-crimson transition hover:border-gold hover:bg-gold-pale/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron sm:min-h-[44px] sm:gap-2 sm:px-4 sm:py-2 sm:text-[13px]"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-marigold-deep" aria-hidden="true" />
              {pointer.text} · {pointer.event.short}
            </a>
          </p>
        )}

        {featured && (
          <FeaturedEvent
            event={featured}
            venue={venueById[featured.venueId]}
            calEvent={calById[featured.id]}
            timeZone={timeZone}
            confirmed={confirmed}
            calendarName={wedding.subtitle}
          />
        )}

        <div className="mx-auto mt-5 grid max-w-5xl gap-3.5 md:grid-cols-2 md:gap-5 md:[&>*:last-child:nth-child(odd)]:col-span-2 md:[&>*:last-child:nth-child(odd)]:mx-auto md:[&>*:last-child:nth-child(odd)]:w-full md:[&>*:last-child:nth-child(odd)]:max-w-[calc(50%-0.75rem)]">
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

        <div className="mt-6 flex flex-col items-center gap-3 text-center">
          <CalendarMenu
            events={calendarEvents}
            label={t('allToCalendar', { n: calendarEvents.length })}
            fileName="pamoora-wedding.ics"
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
