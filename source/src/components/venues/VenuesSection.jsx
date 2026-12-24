import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../i18n';
import SectionHeading from '../ui/SectionHeading';
import { formatEventShortDay, formatTime } from '../events/calendar';

const embedUrl = (q) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
const directionsUrl = (q) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
const directionsFor = (venue) => venue.mapUrl || (venue.mapQuery ? directionsUrl(venue.mapQuery) : null);
const dayOf = (event) => event.start ?? event.date;

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };

function PinIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" {...stroke} />
    </svg>
  );
}

const DirectionsIcon = (props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path d="M3 11l18-8-8 18-2-8-8-2z" {...stroke} />
  </svg>
);
const CopyIcon = (props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2.2" {...stroke} />
    <path d="M15.5 8.5V6.7a2.2 2.2 0 0 0-2.2-2.2H6.7a2.2 2.2 0 0 0-2.2 2.2v6.6a2.2 2.2 0 0 0 2.2 2.2h1.8" {...stroke} />
  </svg>
);
const CheckIcon = (props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path d="M5 12.5l4.5 4.5L19 7.5" {...stroke} strokeWidth={2.2} />
  </svg>
);
const ShareIcon = (props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <circle cx="18" cy="5.5" r="2.5" {...stroke} />
    <circle cx="6" cy="12" r="2.5" {...stroke} />
    <circle cx="18" cy="18.5" r="2.5" {...stroke} />
    <path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1" {...stroke} />
  </svg>
);

