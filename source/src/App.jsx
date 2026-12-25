import { Suspense, lazy, startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import OpeningGate from './components/intro/OpeningGate';
import { ARCHES, CORE, DOORWAY, FOOT, FRONT, SHRINE, WINGS, WINGS_QUERY, pickSrc } from './components/hero/heroCamera';
import { wedding } from './config/wedding';
import { localizeWedding } from './config/wedding.i18n';
import { LanguageProvider, useLanguage } from './i18n';
import { AudioProvider, useAudio } from './audio';
import { getBoot, markOpened } from './guest';
import { preloadPhotos } from './photos';

function ensureFullCss() {
  if (typeof window === 'undefined' || !window.__FULL_CSS) return Promise.resolve();
  if (document.querySelector('link[data-full-css]')) return Promise.resolve();
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = window.__FULL_CSS;
    link.setAttribute('data-full-css', '');
    link.onload = resolve;
    link.onerror = resolve;
    document.head.appendChild(link);
  });
}

const loadExperience = () => {
  ensureFullCss();
  return import('./InvitationExperience');
};
const loadQuickDetails = () => {
  ensureFullCss();
  return import('./components/ui/QuickDetailsModal');
};

const InvitationExperience = lazy(loadExperience);
const QuickDetailsModal = lazy(loadQuickDetails);

function getHeroPreloadList(criticalOnly = false) {
  if (typeof window === 'undefined') return [];
  const isDesktop = window.matchMedia('(min-width: 900px) and (orientation: landscape)').matches;
  const small = window.matchMedia('(max-width: 767px)').matches;
  const narrowPhone = window.matchMedia('(max-width: 479px)').matches;
  const wide = window.matchMedia(WINGS_QUERY).matches;
  const critical = [
    { fallback: 'art/hero/ganesha.webp' },
    { fallback: pickSrc(CORE, small) },
    { fallback: pickSrc(SHRINE, small) },
    { fallback: pickSrc(ARCHES, small) },
    ...(isDesktop
      ? [{ fallback: window.matchMedia('(max-width: 1366px)').matches ? 'art/hero/arch-desktop-md.webp' : 'art/hero/arch-desktop.webp' }]
      : [
          { fallback: narrowPhone ? 'art/hero/golden-arch-md.webp' : 'art/hero/golden-arch.webp' },
          { fallback: 'art/hero/floral-corner-left.webp' },
        ]),
  ];
  if (criticalOnly) return critical;
  return [
    ...critical,
    ...(isDesktop
      ? [{ fallback: 'art/hero/bell-desktop-body.webp' }]
      : [{ fallback: 'art/hero/bell-body.webp' }]),
    { fallback: 'art/hero/bell-clapper.webp' },
    ...(wide ? WINGS.map((p) => ({ fallback: pickSrc(p, small) })) : []),
    { fallback: pickSrc(FOOT, small) },
    { fallback: 'art/hero/kalash-left.webp' },
    { fallback: 'art/hero/kalash-right.webp' },
    { fallback: pickSrc(FRONT, small) },
    { fallback: pickSrc(DOORWAY, small) },
  ];
}

