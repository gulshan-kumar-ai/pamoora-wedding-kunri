import { AnimatePresence, motion } from 'framer-motion';
import { useAudio } from '../../audio';
import { useLanguage } from '../../i18n';

function Bars() {
  return (
    <span className="flex h-4 items-end gap-[2.5px]" aria-hidden="true">
      {[0.6, 1, 0.75, 0.9].map((h, i) => (
        <span
          key={i}
          className="amb amb-eq h-full w-[2.5px] rounded-full bg-crimson"
          style={{ '--peak': h, '--dur': `${1.3 + i * 0.15}s` }}
        />
      ))}
    </span>
  );
}

function NoteIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
      <path
        d="M9 18.5a2.5 2.5 0 1 1-2.5-2.5H9V5.5l10-2v12a2.5 2.5 0 1 1-2.5-2.5H19"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Ambient-music toggle for the top bar with explicit On / Off / Unavailable states. */
export default function MusicToggle() {
  const { playing, unavailable, toggle } = useAudio();
  const { t } = useLanguage();
  const label = unavailable ? t('musicUnavailable') : playing ? t('musicOn') : t('musicOff');

  return (
    <button
      type="button"
      onClick={toggle}
      data-music-toggle=""
      aria-pressed={playing}
      aria-label={unavailable ? t('musicUnavailable') : playing ? t('musicPause') : t('musicPlay')}
      className="flex min-h-[38px] min-w-[38px] items-center justify-center gap-2 rounded-full px-2 text-[#800D23] transition-colors hover:bg-[#F6E8CC]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8B24] [@media(min-width:1180px)_and_(min-height:501px)_and_(orientation:landscape)]:min-h-[42px] [@media(min-width:1180px)_and_(min-height:501px)_and_(orientation:landscape)]:px-3 short:min-h-[34px] short:min-w-[34px] short:px-1.5"
    >
      <span className="flex h-4 w-4 items-center justify-center sm:h-[18px] sm:w-[18px]">{playing ? <Bars /> : <NoteIcon />}</span>
      <AnimatePresence initial={false}>
        <motion.span
          key={unavailable ? 'unavail' : playing ? 'on' : 'off'}
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: 'auto' }}
          exit={{ opacity: 0, width: 0 }}
          className="hidden overflow-hidden whitespace-nowrap font-sans text-xs font-medium uppercase tracking-[0.16em] text-charcoal [@media(min-width:1180px)_and_(min-height:501px)_and_(orientation:landscape)]:inline"
        >
          {label}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
