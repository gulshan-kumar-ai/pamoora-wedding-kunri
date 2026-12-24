import { Fragment, memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import Ornament from '../ui/Ornament';
import Toran from '../hero/art/Toran';
import { GoldGradient } from '../ui/Marigold';
import { GateCorner, GateLight, GateMotes, GateSeal, HangingStrings } from './GateDecor';
import { lockScroll } from '../../hooks/useSmoothScroll';
import { LanguageSwitcher, useLanguage } from '../../i18n';

/*
 * One-tap seamless opening journey (~3.1 seconds total):
 *  - Guest sees the handcrafted burgundy-and-gold envelope with Om wax seal and optional ?to=Name.
 *  - Tapping the wax seal, envelope, or "Open Invitation" illuminates the seal, unfolds the covers,
 *    reveals both couples clearly (Grouve & Payal · Gulshan & Prena) with subtle golden motes and
 *    a short rose-petal reveal, then swings open into the Temple Hero automatically.
 *  - "Open Without Music" follows the same opening silently.
 *  - "Quick Details" opens an accessible summary overlay for elderly or returning guests.
 *  - "Skip Intro" is available throughout the opening animation.
 */

const DOOR_SECONDS = 0.85;
const FADE_SECONDS = 0.3;
const EASE_CSS = 'cubic-bezier(0.22, 1, 0.36, 1)';

// Coordinated 0–3.3s opening choreography (strictly <= 4s total)
const REVEAL_START = 0.58;
const REVEAL_STEP = 0.12;
const AUTO_ENTER_MS = 1900;
const STILL_AUTO_ENTER_MS = 450;

/** Split tagline phrases cleanly on sentence/phrase boundaries. */
const phrases = (text) => text.replace(/([.,،])\s+/g, '$1\n').split('\n').filter(Boolean);

const arrivalElapsed = () =>
  typeof window !== 'undefined' && window.__gateShownAt != null ? Math.max(0, (performance.now() - window.__gateShownAt) / 1000) : 0;

/** Short rose petal reveal shown briefly when the envelope opens. */
const GATE_PETALS = [
  { left: '14%', delay: '0.35s', dur: '2.6s', sway: '18px', spin: '160deg', c: '#C63848' },
  { left: '26%', delay: '0.55s', dur: '2.4s', sway: '-20px', spin: '-180deg', c: '#E8A33D' },
  { left: '38%', delay: '0.45s', dur: '2.8s', sway: '14px', spin: '210deg', c: '#B02838' },
  { left: '52%', delay: '0.65s', dur: '2.5s', sway: '-16px', spin: '-150deg', c: '#D85A68' },
  { left: '66%', delay: '0.40s', dur: '2.7s', sway: '22px', spin: '190deg', c: '#C63848' },
  { left: '78%', delay: '0.60s', dur: '2.5s', sway: '-18px', spin: '-200deg', c: '#E8A33D' },
  { left: '88%', delay: '0.50s', dur: '2.6s', sway: '15px', spin: '170deg', c: '#B02838' },
];

function GatePetals() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {GATE_PETALS.map((p, i) => (
        <span
          key={i}
          className="amb-petal absolute top-0 block h-3 w-2.5 rounded-[70%_30%_60%_40%] opacity-0"
          style={{
            left: p.left,
            background: p.c,
            animationDuration: p.dur,
            animationDelay: p.delay,
            animationIterationCount: 1,
            animationFillMode: 'both',
            '--sway': p.sway,
            '--spin': p.spin,
          }}
        />
      ))}
    </div>
  );
}

