import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Toran from '../hero/art/Toran';
import { OmMedallion } from '../ui/SacredEmblem';
import { useAmbient } from '../../hooks/useAmbient';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useLanguage } from '../../i18n';
import { useIntro } from '../../intro';

/* Two pictures of the chowk in public/art/village/ (relative paths, so the card also works from disk) */
const TOP = { webp: 'art/village/om-chowk-top.webp', fallback: 'art/village/om-chowk-top.png', width: 1240, height: 1122 };
const FRONT = { webp: 'art/village/om-chowk.webp', fallback: 'art/village/om-chowk.png', width: 1240, height: 1015 };

/**
 * The 3D chowk (src/village3d/) is built as its own file, art/village/chowk3d.js, and fetched only
 * once the page is quiet or near, so three.js stays out of the card itself.
 */
function loadChowk() {
  if (import.meta.env.DEV) return import('../../village3d/chowk3d.js');
  return import(/* @vite-ignore */ new URL('art/village/chowk3d.js', document.baseURI).href);
}

/**
 * Why the chowk can't be drawn in 3D on this device, or '' when it can. The pictures stand in only
 * where 3D can't load or would be far too heavy: the card opened from disk, no WebGL, a single core,
 * under 1 GB of memory. Data Saver is no reason: the 3D file is about 136 KB compressed, and the
 * hosts want every guest to see the chowk fly. Nor are 2 cores: Safari on every iPhone and iPad
 * reports 2, whatever the device has (WebKit caps it there against fingerprinting).
 */
function flyBlocked() {
  if (typeof window === 'undefined') return 'no window';
  if (window.location.protocol === 'file:') return 'the card is opened from a file, not the web';
  const nav = window.navigator;
  if (nav.hardwareConcurrency && nav.hardwareConcurrency < 2) return 'a single processor core';
  if (nav.deviceMemory && nav.deviceMemory < 1) return `only ${nav.deviceMemory} GB of memory`;
  if (typeof window.WebGLRenderingContext === 'undefined') return 'no WebGL in this browser';
  return '';
}

function View({ image, alt, onError, lazy = true, shadow = true, className = '' }) {
  return (
    <picture>
      <source srcSet={image.webp} type="image/webp" />
      <img
        src={image.fallback}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
        draggable="false"
        onError={onError}
        className={`h-auto w-full ${shadow ? 'drop-shadow-[0_18px_28px_rgba(110,50,20,0.28)]' : ''} ${className}`}
      />
    </picture>
  );
}

/**
 * The chowk in 3D, with the page's scroll flying the camera round it. Loads once the page is quiet after
 * the doors have opened (or within two screens, if sooner), draws only while it is on screen, and reports back (with the
 * reason) if it can't run.
 * `onFoot` hears how far down the screen the chowk's foot comes in the closing view (0…1).
 */
function Chowk3D({ sectionRef, p, phone = false, onReady, onFail, onFoot }) {
  const canvasRef = useRef(null);
  const chowkRef = useRef(null);
  const startRef = useRef(null);
  const { opened } = useIntro();

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    let cancelled = false;
    let resizer;
    let watcher;

    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      near.disconnect();
      return loadChowk()
        .then(({ createChowk }) => {
          if (cancelled) return;
          const lite = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
          const chowk = createChowk(canvas, { lite, phone, onReady, onLost: () => onFail('the 3D was lost (WebGL context lost)') });
          chowkRef.current = chowk;
          chowk.resize();
          onFoot?.(chowk.footline());
          chowk.setTarget(p.get());
          chowk.warm?.();
          resizer = new ResizeObserver(() => {
            chowk.resize();
            onFoot?.(chowk.footline());
          });
          resizer.observe(canvas);
          watcher = new IntersectionObserver(([e]) => chowk.setVisible(e.isIntersecting), { rootMargin: '10% 0px' });
          watcher.observe(section);
        })
        .catch((e) => {
          if (!cancelled) onFail(`the 3D could not start: ${e?.message || e}`);
        });
    };

    // Built as the page comes within two screens, or sooner, when the page is quiet after the doors
    // have opened (the effect below)
    const near = new IntersectionObserver(([e]) => e.isIntersecting && start(), { rootMargin: '200% 0px' });
    near.observe(section);
    startRef.current = start;

    return () => {
      cancelled = true;
      startRef.current = null;
      near.disconnect();
      resizer?.disconnect();
      watcher?.disconnect();
      chowkRef.current?.dispose();
      chowkRef.current = null;
    };
    // The callbacks are state setters and `p` a motion value: all stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Not built behind the doors: the guest taps them while it would be building, and on a phone that
  // made the doors slow to answer. Once they have opened and the page has settled, it is built when
  // the page is next quiet, so the building never lands in the middle of a scroll.
  useEffect(() => {
    if (!opened) return undefined;
    let idle = 0;
    const wait = window.setTimeout(() => {
      const start = () => startRef.current?.();
      idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 6000 }) : window.setTimeout(start, 200);
    }, 2500);
    return () => {
      window.clearTimeout(wait);
      if (idle) (window.cancelIdleCallback || window.clearTimeout)(idle);
    };
  }, [opened]);

  useMotionValueEvent(p, 'change', (v) => chowkRef.current?.setTarget(v));

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}

