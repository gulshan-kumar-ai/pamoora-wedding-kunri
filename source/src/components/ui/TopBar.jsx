import { AnimatePresence, motion } from 'framer-motion';
import { LanguageMenu, useLanguage } from '../../i18n';
import ShareButton from './ShareButton';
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
        className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/70 bg-ivory/95 text-crimson shadow-[0_4px_18px_rgba(169,50,38,0.16)] transition-colors md:bg-ivory/85 md:backdrop-blur-md hover:bg-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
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
            className="absolute right-0 top-full z-30 mt-2 w-52 rounded-xl border border-gold/60 bg-ivory p-1.5 shadow-[0_18px_40px_rgba(44,34,30,0.24)]"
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
 * Discreet, always-accessible top control group (Language, Share, Music, Quick Details / Replay).
 */
export default function TopBar({ wedding, onQuickDetails, onReplay }) {
  return (
    <motion.div
      data-topbar
      className="fixed right-[max(0.65rem,env(safe-area-inset-right))] top-[max(0.65rem,env(safe-area-inset-top))] z-50 flex items-center gap-1.5 sm:right-[max(1.25rem,env(safe-area-inset-right))] sm:top-[max(1.25rem,env(safe-area-inset-top))] sm:gap-2"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <LanguageMenu />
      <ShareButton wedding={wedding} variant="bar" />
      <MusicToggle />
      <SecondaryMenu onQuickDetails={onQuickDetails} onReplay={onReplay} />
    </motion.div>
  );
}
