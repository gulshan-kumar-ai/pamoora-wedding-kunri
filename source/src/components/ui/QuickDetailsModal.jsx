import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import { weddingDays, dayAndTown } from '../../config/weddingDays';
import { brideFormal, groomFormal } from './names';

const isRealNumber = (phone = '') => !/x/i.test(phone) && phone.replace(/\D/g, '').length >= 10;

const directionsFor = (venue) =>
  venue.mapUrl || (venue.mapQuery ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(venue.mapQuery)}` : null);

/**
 * Compact, high-readability overlay/bottom-sheet with all essential wedding details
 * for elderly guests and quick-reference visitors.
 */
export default function QuickDetailsModal({ open, onClose, wedding, onGoRsvp, onOpenFull, onGate }) {
  const { t, language } = useLanguage();
  const days = weddingDays(wedding, language);
  const [c1, c2] = wedding.couples;
  const confirmedVenues = wedding.venues.filter((v) => v.name);
  const coordinators = wedding.guide?.hospitality?.coordinators?.filter((c) => isRealNumber(c.phone)) ?? [];
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const raf = requestAnimationFrame(() => closeBtnRef.current?.focus({ preventScroll: true }));
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      prevFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-details-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            data-lenis-prevent
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[88svh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-[1.75rem] border border-gold/70 bg-ivory px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-start text-charcoal shadow-[0_24px_60px_rgba(20,4,8,0.5)] sm:rounded-[1.75rem] sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-gold/40 pb-4">
              <div>
                <h2 id="quick-details-title" className="font-display text-[1.75rem] font-semibold leading-tight text-crimson sm:text-[2rem]">
                  {t('quickDetailsTitle')}
                </h2>
                <p className="mt-1 font-sans text-[15px] text-charcoal-soft">{t('quickDetailsSubtitle')}</p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label={t('close')}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/60 bg-white/80 text-crimson transition hover:bg-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div className="mt-5 space-y-5 text-[17px] leading-relaxed sm:text-[18px]">
              {/* Couples & Wedding Dates */}
              <div className="rounded-2xl border border-gold/50 bg-white/75 p-4">
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-saffron-dark">{t('quickCouples')}</p>
                <div className="mt-2.5 space-y-2.5">
                  <div>
                    <p dir="ltr" className="font-display text-[1.25rem] font-semibold text-royal-burgundy">
                      {groomFormal(c1)} &amp; {brideFormal(c1)}
                    </p>
                    <p className="font-sans text-[15px] font-medium text-charcoal-soft">{dayAndTown(days[0])}</p>
                  </div>
                  <div className="border-t border-gold/30 pt-2.5">
                    <p dir="ltr" className="font-display text-[1.25rem] font-semibold text-royal-burgundy">
                      {groomFormal(c2)} &amp; {brideFormal(c2)}
                    </p>
                    <p className="font-sans text-[15px] font-medium text-charcoal-soft">{dayAndTown(days[1])}</p>
                  </div>
                </div>
              </div>

              {/* Dates & Cities */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-gold/50 bg-white/75 p-4">
                  <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-saffron-dark">{t('quickDates')}</p>
                  <p className="mt-1 font-sans text-[17px] font-semibold text-charcoal sm:text-[18px]">{t('datesRangeFull')}</p>
                  <p className="mt-0.5 font-sans text-[14px] text-charcoal-soft">{wedding.startLine}</p>
                </div>
                <div className="rounded-2xl border border-gold/50 bg-white/75 p-4">
                  <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-saffron-dark">{t('quickCities')}</p>
                  <p className="mt-1 font-sans text-[16px] font-semibold text-charcoal">
                    {t('cityKunri')} · {t('cityMithi')} · {t('cityKarachi')}
                  </p>
                  <p className="mt-0.5 font-sans text-[14px] text-charcoal-soft">{wedding.location}</p>
                </div>
              </div>

              {/* Venues & Directions */}
              <div className="rounded-2xl border border-gold/50 bg-white/75 p-4">
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-saffron-dark">{t('quickVenues')}</p>
                <ul className="mt-3 space-y-3">
                  {confirmedVenues.map((v) => {
                    const dir = directionsFor(v);
                    return (
                      <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/25 pb-3 last:border-b-0 last:pb-0">
                        <div className="min-w-0">
                          <p className="font-display text-[1.2rem] font-semibold text-crimson">{v.name}</p>
                          <p className="font-sans text-[15px] text-charcoal-soft">{v.address}</p>
                        </div>
                        {dir && (
                          <a
                            href={dir}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-gold bg-sindoor px-4 py-2 font-sans text-[14px] font-semibold text-ivory transition hover:brightness-110"
                          >
                            {t('directions')}
                          </a>
                        )}
                      </li>
                    );
                  })}
                  <li className="border-t border-gold/25 pt-2.5 font-sans text-[16px] text-charcoal-soft">
                    <span className="font-semibold text-charcoal">{t('cityMithi')} · {t('cityKarachi')}:</span> {t('awaitingConfirmation')}
                  </li>
                </ul>
              </div>

              {/* Family Contact */}
              {coordinators.length > 0 && (
                <div className="rounded-2xl border border-gold/50 bg-white/75 p-4">
                  <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-saffron-dark">{t('quickContact')}</p>
                  {coordinators.map((c) => {
                    const digits = c.phone.replace(/\D/g, '');
                    return (
                      <div key={c.phone} className="mt-2 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-[1.25rem] font-semibold text-charcoal">{c.name}</p>
                          <p dir="ltr" className="font-sans text-[16px] font-semibold text-crimson">{c.phone}</p>
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={`tel:${c.phone.replace(/\s/g, '')}`}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-crimson px-4 py-2 font-sans text-[14px] font-semibold text-white transition hover:brightness-110"
                          >
                            {t('call')}
                          </a>
                          <a
                            href={`https://wa.me/${digits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#1F7A4D] px-4 py-2 font-sans text-[14px] font-semibold text-white transition hover:brightness-110"
                          >
                            {t('whatsapp')}
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Shortcuts */}
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-gold/40 pt-4">
              {onGate && onOpenFull && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFull();
                  }}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-full border border-gold bg-ivory-deep px-5 py-2.5 font-sans text-[15px] font-semibold text-crimson transition hover:bg-gold-pale sm:flex-initial"
                >
                  {t('quickOpenInvite')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoRsvp();
                }}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-full border border-gold bg-sindoor px-6 py-2.5 font-sans text-[15px] font-semibold text-ivory shadow-md transition hover:brightness-110 sm:flex-initial"
              >
                {t('quickGoRsvp')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
