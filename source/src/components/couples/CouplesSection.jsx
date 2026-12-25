import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ArchPortrait from './ArchPortrait';
import GalleryCarousel from './GalleryCarousel';
import TwinsPhoto from './TwinsPhoto';
import { FiligreeCorners } from './AlbumOrnaments';
import Ornament from '../ui/Ornament';
import { brideFull, groomFull } from '../ui/names';
import { useLanguage } from '../../i18n';
import { scrollToY } from '../../hooks/useSmoothScroll';

/*
 * Meet the Couples:
 *  - Subtle golden twin-thread connecting the twins' portrait to both couple pages.
 *  - Two interactive tabs:
 *      0 · Grouve & Payal
 *      1 · Gulshan & Prena
 *    both in the same royal burgundy & champagne gold
 *  - Both couple panels sit in the same grid cell so layout never shifts, and switching tabs
 *    crossfades cleanly in ~180ms with zero blank screen or animation-visibility dependency.
 */

const EASE = [0.22, 1, 0.36, 1];

/** Symmetrical golden thread connecting both couples cleanly above the two tabs. */
function TwinThread() {
  return (
    <div aria-hidden="true" className="mx-auto mb-1 mt-1 flex w-full max-w-[36rem] flex-col items-center px-6 sm:mb-1.5">
      <div className="h-3 w-px bg-gradient-to-b from-royal-gold to-royal-gold/45" />
      <svg viewBox="0 0 320 22" className="h-4 w-full max-w-[20rem] text-royal-gold sm:h-5 sm:max-w-[22rem]" fill="none">
        <path d="M160 1 C160 12, 80 8, 80 20" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.7" />
        <path d="M160 1 C160 12, 240 8, 240 20" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.7" />
        <circle cx="160" cy="3" r="2.6" fill="currentColor" />
        <circle cx="80" cy="19" r="2.2" fill="#571A1C" stroke="currentColor" strokeWidth="1" />
        <circle cx="240" cy="19" r="2.2" fill="#571A1C" stroke="currentColor" strokeWidth="1" />
      </svg>
    </div>
  );
}

