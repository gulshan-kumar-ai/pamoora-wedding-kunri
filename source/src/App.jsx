import { Suspense, lazy, startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, MotionConfig, motion, useScroll } from 'framer-motion';
import HeroScene from './components/hero/HeroScene';
import { ARCHES, CORE, DOORWAY, FOOT, FRONT, SHRINE, WINGS, WINGS_QUERY } from './components/hero/heroCamera';
import TopBar from './components/ui/TopBar';
import QuickNav from './components/ui/QuickNav';
import QuickDetailsModal from './components/ui/QuickDetailsModal';
import OpeningGate from './components/intro/OpeningGate';
import { jumpToY, scrollToSection, useSmoothScroll } from './hooks/useSmoothScroll';
import { usePauseOffscreen } from './hooks/usePauseOffscreen';
import { useScrollingFlag } from './hooks/useScrollingFlag';
import { wedding } from './config/wedding';
import { localizeWedding } from './config/wedding.i18n';
import { LanguageProvider, useLanguage } from './i18n';
import { AudioProvider, useAudio } from './audio';
import { IntroContext } from './intro';
import { RSVP_OPEN, getBoot, markOpened } from './guest';
import { logVisit } from './analytics';
import { courtArtwork } from './components/garden/court';
import { TWINS_PORTRAIT, preloadPhotos } from './photos';

function getHeroArtwork() {
  const isDesktop =
    typeof window !== 'undefined' &&
    window.matchMedia('(min-width: 900px) and (orientation: landscape)').matches;
  const wide = typeof window !== 'undefined' && window.matchMedia(WINGS_QUERY).matches;
  return [
    { fallback: 'art/hero/ganesha.webp' },
    { fallback: CORE.src },
    ...(wide ? WINGS.map(({ src }) => ({ fallback: src })) : []),
    { fallback: FRONT.src },
    { fallback: FOOT.src },
    { fallback: 'art/hero/flame.webp' },
    { fallback: 'art/hero/bell.webp' },
    { fallback: 'art/hero/kalash-left.webp' },
    { fallback: 'art/hero/kalash-right.webp' },
    ...(isDesktop
      ? [
          { fallback: 'art/hero/arch-desktop.webp' },
        ]
      : [
          { fallback: 'art/hero/golden-arch.webp' },
          { fallback: 'art/hero/floral-corner-left.webp' },
        ]),
    // Then what the doorway opens on
    ...[ARCHES.src, SHRINE.src, DOORWAY.src, ...courtArtwork(wide), 'art/hero/petals.webp'].map((src) => ({ fallback: src })),
  ];
}

const loadGardenCourtyardScene = () => import('./components/garden/GardenCourtyardScene');
const loadMandapPassage = () => import('./components/mandap/MandapPassage');
const loadCouplesSection = () => import('./components/couples/CouplesSection');
const loadVillageScene = () => import('./components/village/VillageScene');
const loadAjrakDivider = () => import('./components/ui/AjrakDivider');
const loadEventsSection = () => import('./components/events/EventsSection');
const loadVenuesSection = () => import('./components/venues/VenuesSection');
const loadGuestGuide = () => import('./components/guide/GuestGuide');
const loadRSVPSection = () => import('./components/rsvp/RSVPSection');
const loadFinaleScene = () => import('./components/finale/FinaleScene');
const loadFooter = () => import('./components/layout/Footer');

const GardenCourtyardScene = lazy(loadGardenCourtyardScene);
const MandapPassage = lazy(loadMandapPassage);
const CouplesSection = lazy(loadCouplesSection);
const VillageScene = lazy(loadVillageScene);
const AjrakDivider = lazy(loadAjrakDivider);
const EventsSection = lazy(loadEventsSection);
const VenuesSection = lazy(loadVenuesSection);
const GuestGuide = lazy(loadGuestGuide);
const RSVPSection = lazy(loadRSVPSection);
const FinaleScene = lazy(loadFinaleScene);
const Footer = lazy(loadFooter);

let prefetchedBelowFold = false;
function prefetchBelowFold() {
  if (prefetchedBelowFold) return;
  prefetchedBelowFold = true;
  [
    loadGardenCourtyardScene,
    loadMandapPassage,
    loadCouplesSection,
    loadVillageScene,
    loadAjrakDivider,
    loadEventsSection,
    loadVenuesSection,
    loadGuestGuide,
    loadRSVPSection,
    loadFinaleScene,
    loadFooter,
  ].forEach((load) => load().catch(() => {}));
}

