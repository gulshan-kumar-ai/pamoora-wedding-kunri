import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../i18n';
import SectionHeading from '../ui/SectionHeading';
import { formatDate, formatEventShortDay, formatTime } from '../events/calendar';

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

/**
 * Venues & Directions supporting Kunri (Pamoora House & Alfateh Marriage Hall), Mithi, and Karachi.
 * Displays only the selected venue/city; loads interactive Google Map only when visible and confirmed.
 */
export default function VenuesSection({ wedding }) {
  const { venues, events, couples, timeZone } = wedding;
  const { t, language } = useLanguage();
  const [city, setCity] = useState('kunri'); // 'kunri' | 'mithi' | 'karachi'
  const [kunriVenueId, setKunriVenueId] = useState('residence'); // 'residence' | 'hall'
  const [copied, setCopied] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const sectionRef = useRef(null);
  const copyTimer = useRef(0);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  // Reset on-demand map when switching venues so only the explicitly requested map loads
  useEffect(() => {
    setMapLoaded(false);
  }, [city, kunriVenueId]);

  // Respond to "Venue Info" links from EventsSection
  useEffect(() => {
    const onSelect = (e) => {
      const vid = e.detail?.venueId;
      if (vid === 'residence' || vid === 'hall') {
        setCity('kunri');
        setKunriVenueId(vid);
      } else if (vid === 'vivah-mithi') {
        setCity('mithi');
      } else if (vid === 'vivah-karachi') {
        setCity('karachi');
      }
    };
    window.addEventListener('venue:select', onSelect);
    return () => window.removeEventListener('venue:select', onSelect);
  }, []);

  const venue = useMemo(() => {
    if (city === 'mithi') return venues.find((v) => v.id === 'vivah-mithi') || venues[0];
    if (city === 'karachi') return venues.find((v) => v.id === 'vivah-karachi') || venues[0];
    return venues.find((v) => v.id === kunriVenueId) || venues[0];
  }, [city, kunriVenueId, venues]);

  // Events for the active selection (for Mithi/Karachi, show the corresponding Baraat event)
  const relevantEvents = useMemo(() => {
    if (city === 'mithi') return events.filter((e) => e.id === 'baraat-grouve');
    if (city === 'karachi') return events.filter((e) => e.id === 'baraat-gulshan');
    return events.filter((e) => e.venueId === venue.id);
  }, [city, events, venue.id]);

  const confirmedName = venue.name;
  const displayName = confirmedName || `${venue.town} · ${t('awaitingConfirmation')}`;
  const directions = directionsFor(venue);
  const kunriVenues = venues.filter((v) => v.id === 'residence' || v.id === 'hall');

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

  const cityTabs = [
    { id: 'kunri', label: t('cityKunri'), shortSub: t('datesJan17To31'), sub: t('datesJan17To31') },
    {
      id: 'mithi',
      label: t('cityMithi'),
      shortSub: t('dateJan20'),
      sub: (
        <>
          <bdi dir="ltr">{couples[0].groom} &amp; {couples[0].bride}</bdi> · {t('dateJan20')}
        </>
      ),
    },
    {
      id: 'karachi',
      label: t('cityKarachi'),
      shortSub: t('dateJan31'),
      sub: (
        <>
          <bdi dir="ltr">{couples[1].groom} &amp; {couples[1].bride}</bdi> · {t('dateJan31')}
        </>
      ),
    },
  ];

  const destinationDate = city === 'mithi' ? formatDate('2027-01-20', timeZone, language) : city === 'karachi' ? formatDate('2027-01-31', timeZone, language) : null;

  return (
    <section ref={sectionRef} id="venues" className="relative scroll-mt-20 bg-ivory-deep px-4 py-10 sm:px-8 sm:py-14" aria-labelledby="venues-heading">
      <div className="mx-auto max-w-5xl">
        <SectionHeading id="venues-heading" eyebrow={t('travelling')} title={t('venuesTitle')} intro={t('venuesIntro')} />

        {/* City Tabs: Kunri · Mithi · Karachi */}
        <div role="tablist" aria-label={t('locationsAria')} className="mx-auto mt-5 grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
          {cityTabs.map((tab) => {
            const selected = city === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setCity(tab.id)}
                className={`flex min-h-[54px] flex-col items-center justify-center rounded-2xl border px-2 py-2 text-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron sm:px-4 ${
                  selected
                    ? 'border-gold bg-crimson text-ivory shadow-md'
                    : 'border-gold/55 bg-ivory text-charcoal hover:border-gold hover:bg-gold-pale/40'
                }`}
              >
                <span className="font-display text-[1.15rem] font-semibold leading-tight sm:text-[1.3rem]">{tab.label}</span>
                <span className={`mt-0.5 font-sans text-[12px] font-medium ${selected ? 'text-gold-pale' : 'text-charcoal-soft'}`}>
                  <span className="sm:hidden">{tab.shortSub}</span>
                  <span className="hidden sm:inline">{tab.sub}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Sub-selector when Kunri is active (Pamoora House vs Alfateh Marriage Hall) */}
        {city === 'kunri' && (
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {kunriVenues.map((kv) => {
              const active = kunriVenueId === kv.id;
              return (
                <button
                  key={kv.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setKunriVenueId(kv.id)}
                  className={`min-h-[44px] rounded-full border px-4 py-1.5 font-sans text-[13.5px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron ${
                    active
                      ? 'border-crimson bg-gold-pale text-crimson shadow-sm'
                      : 'border-gold/55 bg-ivory text-charcoal-soft hover:border-gold hover:text-crimson'
                  }`}
                >
                  {kv.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Selected Venue Card (single panel, single map) */}
        <div className="venue-grid mt-5 overflow-hidden rounded-[1.5rem] border border-gold/70 bg-ivory shadow-[0_20px_50px_rgba(80,30,10,0.12)]">
          <div className="venue-top p-5 pb-4 sm:p-7 sm:pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-ivory-deep px-3 py-0.5 font-sans text-[12px] font-semibold text-crimson">
                <PinIcon className="h-3.5 w-3.5" />
                {venue.town}
              </span>
              {!confirmedName && (
                <span className="inline-flex items-center rounded-full bg-marigold/20 px-3 py-0.5 font-sans text-[12px] font-semibold text-saffron-dark">
                  {t('awaitingConfirmation')}
                </span>
              )}
            </div>

            <h3 className="mt-2.5 font-display text-[1.7rem] font-semibold leading-tight text-crimson sm:text-[2rem]">
              {confirmedName ?? t('vivahVenueOf', { city: venue.town })}
            </h3>
            <p className="mt-1.5 flex items-start gap-2 font-sans text-[15px] font-medium leading-relaxed text-charcoal">
              <PinIcon className="mt-1 h-4 w-4 shrink-0 text-crimson" />
              <span>{confirmedName ? venue.address : `${venue.address} — ${t('awaitingConfirmation')}`}</span>
            </p>

            {!confirmedName && (
              <p className="mt-3 rounded-xl border border-gold/55 bg-ivory-deep/75 px-4 py-3 font-sans text-[14px] leading-relaxed text-charcoal-soft">
                {t('venuePendingNote', { city: venue.town })}
                {destinationDate && (
                  <span className="mt-1 block font-semibold text-crimson">
                    {t('date')}: {destinationDate}
                  </span>
                )}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {directions ? (
                <ActionButton href={directions} primary icon={<DirectionsIcon className="h-4 w-4 rtl:-scale-x-100" />}>
                  {t('directions')}
                </ActionButton>
              ) : (
                <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/55 bg-ivory-deep/60 px-4 py-2 font-sans text-[13px] font-semibold text-crimson/85">
                  <DirectionsIcon className="h-4 w-4 rtl:-scale-x-100" />
                  {t('directionsTba')}
                </span>
              )}
              {confirmedName && (
                <>
                  <ActionButton onClick={copy} icon={copied ? <CheckIcon className="h-4 w-4 text-[#2E7D4F]" /> : <CopyIcon className="h-4 w-4" />}>
                    <span aria-live="polite">{copied ? t('addressCopied') : t('copyAddress')}</span>
                  </ActionButton>
                  <ActionButton onClick={share} icon={<ShareIcon className="h-4 w-4" />}>
                    {t('shareLocation')}
                  </ActionButton>
                </>
              )}
            </div>
          </div>

          {/* Handcrafted stationary map preview card; interactive Google Map loads only when requested */}
          <div className="venue-map relative min-h-[220px] border-y border-gold/50 sm:min-h-[260px] lg:min-h-0 lg:border-y-0 lg:border-s">
            {venue.mapQuery && mapLoaded ? (
              <iframe
                key={venue.id}
                title={t('mapOf', { name: displayName })}
                src={embedUrl(venue.mapQuery)}
                className="absolute inset-0 h-full w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : venue.mapQuery ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(rgba(201,162,75,0.28)_1px,transparent_1px)] bg-[#F7EEDB] px-6 text-center [background-size:18px_18px]">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold bg-ivory text-crimson shadow-sm">
                  <PinIcon className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-display text-xl font-semibold text-crimson">{confirmedName}</p>
                  <p className="mt-0.5 font-sans text-[13.5px] text-charcoal-soft">{venue.address}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMapLoaded(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold bg-ivory px-5 py-2 font-sans text-[13px] font-semibold text-crimson shadow-sm transition hover:bg-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
                >
                  {t('loadMap')}
                </button>
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[radial-gradient(rgba(212,175,55,0.28)_1px,transparent_1px)] bg-gold-pale/40 px-6 text-center [background-size:18px_18px]">
                <PinIcon className="h-10 w-10 text-crimson/70" />
                <p className="font-display text-lg italic text-charcoal-soft">{t('mapTba')}</p>
              </div>
            )}
          </div>

          {/* Relevant events & landmarks */}
          <div className="venue-bottom p-5 pt-4 sm:p-7 sm:pt-4">
            {relevantEvents.length > 0 && (
              <>
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-saffron-dark rtl:tracking-normal">
                  {city === 'kunri' ? t('hosting') : t('relevantEvent')}
                </p>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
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
                        className="flex items-center justify-between gap-2 rounded-xl border border-gold/30 bg-white/60 px-3 py-2 text-start transition hover:border-gold hover:bg-gold-pale/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-display text-[1.05rem] font-semibold text-charcoal">{e.short || e.title}</p>
                          <p className="font-sans text-[12px] text-charcoal-soft">
                            {formatEventShortDay(dayOf(e), timeZone, language)}
                            {e.start ? ` · ${formatTime(e.start, timeZone, language)}` : ''}
                          </p>
                        </div>
                        <span aria-hidden="true" className="text-crimson">→</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {venue.landmarks?.length > 0 && (
              <div className="mt-4">
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-saffron-dark rtl:tracking-normal">{t('findingWay')}</p>
                <ul className="mt-2 flex flex-col gap-1.5">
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