/** Couple tabs: the chosen one in burgundy velvet, the same for both couples. */
function AlbumTabs({ couples, active, onChange }) {
  const { t, rtl } = useLanguage();
  const tabs = useRef([]);

  const onKeyDown = (e) => {
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const n = couples.length;
    let next = null;
    if (e.key === forward) next = (active + 1) % n;
    else if (e.key === back) next = (active - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next == null) return;
    e.preventDefault();
    onChange(next);
    tabs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={t('chooseCouple')}
      onKeyDown={onKeyDown}
      className="relative z-10 mx-auto -mb-px flex w-full max-w-[36rem] items-end gap-1.5 px-3 sm:gap-2.5 sm:px-6"
    >
      {couples.map((c, i) => {
        const selected = i === active;
        return (
          <button
            key={c.groom}
            ref={(el) => (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`couple-tab-${i}`}
            aria-selected={selected}
            aria-controls={`couple-panel-${i}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(i)}
            className={`album-tab group relative flex min-h-[44px] flex-1 items-center justify-center px-2 py-2 font-display text-[clamp(0.88rem,4.1vw,1.125rem)] font-semibold leading-none transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-deep sm:min-h-[48px] sm:px-4 sm:text-[1.35rem] ${
              selected
                ? 'text-royal-ivory'
                : 'text-royal-burgundy hover:text-royal-red'
            }`}
          >
            {selected && (
              <motion.span
                layoutId="album-tab"
                aria-hidden="true"
                className="album-tab-active absolute inset-x-0 -top-1 bottom-0"
                transition={{ duration: 0.18, ease: EASE }}
              >
                <span className="album-tab-gem" />
              </motion.span>
            )}
            <span className="relative whitespace-nowrap" dir="ltr">
              {c.groom}{' '}
              <span className={`italic ${selected ? 'text-royal-gold' : 'text-royal-gold-deep'}`}>&amp;</span>{' '}
              {c.bride}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** One couple album page: always rendered immediately visible when active (<=180ms slide+fade, zero blank state). */
function CouplePage({ couple, index, active, slideDir }) {
  const { t } = useLanguage();
  const photos = couple.gallery.filter((g) => g.src);
  const pair = `${couple.groom} & ${couple.bride}`;

  return (
    <div
      id={`couple-panel-${index}`}
      role="tabpanel"
      aria-labelledby={`couple-tab-${index}`}
      aria-hidden={active ? undefined : 'true'}
      inert={active ? undefined : ''}
      tabIndex={active ? 0 : -1}
      style={{ '--slide-x': `${slideDir * 8}px` }}
      className={`album-paper relative flex flex-col justify-center px-3.5 pb-5 pt-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal-gold sm:px-10 sm:pb-7 sm:pt-6 lg:px-12 [grid-area:1/1] ${
        active ? 'tab-panel-active pointer-events-auto relative z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
      }`}
    >
      <div className="pointer-events-none absolute inset-2 sm:inset-3" aria-hidden="true">
        <FiligreeCorners className="h-5 w-5 sm:h-8 sm:w-8" />
      </div>

      <div className="relative flex flex-col items-center">
        <div className="mx-auto grid w-full max-w-[26rem] grid-cols-2 items-start gap-x-2 sm:max-w-[34rem] sm:gap-x-8 lg:max-w-[38rem]">
          <ArchPortrait
            name={groomFull(couple)}
            title={couple.groomTitle}
            role={t('theGroom')}
            photo={couple.groomPhoto}
            alt={t('portraitOf', { name: groomFull(couple) })}
            initial={couple.groom}
            shown
          />
          <ArchPortrait
            name={brideFull(couple)}
            title={couple.brideTitle}
            role={t('theBride')}
            photo={couple.bridePhoto}
            alt={t('portraitOf', { name: brideFull(couple) })}
            initial={couple.bride}
            shown
          />
        </div>

        <Ornament className="mx-auto my-2.5 h-2 w-28 sm:my-3.5 sm:h-2.5 sm:w-40" />

        <p className="mx-auto max-w-[21.5rem] text-balance text-center font-display text-[clamp(0.875rem,3.6vw,0.9375rem)] italic leading-[1.48] text-[#5C3418] rtl:not-italic rtl:leading-[1.62] sm:max-w-lg sm:text-[1.125rem] sm:leading-[1.52]">
          {couple.story}
        </p>
      </div>

      {photos.length > 0 && (
        <div className="relative mt-8 sm:mt-10">
          <p className="mb-5 text-center font-sans text-xs font-semibold uppercase tracking-[0.26em] text-royal-gold-deep">{t('moments')}</p>
          <GalleryCarousel items={photos} label={t('galleryLabel', { couple: pair })} />
        </div>
      )}
    </div>
  );
}

export default function CouplesSection({ wedding }) {
  const { couples } = wedding;
  const [active, setActive] = useState(0);
  const { t } = useLanguage();
  const albumRef = useRef(null);

  const choose = (i) => {
    if (i === active) return;
    setActive(i);
    requestAnimationFrame(() => {
      const album = albumRef.current?.getBoundingClientRect();
      if (!album) return;
      const over = album.bottom - (window.innerHeight - 96);
      const by = Math.min(over, album.top - 16);
      if (over > 0 && by > 24) scrollToY(window.scrollY + by, 0.7);
    });
  };

  const twins = `${groomFull(couples[0])} & ${groomFull(couples[1])} · ${t('twins')}`;

  return (
    <section id="couples" className="relative scroll-mt-14 bg-ivory-deep px-4 pb-6 pt-2.5 sm:px-8 sm:pb-9 sm:pt-4" aria-label={t('meetTitle')}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[radial-gradient(ellipse_44%_50%_at_50%_34%,rgba(255,244,214,0.75),rgba(255,244,214,0))]" />

      <div className="relative mx-auto max-w-6xl">
        {/* The GP crest (Grouve & Payal, Gulshan & Prena) opens the couples' chapter */}
        <img
          src="art/logo/gp-crest.webp"
          alt=""
          width={700}
          height={599}
          loading="lazy"
          decoding="async"
          draggable="false"
          className="mx-auto mb-2.5 h-auto w-[clamp(100px,28vw,122px)] sm:mb-3.5 sm:w-[11.25rem] lg:w-[12.5rem]"
        />
        <TwinsPhoto alt={twins} label={t('twins')} />
        <TwinThread />

        <div ref={albumRef} className="mt-0">
          <AlbumTabs couples={couples} active={active} onChange={choose} />

          <div className="relative isolate">
            <div aria-hidden="true" className="album-base absolute inset-0">
              <span className="album-edge album-edge-1" />
              <span className="album-edge album-edge-2" />
              <div className="album-paper absolute inset-0" />
            </div>
            <div className="relative grid">
              {couples.map((c, i) => (
                <CouplePage key={c.groom} couple={c} index={i} active={i === active} slideDir={i === 1 ? 1 : -1} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