/**
 * Where 3D can't run: the earlier version, the top picture coming down and swinging round to the front one.
 */
function ChowkPictures({ enter, p, alt }) {
  const [missing, setMissing] = useState(false);
  const descendY = useTransform(enter, [0, 1], ['-45%', '0%']);
  const descendScale = useTransform(enter, [0, 1], [1.35, 1]);
  const topFade = useTransform(enter, [0.1, 0.55], [0, 1]);
  const topX = useTransform(p, [0.1, 0.5], ['0%', '-42%']);
  const topTurn = useTransform(p, [0.1, 0.5], [0, 48]);
  const topOut = useTransform(p, [0.28, 0.36], [1, 0]);
  const frontX = useTransform(p, [0.1, 0.5], ['42%', '0%']);
  const frontTurn = useTransform(p, [0.1, 0.5], [-48, 0]);
  const frontIn = useTransform(p, [0.26, 0.34], [0, 1]);
  const frontScale = useTransform(p, [0.1, 0.5, 0.8, 1], [0.9, 1, 1.04, 0.92]);
  const frontY = useTransform(p, [0.8, 1], ['0%', '9%']);

  return (
    <ChowkFrame>
      <motion.div
        style={{ y: descendY, scale: descendScale, transformOrigin: '50% 100%' }}
        className="relative w-[min(94vw,calc(58svh*1.22),720px)] will-change-transform [perspective:1400px]"
      >
        <GroundShadow />
        {missing ? (
          <div className="flex aspect-[1240/1015] items-end justify-center pb-[8%]">
            <OmMedallion className="w-1/2" shadow="drop-shadow-[0_8px_24px_rgba(169,50,38,0.3)]" />
          </div>
        ) : (
          <>
            <motion.div
              style={{ x: frontX, y: frontY, rotateY: frontTurn, scale: frontScale, opacity: frontIn, transformOrigin: '50% 100%' }}
              className="will-change-transform"
            >
              <View image={FRONT} alt={alt} onError={() => setMissing(true)} />
            </motion.div>
            <motion.div
              aria-hidden="true"
              style={{ x: topX, rotateY: topTurn, opacity: topOut, transformOrigin: '50% 100%' }}
              className="absolute inset-x-0 bottom-0 will-change-transform"
            >
              <motion.div style={{ opacity: topFade }}>
                <View image={TOP} alt="" />
              </motion.div>
            </motion.div>
          </>
        )}
      </motion.div>
    </ChowkFrame>
  );
}

/** Centres a picture of the chowk between the toran and the floating menu */
function ChowkFrame({ children }) {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center pb-[max(5rem,9svh)] pt-[clamp(70px,10vw,140px)] short:pb-4 short:pt-12">
      {children}
    </div>
  );
}

function GroundShadow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-[3%] left-1/2 h-[9%] w-[92%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse,rgba(110,60,20,0.35)_0%,rgba(110,60,20,0)_70%)]"
    />
  );
}

