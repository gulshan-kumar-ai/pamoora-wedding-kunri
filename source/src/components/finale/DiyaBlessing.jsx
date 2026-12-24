import { useEffect, useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../../i18n';

const STORAGE_KEY = 'pamoora-diya-blessed';

const PARTICLES = [
  { x: -54, y: -42, d: 1.32, c: '#FFF3B0', petal: false },
  { x: -20, y: -56, d: 1.44, c: '#E8A33D', petal: false },
  { x: 22, y: -54, d: 1.38, c: '#F4D58D', petal: false },
  { x: 54, y: -40, d: 1.5, c: '#FFF3B0', petal: false },
  { x: -38, y: -28, d: 1.56, c: '#D85A68', petal: true },
  { x: 38, y: -30, d: 1.62, c: '#C63848', petal: true },
  { x: -12, y: -36, d: 1.68, c: '#E8A33D', petal: true },
  { x: 14, y: -34, d: 1.74, c: '#D85A68', petal: true },
];

/** Traditional brass diya with choreographed ignition (0.3s flame, 0.75s warm aura). */
function BrassDiya({ lit, justLit, reduce, coupleLabel, accent = 'burgundy' }) {
  const uid = useId().replace(/:/g, '');
  const brass = `${uid}-brass`;
  const flame = `${uid}-flame`;
  const glow = `${uid}-glow`;

  const flameDelay = justLit && !reduce ? 0.28 : 0;
  const auraDelay = justLit && !reduce ? 0.75 : 0;

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative h-16 w-20 sm:h-20 sm:w-24">
        {/* Subtle warm reflection beneath unlit brass diya */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1/2 h-3 w-14 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(232,163,61,0.28),transparent_70%)]"
        />

        {/* 0-300ms: Gentle golden spark at the wick on tap */}
        {justLit && !reduce && (
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 1, scale: 0.3 }}
            animate={{ opacity: [1, 0.9, 0], scale: [0.3, 1.4, 1.8] }}
            transition={{ duration: 0.36, ease: 'easeOut' }}
            className="pointer-events-none absolute left-1/2 top-[34%] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#FFFDF4_0%,#FFD269_45%,transparent_75%)]"
          />
        )}

        {/* 800-1500ms: Soft warm radial aura around the lit lamp */}
        {lit && (
          <motion.div
            aria-hidden="true"
            initial={justLit && !reduce ? { opacity: 0, scale: 0.55 } : { opacity: 1, scale: 1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduce ? 0.05 : 0.75, delay: auraDelay, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-1/2 top-[28%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,220,130,0.62)_0%,rgba(232,163,61,0.2)_48%,transparent_72%)]"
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
              <stop offset="0" stopColor="#FFE59D" stopOpacity="0.88" />
              <stop offset="1" stopColor="#E8A33D" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 300-800ms: Flame ignites smoothly */}
          {lit && (
            <motion.g
              initial={justLit && !reduce ? { opacity: 0, scale: 0.2 } : { opacity: 1, scale: 1 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reduce ? 0.05 : 0.48, delay: flameDelay, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '60px 48px' }}
            >
              <circle cx="60" cy="34" r="18" fill={`url(#${glow})`} className={reduce ? '' : 'amb amb-glow'} style={{ '--dur': '3.2s' }} />
              <path
                d="M60 14 C68 26 70 39 60 48 C50 39 52 26 60 14 Z"
                fill={`url(#${flame})`}
                className={reduce ? '' : 'amb amb-flame'}
                style={{ '--dur': '2.4s' }}
              />
              <path d="M60 25 C63.5 31 64 39 60 45 C56 39 56.5 31 60 25 Z" fill="#FFFDF4" opacity="0.88" />
            </motion.g>
          )}

          {/* Wick */}
          <path d="M60 47 L60 54" stroke="#3B2416" strokeWidth="2.4" strokeLinecap="round" />

          {/* Oil pool */}
          <ellipse cx="60" cy="56" rx="28" ry="6.5" fill={lit ? '#D9932B' : '#734B1B'} />

          {/* Brass bowl & spout */}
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
        className={`mt-1.5 rounded-full border px-3 py-0.5 font-display text-[14px] font-semibold sm:text-[15px] ${
          accent === 'emerald'
            ? 'border-[#3E8F78]/50 bg-[#124E3F]/65 text-gold-pale'
            : 'border-gold/45 bg-[#460B1D]/70 text-gold-pale'
        }`}
      >
        {coupleLabel}
      </span>
    </div>
  );
}