function ActionButton({ onClick, href, icon, children, primary = false }) {
  const cls = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 py-2 font-sans text-[13px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-marigold focus-visible:ring-offset-2 sm:px-5 ${
    primary
      ? 'border-gold bg-sindoor text-ivory shadow-[0_8px_20px_rgba(158,27,50,0.3)] hover:brightness-110'
      : 'border-gold/60 bg-ivory text-crimson hover:border-gold hover:bg-gold-pale/40'
  }`;
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {icon}
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {icon}
      {children}
    </button>
  );
}

const VENUE_ORDER = ['hall', 'residence'];

/**
 * Venues & Directions for confirmed venues in Kunri (Pamoora House & Alfateh Marriage Hall).
 * Displays only the selected venue, with its Google Map (fetched as the section comes near). The hall,
 * where most of the celebrations are, comes first.
 */
export default function VenuesSection({ wedding }) {
  const { venues, events, timeZone } = wedding;
  const { t, language } = useLanguage();
  const [kunriVenueId, setKunriVenueId] = useState(VENUE_ORDER[0]);
  const [mapLoadedFor, setMapLoadedFor] = useState(null);
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef(null);
  const copyTimer = useRef(0);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  // Respond to "Venue Info" links from EventsSection
  useEffect(() => {
    const onSelect = (e) => {
      const vid = e.detail?.venueId;
      if (VENUE_ORDER.includes(vid)) setKunriVenueId(vid);
    };
    window.addEventListener('venue:select', onSelect);
    return () => window.removeEventListener('venue:select', onSelect);
  }, []);

  const kunriVenues = useMemo(
    () => VENUE_ORDER.map((id) => venues.find((v) => v.id === id)).filter(Boolean),
    [venues],
  );
  const venue = useMemo(
    () => kunriVenues.find((v) => v.id === kunriVenueId) || kunriVenues[0] || venues[0],
    [kunriVenueId, kunriVenues, venues],
  );
  const relevantEvents = useMemo(
    () => events.filter((e) => e.venueId === venue.id),
    [events, venue.id],
  );

  const confirmedName = venue.name;
  const displayName = confirmedName || `${venue.town} · ${t('awaitingConfirmation')}`;
  const directions = directionsFor(venue);

  const message = [displayName, venue.address, directions].filter(Boolean).join('\n');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      const box = document.createElement('textarea');
      box.value = message;
      box.setAttribute('readonly', '');
      box.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(box);
      box.select();
      document.execCommand('copy');
      box.remove();
    }
    setCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: displayName, text: [displayName, venue.address].join('\n'), url: directions || undefined });
        return;
      } catch (e) {
        if (e?.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  };

  return (
    <section ref={sectionRef} id="venues" className="relative scroll-mt-20 bg-ivory-deep px-4 py-8 sm:px-8 sm:py-11" aria-labelledby="venues-heading">
      <div className="mx-auto max-w-5xl">
        <SectionHeading id="venues-heading" eyebrow={t('kunri')} title={t('venuesTitle')} intro={t('venuesIntro')} />

        {/* Confirmed Kunri Venues selector */}
        <div role="tablist" aria-label={t('locationsAria')} className="mt-4 flex flex-wrap justify-center gap-2 sm:gap-3">
          {kunriVenues.map((kv) => {
            const active = kunriVenueId === kv.id;
            return (
              <button
                key={kv.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setKunriVenueId(kv.id)}
                className={`min-h-[44px] rounded-full border px-5 py-2 font-sans text-[14px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron ${
                  active
                    ? 'border-gold bg-crimson text-ivory shadow-md'
                    : 'border-gold/60 bg-ivory text-charcoal hover:border-gold hover:bg-gold-pale/45 hover:text-crimson'
                }`}
              >
                {kv.name}
              </button>
            );
          })}
        </div>

        {/* Selected Venue Card (single panel, single map) */}
        <div className="venue-grid mt-4 overflow-hidden rounded-[1.5rem] border border-gold/70 bg-ivory shadow-[0_20px_50px_rgba(80,30,10,0.12)]">
          <div className="venue-top p-4 pb-3.5 sm:p-7 sm:pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-ivory-deep px-3 py-0.5 font-sans text-[12px] font-semibold text-crimson">
                <PinIcon className="h-3.5 w-3.5" />
                {venue.town}
              </span>
            </div>

            <h3 className="mt-2 font-display text-[1.7rem] font-semibold leading-tight text-crimson sm:text-[2rem]">
              {venue.name}
            </h3>
            <p className="mt-1 flex items-start gap-2 font-sans text-[15px] font-medium leading-relaxed text-charcoal">
              <PinIcon className="mt-1 h-4 w-4 shrink-0 text-crimson" />
              <span>{venue.address}</span>
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {directions && (
                <ActionButton href={directions} primary icon={<DirectionsIcon className="h-4 w-4 rtl:-scale-x-100" />}>
                  {t('directions')}
                </ActionButton>
              )}
              <ActionButton onClick={copy} icon={copied ? <CheckIcon className="h-4 w-4 text-[#2E7D4F]" /> : <CopyIcon className="h-4 w-4" />}>
                <span aria-live="polite">{copied ? t('addressCopied') : t('copyAddress')}</span>
              </ActionButton>
              <ActionButton onClick={share} icon={<ShareIcon className="h-4 w-4" />}>
                {t('shareLocation')}
              </ActionButton>
            </div>
          </div>

          {/* The selected venue's Google Map (deferred until the guest asks to load it) */}
          <div className="venue-map relative min-h-[220px] border-y border-gold/50 sm:min-h-[260px] lg:min-h-0 lg:border-y-0 lg:border-s">
            {venue.mapQuery ? (
              mapLoadedFor === venue.id ? (
                <iframe
                  key={venue.id}
                  title={t('mapOf', { name: displayName })}
                  src={embedUrl(venue.mapQuery)}
                  className="absolute inset-0 h-full w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(rgba(212,175,55,0.22)_1px,transparent_1px)] bg-gold-pale/35 px-6 text-center [background-size:18px_18px]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/70 bg-ivory text-crimson shadow-sm">
                    <PinIcon className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold text-crimson">{displayName}</p>
                    <p className="mt-0.5 font-sans text-[13.5px] text-charcoal-soft">{venue.address}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMapLoadedFor(venue.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-gold bg-ivory px-5 py-2 font-sans text-[13px] font-semibold text-crimson shadow-sm transition hover:bg-gold-pale/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-marigold"
                  >
                    <PinIcon className="h-4 w-4" />
                    {t('showMap')}
                  </button>
                </div>
              )
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[radial-gradient(rgba(212,175,55,0.28)_1px,transparent_1px)] bg-gold-pale/40 px-6 text-center [background-size:18px_18px]">
                <PinIcon className="h-10 w-10 text-crimson/70" />
                <p className="font-display text-lg italic text-charcoal-soft">{t('mapTba')}</p>
              </div>
            )}
          </div>

          {/* Relevant events & landmarks */}
          <div className="venue-bottom p-4 pt-3.5 sm:p-7 sm:pt-4">
            {relevantEvents.length > 0 && (
              <>
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-saffron-dark rtl:tracking-normal">
                  {t('hosting')}
                </p>
                <ul className="mt-1.5 divide-y divide-gold/30">
                  {relevantEvents.map((e) => (
                    <li key={e.id}>
                      <a
                        href={`#event-${e.id}`}
                        onClick={(ev) => {
                          const target = document.getElementById(`event-${e.id}`);
                          if (!target) return;
                          ev.preventDefault();
                          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        className="flex min-h-[44px] items-center gap-2.5 px-1 py-1 text-start transition hover:bg-gold-pale/40"
                      >
                        <span className="min-w-0 flex-1 truncate font-display text-[1.05rem] font-semibold text-charcoal">{e.short || e.title}</span>
                        <span className="shrink-0 whitespace-nowrap font-sans text-[12.5px] tabular-nums text-charcoal-soft">
                          {formatEventShortDay(dayOf(e), timeZone, language)}
                          {e.start ? ` · ${formatTime(e.start, timeZone, language)}` : ''}
                        </span>
                        <span aria-hidden="true" className="shrink-0 text-crimson rtl:-scale-x-100">→</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {venue.landmarks?.length > 0 && (
              <div className="mt-3">
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-saffron-dark rtl:tracking-normal">{t('findingWay')}</p>
                <ul className="mt-1.5 flex flex-col gap-1">
                  {venue.landmarks.map((l) => (
                    <li key={l} className="flex items-start gap-2 font-sans text-[14px] leading-relaxed text-charcoal">
                      <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
                      {l}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
