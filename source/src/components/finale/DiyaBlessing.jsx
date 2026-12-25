import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import LivingDiyaFlame from '../ui/LivingDiyaFlame';
import { useAmbient } from '../../hooks/useAmbient';
import { useLanguage } from '../../i18n';

/* 3 subtle golden embers rising gently when ignition finishes */
const EMBERS = [
  { dx: -9, dy: -28, d: 0.42, s: 'h-1 w-1', c: '#FFF4C2' },
  { dx: 6, dy: -34, d: 0.54, s: 'h-1.5 w-1.5', c: '#FFD269' },
  { dx: -3, dy: -24, d: 0.68, s: 'h-1 w-1', c: '#FFAE42' },
];

/** Traditional fluted brass diya with bespoke ignition choreography & living flame reflections. */
function BrassDiya({ lit, justLit, reduce, animateFlame, seed, coupleLabel }) {
  const uid = useId().replace(/:/g, '');
  const brass = `${uid}-brass`;
  const brassEdge = `${uid}-edge`;
  const basin = `${uid}-basin`;
  const oilLit = `${uid}-oil`;
  const floorBounce = `${uid}-floor`;

  const haloRef = useRef(null);
  const rimRef = useRef(null);
  const oilRef = useRef(null);
  const floorRef = useRef(null);

  const onIntensity = useCallback((lum) => {
    if (haloRef.current) haloRef.current.style.opacity = Math.min(1, 0.85 * lum).toFixed(3);
    if (rimRef.current) rimRef.current.setAttribute('opacity', Math.min(1, 0.88 * lum).toFixed(3));
    if (oilRef.current) oilRef.current.setAttribute('opacity', Math.min(1, 0.85 * lum).toFixed(3));
    if (floorRef.current) floorRef.current.style.opacity = Math.min(1, 0.78 * lum).toFixed(3);
  }, []);

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative h-[3.4rem] w-[4.5rem] sm:h-[5.4rem] sm:w-[7.1rem]">
        {/* Soft warm golden reflection beneath the pedestal against the dark surface */}
        <div
          ref={floorRef}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-0.5 left-1/2 h-3.5 w-[4.2rem] -translate-x-1/2 rounded-full transition-opacity duration-500 sm:h-4 sm:w-24"
          style={{
            background: lit
              ? 'radial-gradient(ellipse at center, rgba(255,192,76,0.44) 0%, rgba(232,140,36,0.16) 52%, transparent 78%)'
              : 'radial-gradient(ellipse at center, rgba(212,175,55,0.14) 0%, transparent 72%)',
            opacity: lit ? 0.85 : 0.7,
          }}
        />

        {/* Soft ambient amber glow against dark panel background when lit (closest-side prevents any circle seam) */}
        {lit && (
          <motion.div
            ref={haloRef}
            aria-hidden="true"
            style={{
              x: '-50%',
              y: '-50%',
              background:
                'radial-gradient(closest-side at 50% 52%, rgba(255,214,112,0.34) 0%, rgba(242,148,44,0.16) 44%, rgba(218,100,20,0.05) 72%, rgba(218,100,20,0) 100%)',
            }}
            initial={justLit && !reduce ? { opacity: 0, scale: 0.45 } : { opacity: 0.86, scale: 1 }}
            animate={justLit && !reduce ? { opacity: [0, 1, 0.86], scale: [0.45, 1.14, 1] } : { opacity: 0.86, scale: 1 }}
            transition={{ duration: reduce ? 0.05 : 1.0, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-1/2 top-[34%] h-36 w-36 sm:h-48 sm:w-48"
          />
        )}

        {/* Pinpoint spark flash at the wick at instant of ignition (0–280ms) */}
        {justLit && !reduce && (
          <motion.span
            aria-hidden="true"
            style={{ x: '-50%', y: '-50%' }}
            initial={{ opacity: 0.95, scale: 0.2 }}
            animate={{ opacity: [0.95, 0.9, 0], scale: [0.2, 1.3, 1.7] }}
            transition={{ duration: 0.34, ease: 'easeOut' }}
            className="pointer-events-none absolute left-1/2 top-[53%] h-5 w-5 rounded-full bg-[radial-gradient(circle,#FFFDF4_0%,#FFD269_48%,transparent_76%)]"
          />
        )}

        {/* 2–3 restrained subtle golden embers rising gently above the lit flame */}
        {justLit && !reduce && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[22%]">
            {EMBERS.map((e, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, x: 0, y: 12, scale: 0.4 }}
                animate={{ opacity: [0, 0.92, 0], x: e.dx, y: e.dy, scale: [0.5, 1.05, 0.45] }}
                transition={{ duration: 0.95, delay: e.d, ease: 'easeOut' }}
                className={`absolute rounded-full ${e.s}`}
                style={{ background: e.c, boxShadow: `0 0 6px ${e.c}` }}
              />
            ))}
          </div>
        )}

        {/* Detailed sculpted brass diya vessel (stationary geometry) */}
        <svg viewBox="0 0 140 124" className="relative h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={brass} x1="0.12" y1="0" x2="0.88" y2="1">
              <stop offset="0" stopColor="#FFF0B2" />
              <stop offset="0.28" stopColor="#DFB452" />
              <stop offset="0.64" stopColor="#B88322" />
              <stop offset="1" stopColor="#69450D" />
            </linearGradient>
            <linearGradient id={brassEdge} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#9C6E1C" />
              <stop offset="0.28" stopColor="#FFF3C4" />
              <stop offset="0.5" stopColor="#FFE18C" />
              <stop offset="0.72" stopColor="#FFF3C4" />
              <stop offset="1" stopColor="#8E6216" />
            </linearGradient>
            <linearGradient id={basin} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3B1E0B" />
              <stop offset="1" stopColor="#5E3312" />
            </linearGradient>
            <radialGradient id={oilLit} cx="0.5" cy="0.48" r="0.52">
              <stop offset="0" stopColor="#FFE082" />
              <stop offset="0.48" stopColor="#E69828" />
              <stop offset="1" stopColor="#7C4310" />
            </radialGradient>
            <radialGradient id={floorBounce} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#FFE496" stopOpacity="0.65" />
              <stop offset="1" stopColor="#E89A2C" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle golden shadow & reflection under foot */}
          <ellipse cx="70" cy="112" rx="28" ry="4" fill="#0B0406" opacity="0.5" />
          {lit && <ellipse cx="70" cy="111" rx="34" ry="5" fill={`url(#${floorBounce})`} />}

          {/* Turned brass foot, collar & stem */}
          <ellipse cx="70" cy="110" rx="24" ry="3.8" fill={`url(#${brass})`} stroke="#4D3007" strokeWidth="0.9" />
          <path d="M51 108 C55 101, 61 98, 63 93 L77 93 C79 98, 85 101, 89 108 Z" fill={`url(#${brass})`} stroke="#4D3007" strokeWidth="0.9" />
          <ellipse cx="70" cy="94.5" rx="10.5" ry="2.6" fill="#FFE79B" opacity="0.65" />

          {/* Main fluted lotus brass bowl + pinched front spout */}
          <path
            d="M24 68 C26 84 42 95 70 95 C98 95 114 84 116 68 C105 74 88 76.5 70 76.5 C52 76.5 35 74 24 68 Z"
            fill={`url(#${brass})`}
            stroke="#4D3007"
            strokeWidth="1"
          />
          {/* Carved subtle metallic ribs on bowl belly */}
          <path d="M40 74 C44 85 52 91 58 93 M100 74 C96 85 88 91 82 93 M70 77 L70 94" stroke="#6E4910" strokeWidth="0.9" opacity="0.4" fill="none" />
          <path d="M27 71 C41 80 56 83 70 83 C84 83 99 80 113 71" stroke="#FFF1BE" strokeWidth="0.85" opacity="0.42" fill="none" />

          {/* Deep basin & ghee/oil surface */}
          <ellipse cx="70" cy="68" rx="45.5" ry="9" fill={`url(#${basin})`} stroke={`url(#${brassEdge})`} strokeWidth="1.7" />
          <ellipse
            ref={oilRef}
            cx="70"
            cy="69.2"
            rx="34"
            ry="6.5"
            fill={lit ? `url(#${oilLit})` : '#6A3F14'}
            opacity={lit ? 0.92 : 0.88}
          />

          {/* Metallic front lip highlight catching flame light */}
          <path
            ref={rimRef}
            d="M28 69 C41 75 56 77.5 70 77.5 C84 77.5 99 75 112 69"
            fill="none"
            stroke={lit ? '#FFF4C8' : '#E8C56E'}
            strokeWidth={lit ? '1.6' : '1.1'}
            opacity={lit ? 0.85 : 0.55}
            strokeLinecap="round"
          />

          {/* Resting unlit dark cotton wick anchored at center (when lit, DiyaFlame owns wick+ember) */}
          {!lit && (
            <g>
              <path d="M68.8 70 Q69.2 66 70 61.5 Q70.9 66 71.2 70 Z" fill="#2A1409" />
              <circle cx="70" cy="61.5" r="1.2" fill="#462412" />
            </g>
          )}
        </svg>

        {/* Living teardrop flame (+25–30% larger proportion), anchored directly to the wick at (70, 65) */}
        {lit && (
          <motion.div
            aria-hidden="true"
            initial={justLit && !reduce ? { opacity: 0.1, scaleY: 0.14, scaleX: 0.4 } : { opacity: 1, scaleY: 1, scaleX: 1 }}
            animate={
              justLit && !reduce
                ? { opacity: [0.1, 1, 1], scaleY: [0.14, 1.12, 1], scaleX: [0.4, 1.04, 1] }
                : { opacity: 1, scaleY: 1, scaleX: 1 }
            }
            transition={{ duration: reduce ? 0.05 : 0.88, delay: justLit && !reduce ? 0.08 : 0, ease: [0.18, 0.9, 0.3, 1] }}
            style={{
              left: '50%',
              top: '53.5%',
              x: '-50%',
              y: '-89.189%',
              transformOrigin: '50% 89%',
            }}
            className="pointer-events-none absolute w-[52%] aspect-[60/74]"
          >
            <LivingDiyaFlame
              className="h-full w-full"
              animate={animateFlame && !reduce}
              seed={seed}
              scaleX={1.1}
              scaleY={1.14}
              showHalo={false}
              onIntensity={animateFlame ? onIntensity : undefined}
            />
          </motion.div>
        )}
      </div>

      <span
        dir="ltr"
        className="mt-0.5 whitespace-nowrap font-display text-[13px] font-semibold tracking-wide text-gold-pale [text-shadow:0_1px_10px_rgba(16,4,10,0.85)] sm:mt-1.5 sm:text-[1.15rem]"
      >
        {coupleLabel}
      </span>
    </div>
  );
}