/**
 * Phones where 3D can't run (no WebGL, the 3D file can't load, the card opened from disk), and until
 * the 3D is ready: the same flight told with the two pictures, while the screen holds. The top
 * picture starts close on the top of the canopy, travels down it to the Oms and draws back until the
 * whole chowk shows, swings round to the front picture, and the front picture turns a little each
 * way, as if walking round it. Nothing slides sideways, so nothing is cut off, and the swap is quick,
 * so the two pictures never stand together. No drop-shadow filter on the moving pictures: on a weak
 * phone it would be redrawn every frame. `children`: the caption under it.
 */
function PhonePictures({ p, alt, className = '', children }) {
  const [missing, setMissing] = useState(false);
  // The point looked at goes from the canopy's top (8% down the top picture) to the Oms (45%), held
  // at 35% then 50% of the picture's height, as the view draws back to the whole picture
  const topScale = useTransform(p, [0, 0.18, 0.36], [2.4, 1.7, 1]);
  const topY = useTransform(p, [0, 0.18, 0.36], ['15.8%', '-26.5%', '0%']);
  const topTurn = useTransform(p, [0.36, 0.47], [0, 40]);
  const topOut = useTransform(p, [0.4, 0.45], [1, 0]);
  const frontTurn = useTransform(p, [0.36, 0.47, 0.6, 0.73, 0.86], [-40, 0, 16, -16, 0]);
  const frontIn = useTransform(p, [0.4, 0.45], [0, 1]);
  const frontScale = useTransform(p, [0.47, 0.66, 0.86], [1, 1.05, 1]);
  return (
    <div
      className={`absolute inset-0 z-10 flex flex-col items-center justify-center px-4 pb-[max(5rem,9svh)] pt-[clamp(70px,10vw,140px)] short:pb-3 short:pt-12 ${className}`}
    >
      <div className="relative w-[min(92vw,calc((100svh-16rem)*1.22),560px)] [perspective:1200px] short:w-[min(55vw,calc((100svh-9rem)*1.22))]">
        <GroundShadow />
        {missing ? (
          <div className="flex aspect-[1240/1015] items-end justify-center pb-[8%]">
            <OmMedallion className="w-1/2" shadow="drop-shadow-[0_8px_24px_rgba(169,50,38,0.3)]" />
          </div>
        ) : (
          <>
            <motion.div
              style={{ rotateY: frontTurn, scale: frontScale, opacity: frontIn, transformOrigin: '50% 100%' }}
              className="will-change-transform"
            >
              <View image={FRONT} alt={alt} shadow={false} onError={() => setMissing(true)} />
            </motion.div>
            <motion.div
              aria-hidden="true"
              style={{ rotateY: topTurn, opacity: topOut, transformOrigin: '50% 100%' }}
              className="absolute inset-x-0 bottom-0 will-change-transform"
            >
              <motion.div style={{ scale: topScale, y: topY, transformOrigin: '47.5% 0%' }} className="will-change-transform">
                <View image={TOP} alt="" shadow={false} />
              </motion.div>
            </motion.div>
          </>
        )}
      </div>
      {children}
    </div>
  );
}

/**
 * (kept out of the page) `?chowk` used to render a diagnostic banner here. Guests saw it after
 * clicking a link we had used for testing, so it's no longer rendered. The URL parameter is now
 * stripped by guest.js on the first paint.
 */
