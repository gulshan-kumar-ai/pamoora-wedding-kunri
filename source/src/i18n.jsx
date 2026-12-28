import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LANGUAGES, strings } from './strings';

const STORAGE_KEY = 'wedding-language';
const CODES = LANGUAGES.map((l) => l.code);
/** An edition with a single language (the Italian card) is fixed to it: no switcher, nothing remembered. */
const FIXED = CODES.length === 1;

function initialLanguage() {
  if (FIXED) return CODES[0];
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (CODES.includes(saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  const preferred = (navigator.languages || [navigator.language || 'en']).map((l) => l.slice(0, 2).toLowerCase());
  return preferred.find((l) => CODES.includes(l)) ?? 'en';
}

function ensureRtlFonts(code) {
  if (code !== 'ur' && code !== 'sd') return;
  if (typeof document === 'undefined' || document.querySelector('link[data-rtl-fonts]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = './fonts/rtl-fonts.css';
  link.setAttribute('data-rtl-fonts', '');
  document.head.appendChild(link);
}

const LanguageContext = createContext(null);

/** `initial`: a fixed starting language (the doors drawn at build time); otherwise the guest's own. */
export function LanguageProvider({ children, initial }) {
  const [language, setLanguageState] = useState(() => initial ?? initialLanguage());
  const meta = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  const anchorRef = useRef(null);

  const setLanguage = useCallback((next) => {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const candidates = [...document.querySelectorAll('main > section[id], main > section')];
      let best = null;
      let bestDist = Infinity;
      for (const el of candidates) {
        const r = el.getBoundingClientRect();
        if (r.bottom > 60 && r.top < window.innerHeight) {
          const dist = Math.abs(r.top - 100);
          if (dist < bestDist) {
            bestDist = dist;
            best = { el, top: r.top };
          }
        }
      }
      anchorRef.current = best;
    }
    setLanguageState(next);
  }, []);

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    anchorRef.current = null;
    if (!anchor?.el || typeof window === 'undefined') return;
    const delta = anchor.el.getBoundingClientRect().top - anchor.top;
    if (Math.abs(delta) > 2) window.scrollBy(0, delta);
  }, [language]);

  useEffect(() => {
    try {
      if (!FIXED) localStorage.setItem(STORAGE_KEY, language);
    } catch {
      /* storage unavailable */
    }
    ensureRtlFonts(language);
    document.documentElement.lang = language;
    document.documentElement.dir = meta.dir;
  }, [language, meta.dir]);

  const t = useCallback(
    (key, vars) => {
      const s = strings[language]?.[key] ?? strings.en[key] ?? key;
      return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m)) : s;
    },
    [language],
  );

  const value = useMemo(() => ({ language, dir: meta.dir, rtl: meta.dir === 'rtl', setLanguage, t }), [language, meta.dir, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}

/** English · اردو · سنڌي. `tone="dark"` for use on the crimson opening doors. */
export function LanguageSwitcher({ tone = 'light', className = '' }) {
  const { language, setLanguage, t } = useLanguage();
  const dark = tone === 'dark';
  if (FIXED) return null;

  return (
    <div
      role="group"
      aria-label={t('languageLabel')}
      suppressHydrationWarning
      className={`inline-flex rounded-full border p-1 ${
        dark
          ? 'border-gold/55 bg-[#3B0F14] shadow-[0_8px_22px_rgba(12,2,4,0.45)]'
          : 'border-gold/70 bg-ivory/90 shadow-[0_4px_24px_rgba(169,50,38,0.14)]'
      } ${className}`}
    >
      {LANGUAGES.map(({ code, label }) => {
        const selected = language === code;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={selected}
            suppressHydrationWarning
            onClick={() => setLanguage(code)}
            style={code === 'en' ? undefined : { fontFamily: "'Noto Naskh Switcher', 'Noto Naskh Arabic', serif" }}
            className={`min-h-[44px] min-w-[3.75rem] rounded-full px-3.5 py-2 font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light ${
              code === 'en' ? 'font-sans text-[13.5px]' : 'text-[16px] leading-none'
            } ${
              selected
                ? dark
                  ? 'bg-[#FAF0DC] text-[#5C1222] shadow-sm'
                  : 'bg-crimson text-white shadow-sm'
                : dark
                  ? 'text-ivory/90 hover:bg-white/[0.08]'
                  : 'text-charcoal hover:bg-gold-pale'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