// Below-the-fold scenes mount incrementally only after opening starts (or on returning visits /
// non-throttled idle), keeping initial slow-phone envelope startup lightweight and responsive.
const LATER_PARTS = 11;
const whenIdle = (fn, timeout = 800) =>
  window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout }) : window.setTimeout(fn, 180);
const cancelIdle = (id) => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id));

function AppContent() {
  useSmoothScroll();
  useScrollingFlag();
  const { t, language } = useLanguage();
  const audio = useAudio();
  const boot = getBoot(wedding.rsvp.maxGuests);
  const { guest } = boot;
  // The wedding details in the chosen language (English is the base in wedding.js)
  const w = useMemo(() => localizeWedding(wedding, language), [language]);

  const [gate, setGate] = useState(boot.showGate);
  const [opened, setOpened] = useState(!boot.showGate);
  const [wantBelowFold, setWantBelowFold] = useState(!boot.showGate || !!boot.hash);
  const [quickDetailsOpen, setQuickDetailsOpen] = useState(false);
  const pendingHash = useRef(boot.hash);
  const [built, setBuilt] = useState(!boot.showGate || boot.hash ? LATER_PARTS : 0);

  // Defer heavy below-the-fold prefetch/mount on initial envelope load so slow phones stay silky responsive;
  // begin prefetching and building as soon as the guest opens the invitation (or after gentle idle).
  useEffect(() => {
    if (wantBelowFold) {
      prefetchBelowFold();
      return undefined;
    }
    const saveData = navigator.connection?.saveData;
    if (saveData) return undefined;
    const t = window.setTimeout(() => {
      prefetchBelowFold();
      startTransition(() => setWantBelowFold(true));
    }, 2400);
    return () => window.clearTimeout(t);
  }, [wantBelowFold]);

  useEffect(() => {
    if (built >= LATER_PARTS) return undefined;
    if (opened) {
      prefetchBelowFold();
      startTransition(() => setBuilt(LATER_PARTS));
      return undefined;
    }
    if (!wantBelowFold) return undefined;
    const id = whenIdle(() => startTransition(() => setBuilt((n) => Math.min(LATER_PARTS, n + 2))));
    return () => cancelIdle(id);
  }, [built, opened, wantBelowFold]);

  // The decorations of parts of the page far off-screen rest until the guest scrolls near them
  usePauseOffscreen('main > *', [built]);

  // Once every part is there and has been laid out (so the browser remembers each one's height, and
  // the menu's jumps land where they should), parts far off screen are left out of the drawing
  // altogether (index.css, .page-settled): each frame then lays out and layers only what is near
  useEffect(() => {
    if (built < LATER_PARTS) return undefined;
    const id = window.setTimeout(() => document.documentElement.classList.add('page-settled'), 800);
    return () => window.clearTimeout(id);
  }, [built]);

  // Preload hero artwork immediately during envelope/idle + couple portrait after opening starts
  useEffect(() => {
    if (!wantBelowFold) return undefined;
    preloadPhotos(getHeroArtwork());
    const id = whenIdle(() => preloadPhotos([TWINS_PORTRAIT]));
    return () => cancelIdle(id);
  }, [wantBelowFold]);

  // #section links start at their section, before the first paint; everything else at the top
  useLayoutEffect(() => {
    if (boot.showGate) return;
    const target = pendingHash.current;
    pendingHash.current = null;
    if (target) scrollToSection(target, { immediate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Count this visit in the family's Google Sheet (once per visit, only when a Sheet is connected)
  useEffect(() => {
    logVisit({ guest, language });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The tap on "Open the Invitation" (or "Skip"): the music starts with it, as browsers require
  const openInvitation = (withMusic) => {
    if (withMusic && !audio.playing) audio.play();
    if (!withMusic) audio.pause(); // "silent" on the doors: the guest turned the music off
    markOpened(guest);
    preloadPhotos(getHeroArtwork());
    prefetchBelowFold();
    setWantBelowFold(true);
  };

  // The doors open on the page, once the invitation has been read (at once for "Skip")
  const enterInvitation = () => {
    // Behind the closed doors, so the jump is never seen
    const target = pendingHash.current;
    pendingHash.current = null;
    if (target) {
      flushSync(() => setBuilt(LATER_PARTS)); // the section must be there to jump to it
      scrollToSection(target, { immediate: true });
    } else jumpToY(0);
    // The page wakes behind the doors (the hero's title rises) without holding up the doors' first frames
    startTransition(() => setOpened(true));
  };

  const replay = () => {
    setOpened(false);
    setGate(true);
  };

  const goToRsvpFromDetails = () => {
    if (gate) {
      markOpened(guest);
      prefetchBelowFold();
      setWantBelowFold(true);
      flushSync(() => setBuilt(LATER_PARTS));
      setOpened(true);
      setGate(false);
    }
    const scrollWhenReady = (attempt = 0) => {
      if (document.getElementById('rsvp')) {
        window.dispatchEvent(new Event(RSVP_OPEN));
        scrollToSection('rsvp');
      } else if (attempt < 40) {
        requestAnimationFrame(() => scrollWhenReady(attempt + 1));
      }
    };
    loadRSVPSection().finally(() => requestAnimationFrame(() => scrollWhenReady(0)));
  };

  const openFullFromDetails = () => {
    if (gate) {
      markOpened(guest);
      flushSync(() => setBuilt(LATER_PARTS));
      setOpened(true);
      setGate(false);
      jumpToY(0);
    }
  };

  const intro = useMemo(() => ({ opened, guest }), [opened, guest]);

  // The page itself is rebuilt only when the language changes or the next part is added: the music
  // button and the hero's title follow the music and the doors on their own, so taps answer at once.
  const page = useMemo(() => {
    const later = [
      /* Phase 2 · Garden courtyard + formal invitation, twin story + couples */
      <GardenCourtyardScene key="garden" wedding={w} />,
      <MandapPassage
        key="mandap"
        eyebrow={t('meetEyebrow')}
        title={t('meetTitle')}
        story={w.twinStory}
        storyBy={`${t('twins')} · ${w.couples[0].groom} & ${w.couples[0].bride} · ${w.couples[1].groom} & ${w.couples[1].bride}`}
      />,
      <CouplesSection key="couples" wedding={w} />,
      /* Our native village: Om Chowk, Chelhar */
      <VillageScene key="village" wedding={w} />,
      <AjrakDivider key="dv-village-events" />,
      /* Phase 3 · Timeline, venues */
      <EventsSection key="events" wedding={w} />,
      <AjrakDivider key="dv-events-venues" />,
      <VenuesSection key="venues" wedding={w} />,
      /* Phase 4 · Guest guide, RSVP, lotus-pond finale with countdown */
      <GuestGuide key="guide" wedding={w} />,
      <RSVPSection key="rsvp" wedding={w} guest={guest} />,
      <FinaleScene key="finale" wedding={w} />,
    ];
    return (
      <>
        {!gate && (
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[90] focus:rounded-full focus:border focus:border-gold focus:bg-ivory focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:font-semibold focus:text-crimson focus:shadow-lg"
          >
            {t('skipToContent')}
          </a>
        )}
        <TopBar onQuickDetails={() => setQuickDetailsOpen(true)} onReplay={replay} />
        <main id="main-content" className="overflow-x-clip">
          {/* Phase 1 · Temple courtyard → doorway light */}
          <HeroScene wedding={w} />
          <Suspense fallback={null}>{later.slice(0, built)}</Suspense>
        </main>
        {built >= LATER_PARTS && (
          <Suspense fallback={null}>
            <Footer wedding={w} />
          </Suspense>
        )}
      </>
    );
  }, [w, t, built, guest]);

  return (
    <MotionConfig reducedMotion="user">
      <IntroContext.Provider value={intro}>
        {page}
        {!gate && <QuickNav />}
        <AnimatePresence>
          {gate && (
            <OpeningGate
              key="gate"
              wedding={w}
              guest={guest}
              onOpen={openInvitation}
              onEnter={enterInvitation}
              onDone={() => setGate(false)}
              onQuickDetails={() => setQuickDetailsOpen(true)}
            />
          )}
        </AnimatePresence>
        <QuickDetailsModal
          open={quickDetailsOpen}
          onClose={() => setQuickDetailsOpen(false)}
          wedding={w}
          onGoRsvp={goToRsvpFromDetails}
          onOpenFull={openFullFromDetails}
          onGate={gate}
        />
      </IntroContext.Provider>
    </MotionConfig>
  );
}

function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-gold-dark via-gold-light to-sindoor"
      style={{ scaleX: scrollYProgress }}
    />
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AudioProvider src={wedding.music.src} volume={wedding.music.volume} title={wedding.music.credit?.title} artist={wedding.music.credit?.artist}>
        <ReadingProgress />
        <AppContent />
      </AudioProvider>
    </LanguageProvider>
  );
}