/**
 * The twin-diya blessing, on a dark gold-edged panel over the illuminated temple scene.
 * Every opening or reload of the card starts at State A: the lighting is not remembered.
 * - State A (!lit): heading "Light a Diya for Both Couples", one line of instruction, unlit diyas + names, and a gold button.
 * - State B (lit): heading "Blessings Received", instruction and button removed, illuminated diyas + single confirmation line.
 */
export default function DiyaBlessing({ couples }) {
  const panelRef = useRef(null);
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const ambient = useAmbient(panelRef);
  const [lit, setLit] = useState(false);
  const [justLit, setJustLit] = useState(false);

  useEffect(() => {
    if (!justLit) return undefined;
    const id = window.setTimeout(() => setJustLit(false), 1800);
    return () => window.clearTimeout(id);
  }, [justLit]);

  const lightDiyas = () => {
    if (lit) return;
    setLit(true);
    if (!reduce) setJustLit(true);
  };

  const diyasRow = (
    <div dir="ltr" className="relative flex items-center justify-center gap-5 min-[375px]:gap-7 sm:gap-14">
      <BrassDiya
        lit={lit}
        justLit={justLit}
        reduce={reduce}
        animateFlame={ambient}
        seed={1.37}
        coupleLabel={`${couples[0].groom} & ${couples[0].bride}`}
      />
      <BrassDiya
        lit={lit}
        justLit={justLit}
        reduce={reduce}
        animateFlame={ambient}
        seed={5.83}
        coupleLabel={`${couples[1].groom} & ${couples[1].bride}`}
      />
    </div>
  );

  // A solid dark panel, so the words stand clear of the lit temple windows behind them
  const panel =
    'mx-auto flex w-full max-w-[34rem] flex-col items-center rounded-[1.2rem] border border-gold/70 bg-[#1C0A18]/[0.93] px-3.5 py-2.5 text-center shadow-[inset_0_0_0_3px_rgba(28,10,24,1),inset_0_0_0_4px_rgba(212,175,55,0.3),0_18px_44px_rgba(8,2,8,0.6)] sm:rounded-[1.5rem] sm:px-8 sm:py-5 sm:shadow-[inset_0_0_0_4px_rgba(28,10,24,1),inset_0_0_0_5px_rgba(212,175,55,0.3),0_18px_44px_rgba(8,2,8,0.6)]';

  return (
    <div ref={panelRef} className="relative">
      {!lit ? (
        <>
          <h3 className="sr-only">{t('diyaTitle')}</h3>
          <button
            type="button"
            data-diya-trigger=""
            aria-label={`${t('diyaAction')}. ${t('diyaSubtitle')}`}
            onClick={lightDiyas}
            className={`group cursor-pointer transition hover:border-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C0A18] ${panel}`}
          >
            <span aria-hidden="true" className="font-display text-[1.28rem] font-semibold leading-tight text-gold-pale sm:text-[2rem]">
              {t('diyaTitle')}
            </span>
            <span className="mt-0.5 max-w-[26rem] text-balance font-sans text-[12.5px] leading-snug text-ivory sm:mt-1.5 sm:text-base sm:leading-relaxed">{t('diyaSubtitle')}</span>
            <span className="mt-0.5 sm:mt-1">{diyasRow}</span>
            <span className="diya-cta mt-2 inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full border border-[#FFF1B8] bg-[linear-gradient(180deg,#FFE9A8_0%,#EBC25A_52%,#D09A33_100%)] px-4 py-1.5 font-sans text-[13.5px] font-bold text-[#4A0E1B] transition group-hover:brightness-110 group-active:scale-[0.97] sm:mt-3 sm:min-h-[52px] sm:gap-2.5 sm:px-8 sm:py-3 sm:text-lg">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 sm:h-6 sm:w-6" aria-hidden="true">
                <path d="M12 2.5C15.5 7.8 18 11.5 18 15A6 6 0 0 1 6 15C6 11.5 8.5 7.8 12 2.5Z" fill="#C8460C" />
                <path d="M12 7.5C14 10.8 15.2 12.8 15.2 15A3.2 3.2 0 0 1 8.8 15C8.8 12.8 10 10.8 12 7.5Z" fill="#FFBD38" />
                <path d="M12 11C13 12.8 13.6 13.9 13.6 15.2A1.6 1.6 0 0 1 10.4 15.2C10.4 13.9 11 12.8 12 11Z" fill="#FFF8DC" />
              </svg>
              {t('diyaAction')}
            </span>
          </button>
        </>
      ) : (
        <div className={panel}>
          <h3 className="font-display text-[1.28rem] font-semibold leading-tight text-gold-pale sm:text-[2rem]">{t('diyaLitHeading')}</h3>
          <div className="mt-2 sm:mt-3">{diyasRow}</div>
          <motion.p
            role="status"
            aria-live="polite"
            initial={justLit && !reduce ? { opacity: 0, y: 5 } : { opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0.05 : 0.45, delay: justLit && !reduce ? 1.15 : 0, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 font-display text-[1.1rem] italic leading-snug text-ivory sm:mt-3 sm:text-[1.45rem]"
          >
            {t('diyaThanks')}
          </motion.p>
        </div>
      )}
    </div>
  );
}
