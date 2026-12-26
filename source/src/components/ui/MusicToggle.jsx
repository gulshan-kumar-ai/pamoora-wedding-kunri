import { useAudio } from '../../audio';
import { useLanguage } from '../../i18n';

function VolumeOnIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function VolumeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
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
      className="flex min-h-[36px] min-w-[36px] items-center justify-center gap-2 rounded-full px-1.5 text-[#800D23] transition-colors hover:bg-[#F6E8CC]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8B24] sm:min-h-[40px] sm:min-w-[40px] sm:px-2 short:!min-h-[34px] short:!min-w-[34px] short:!px-1.5 [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:min-h-[42px] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:px-3"
    >
      <span className="flex h-4 w-4 shrink-0 items-center justify-center sm:h-[18px] sm:w-[18px]">{playing ? <VolumeOnIcon /> : <VolumeOffIcon />}</span>
      <span
        className="hidden min-w-[6.4em] whitespace-nowrap text-center font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:inline"
      >
        {label}
      </span>
    </button>
  );
}
