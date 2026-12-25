import { Suspense, lazy, startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { MotionConfig, motion, useScroll } from 'framer-motion';
import './scenes.css';
import HeroScene from './components/hero/HeroScene';
import TopBar from './components/ui/TopBar';
import QuickNav from './components/ui/QuickNav';
import { jumpToY, landOnSection, scrollToSection, useSmoothScroll } from './hooks/useSmoothScroll';
import { usePauseOffscreen } from './hooks/usePauseOffscreen';
import { useScrollingFlag } from './hooks/useScrollingFlag';
import { IntroContext } from './intro';
import { RSVP_OPEN, markOpened } from './guest';
import { logVisit } from './analytics';
import { courtArtwork } from './components/garden/court';
import { WINGS_QUERY } from './components/hero/heroCamera';
import { TWINS_PORTRAIT, preloadPhotos } from './photos';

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
export function prefetchBelowFold() {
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

const LATER_PARTS = 11;
const whenIdle = (fn, timeout = 800) =>
  window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout }) : window.setTimeout(fn, 180);
const cancelIdle = (id) => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id));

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

export default function InvitationExperience({
  wedding,
  w,
  t,
  language,
  guest,
  gate,
  opened,
  boot,
  pendingHash,
  onQuickDetails,
  onReplay,
  registerRsvpOpener,
  onHeroReady,
}) {
  useSmoothScroll();
  useScrollingFlag();

  // Mount GardenCourtyardScene early (1 part) once Hero is preparing so the doorway opening already
  // reveals the inner court; mount the rest progressively once the gate opens.
  const [built, setBuilt] = useState(!boot.showGate || boot.hash ? LATER_PARTS : 1);

  useEffect(() => {
    registerRsvpOpener?.(() => {
      flushSync(() => setBuilt(LATER_PARTS));
      const scrollWhenReady = (attempt = 0) => {
        if (document.getElementById('rsvp')) {
          window.dispatchEvent(new Event(RSVP_OPEN));
          scrollToSection('rsvp');
        } else if (attempt < 40) {
          requestAnimationFrame(() => scrollWhenReady(attempt + 1));
        }
      };
      loadRSVPSection().finally(() => requestAnimationFrame(() => scrollWhenReady(0)));
    });
    return () => registerRsvpOpener?.(null);
  }, [registerRsvpOpener]);

  useEffect(() => {
    if (built >= LATER_PARTS) return undefined;
    if (opened) {
      let idleId = 0;
      const timer = window.setTimeout(() => {
        prefetchBelowFold();
        idleId = whenIdle(() => startTransition(() => setBuilt(LATER_PARTS)), 400);
      }, 650);
      return () => {
        window.clearTimeout(timer);
        if (idleId) cancelIdle(idleId);
      };
    }
    return undefined;
  }, [built, opened]);

  usePauseOffscreen('main > *', [built]);

  useEffect(() => {
    if (built < LATER_PARTS) return undefined;
    const id = window.setTimeout(() => document.documentElement.classList.add('page-settled'), 800);
    return () => window.clearTimeout(id);
  }, [built]);

  // Preload inner court + twins portrait only after the invitation is opened
  useEffect(() => {
    if (!opened) return undefined;
    const wide = typeof window !== 'undefined' && window.matchMedia(WINGS_QUERY).matches;
    const small = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
    const id = whenIdle(() => {
      preloadPhotos([
        ...courtArtwork(wide, small).map((src) => ({ fallback: src })),
        { fallback: 'art/hero/petals.webp' },
        { webp: small ? 'photos/twins-grooms-640.webp' : TWINS_PORTRAIT.webp, fallback: TWINS_PORTRAIT.fallback },
      ]);
    }, 600);
    return () => cancelIdle(id);
  }, [opened]);

  // #section links start at their section, before the first paint; everything else at the top
  useLayoutEffect(() => {
    if (boot.showGate) return;
    const target = pendingHash.current;
    pendingHash.current = null;
    if (target) landOnSection(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When doors open with a #section hash, ensure all sections are mounted before jumping
  useEffect(() => {
    if (!opened || !pendingHash.current) return;
    const target = pendingHash.current;
    pendingHash.current = null;
    flushSync(() => setBuilt(LATER_PARTS));
    landOnSection(target);
  }, [opened, pendingHash]);

  useEffect(() => {
    logVisit({ guest, language });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const intro = useMemo(() => ({ opened, guest }), [opened, guest]);

  const page = useMemo(() => {
    const later = [
      <GardenCourtyardScene key="garden" wedding={w} />,
      <MandapPassage
        key="mandap"
        eyebrow={t('meetEyebrow')}
        title={t('meetTitle')}
        story={w.twinStory}
      />,
      <CouplesSection key="couples" wedding={w} />,
      <VillageScene key="village" wedding={w} />,
      <AjrakDivider key="dv-village-events" />,
      <EventsSection key="events" wedding={w} />,
      <AjrakDivider key="dv-events-venues" />,
      <VenuesSection key="venues" wedding={w} />,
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
        <TopBar onQuickDetails={onQuickDetails} onReplay={onReplay} />
        <main id="main-content" className="overflow-x-clip">
          <HeroScene wedding={w} rawWedding={wedding} onReady={onHeroReady} />
          <Suspense fallback={null}>{later.slice(0, built)}</Suspense>
        </main>
        {built >= LATER_PARTS && (
          <Suspense fallback={null}>
            <Footer wedding={w} />
          </Suspense>
        )}
      </>
    );
  }, [w, wedding, t, built, guest, gate, onQuickDetails, onReplay, onHeroReady]);

  // Also ensure markOpened stays referenced for consistency if needed
  void markOpened;

  return (
    <MotionConfig reducedMotion="user">
      <ReadingProgress />
      <IntroContext.Provider value={intro}>
        {page}
        {!gate && <QuickNav />}
      </IntroContext.Provider>
    </MotionConfig>
  );
}