function AppContent() {
  const { t, language } = useLanguage();
  const audio = useAudio();
  const boot = getBoot(wedding.rsvp.maxGuests);
  const { guest } = boot;
  const w = useMemo(() => localizeWedding(wedding, language), [language]);

  const [gate, setGate] = useState(boot.showGate);
  const [prepareHero, setPrepareHero] = useState(!boot.showGate || !!boot.hash);
  const [opened, setOpened] = useState(!boot.showGate);
  const [quickDetailsOpen, setQuickDetailsOpen] = useState(false);
  const pendingHash = useRef(boot.hash);
  const rsvpOpenerRef = useRef(null);
  const heroReadyRef = useRef(false);

  useEffect(() => {
    if (prepareHero) ensureFullCss();
  }, [prepareHero]);

  // Silently warm CSS, hero bundle, and critical hero images shortly after the gate paints
  useEffect(() => {
    if (!gate || prepareHero) return undefined;
    let cancelled = false;
    const warm = () => {
      if (cancelled) return;
      ensureFullCss().catch(() => {});
      loadExperience()
        .then(() => {
          if (!cancelled) startTransition(() => setPrepareHero(true));
        })
        .catch(() => {});
      preloadPhotos(getHeroPreloadList(true), 4);
    };
    const timer = window.setTimeout(() => {
      if (window.requestIdleCallback) window.requestIdleCallback(warm, { timeout: 600 });
      else warm();
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [gate, prepareHero]);

  const registerRsvpOpener = useCallback((fn) => {
    rsvpOpenerRef.current = fn;
  }, []);

  const onHeroReady = useCallback(() => {
    heroReadyRef.current = true;
  }, []);

  // Only start fetching hero chunks & artwork once the guest initiates opening
  const openInvitation = useCallback(
    (withMusic) => {
      if (withMusic && !audio.playing) audio.play();
      if (!withMusic) audio.pause();
      markOpened(guest);
      setPrepareHero(true);
      loadExperience().catch(() => {});
      preloadPhotos(getHeroPreloadList(false), 5);
    },
    [audio, guest],
  );

  const enterInvitation = useCallback(() => {
    setPrepareHero(true);
    startTransition(() => setOpened(true));
  }, []);

  const replay = useCallback(() => {
    heroReadyRef.current = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
    setOpened(false);
    setGate(true);
  }, []);

  const goToRsvpFromDetails = useCallback(() => {
    if (gate) {
      markOpened(guest);
      setPrepareHero(true);
      setOpened(true);
      setGate(false);
    }
    const waitAndOpen = (attempt = 0) => {
      if (rsvpOpenerRef.current) {
        rsvpOpenerRef.current();
      } else if (attempt < 60) {
        requestAnimationFrame(() => waitAndOpen(attempt + 1));
      }
    };
    loadExperience().finally(() => requestAnimationFrame(() => waitAndOpen(0)));
  }, [gate, guest]);

  const openFullFromDetails = useCallback(() => {
    if (gate) {
      markOpened(guest);
      setPrepareHero(true);
      setOpened(true);
      setGate(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [gate, guest]);

  const openQuickDetails = useCallback(() => {
    loadQuickDetails().catch(() => {});
    setQuickDetailsOpen(true);
  }, []);

  return (
    <>
      {prepareHero ? (
        <Suspense fallback={null}>
          <InvitationExperience
            wedding={wedding}
            w={w}
            t={t}
            language={language}
            guest={guest}
            gate={gate}
            opened={opened}
            boot={boot}
            pendingHash={pendingHash}
            onQuickDetails={openQuickDetails}
            onReplay={replay}
            registerRsvpOpener={registerRsvpOpener}
            onHeroReady={onHeroReady}
          />
        </Suspense>
      ) : null}
      {gate ? (
        <OpeningGate
          key="gate"
          wedding={w}
          guest={guest}
          heroReadyRef={heroReadyRef}
          onOpen={openInvitation}
          onEnter={enterInvitation}
          onDone={() => setGate(false)}
          onQuickDetails={openQuickDetails}
        />
      ) : null}
      {quickDetailsOpen ? (
        <Suspense fallback={null}>
          <QuickDetailsModal
            open={quickDetailsOpen}
            onClose={() => setQuickDetailsOpen(false)}
            wedding={w}
            onGoRsvp={goToRsvpFromDetails}
            onOpenFull={openFullFromDetails}
            onGate={gate}
          />
        </Suspense>
      ) : null}
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AudioProvider src={wedding.music.src} volume={wedding.music.volume} title={wedding.music.credit?.title} artist={wedding.music.credit?.artist}>
        <AppContent />
      </AudioProvider>
    </LanguageProvider>
  );
}
