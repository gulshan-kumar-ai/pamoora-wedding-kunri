import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import LanguageMenu from './LanguageMenu';
import MusicToggle from './MusicToggle';
import { useEffect, useRef, useState } from 'react';

/** Discreet secondary menu for Quick Details and Replay Invitation. */
function SecondaryMenu({ onQuickDetails, onReplay }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const escape = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const item =
    'flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-start font-sans text-sm font-medium text-charcoal transition hover:bg-gold-pale focus:outline-none focus-visible:bg-gold-pale';

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={t('moreOptions')}
        className="group flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full text-[#800D23] transition-colors hover:bg-[#F6E8CC]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8B24] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:min-h-[42px] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:min-w-[42px]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-[18px] sm:w-[18px]" fill="currentColor" aria-hidden="true">
          <circle cx="5.5" cy="12" r="1.75" />
          <circle cx="12" cy="12" r="1.75" />
          <circle cx="18.5" cy="12" r="1.75" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute end-0 top-full z-30 mt-2.5 w-52 rounded-xl border border-gold/60 bg-ivory p-1.5 shadow-[0_18px_40px_rgba(44,34,30,0.24)]"
          >
            {onQuickDetails && (
              <button
                type="button"
                className={item}
                onClick={() => {
                  setOpen(false);
                  onQuickDetails();
                }}
              >
                <span className="w-5 text-center text-crimson" aria-hidden="true">ℹ</span>
                {t('quickDetails')}
              </button>
            )}
            {onReplay && (
              <button
                type="button"
                className={item}
                onClick={() => {
                  setOpen(false);
                  onReplay();
                }}
              >
                <span className="w-5 text-center text-crimson" aria-hidden="true">↺</span>
                {t('replayInvitation')}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Cohesive royal ivory-and-gold top control capsule (Language · Music · More):
 *  - Portrait phones & portrait tablets (<900px): centered symmetrically between the floral corners
 *    and cleanly above the golden arch / invitation scroll rod.
 *  - Landscape phones (short) & small landscape tablets (<900px landscape): tucked cleanly in the
 *    open ivory zone between the centered arch and the right floral corner.
 *  - Desktop (>=900px landscape): docked cleanly at top-right with the Music label expanded.
 */
export default function TopBar({ onQuickDetails, onReplay }) {
  return (
    <div
      data-topbar
      dir="ltr"
      className="pointer-events-none fixed inset-x-0 top-[max(0.5rem,env(safe-area-inset-top))] z-50 flex justify-center [@media(min-width:640px)_and_(max-width:899px)_and_(orientation:landscape)]:justify-end [@media(min-width:640px)_and_(max-width:899px)_and_(orientation:landscape)]:pr-[clamp(6.2rem,14vw,8.2rem)] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:top-[max(1.1rem,env(safe-area-inset-top))] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:justify-end [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:pr-[max(1.25rem,env(safe-area-inset-right))] short:!justify-end short:!pr-[clamp(4.6rem,11.5vw,6.2rem)]"
    >
      <motion.div
        className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-[#C9A24B]/80 bg-[#FFF9EE]/[0.96] px-1 py-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_18px_rgba(88,34,12,0.14)] md:bg-[#FFF9EE]/90 md:backdrop-blur-md"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <LanguageMenu />
        <span aria-hidden="true" className="h-4 w-px bg-[#C9A24B]/35" />
        <MusicToggle />
        <span aria-hidden="true" className="h-4 w-px bg-[#C9A24B]/35" />
        <SecondaryMenu onQuickDetails={onQuickDetails} onReplay={onReplay} />
      </motion.div>
    </div>
  );
}
