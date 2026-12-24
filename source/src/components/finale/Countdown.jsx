import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import { calendarDateInZone, formatDate, formatDay, formatTime } from '../events/calendar';

function remaining(target) {
  const ms = Math.max(0, new Date(target).getTime() - Date.now());
  const s = Math.floor(ms / 1000);
  return {
    done: ms === 0,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

/** Whole-day difference in Asia/Karachi between today's YYYY-MM-DD and target YYYY-MM-DD. */
function daysBetween(todayIso, targetIso) {
  const a = Date.parse(`${todayIso}T00:00:00Z`);
  const b = Date.parse(`${targetIso}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

function Unit({ value, label, short, pad = 2 }) {
  const text = String(value).padStart(pad, '0');
  return (
    <div className="countdown-unit flex min-w-0 flex-col items-center rounded-2xl border border-gold/60 bg-[rgba(42,15,20,0.78)] px-1.5 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.3)] sm:px-5 sm:py-3.5 md:bg-[rgba(42,15,20,0.6)] md:backdrop-blur-sm">
      <span className="relative flex h-[1.1em] items-center justify-center overflow-hidden font-display text-[clamp(1.85rem,7.5vw,3.4rem)] font-semibold leading-none tabular-nums text-gold-light">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={{ y: '-50%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '50%', opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="countdown-label mt-1.5 max-w-full font-sans text-xs font-semibold uppercase tracking-[0.06em] text-ivory sm:text-[13px] sm:tracking-[0.18em]">
        <span className="min-[380px]:hidden">{short}</span>
        <span className="hidden min-[380px]:inline">{label}</span>
      </span>
    </div>
  );
}

/**
 * Milestone-aware countdown in Asia/Karachi:
 *  1. Before 17 Jan 2027 10:00 PKT -> live countdown ("Celebrations Begin In")
 *  2. 17–20 Jan 2027 -> date-based milestone for Grouve & Payal (20 January 2027)
 *  3. 21–31 Jan 2027 -> date-based milestone for Gulshan & Prena (31 January 2027)
 *  4. After 31 Jan 2027 -> warm thank-you message (never negative countdowns)
 */
export default function Countdown({ target, couples, milestones = [], timeZone = 'Asia/Karachi' }) {
  const [left, setLeft] = useState(() => remaining(target));
  const { t, language } = useLanguage();
  const ref = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      setNear(true);
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '50% 0px 50% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return undefined;
    setLeft(remaining(target));
    const id = setInterval(() => setLeft(remaining(target)), 1000);
    return () => clearInterval(id);
  }, [target, near]);

  // Phase 1: Before celebrations start on 17 January 2027 10:00 PKT
  if (!left.done) {
    const when = `${formatDay(target, timeZone, language)}${t('comma')}${formatTime(target, timeZone, language)}`;
    return (
      <div ref={ref} role="timer" aria-label={t('countdownTo', { date: when })} className="w-full">
        <div className="mx-auto grid max-w-2xl grid-cols-4 gap-2 sm:gap-4" aria-hidden="true">
          <Unit value={left.days} label={t('days')} short={t('daysShort')} pad={left.days > 99 ? 3 : 2} />
          <Unit value={left.hours} label={t('hours')} short={t('hoursShort')} />
          <Unit value={left.minutes} label={t('minutes')} short={t('minutesShort')} />
          <Unit value={left.seconds} label={t('seconds')} short={t('secondsShort')} />
        </div>
        <p className="sr-only">{t('countdownLeft', { d: left.days, h: left.hours, m: left.minutes })}</p>
      </div>
    );
  }

  // Phase 2 & 3: Date-based milestone view once celebrations begin (Asia/Karachi)
  const todayKarachi = calendarDateInZone(new Date().toISOString(), timeZone);
  const nextMilestone = milestones.find((m) => todayKarachi <= m.date);

  if (nextMilestone) {
    const diff = Math.max(0, daysBetween(todayKarachi, nextMilestone.date));
    const couple = couples?.[nextMilestone.couple ?? 0];
    const coupleLine = couple ? `${couple.groom} & ${couple.bride}` : '';
    const dateLine = formatDate(nextMilestone.date, timeZone, language);

    return (
      <div ref={ref} className="mx-auto max-w-lg rounded-2xl border border-gold/60 bg-[rgba(42,15,20,0.82)] px-6 py-4 text-center shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
        {diff === 0 && (
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-saffron-light">
            {t('countdownToday')}
          </p>
        )}
        <p className="mt-1 font-display text-[clamp(1.45rem,4vw,2.1rem)] font-semibold text-gold-pale">
          <bdi dir="ltr">{coupleLine}</bdi> — <bdi>{dateLine}</bdi>
        </p>
        {nextMilestone.town && <p className="mt-0.5 font-sans text-sm text-ivory/85">{nextMilestone.town}</p>}
        {diff > 0 && (
          <p className="mt-2 inline-block rounded-full border border-gold/45 bg-white/10 px-4 py-1 font-sans text-sm font-semibold text-gold-light">
            {diff === 1 ? t('countdown1DayLeft') : t('countdownDaysLeft', { n: diff })}
          </p>
        )}
      </div>
    );
  }

  // Phase 4: After all celebrations conclude
  return (
    <div ref={ref} className="mx-auto max-w-lg rounded-2xl border border-gold/60 bg-[rgba(42,15,20,0.82)] px-6 py-4 text-center shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
      <p className="font-display text-lg italic text-ivory/90 sm:text-xl">{t('countdownThankYouBody')}</p>
    </div>
  );
}