/**
 * Signature interactive twin-diya blessing:
 * 0-300ms golden spark -> 300-800ms flames ignite -> 800-1500ms warm aura ->
 * 1500-2200ms subtle golden motes & rose petals -> 2200-2800ms thank-you message.
 */
export default function DiyaBlessing({ couples, guest }) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [justLit, setJustLit] = useState(false);

  useEffect(() => {
    if (!justLit) return undefined;
    const id = window.setTimeout(() => setJustLit(false), 2600);
    return () => window.clearTimeout(id);
  }, [justLit]);

  const lightDiyas = () => {
    if (lit) return;
    setLit(true);
    if (!reduce) setJustLit(true);
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* storage unavailable */
    }
  };

  const guestName = guest?.to?.trim();
  const thankYou = guestName ? t('diyaThanksNamed', { name: guestName }) : t('diyaThanks');

  return (
    <div className="relative mx-auto w-full max-w-[27rem] rounded-[1.5rem] border border-gold/45 bg-[rgba(42,15,20,0.88)] px-4 py-4 text-center shadow-[0_16px_44px_rgba(0,0,0,0.45)] sm:px-6">
      <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.24em] text-saffron-light">{t('diyaEyebrow')}</p>
      <h3 className="mt-0.5 font-display text-[1.35rem] font-semibold leading-tight text-gold-pale sm:text-[1.55rem]">
        {t('diyaTitle')}
      </h3>
      <p className="mt-1 font-sans text-[13px] leading-snug text-ivory/80">{t('diyaSubtitle')}</p>

      {/* Subtle delicate floral dot accents flanking the two diyas */}
      <div className="relative mt-3 flex items-center justify-center gap-6 sm:gap-10">
        {justLit && !reduce && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-5 flex justify-center">
            {PARTICLES.map((p, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: [0, 0.9, 0],
                  x: p.x,
                  y: p.petal ? [0, p.y * 0.6, p.y + 38] : p.y,
                  scale: [0.5, 1.1, 0.8],
                  rotate: p.petal ? 140 : 0,
                }}
                transition={{ duration: 0.9, delay: p.d, ease: 'easeOut' }}
                className={p.petal ? 'absolute h-2.5 w-2 rounded-[70%_30%_60%_40%]' : 'absolute h-2 w-2 rounded-full'}
                style={{ background: p.c, boxShadow: p.petal ? undefined : `0 0 8px ${p.c}` }}
              />
            ))}
          </div>
        )}

        <BrassDiya lit={lit} justLit={justLit} reduce={reduce} coupleLabel={`${couples[0].groom} & ${couples[0].bride}`} accent="burgundy" />
        <BrassDiya lit={lit} justLit={justLit} reduce={reduce} coupleLabel={`${couples[1].groom} & ${couples[1].bride}`} accent="emerald" />
      </div>

      <div className="mt-3">
        {!lit ? (
          <button
            type="button"
            onClick={lightDiyas}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-gold bg-gradient-to-b from-[#FCE79C] to-[#D4A43C] px-6 py-2.5 font-sans text-[14px] font-semibold text-[#3B180E] shadow-[0_6px_20px_rgba(232,163,61,0.35)] transition hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
          >
            <span aria-hidden="true">🪔</span>
            {t('diyaAction')}
          </button>
        ) : (
          <motion.div
            role="status"
            aria-live="polite"
            initial={justLit && !reduce ? { opacity: 0, y: 6 } : { opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0.05 : 0.55, delay: justLit && !reduce ? 1.85 : 0, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-xl border border-gold/35 bg-white/5 px-4 py-2.5"
          >
            <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.18em] text-gold-light">{t('diyaLit')}</p>
            <p className="mt-1 font-display text-[1.18rem] italic leading-snug text-ivory">{thankYou}</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
