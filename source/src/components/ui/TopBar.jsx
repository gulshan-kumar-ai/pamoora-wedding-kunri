import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import LanguageMenu from './LanguageMenu';
import { LANGUAGES } from '../../strings';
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
        className="group relative flex h-[30px] w-[30px] items-center justify-center rounded-full text-[#800D23] transition-colors hover:bg-[#F6E8CC]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8B24] after:absolute after:-inset-x-1.5 after:-inset-y-2 after:content-[''] [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:h-[40px] [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:w-[40px] [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:after:inset-0"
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
                {/* Drawn, not typed: iPhones turn the ℹ character into a blue emoji */}
                <svg viewBox="0 0 24 24" className="h-[18px] w-5 shrink-0 text-crimson" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.8v.1" /></svg>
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
                <svg viewBox="0 0 24 24" className="h-[18px] w-5 shrink-0 text-crimson" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 4v4.5h4.5" /></svg>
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
 * Cohesive royal ivory-and-gold top control capsule (`[Globe EN] [Sound] [•••]`):
 *  - Visually compact (~32px tall) warm translucent champagne-ivory pill tucked in the top-right
 *    safe area with accessible >=44px touch targets (extended invisible hit area) so it never
 *    covers the main floral roses, hanging bells, or Ganesh Ji, and never pushes the arch down.
 *  - Icon-only music control below 1280px; expands "MUSIC ON" cleanly on wide desktops (>=1280px).
 */
export default function TopBar({ onQuickDetails, onReplay }) {
  return (
    <div
      data-topbar
      dir="ltr"
      className="pointer-events-none fixed right-[max(0.4rem,env(safe-area-inset-right))] top-[max(0.35rem,env(safe-area-inset-top))] z-50 flex justify-end sm:right-[max(0.85rem,env(safe-area-inset-right))] sm:top-[max(0.65rem,env(safe-area-inset-top))] [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:right-[max(1.25rem,env(safe-area-inset-right))] [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:top-[max(1rem,env(safe-area-inset-top))]"
    >
      <motion.div
        className="pointer-events-auto flex h-[32px] items-center rounded-full border border-[#C9A24B]/70 bg-[#FFF9EE]/90 px-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_14px_rgba(88,34,12,0.12)] backdrop-blur-sm md:backdrop-blur-md [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:h-[42px] [@media(min-width:1280px)_and_(min-height:501px)_and_(orientation:landscape)]:px-1"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {LANGUAGES.length > 1 && (
          <>
            <LanguageMenu />
            <span aria-hidden="true" className="h-3.5 w-px bg-[#C9A24B]/35 xl:h-4" />
          </>
        )}
        <MusicToggle />
        <span aria-hidden="true" className="h-3.5 w-px bg-[#C9A24B]/35 xl:h-4" />
        <SecondaryMenu onQuickDetails={onQuickDetails} onReplay={onReplay} />
      </motion.div>
    </div>
  );
}
