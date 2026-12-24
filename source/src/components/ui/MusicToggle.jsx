import { AnimatePresence, motion } from 'framer-motion';
import { useAudio } from '../../audio';
import { useLanguage } from '../../i18n';

function Bars() {
  return (
    <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
      {[0.6, 1, 0.75, 0.9].map((h, i) => (
        <span
          key={i}
          className="amb amb-eq h-full w-[3px] rounded-full bg-crimson"
          style={{ '--peak': h, '--dur': `${1.3 + i * 0.15}s` }}
        />
      ))}
    </span>
  );
}

function NoteIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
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
        className="group relative flex min-h-[44px] min-w-[44px] items-center justify-center focus:outline-none"
      >
        <span className="flex h-8 w-8 items-center justify-center gap-2 rounded-full border border-[#DDB65D]/80 bg-[#FFF8EE]/95 text-[#800D23] shadow-[0_4px_14px_rgba(95,45,15,0.14)] transition-colors group-hover:bg-[#FFFDF8] group-focus-visible:ring-2 group-focus-visible:ring-[#BD8B24] min-[370px]:h-10 min-[370px]:w-10 md:bg-[#FFF8EE]/88 md:backdrop-blur-md sm:h-11 sm:w-auto sm:px-3">
          <span className="flex h-5 w-5 items-center justify-center">{playing ? <Bars /> : <NoteIcon />}</span>
          <AnimatePresence initial={false}>
            <motion.span
              key={unavailable ? 'unavail' : playing ? 'on' : 'off'}
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="hidden overflow-hidden whitespace-nowrap font-sans text-xs font-medium uppercase tracking-[0.16em] text-charcoal sm:inline"
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
  );
}
