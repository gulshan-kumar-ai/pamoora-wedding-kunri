import { useAudio } from '../../audio';
import { useLanguage } from '../../i18n';

/** Discreet staggered animated equaliser when music plays (clearly distinct from static bars). */
function EqualiserBars() {
  return (
    <span className="flex h-[13px] w-[14px] items-end justify-between" aria-hidden="true">
      {[
        { peak: 0.55, dur: '1.15s', h: 'h-[55%]' },
        { peak: 1.0, dur: '0.95s', h: 'h-full' },
        { peak: 0.72, dur: '1.3s', h: 'h-[72%]' },
        { peak: 0.88, dur: '1.05s', h: 'h-[85%]' },
      ].map((b, i) => (
        <span
          key={i}
          className={`amb amb-eq w-[2px] rounded-full bg-crimson ${b.h}`}
          style={{ '--peak': b.peak, '--dur': b.dur }}
        />
      ))}
    </span>
  );
}

/** Familiar muted-speaker icon when music is paused or unavailable. */
function VolumeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[15px] w-[15px] xl:h-[17px] xl:w-[17px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>
  );
}

/** Compact ambient-music toggle for the top bar with equaliser (On) and muted speaker (Off). */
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
      className="relative flex h-[30px] w-[32px] items-center justify-center gap-2 rounded-full text-[#800D23] transition-colors hover:bg-[#F6E8CC]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8B24] after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:h-[40px] [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:w-auto [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:px-3 [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:after:inset-0"
    >
      <span className="flex h-4 w-4 shrink-0 items-center justify-center">
        {playing ? <EqualiserBars /> : <VolumeOffIcon />}
      </span>
      <span className="hidden min-w-[6.4em] whitespace-nowrap text-center font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:inline">
        {label}
      </span>
    </button>
  );
}
