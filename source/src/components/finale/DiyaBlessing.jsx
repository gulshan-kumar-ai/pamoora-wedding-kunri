import { useEffect, useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../../i18n';

const PARTICLES = [
  { x: -48, y: -36, d: 0.72, c: '#FFF3B0' },
  { x: -18, y: -52, d: 0.84, c: '#FFD269' },
  { x: 18, y: -50, d: 0.78, c: '#FFF3B0' },
  { x: 48, y: -34, d: 0.9, c: '#E8A33D' },
  { x: -32, y: -44, d: 0.96, c: '#F4D58D' },
  { x: 32, y: -42, d: 1.02, c: '#F4D58D' },
];

/** Traditional brass diya with serene 0–2s ignition choreography and steady flame flicker. */
function BrassDiya({ lit, justLit, reduce, coupleLabel }) {
  const uid = useId().replace(/:/g, '');
  const brass = `${uid}-brass`;
  const flame = `${uid}-flame`;
  const glow = `${uid}-glow`;

  const flameDelay = justLit && !reduce ? 0.22 : 0;
  const auraDelay = justLit && !reduce ? 0.55 : 0;

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative h-11 w-14 sm:h-[4.5rem] sm:w-24">
        {/* Subtle reflection beneath diya base */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1/2 h-2.5 w-14 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(232,163,61,0.24),transparent_70%)]"
        />

        {/* Gentle spark at the wick on tap */}
        {justLit && !reduce && (
          <motion.span
            aria-hidden="true"
            style={{ x: '-50%', y: '-50%' }}
            initial={{ opacity: 0.95, scale: 0.35 }}
            animate={{ opacity: [0.95, 0.85, 0], scale: [0.35, 1.35, 1.6] }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="pointer-events-none absolute left-1/2 top-[35%] h-4 w-4 rounded-full bg-[radial-gradient(circle,#FFFDF4_0%,#FFD269_50%,transparent_75%)]"
          />
        )}

        {/* Warm restrained golden aura when lit */}
        {lit && (
          <motion.div
            aria-hidden="true"
            style={{ x: '-50%', y: '-50%' }}
            initial={justLit && !reduce ? { opacity: 0, scale: 0.6 } : { opacity: 1, scale: 1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduce ? 0.05 : 0.65, delay: auraDelay, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-1/2 top-[30%] h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(255,220,130,0.48)_0%,rgba(232,163,61,0.16)_48%,transparent_72%)]"
          />
        )}

        <svg viewBox="0 0 120 100" className="relative h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={brass} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FCE79C" />
              <stop offset="0.45" stopColor="#C99A3B" />
              <stop offset="1" stopColor="#7C5716" />
            </linearGradient>
            <radialGradient id={flame} cx="0.5" cy="0.65" r="0.6">
              <stop offset="0" stopColor="#FFFDF2" />
              <stop offset="0.45" stopColor="#FFD269" />
              <stop offset="1" stopColor="#E66C1F" />
            </radialGradient>
            <radialGradient id={glow} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#FFE59D" stopOpacity="0.82" />
              <stop offset="1" stopColor="#E8A33D" stopOpacity="0" />
            </radialGradient>
          </defs>

          {lit && (
            <motion.g
              initial={justLit && !reduce ? { opacity: 0, scale: 0.25 } : { opacity: 1, scale: 1 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reduce ? 0.05 : 0.45, delay: flameDelay, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '60px 48px' }}
            >
              <circle cx="60" cy="34" r="17" fill={`url(#${glow})`} className={reduce ? '' : 'amb amb-glow'} style={{ '--dur': '3.4s' }} />
              <path
                d="M60 14 C68 26 70 39 60 48 C50 39 52 26 60 14 Z"
                fill={`url(#${flame})`}
                className={reduce ? '' : 'amb amb-flame'}
                style={{ '--dur': '2.5s' }}
              />
              <path d="M60 25 C63.5 31 64 39 60 45 C56 39 56.5 31 60 25 Z" fill="#FFFDF4" opacity="0.88" />
            </motion.g>
          )}

          {/* Wick */}
          <path d="M60 47 L60 54" stroke="#3B2416" strokeWidth="2.4" strokeLinecap="round" />

          {/* Oil pool */}
          <ellipse cx="60" cy="56" rx="28" ry="6.5" fill={lit ? '#D9932B' : '#734B1B'} />

          {/* Brass bowl & base */}
          <path
            d="M24 55 C26 73 42 82 60 82 C78 82 94 73 96 55 C86 61 74 63 60 63 C46 63 34 61 24 55 Z"
            fill={`url(#${brass})`}
            stroke="#5C3D0E"
            strokeWidth="1"
          />
          <ellipse cx="60" cy="55" rx="36" ry="7.5" fill="none" stroke="#FCE79C" strokeWidth="1.2" opacity="0.85" />
          <path d="M46 81 L40 91 H80 L74 81 Z" fill={`url(#${brass})`} stroke="#5C3D0E" strokeWidth="0.9" />
          <ellipse cx="60" cy="91" rx="22" ry="3.2" fill="#9E7422" stroke="#5C3D0E" strokeWidth="0.8" />
        </svg>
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
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(false);
  const [justLit, setJustLit] = useState(false);

  useEffect(() => {
    if (!justLit) return undefined;
    const id = window.setTimeout(() => setJustLit(false), 2100);
    return () => window.clearTimeout(id);
  }, [justLit]);

  const lightDiyas = () => {
    if (lit) return;
    setLit(true);
    if (!reduce) setJustLit(true);
  };

  const diyasRow = (
    <div dir="ltr" className="relative flex items-center justify-center gap-5 min-[375px]:gap-7 sm:gap-14">
      {justLit && !reduce && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-5 flex justify-center">
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.45 }}
              animate={{ opacity: [0, 0.9, 0], x: p.x, y: p.y, scale: [0.5, 1.05, 0.7] }}
              transition={{ duration: 0.85, delay: p.d, ease: 'easeOut' }}
              className="absolute h-1.5 w-1.5 rounded-full"
              style={{ background: p.c, boxShadow: `0 0 8px ${p.c}` }}
            />
          ))}
        </div>
      )}

      <BrassDiya lit={lit} justLit={justLit} reduce={reduce} coupleLabel={`${couples[0].groom} & ${couples[0].bride}`} />
      <BrassDiya lit={lit} justLit={justLit} reduce={reduce} coupleLabel={`${couples[1].groom} & ${couples[1].bride}`} />
    </div>
  );

  // A solid dark panel, so the words stand clear of the lit temple windows behind them
  const panel =
    'mx-auto flex w-full max-w-[34rem] flex-col items-center rounded-[1.2rem] border border-gold/70 bg-[#1C0A18]/[0.93] px-3.5 py-2.5 text-center shadow-[inset_0_0_0_3px_rgba(28,10,24,1),inset_0_0_0_4px_rgba(212,175,55,0.3),0_18px_44px_rgba(8,2,8,0.6)] sm:rounded-[1.5rem] sm:px-8 sm:py-5 sm:shadow-[inset_0_0_0_4px_rgba(28,10,24,1),inset_0_0_0_5px_rgba(212,175,55,0.3),0_18px_44px_rgba(8,2,8,0.6)]';

  if (!lit) {
    // The whole panel can be tapped; the gold button shows where
    return (
      <div className="relative">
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
              <path d="M12 2C16 7.5 18 11 18 14.5A6 6 0 0 1 6 14.5C6 11 8 7.5 12 2Z" fill="#C2410C" />
              <path d="M12 9.5C13.8 12 14.8 13.6 14.8 15.4A2.8 2.8 0 0 1 9.2 15.4C9.2 13.6 10.2 12 12 9.5Z" fill="#FFE08A" />
            </svg>
            {t('diyaAction')}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className={`relative ${panel}`}>
      <h3 className="font-display text-[1.28rem] font-semibold leading-tight text-gold-pale sm:text-[2rem]">{t('diyaLitHeading')}</h3>
      <div className="mt-2 sm:mt-3">{diyasRow}</div>
      <motion.p
        role="status"
        aria-live="polite"
        initial={justLit && !reduce ? { opacity: 0, y: 5 } : { opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0.05 : 0.45, delay: justLit && !reduce ? 1.25 : 0, ease: [0.22, 1, 0.36, 1] }}
        className="mt-2 font-display text-[1.1rem] italic leading-snug text-ivory sm:mt-3 sm:text-[1.45rem]"
      >
        {t('diyaThanks')}
      </motion.p>
    </div>
  );
}