function ChowkCheck() { return null; }
// Suppresses the no-unused-vars warning on the former helpers
/* eslint-disable no-unused-vars */
function _deadChowkCheck({ mode, ready, why, reduce, phone }) {
  const [open, setOpen] = useState(true);
  const [gl2] = useState(() => {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return !!gl;
    } catch {
      return false;
    }
  });
  if (!open) return null;
  const nav = window.navigator;
  const shown =
    reduce && !phone
      ? 'the still picture'
      : mode !== 'fly'
        ? 'the two pictures, moving with the scroll'
        : ready
          ? '3D, flying with the scroll'
          : '3D, getting ready (it starts as you scroll near the chowk)';
  const lines = [
    `Om Chowk on this device: ${shown}`,
    reduce && phone && 'Note: "Remove animations" is on in your phone\'s settings. The chowk still flies, because its flight is the point of this page. Turn the setting off to soften motion elsewhere on the card too: Settings → Accessibility → Remove animations (Android) or Settings → Accessibility → Motion → Reduce Motion (iPhone).',
    reduce && !phone && 'Why: "Remove animations" (reduce motion) is on in the settings',
    !reduce && why && `Why not 3D: ${why}`,
    `WebGL2 ${gl2 ? 'yes' : 'no'} · cores ${nav.hardwareConcurrency ?? '?'} · memory ${nav.deviceMemory ?? '?'} GB · Data Saver ${nav.connection?.saveData ? 'on' : 'off'}`,
    `Screen ${window.innerWidth}×${window.innerHeight} · ${phone ? 'phone' : 'computer'} layout`,
    '(tap to close)',
  ].filter(Boolean);
  return (
    <button
      type="button"
      role="status"
      onClick={() => setOpen(false)}
      className="absolute inset-x-2 top-[calc(clamp(70px,10vw,140px)+0.5rem)] z-40 rounded-lg bg-black/85 p-3 text-left font-mono text-[11px] leading-snug text-white"
    >
      {lines.map((l) => (
        <span key={l} className="block">
          {l}
        </span>
      ))}
    </button>
  );
}
/* eslint-enable no-unused-vars */

/**
 * Our native village: Om Chowk in Chelhar, Sindh, as one continuous flight round the monument.
 *
 * A tall section with a sticky screen inside; its scroll (`p`, 0…1 while the screen holds) flies
 * the camera: from close above the canopy, down through the arches to the Oms, out to the front,
 * once round the chowk, and back to the front.
 * The chowk is drawn in 3D where the device can (see src/village3d/); elsewhere the two pictures
 * tell the same story. On a desktop with reduced motion on, the front picture stands still.
 * Phones and small windows fly the same way in a shorter run of scroll (300svh), framed for a tall
 * screen, and end on the whole chowk with "Om Chowk, Chelhar: Our native village" rising in under it.
 * Where 3D can't run there, the two pictures make the same journey in the same held screen
 * (PhonePictures). Phones fly the chowk even with "Remove animations" on in the phone's settings:
 * the flight is the point of this page, not a decoration (desktops still respect the setting).
 */
