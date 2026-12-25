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
            className={`album-tab group relative flex min-h-[52px] flex-1 items-center justify-center px-1.5 pb-2.5 pt-3 font-display text-[14.5px] font-semibold leading-none transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-deep min-[360px]:px-2 min-[360px]:text-[16px] min-[380px]:text-lg sm:min-h-[60px] sm:px-4 sm:text-2xl ${
              selected
                ? 'text-royal-ivory'
                : 'text-royal-burgundy hover:text-royal-red'
            }`}
          >
            {selected && (
              <motion.span
                layoutId="album-tab"
                aria-hidden="true"
                className="album-tab-active absolute inset-x-0 -top-1.5 bottom-0"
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
      className={`album-paper relative flex flex-col justify-center px-5 pb-6 pt-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal-gold sm:px-10 sm:pb-7 sm:pt-8 lg:px-12 [grid-area:1/1] ${
        active ? 'tab-panel-active pointer-events-auto relative z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
      }`}
    >
      <div className="pointer-events-none absolute inset-2.5 sm:inset-3.5" aria-hidden="true">
        <FiligreeCorners className="h-6 w-6 sm:h-10 sm:w-10" />
      </div>

      <div className="relative grid items-center gap-y-3 sm:gap-y-6 lg:grid-cols-[1fr_1.22fr_1fr] lg:gap-x-8 xl:gap-x-12">
        <div className="mx-auto grid w-full max-w-[18.5rem] grid-cols-2 items-start gap-x-4 sm:max-w-[34rem] sm:gap-x-8 lg:contents">
          <ArchPortrait
            name={groomFull(couple)}
            title={couple.groomTitle}
            role={t('theGroom')}
            photo={couple.groomPhoto}
            alt={t('portraitOf', { name: groomFull(couple) })}
            initial={couple.groom}
            shown
            className="lg:order-1 lg:self-start"
          />
          <ArchPortrait
            name={brideFull(couple)}
            title={couple.brideTitle}
            role={t('theBride')}
            photo={couple.bridePhoto}
            alt={t('portraitOf', { name: brideFull(couple) })}
            initial={couple.bride}
            shown
            className="lg:order-3 lg:self-start"
          />
        </div>

        <div className="text-center lg:order-2">
          <p className="album-label font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-royal-gold-deep sm:text-[12px] sm:tracking-[0.26em]">
            {couple.tagline}
          </p>
          <h3 dir="ltr" className="mt-1.5 flex flex-wrap items-baseline justify-center gap-x-2 font-display font-semibold leading-none text-royal-burgundy sm:mt-2.5 sm:gap-x-3 lg:mt-3.5 lg:flex-col lg:items-center lg:gap-y-1">
            <span className="text-[clamp(1.6rem,6.6vw,2.15rem)] sm:text-[clamp(2.1rem,6vw,2.85rem)] lg:text-[clamp(2.85rem,4.1vw,3.6rem)]">
              {couple.groom}
            </span>
            <span className="flex items-center gap-2 text-[clamp(1.45rem,6vw,1.95rem)] sm:gap-3 sm:text-[clamp(1.95rem,5.5vw,2.6rem)] lg:text-[3.1rem]">
              <span className="hidden h-px w-12 bg-gradient-to-r from-transparent to-royal-gold lg:block" aria-hidden="true" />
              <span className="royal-foil px-0.5 font-normal italic sm:px-1">&amp;</span>
              <span className="hidden h-px w-12 bg-gradient-to-l from-transparent to-royal-gold lg:block" aria-hidden="true" />
            </span>
            <span className="text-[clamp(1.6rem,6.6vw,2.15rem)] sm:text-[clamp(2.1rem,6vw,2.85rem)] lg:text-[clamp(2.85rem,4.1vw,3.6rem)]">
              {couple.bride}
            </span>
          </h3>
          <Ornament className="mx-auto mt-2 h-2.5 w-36 sm:mt-3.5 sm:h-3 sm:w-52" />
          <p className="mx-auto mt-2 max-w-[20.5rem] text-pretty font-display text-[0.98rem] leading-[1.52] text-charcoal sm:mt-4 sm:max-w-md sm:text-[1.22rem] sm:leading-relaxed">
            {couple.story}
          </p>
        </div>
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
    <section className="relative bg-ivory-deep px-4 pb-6 pt-2.5 sm:px-8 sm:pb-9 sm:pt-4" aria-label={t('meetTitle')}>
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
