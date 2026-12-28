import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import { calendarDateInZone, formatDate, formatDay, formatTime } from '../events/calendar';

function remaining(target) {
  const ms = Math.max(0, new Date(target).getTime() - Date.now());
  const s = Math.floor(ms / 1000);
  return {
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

function Unit({ value, name, pad = 2 }) {
  const { t } = useLanguage();
  // "1 Day", "2 Days"
  const one = value === 1;
  const label = t(one ? `${name}1` : `${name}s`);
  const short = name === 'hour' && one ? t('hour1Short') : one ? label : t(`${name}sShort`);
  const text = String(value).padStart(pad, '0');
  return (
    <div className="countdown-unit flex min-w-0 flex-col items-center px-1 py-0.5 sm:px-4 sm:py-1">
      <span className="relative flex h-[1.08em] items-center justify-center overflow-hidden font-display text-[clamp(1.42rem,5.4vw,3rem)] font-semibold leading-none tabular-nums text-gold-pale [text-shadow:0_2px_12px_rgba(20,4,8,0.65)]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={{ y: '-40%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '40%', opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="countdown-label mt-0.5 max-w-full font-sans text-[10px] font-medium uppercase tracking-[0.06em] text-ivory rtl:tracking-normal sm:mt-1.5 sm:text-[13px] sm:tracking-[0.18em]">
        <span className="min-[380px]:hidden">{short}</span>
        <span className="hidden min-[380px]:inline">{label}</span>
      </span>
    </div>
  );
}

/**
 * Milestone-aware countdown in Asia/Karachi:
 *  1. Before 17 Jan 2027 10:00 PKT -> live countdown ("Celebrations Begin In")
 *  2. 17–19 Jan 2027 -> date-based milestone for Grouve & Payal (19 January 2027)
 *  3. 21–31 Jan 2027 -> date-based milestone for Gulshan & Prena (31 January 2027)
 *  4. After 31 Jan 2027 -> warm thank-you message (never negative countdowns)
 */
export default function Countdown({ phase, ...props }) {
  // One face gives way to the next while the guest is watching: no jump, no zeros left standing
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={phase === 'before' ? 'clock' : phase === 'after' ? 'thanks' : 'days'}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full"
      >
        <Face phase={phase} {...props} />
      </motion.div>
    </AnimatePresence>
  );
}

function Face({ phase, target, couples, milestones = [], timeZone = 'Asia/Karachi' }) {
  const [left, setLeft] = useState(() => remaining(target));
  const { t, language } = useLanguage();
  const count = (n, name) => `${n} ${t(n === 1 ? `${name}1` : `${name}s`)}`;
  const ref = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      setNear(true);
      return undefined;
    }
    const io = new IntersectionObserver((entries) => setNear(entries[entries.length - 1].isIntersecting), { rootMargin: '50% 0px 50% 0px' });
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
  if (phase === 'before') {
    const when = `${formatDay(target, timeZone, language)}${t('comma')}${formatTime(target, timeZone, language)}${t('localTime') && ` ${t('localTime')}`}`;
    return (
      <div ref={ref} role="timer" aria-label={t('countdownTo', { date: when })} className="w-full">
        <div
          className="mx-auto grid w-full max-w-[33rem] grid-cols-4 divide-x divide-gold/25 rounded-2xl border border-gold/30 bg-[rgba(26,8,16,0.6)] px-1 py-1.5 shadow-[0_8px_28px_rgba(16,4,10,0.28)] backdrop-blur-[2px] rtl:divide-x-reverse sm:px-2 sm:py-3"
          aria-hidden="true"
        >
          <Unit value={left.days} name="day" pad={left.days > 99 ? 3 : 2} />
          <Unit value={left.hours} name="hour" />
          <Unit value={left.minutes} name="minute" />
          <Unit value={left.seconds} name="second" />
        </div>
        <p className="sr-only">{t('countdownLeft', { d: count(left.days, 'day'), h: count(left.hours, 'hour'), m: count(left.minutes, 'minute') })}</p>
      </div>
    );
  }

  // Phase 2 & 3: Date-based milestone view once celebrations begin (Asia/Karachi)
  const todayKarachi = calendarDateInZone(new Date().toISOString(), timeZone);
  const nextMilestone = milestones.find((m) => todayKarachi <= m.date);

  if (nextMilestone) {
    const diff = Math.max(0, daysBetween(todayKarachi, nextMilestone.date));
    const couple = couples?.[nextMilestone.couple ?? 0];
    const coupleLine = nextMilestone.title ? nextMilestone.title : couple ? `${couple.groom} & ${couple.bride}` : '';
    const dateLine = formatDate(nextMilestone.date, timeZone, language);

    return (
      <div ref={ref} className="mx-auto max-w-lg rounded-2xl border border-gold/30 bg-[rgba(26,8,16,0.6)] px-6 py-3.5 text-center backdrop-blur-[2px]">
        <p className="mt-0.5 font-display text-[clamp(1.45rem,4vw,2.1rem)] font-semibold text-gold-pale">
          <bdi dir={nextMilestone.title ? 'auto' : 'ltr'} className="block">{coupleLine}</bdi> <bdi className="block text-[0.86em]">{dateLine}</bdi>
        </p>
        {nextMilestone.town && <p className="mt-0.5 font-sans text-[15px] text-ivory">{nextMilestone.town}</p>}
        {diff > 0 && (
          <p className="mt-2 inline-block rounded-full border border-gold/40 bg-white/10 px-4 py-1 font-sans text-sm font-semibold text-gold-light">
            {diff === 1 ? t('countdown1DayLeft') : t('countdownDaysLeft', { n: diff })}
          </p>
        )}
      </div>
    );
  }

  // Phase 4: After all celebrations conclude
  return (
    <div ref={ref} className="mx-auto max-w-lg rounded-2xl border border-gold/30 bg-[rgba(26,8,16,0.6)] px-6 py-3.5 text-center backdrop-blur-[2px]">
      <p className="font-display text-lg italic text-ivory/90 sm:text-xl">{t('countdownThankYouBody')}</p>
    </div>
  );
}