export default function VillageScene({ wedding }) {
  const { village } = wedding;
  const ref = useRef(null);
  const animate = useAmbient(ref);
  const reduce = useReducedMotion();
  const { t } = useLanguage();
  const phone = useMediaQuery('(max-width: 767px), (orientation: landscape) and (max-height: 500px)');
  // Why 3D can't run here ('' if it can), and 'fly' (3D) or 'pictures'
  const [why, setWhy] = useState(flyBlocked);
  const [mode, setMode] = useState(() => (why ? 'pictures' : 'fly'));
  const [ready, setReady] = useState(false);
  // The 3D couldn't start, or dropped out (iOS can drop it when Safari is backgrounded): the pictures
  // take over. On phones they play in the same held screen, so the page keeps its length.
  const onFail = (reason) => {
    setWhy(reason);
    setMode('pictures');
  };
  // Phones: the 3D has faded in over the moving pictures, which can go
  const [handedOver, setHandedOver] = useState(false);
  useEffect(() => {
    if (!ready) return undefined;
    const wait = setTimeout(() => setHandedOver(true), 800);
    return () => clearTimeout(wait);
  }, [ready]);
  const [check] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('chowk'));
  // Phones: how far down the screen the chowk's foot comes in the closing view, for its caption
  const [foot, setFoot] = useState(null);

  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const glowScale = useTransform(p, [0, 0.5, 1], [0.75, 1.1, 1]);

  if (!village) return null;
  const heading = (
    <h2 id="village-heading" className="sr-only">
      {village.title}, {village.place}, {village.region}: {village.eyebrow}
    </h2>
  );
  const toran = (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[clamp(70px,10vw,140px)]" aria-hidden="true">
      <Toran className="h-full w-full" animate={animate} />
    </div>
  );
  const sky = 'bg-[linear-gradient(180deg,#FFF6E8_0%,#FBE3BF_48%,#F2C48F_100%)]';
  // Warm light behind the chowk
  const glow = (
    <motion.div
      aria-hidden="true"
      style={{ scale: glowScale, x: '-50%', y: '-50%' }}
      className="pointer-events-none absolute left-1/2 top-[55%] aspect-square w-[min(130vw,100svh,1000px)] rounded-full bg-[radial-gradient(circle,rgba(255,236,190,0.95)_0%,rgba(255,214,150,0.5)_38%,rgba(255,214,150,0)_68%)]"
    />
  );
  // Until the 3D chowk is ready (usually before the page is reached), the front picture holds its place
  const placeholder = (
    <ChowkFrame>
      <div className="relative w-[min(94vw,calc(50svh*1.22),680px)]">
        <View image={FRONT} alt="" />
      </div>
    </ChowkFrame>
  );
  const fly = mode === 'fly';

  const checkNote = check && <ChowkCheck mode={mode} ready={ready} why={why} reduce={!!reduce} phone={phone} />;

  // Phones and small windows: the flight, the screen holding while it plays, ending on the whole
  // chowk across the screen with its caption under it. In 3D where the phone can (a phone held
  // sideways flies as a computer does, standing a little further back: see chowk3d.js), otherwise
  // with the two pictures, which also fly until the 3D is ready and fade out as it fades in; the same
  // length of page either way.
  if (phone) {
    const in3D = fly && ready;
    return (
      // The section's own colour is the sky's foot, so when the browser's bars slide away and the
      // screen grows past the held stage (100svh), the strip below it matches
      <section ref={ref} id="village" className="relative h-[300svh] bg-[#F2C48F]" aria-labelledby="village-heading">
        {heading}
        <div className={`sticky top-0 h-[100svh] w-full overflow-hidden ${sky}`}>
          {toran}
          {checkNote}
          {glow}
          {fly && (
            <div className={`absolute inset-0 z-10 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
              <Chowk3D sectionRef={ref} p={p} phone onReady={() => setReady(true)} onFail={onFail} onFoot={setFoot} />
            </div>
          )}
          {!(fly && handedOver) && (
            <PhonePictures
              p={p}
              alt={in3D ? '' : village.alt}
              className={`transition-opacity duration-700 ${in3D ? 'pointer-events-none opacity-0' : ''}`}
            />
          )}
          {in3D && <span className="sr-only">{village.alt}</span>}
        </div>
      </section>
    );
  }

  // Reduced motion: the front picture, standing still
  if (reduce) {
    return (
      <section ref={ref} id="village" className={`relative h-[100svh] min-h-[34rem] overflow-hidden ${sky}`} aria-labelledby="village-heading">
        {heading}
        {checkNote}
        {toran}
        <ChowkFrame>
          <div className="relative w-[min(94vw,calc(50svh*1.22),680px)]">
            <GroundShadow />
            <View image={FRONT} alt={village.alt} />
          </div>
        </ChowkFrame>
      </section>
    );
  }

  return (
    <section ref={ref} id="village" className={`relative ${fly ? 'h-[460svh] sm:h-[540svh]' : 'h-[300svh] sm:h-[340svh]'}`} aria-labelledby="village-heading">
      {heading}
      <div className={`sticky top-0 h-[100svh] w-full overflow-hidden ${sky}`}>
        {toran}
        {checkNote}
        {glow}

        {fly ? (
          <>
            <div className={`absolute inset-0 z-10 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
              <Chowk3D sectionRef={ref} p={p} onReady={() => setReady(true)} onFail={onFail} />
            </div>
            {!ready && placeholder}
            <span className="sr-only">{village.alt}</span>
          </>
        ) : (
          <ChowkPictures enter={enter} p={p} alt={village.alt} />
        )}

      </div>
    </section>
  );
}