/** A gilded lotus-bud finial crowning an arch. */
function ArchFinial({ className = '' }) {
  const gold = `finial-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 40 30" className={className} aria-hidden="true">
      <defs>
        <GoldGradient id={gold} />
      </defs>
      <g fill={`url(#${gold})`}>
        <path d="M20 1C25 8 27 13 20 20C13 13 15 8 20 1Z" />
        <path d="M20 20C14 19.5 9 16.5 5.5 12C11 12 16 15 20 20ZM20 20C26 19.5 31 16.5 34.5 12C29 12 24 15 20 20Z" />
        <ellipse cx="20" cy="22.6" rx="7.5" ry="2.3" />
        <circle cx="20" cy="27.4" r="2.4" />
      </g>
      <path d="M18.4 5.5C17 9 17 12.5 19 16" fill="none" stroke="#FFF3C4" strokeOpacity="0.6" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

const Door = memo(function Door({ side, swing }) {
  const left = side === 'left';
  const place = left ? 'right-[11%]' : 'left-[11%]';
  return (
    <div
      aria-hidden="true"
      className={`gate-door absolute inset-y-0 w-1/2 overflow-hidden ${left ? 'left-0' : 'right-0'}`}
      style={{
        transformOrigin: left ? '0% 50%' : '100% 50%',
        boxShadow: left ? 'inset -16px 0 34px rgba(8,0,3,0.5)' : 'inset 16px 0 34px rgba(8,0,3,0.5)',
        ...(swing && { transform: `rotateY(${left ? -108 : 108}deg)`, transition: `transform ${DOOR_SECONDS}s ${EASE_CSS}` }),
      }}
    >
      <span className={`absolute inset-y-0 w-[2px] bg-gradient-to-b from-gold-dark via-gold-light to-gold-dark opacity-80 ${left ? 'right-0' : 'left-0'}`} />
      <div className={`gate-arch-panel absolute top-[8%] h-[57%] w-[72%] ${place} rounded-t-[999px]`}>
        <div className="gate-arch-line absolute inset-[6px] rounded-t-[999px] sm:inset-[9px]" />
        <ArchFinial className="absolute -top-[21px] left-1/2 w-7 -translate-x-1/2 drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)] sm:-top-[25px] sm:w-9" />
      </div>
      <div className={`gate-arch-panel absolute bottom-[6%] h-[22%] w-[72%] ${place} rounded-[6px]`}>
        <div className="gate-arch-line absolute inset-[6px] rounded-[3px] sm:inset-[9px]" />
      </div>
      <div className={`absolute top-[66%] flex flex-col items-center drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)] ${left ? 'right-[4%]' : 'left-[4%]'}`}>
        <span className="h-2 w-2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#F6E6A6,#B8922C_60%,#7A5C12)]" />
        <span className="-mt-0.5 h-5 w-5 rounded-full border-2 border-[#C9A24B]" />
      </div>
    </div>
  );
});

const frame = (left) =>
  `pointer-events-none absolute inset-y-[9px] border border-gold/40 ${left ? 'left-[9px] right-0 rounded-l-[0.7rem] border-r-0' : 'right-[9px] left-0 rounded-r-[0.7rem] border-l-0'}`;

const Cover = memo(function Cover({ side }) {
  const left = side === 'left';
  return (
    <div aria-hidden="true" className={`gate-flap ${left ? 'gate-flap-l' : 'gate-flap-r'}`}>
      <div className={`gate-face gate-cover overflow-hidden ${left ? 'rounded-l-[1.25rem]' : 'rounded-r-[1.25rem]'}`}>
        <span className={frame(left)} />
        <span className={`gate-mandala pointer-events-none absolute top-1/2 aspect-square h-[90%] -translate-y-1/2 ${left ? 'right-0 translate-x-1/2' : 'left-0 -translate-x-1/2'}`} />
        <GateCorner className={`absolute top-[15px] h-10 w-10 text-gold/80 sm:h-14 sm:w-14 ${left ? 'left-[15px]' : 'right-[15px] -scale-x-100'}`} />
        <GateCorner className={`absolute bottom-[15px] h-10 w-10 text-gold/80 sm:h-14 sm:w-14 ${left ? 'left-[15px] -scale-y-100' : 'right-[15px] -scale-100'}`} />
        <span className="gate-shade" />
      </div>
      <div className={`gate-face gate-lining ${left ? 'rounded-r-[1.25rem]' : 'rounded-l-[1.25rem]'}`}>
        <span className={frame(!left)} />
        <span className="gate-shade" />
      </div>
    </div>
  );
});

export default function OpeningGate({ wedding, guest, onOpen, onEnter, onDone, onQuickDetails }) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState('closed');
  const [cardOpen, setCardOpen] = useState(false);
  const stageRef = useRef('closed');
  const doneRef = useRef(false);
  const autoTimer = useRef(0);
  const finishTimer = useRef(0);
  const buttonRef = useRef(null);
  const rootRef = useRef(null);
  const [first, second] = wedding.couples;

  useEffect(() => {
    if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    let frameId = 0;
    let mx = 0;
    let my = 0;
    const onMove = (e) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      if (frameId) return;
      frameId = requestAnimationFrame(() => {
        frameId = 0;
        rootRef.current?.style.setProperty('--mx', mx.toFixed(3));
        rootRef.current?.style.setProperty('--my', my.toFixed(3));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frameId);
    };
  }, [reduce]);

  const [elapsed] = useState(arrivalElapsed);

  const scenery = useMemo(
    () => ({
      light: <GateLight />,
      strings: <HangingStrings animate={!reduce} />,
      toran: <Toran className="h-full w-full" shadow="drop-shadow-[0_8px_9px_rgba(10,0,4,0.55)]" animate={false} />,
      motes: <GateMotes />,
    }),
    [reduce],
  );

  let step = 0;
  const reveal = (className = '', hold = false) => {
    const d = REVEAL_START + REVEAL_STEP * step;
    if (!hold) step += 1;
    return { className: `gate-reveal ${className}`, style: { '--d': `${d.toFixed(2)}s` } };
  };

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    window.clearTimeout(autoTimer.current);
    window.clearTimeout(finishTimer.current);
    onDone();
  };

  const enter = (fade) => {
    if (stageRef.current === 'leaving') return;
    window.clearTimeout(autoTimer.current);
    stageRef.current = 'leaving';
    onEnter?.();
    setPhase(fade ? 'fade' : 'enter');
    finishTimer.current = window.setTimeout(finish, ((fade ? 0 : DOOR_SECONDS) + FADE_SECONDS) * 1000 + 60);
  };

  const open = (withMusic) => {
    const stage = stageRef.current;
    if (stage !== 'closed') return;
    onOpen(withMusic);
    stageRef.current = 'open';
    setCardOpen(true);
    setPhase('open');
    rootRef.current?.focus({ preventScroll: true });
    autoTimer.current = window.setTimeout(() => enter(reduce), reduce ? STILL_AUTO_ENTER_MS : AUTO_ENTER_MS);
  };

  const skipIntro = () => {
    if (stageRef.current === 'closed') onOpen(false);
    window.clearTimeout(autoTimer.current);
    enter(true);
  };

  useEffect(() => {
    lockScroll(true);
    window.__gateLive = true;
    window.__gateShownAt = undefined;
    const early = window.__gateRequest;
    window.__gateRequest = undefined;
    document.documentElement.removeAttribute('data-boot-pending');
    if (early) open(early !== 'silent');
    else if (stageRef.current === 'closed') buttonRef.current?.focus({ preventScroll: true });
    return () => {
      window.clearTimeout(autoTimer.current);
      window.clearTimeout(finishTimer.current);
      lockScroll(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tapDoors = (event) => {
    if (event.target.closest('button, a, [role="group"]')) return;
    open(true);
  };

  const leaving = phase === 'enter' || phase === 'fade';
  const hasGuest = !!guest?.to?.trim();

  const card = (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute inset-[8px] rounded-[0.8rem] border border-gold/45" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-[13px] rounded-[0.5rem] border border-gold/[0.18]" />
      <GateCorner className="absolute left-[18px] top-[18px] h-6 w-6 text-gold/60 sm:h-8 sm:w-8" />
      <GateCorner className="absolute right-[18px] top-[18px] h-6 w-6 -scale-x-100 text-gold/60 sm:h-8 sm:w-8" />
      <GateCorner className="absolute bottom-[18px] left-[18px] h-6 w-6 -scale-y-100 text-gold/60 sm:h-8 sm:w-8" />
      <GateCorner className="absolute bottom-[18px] right-[18px] h-6 w-6 -scale-100 text-gold/60 sm:h-8 sm:w-8" />
      <span aria-hidden="true" className="gate-glint gate-glint-inner" />

      {/* 1 · Om and the invocation */}
      <div {...reveal('flex flex-col items-center')}>
        <span aria-hidden="true" className="gold-foil inline-block font-deva text-[clamp(1.85rem,5svh,3rem)] leading-[1.15] short:text-[1.45rem] [@media(max-height:600px)]:text-[1.4rem]">
          ॐ
        </span>
        {wedding.invocation && (
          <p dir="ltr" className="mt-[0.5svh] font-caps text-[clamp(0.68rem,1.7svh,0.88rem)] font-semibold uppercase !tracking-[0.22em] text-gold-light/90 short:mt-0 short:whitespace-nowrap short:text-[0.68rem] short:!tracking-[0.14em]">
            {wedding.invocation}
          </p>
        )}
      </div>

      {/* 2 · Title & Tagline */}
      {wedding.subtitle && (
        <h2 {...reveal('nastaliq mt-[1.2svh] max-w-full font-display text-[clamp(1.65rem,min(7vw,4.5svh),2.85rem)] font-semibold uppercase leading-[1.06] tracking-[0.05em] [text-wrap:balance] rtl:text-[clamp(1.9rem,min(8vw,5.2svh),3.4rem)] short:mt-1 short:text-[clamp(1.25rem,6.5svh,1.7rem)]')}>
          <span className="gold-foil">{wedding.subtitle}</span>
        </h2>
      )}
      {wedding.tagline && (
        <p {...reveal('nastaliq mt-[0.8svh] max-w-[34ch] font-display text-[clamp(0.95rem,min(4vw,2.4svh),1.3rem)] font-medium italic leading-snug text-ivory-deep/90 [text-wrap:balance] short:mt-0.5 short:max-w-none short:text-[0.9rem]')}>
          {phrases(wedding.tagline).map((phrase, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className="inline-block">{phrase}</span>
            </Fragment>
          ))}
        </p>
      )}

      {/* 3 · Both couples clearly presented */}
      <div {...reveal('', true)}>
        <Ornament className="mt-[1.4svh] h-3 w-40 short:hidden [@media(max-height:640px)]:hidden" />
      </div>
      <div id="gate-title" className="flex flex-col items-center">
        {t('gateBefore') && (
          <p {...reveal('nastaliq mt-[1svh] max-w-[30ch] font-display text-[clamp(0.98rem,min(4.1vw,2.4svh),1.35rem)] font-medium leading-[1.4] text-ivory/90 [text-wrap:balance] short:max-w-md short:text-[0.9rem]')}>
            {t('gateBefore')}
          </p>
        )}

        <div dir="ltr" {...reveal('gate-reveal-name mt-[1.2svh] flex flex-col items-center gap-[0.4svh] font-display text-[clamp(1.38rem,min(6vw,3.9svh),2.35rem)] font-semibold leading-[1.15] text-gold-pale short:mt-1 short:text-[clamp(1.05rem,5svh,1.35rem)]')}>
          <p className="whitespace-nowrap">
            {first.groom} <span className="font-medium italic text-gold-light">&amp;</span> {first.bride}
          </p>
          <p className="whitespace-nowrap">
            {second.groom} <span className="font-medium italic text-gold-light">&amp;</span> {second.bride}
          </p>
        </div>

        {t('gateAfter') && (
          <p {...reveal('nastaliq mt-[0.9svh] max-w-[30ch] font-display text-[clamp(0.98rem,min(4.1vw,2.4svh),1.35rem)] font-medium leading-[1.4] text-ivory/90 [text-wrap:balance] short:max-w-md short:text-[0.9rem]')}>
            {t('gateAfter')}
          </p>
        )}
      </div>
    </>
  );

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      tabIndex={-1}
      data-open={cardOpen ? '' : undefined}
      className="fixed inset-0 z-[60] overflow-hidden overscroll-none outline-none"
      style={{
        perspective: '1600px',
        '--gate-elapsed': `${elapsed.toFixed(3)}s`,
        ...(leaving && {
          opacity: 0,
          transition: `opacity ${FADE_SECONDS}s ease ${phase === 'enter' ? DOOR_SECONDS - 0.12 : 0}s`,
          ...(phase === 'fade' && { pointerEvents: 'none' }),
        }),
      }}
      onTransitionEnd={(e) => e.target === e.currentTarget && e.propertyName === 'opacity' && finish()}
      onClick={tapDoors}
    >
      <Door side="left" swing={phase === 'enter'} />
      <Door side="right" swing={phase === 'enter'} />

      <div
        className="pointer-events-none absolute inset-0 z-[5]"
        style={phase === 'enter' ? { opacity: 0, transition: 'opacity 0.5s ease' } : undefined}
      >
        {scenery.light}
      </div>

      <div
        className="pointer-events-none absolute inset-0 z-[8]"
        style={phase === 'enter' ? { transform: 'translateY(-45%)', opacity: 0, transition: `transform 0.8s ${EASE_CSS}, opacity 0.6s ${EASE_CSS}` } : undefined}
      >
        <div className="gate-depth absolute inset-0" style={{ '--depth': 8 }}>
          {scenery.strings}
        </div>
      </div>

      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[clamp(84px,12.5vw,170px)]"
        style={phase === 'enter' ? { transform: 'translateY(-110%)', opacity: 0, transition: `transform 0.75s ${EASE_CSS}, opacity 0.75s ${EASE_CSS}` } : undefined}
        aria-hidden="true"
      >
        <div className="gate-depth absolute -inset-x-3 inset-y-0" style={{ '--depth': 5 }}>
          {scenery.toran}
        </div>
      </div>

      {/* Golden particles + brief rose petal reveal on open */}
      <div className="pointer-events-none absolute inset-0 z-[15]" style={phase === 'enter' ? { opacity: 0, transition: 'opacity 0.5s ease' } : undefined}>
        {scenery.motes}
        {cardOpen && !reduce && <GatePetals />}
      </div>

      <div
        data-gate-card=""
        className="absolute inset-0 z-20 flex flex-col overflow-y-auto overflow-x-hidden overscroll-contain px-3 pb-[max(2svh,env(safe-area-inset-bottom))] pt-[clamp(56px,9.5svh,130px)] text-center short:px-6 short:pt-3"
        style={phase === 'enter' ? { opacity: 0, transform: 'scale(1.03)', pointerEvents: 'none', transition: 'opacity 0.45s ease, transform 0.55s ease' } : undefined}
      >
        <div className="m-auto grid w-full max-w-[min(22rem,calc(100vw-1.5rem))] justify-items-center sm:max-w-md lg:max-w-xl short:!max-w-[min(48rem,calc(100vw-2rem))] short:grid-cols-[minmax(0,1fr)_14rem] short:items-center short:gap-x-6">
          <div className="short:col-start-2 short:row-start-1 short:self-end">
            <div className="gate-controls-in" style={{ '--d': '0.5s' }}>
              <LanguageSwitcher tone="dark" />
            </div>
          </div>

          <div className="mt-[1.5svh] w-full short:col-start-1 short:row-span-2 short:row-start-1 short:mt-0">
            <div className="gate-depth" style={{ '--depth': 12 }}>
              <div className="gate-stage relative">
                <div className="gate-invite relative">
                  <div className="gate-card relative flex w-full flex-col items-center rounded-[1.25rem] px-5 py-[clamp(1.2rem,3.1svh,2.5rem)] sm:px-12 lg:px-16 short:!px-6 short:py-3.5 [@media(max-height:600px)]:py-3.5">
                    {card}
                  </div>
                  <Cover side="left" />
                  <Cover side="right" />

                  <div
                    role="button"
                    tabIndex={cardOpen ? -1 : 0}
                    aria-label={t('gateOpen')}
                    onClick={(e) => {
                      e.stopPropagation();
                      open(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        open(true);
                      }
                    }}
                    className="gate-band-layer gate-band-trigger absolute inset-0 flex cursor-pointer items-center rounded-[1.25rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                    style={{ '--seal': 'clamp(3.9rem,10svh,5.5rem)' }}
                  >
                    <span aria-hidden="true" className="gate-glint gate-glint-cover" />
                    <div className="relative flex w-full flex-col items-center">
                      <GateSeal className="gate-seal relative z-10 -mb-[calc(var(--seal)*0.5)] h-[var(--seal)] w-[var(--seal)] drop-shadow-[0_5px_5px_rgba(20,0,6,0.55)]" />
                      <div className="gate-band w-full px-4 pb-[clamp(1.05rem,2.3svh,1.4rem)] pt-[calc(var(--seal)*0.5+0.5rem)] sm:px-6">
                        <p className="flex items-center justify-center gap-1.5 whitespace-nowrap font-caps text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#7a5814] rtl:font-display rtl:text-[1.05rem] rtl:font-semibold rtl:tracking-normal min-[360px]:gap-2 min-[360px]:text-[0.72rem] min-[360px]:tracking-[0.24em] sm:gap-2.5 sm:text-[0.8rem] sm:tracking-[0.28em]">
                          <span aria-hidden="true" className="flex items-center gap-1.5">
                            <span className="h-px w-4 bg-gradient-to-r from-transparent to-[#a9842e] min-[360px]:w-6 sm:w-10" />
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#b08a32]" />
                          </span>
                          {t('gateDialog')}
                          <span aria-hidden="true" className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#b08a32]" />
                            <span className="h-px w-4 bg-gradient-to-l from-transparent to-[#a9842e] min-[360px]:w-6 sm:w-10" />
                          </span>
                        </p>
                        {!hasGuest && wedding.gateFamily && (
                          <p data-gate-family="" className="mt-0.5 font-display text-[clamp(1.05rem,2.5svh,1.4rem)] font-semibold italic leading-snug text-[#5c1222]">
                            {wedding.gateFamily}
                          </p>
                        )}
                        {guest && (
                          <div data-gate-guest="" className="contents">
                            <p className="nastaliq mt-1 font-display text-[clamp(0.95rem,2.2svh,1.18rem)] italic leading-snug text-[#7a2232]">
                              {t('gateDear')}
                            </p>
                            <p className="mx-auto max-w-[min(24ch,100%)] break-words font-display text-[clamp(1.18rem,min(5.4vw,3.3svh),1.95rem)] font-semibold leading-[1.15] text-[#4a0c1a] [text-wrap:balance]">
                              <bdi data-guest-name="">{guest.to}</bdi>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Open Invitation + Open Without Music + Quick Details; Skip Intro during reveal */}
          <div className="grid short:col-start-2 short:row-start-2 short:self-start">
            <div className="gate-controls [grid-area:1/1]">
              <div className="gate-controls-in flex min-w-0 flex-col items-center" style={{ '--d': '0.8s' }}>
                <button
                  ref={buttonRef}
                  type="button"
                  data-gate-action="open"
                  onClick={() => open(true)}
                  className="group relative mt-[2.2svh] inline-flex min-h-[3rem] items-center gap-3 rounded-full [@media(max-height:600px)]:mt-2 bg-ivory px-7 py-[clamp(0.75rem,2svh,1rem)] font-sans text-[13px] font-semibold uppercase tracking-[0.16em] text-crimson shadow-[0_0_0_3px_rgba(212,175,55,0.75),0_14px_34px_rgba(0,0,0,0.45)] transition hover:bg-gold-pale focus:outline-none focus-visible:ring-4 focus-visible:ring-gold-light rtl:tracking-normal sm:px-9 sm:text-sm short:mt-3 short:!px-6 short:!text-xs"
                >
                  <span aria-hidden="true" className="gate-glint gate-glint-button" />
                  <span className="relative rtl:font-display rtl:text-[17px]">{t('gateOpen')}</span>
                </button>
                <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 font-sans text-[13px] text-ivory/85">
                  <button
                    type="button"
                    data-music-toggle=""
                    data-gate-action="silent"
                    onClick={() => open(false)}
                    className="min-h-[44px] px-2 underline decoration-gold/60 underline-offset-4 hover:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                  >
                    {t('gateSilent')}
                  </button>
                  {onQuickDetails && (
                    <>
                      <span aria-hidden="true" className="text-gold/70">·</span>
                      <button
                        type="button"
                        data-music-toggle=""
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickDetails();
                        }}
                        className="min-h-[44px] px-2 font-medium text-gold-pale underline decoration-gold/60 underline-offset-4 hover:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                      >
                        {t('quickDetails')}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="gate-skip flex justify-center [grid-area:1/1]">
              <button
                type="button"
                onClick={skipIntro}
                className="mt-[2.2svh] inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-gold/70 bg-black/35 px-5 py-2 font-sans text-[13px] font-semibold uppercase tracking-[0.14em] text-ivory/95 backdrop-blur-sm transition hover:bg-black/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light rtl:tracking-normal"
              >
                {t('gateSkip')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
