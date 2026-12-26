import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LANGUAGES } from '../../strings';
import { useLanguage } from '../../i18n';

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** Compact language button for the top bar: shows the current language, opens the full list. */
export default function LanguageMenu() {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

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

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`${t('languageLabel')}: ${current.label}`}
        className="flex min-h-[38px] items-center justify-center gap-1 rounded-full px-2.5 text-[#800D23] transition-colors hover:bg-[#F6E8CC]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8B24] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:min-h-[42px] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:gap-1.5 [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:px-3"
      >
        <span className="max-[339px]:hidden">
          <GlobeIcon />
        </span>
        <span lang={current.code} className="font-sans text-[12px] font-semibold text-[#800D23] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:text-[13px]">
          {current.short}
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 top-full z-30 mt-2.5 w-44 rounded-xl border border-gold/60 bg-ivory p-1.5 shadow-[0_18px_40px_rgba(44,34,30,0.24)] [@media(min-width:640px)_and_(max-width:899px)_and_(orientation:landscape)]:left-auto [@media(min-width:640px)_and_(max-width:899px)_and_(orientation:landscape)]:right-0 [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:left-auto [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:right-0 short:!left-auto short:!right-0"
          >
            {LANGUAGES.map(({ code, label }) => {
              const selected = code === language;
              return (
                <li key={code}>
                  <button
                    type="button"
                    lang={code}
                    aria-pressed={selected}
                    onClick={() => {
                      setLanguage(code);
                      setOpen(false);
                    }}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 font-sans text-[15px] font-semibold transition focus:outline-none focus-visible:bg-gold-pale ${
                      selected ? 'bg-crimson/10 text-crimson' : 'text-charcoal hover:bg-gold-pale'
                    }`}
                  >
                    {label}
                    {selected && (
                      <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                        <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
