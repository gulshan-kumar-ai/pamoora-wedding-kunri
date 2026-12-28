import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import RoyalScroll from './RoyalScroll';
import SectionHeading from '../ui/SectionHeading';
import { OmMedallion } from '../ui/SacredEmblem';
import Ornament from '../ui/Ornament';
import { scrollToSection } from '../../hooks/useSmoothScroll';
import { RSVP_OPEN, readRsvp, saveRsvp } from '../../guest';
import { emptyValues, newId, normalizeSaved, postToEndpoint, sheetPayload, validate, weddingNames, whatsAppLink, whatsAppText } from '../../rsvp';
import { formatDayRange, formatShortDay } from '../events/calendar';

const labelCls = 'block font-sans text-[12.5px] font-semibold tracking-[0.02em] text-crimson sm:text-[13px]';
const inputCls =
  'mt-1.5 min-h-[45px] w-full scroll-my-24 rounded-[11px] border border-[#C9A24B]/70 bg-[#FFFCF5] px-3.5 py-2 font-sans text-base text-charcoal placeholder:text-charcoal-soft/65 transition focus:border-crimson focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/35 aria-[invalid=true]:border-crimson sm:min-h-[48px]';
const WHATSAPP_GREEN = 'bg-[#1F7A4D] hover:bg-[#19663F]';

function FieldError({ id, children }) {
  return children ? (
    <p id={id} className="mt-1 font-sans text-[12.5px] font-medium text-crimson">
      {children}
    </p>
  ) : null;
}

function Optional() {
  const { t } = useLanguage();
  return <span className="ms-1 text-[11.5px] font-normal text-charcoal-soft/80">({t('optional')})</span>;
}

/** A segmented radio button in burgundy & ivory. */
function Choice({ name, checked, onChange, children }) {
  return (
    <label
      className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-[11px] border px-2.5 py-2 text-center font-sans text-[13px] font-semibold leading-tight transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold min-[375px]:text-[13.5px] sm:min-h-[48px] sm:px-3.5 sm:text-[14px] ${
        checked
          ? 'border-[#C9A24B] bg-[#641220] text-[#FFFBF2] shadow-sm'
          : 'border-[#C9A24B]/55 bg-[#FFFCF5] text-[#641220] hover:border-[#9E1B32]/65'
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {checked && (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-[#F2E3B8]" aria-hidden="true">
          <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <span>{children}</span>
    </label>
  );
}

/** A checkbox drawn as a refined compact card. */
function Check({ checked, onChange, children }) {
  return (
    <label
      className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-[11px] border px-3 py-2 font-sans text-[13.5px] font-medium leading-snug transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold sm:px-3.5 sm:text-[14.5px] ${
        checked ? 'border-[#C9A24B] bg-gold-pale/45 text-charcoal' : 'border-[#C9A24B]/55 bg-[#FFFCF5] text-charcoal hover:border-[#9E1B32]/60'
      }`}
    >
      <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
      <span
        className={`flex h-4.5 w-4.5 h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition ${checked ? 'border-[#641220] bg-[#641220] text-[#FFFBF2]' : 'border-[#C9A24B]'}`}
        aria-hidden="true"
      >
        {checked && (
          <svg viewBox="0 0 16 16" className="h-3 w-3">
            <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      {children}
    </label>
  );
}

function ChoiceGroup({ id, legend, hint, error, className = '', children }) {
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={labelCls}>{legend}</legend>
      {hint && <p className="mt-1 font-sans text-[13px] text-charcoal-soft">{hint}</p>}
      <div id={id} tabIndex={-1} className={`mt-1.5 grid gap-2 focus:outline-none sm:gap-2.5 ${className}`}>
        {children}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </fieldset>
  );
}

/** Marigold & rose petals bursting outward from the centre. */
function PetalBurst() {
  const petals = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI * 2 + (i % 3) * 0.2;
        const d = 120 + (i % 5) * 40;
        return { x: Math.cos(a) * d, y: Math.sin(a) * d - 40, r: (i * 47) % 360, c: ['#E67E22', '#F4B400', '#A93226', '#D4AF37'][i % 4] };
      }),
    [],
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-24" aria-hidden="true">
      {petals.map((p, i) => (
        <motion.span
          key={i}
          className="absolute block h-3.5 w-2.5 rounded-[60%_60%_50%_50%]"
          style={{ background: p.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 160], opacity: [1, 1, 0], rotate: p.r + 360, scale: 1 }}
          transition={{ duration: 2.4, ease: 'easeOut', delay: (i % 6) * 0.03 }}
        />
      ))}
    </div>
  );
}

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 min-[360px]:h-4 min-[360px]:w-4" aria-hidden="true">
    <path
      d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm4.9 12.6c-.2.6-1.2 1.1-1.7 1.2-.4.1-1 .1-1.6-.1a14 14 0 0 1-1.5-.6 11.6 11.6 0 0 1-4.4-3.9c-.3-.5-1-1.4-1-2.7s.7-1.9 1-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2z"
      fill="currentColor"
    />
  </svg>
);

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M15 9V6.8A1.8 1.8 0 0 0 13.2 5H6.8A1.8 1.8 0 0 0 5 6.8v6.4A1.8 1.8 0 0 0 6.8 15H9" />
  </svg>
);

const WA_BUTTON = `inline-flex min-h-[45px] items-center justify-center gap-1.5 rounded-[11px] ${WHATSAPP_GREEN} px-2 py-2 font-sans text-[12.5px] font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory min-[360px]:gap-2 min-[360px]:px-3 min-[360px]:text-[13px] min-[375px]:text-[13.5px] sm:min-h-[48px] sm:text-[14px]`;

/** One WhatsApp link per person who takes replies, each opening their chat with the reply written out. */
const WhatsAppLinks = ({ contacts, text, onClick, className = '' }) =>
  contacts.map((c) => (
    <a key={c.name} href={whatsAppLink(c.whatsapp, text)} target="_blank" rel="noopener noreferrer" onClick={onClick} className={`${WA_BUTTON} ${className}`}>
      <WhatsAppIcon />
      <bdi className="whitespace-nowrap">{c.name}</bdi>
    </a>
  ));

function Confirmation({ values, delivered, justSent, popupBlocked, contacts, waText, familyNumber, wedding, onEdit }) {
  const { t, language } = useLanguage();
  const [copiedMsg, setCopiedMsg] = useState(false);
  const yes = values.attending === 'yes';
  const full = values.name.trim().replace(/\s+/g, ' ');
  const name = `\u2068${full.length <= 48 ? full : `${full.slice(0, 48).replace(/\s+\S*$/, '')}…`}\u2069`; // kept whole inside Urdu and Sindhi
  const rows = yes
    ? [
        [t('sumWeddings'), weddingNames(values.weddings, wedding, t).join(t('comma'))],
        [t('sumGuests'), values.guests],
        values.arrivalDate && [t('sumArrival'), formatShortDay(values.arrivalDate, language)],
      ].filter(Boolean)
    : [[t('sumAttending'), t('decline')]];

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(waText);
    } catch {
      const box = document.createElement('textarea');
      box.value = waText;
      box.setAttribute('readonly', '');
      box.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(box);
      box.select();
      document.execCommand('copy');
      box.remove();
    }
    setCopiedMsg(true);
    window.setTimeout(() => setCopiedMsg(false), 2200);
  };

  return (
    <motion.div
      key="thanks"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex flex-col items-center text-center"
      role="status"
      aria-live="polite"
    >
      {yes && justSent && <PetalBurst />}
      <OmMedallion className="h-20 w-20" />
      {yes && <p className="mt-5 font-sans text-xs font-semibold uppercase tracking-[0.3em] text-saffron-dark sm:text-[13px]">{t('swagatam')}</p>}
      <h3 className="mt-3 font-display text-balance text-[clamp(1.75rem,5vw,2.8rem)] font-semibold leading-tight text-crimson [overflow-wrap:anywhere]">
        {yes ? t('thanks', { name }) : t('declineTitle', { name })}
      </h3>
      <p className="mt-4 max-w-md font-display text-xl leading-relaxed text-charcoal">{yes ? t('acceptBody') : t('declineBody')}</p>

      {delivered === 'whatsapp' ? (
        <div className="mt-6 w-full max-w-md rounded-2xl border border-[#1F7A4D]/30 bg-[#1F7A4D]/10 px-4 py-4 sm:px-5 text-start">
          {justSent ? (
            <>
              <p className="font-display text-xl font-semibold text-[#1F7A4D]">{t('waStepTitle')}</p>
              {!popupBlocked && <p className="mt-1 font-sans text-[15px] leading-relaxed text-charcoal">{familyNumber ? t('waStepFamily') : t('waStepChoose')}</p>}
              {contacts.length > 1 && <p className="mt-1 font-sans text-[15px] font-semibold leading-relaxed text-charcoal">{t('waOneOnly')}</p>}
            </>
          ) : (
            <p className="font-sans text-[15px] leading-relaxed text-charcoal">{t('waSent')}</p>
          )}
          <p className="mt-3 font-sans text-sm font-semibold text-charcoal">{popupBlocked ? t('submitWa') : t('openWaAgain')}</p>
          <div className="mt-2 grid gap-2 min-[380px]:grid-cols-2">
            <WhatsAppLinks contacts={contacts} text={waText} className="!gap-1.5 !px-2 !text-[14.5px]" />
            <button
              type="button"
              onClick={copyMessage}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 min-[380px]:col-span-2 rounded-full border border-gold/70 bg-ivory px-4 py-2.5 font-sans text-[13px] font-semibold text-crimson transition hover:bg-gold-pale"
            >
              {copiedMsg ? t('rsvpMessageCopied') : t('copyRsvpMessage')}
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1F7A4D]/10 px-4 py-2 font-sans text-[15px] font-semibold text-[#1F7A4D]">
          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
            <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t('received')}
        </p>
      )}

      <Ornament className="mt-6 h-3 w-48" />
      <dl className="mt-6 grid w-full max-w-sm gap-2 text-start font-sans text-[15px] text-charcoal">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-gold/40 pb-2 last:border-b-0">
            <dt className="font-semibold text-crimson">{label}</dt>
            <dd className="text-end">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {delivered === 'sheet' && familyNumber && (
          <>
            <p className="w-full font-sans text-sm font-semibold text-charcoal">{t('alsoWa')}</p>
            <WhatsAppLinks contacts={contacts} text={waText} />
          </>
        )}
        <button
          type="button"
          onClick={onEdit}
          className="rounded-full border border-gold px-6 py-3 font-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-crimson transition hover:bg-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
        >
          {t('editResponse')}
        </button>
      </div>
    </motion.div>
  );
}

/**
 * "Confirm Your Presence": name, accept or decline, which weddings, guests and travel, then the
 * reply goes to the family's WhatsApp (or, once rsvp.endpoint is set, to their Google Sheet).
 * The form stays closed until the guest asks for it: with its own button, or with an RSVP button
 * elsewhere on the page (the dock, Quick Details).
 */
export default function RSVPSection({ wedding, guest }) {
  const { couples, rsvp } = wedding;
  const { t, language } = useLanguage();
  const uid = useId();

  const initial = useMemo(() => normalizeSaved(readRsvp(), guest), []);
  const idRef = useRef(initial?.id ?? newId());
  const [values, setValues] = useState(initial?.values ?? emptyValues(guest));
  const [delivered, setDelivered] = useState(initial?.delivered ?? null);
  const [status, setStatus] = useState(initial?.delivered ? 'done' : 'idle'); // idle | sending | error | done
  const [justSent, setJustSent] = useState(false);
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [copiedFallback, setCopiedFallback] = useState(false);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [honeypot, setHoneypot] = useState('');
  const undelivered = !!initial && !initial.delivered && status !== 'done';

  const yes = values.attending === 'yes';
  // A field's error goes as soon as the guest changes that field
  const settle = (key) =>
    setErrors((e) => {
      if (!e[key]) return e;
      const { [key]: _settled, ...rest } = e;
      return rest;
    });
  const setValue = (key, value) => {
    settle(key);
    setValues((v) => ({ ...v, [key]: value }));
  };
  const set = (key) => (e) => setValue(key, e.target.value);
  const toggleWedding = (id) => {
    settle('weddings');
    setValues((v) => ({ ...v, weddings: v.weddings.includes(id) ? v.weddings.filter((x) => x !== id) : [...v.weddings, id] }));
  };
  const setGuests = (n) => setValue('guests', Math.max(1, Math.min(rsvp.maxGuests, n)));

  // An RSVP shortcut opens the form (at once, so the page has its full height to scroll) and focuses the name
  useEffect(() => {
    const onOpen = () => {
      flushSync(() => setOpen(true));
      document.getElementById(`${uid}-name`)?.focus({ preventScroll: true });
    };
    window.addEventListener(RSVP_OPEN, onOpen);
    return () => window.removeEventListener(RSVP_OPEN, onOpen);
  }, [uid]);

  const waText = whatsAppText({ values, wedding, t, language });
  // Who the reply can go to: each has a button with their name
  const contacts = rsvp.contacts?.length ? rsvp.contacts : [{ name: t('whatsapp'), whatsapp: rsvp.whatsapp }];

  const toggleForm = () => {
    flushSync(() => setOpen(!open));
    if (!open) requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection('rsvp-form-panel')));
  };

  const finish = (how, blocked = false) => {
    saveRsvp({ id: idRef.current, values, delivered: how, submittedAt: new Date().toISOString() });
    setDelivered(how);
    setJustSent(true);
    setPopupBlocked(blocked);
    setStatus('done');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (honeypot) return; // a bot filled the hidden field
    const errs = validate(values, t);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }

    if (!rsvp.endpoint) {
      // Open WhatsApp straight from the tap (nothing async first), so it is never blocked as a pop-up
      const contact = contacts[Number(e.nativeEvent.submitter?.value) || 0];
      const win = window.open(whatsAppLink(contact.whatsapp, waText), '_blank');
      if (win) win.opener = null;
      finish('whatsapp', !win);
      return;
    }

    setStatus('sending');
    try {
      await postToEndpoint(rsvp.endpoint, sheetPayload({ id: idRef.current, values, guest, language, honeypot }));
      finish('sheet');
    } catch {
      setStatus('error');
    }
  };

  const copyFallback = async () => {
    const errs = validate(values, t);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(waText);
    } catch {
      const box = document.createElement('textarea');
      box.value = waText;
      box.setAttribute('readonly', '');
      box.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(box);
      box.select();
      document.execCommand('copy');
      box.remove();
    }
    setCopiedFallback(true);
    window.setTimeout(() => setCopiedFallback(false), 2400);
  };

  const describedBy = (key) => (errors[key] ? `${uid}-${key}-error` : undefined);
  const submitLabel = status === 'sending' ? t('sending') : yes || !values.attending ? t('submit') : t('submitDecline');

  return (
    <section id="rsvp" className="relative scroll-mt-20 overflow-hidden bg-ivory px-3.5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-8 sm:px-8 sm:py-10" aria-labelledby="rsvp-heading">
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading id="rsvp-heading" eyebrow={t('rsvpEyebrow')} title={t('rsvpTitle')} />

        <div className="mx-auto mt-2.5 flex max-w-xl flex-col items-center gap-2.5 text-center sm:mt-4 sm:gap-3.5">
          {status !== 'done' && (
            <p className="text-balance font-display text-[1.02rem] font-medium leading-snug text-charcoal sm:text-[1.3rem] sm:leading-relaxed">
              {t('rsvpIntro')}
            </p>
          )}
          {undelivered && (
            <p className="rounded-xl border border-saffron/50 bg-saffron/10 px-3.5 py-2 font-sans text-[13px] font-medium leading-relaxed text-charcoal sm:px-4 sm:py-2.5 sm:text-[14.5px]" role="alert">
              {t('undelivered')}
            </p>
          )}
          <button
            type="button"
            onClick={toggleForm}
            aria-expanded={open}
            aria-controls="rsvp-form-panel"
            className={`inline-flex items-center justify-center gap-2 rounded-full border border-gold font-sans font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory sm:gap-2.5 ${
              open
                ? 'min-h-[40px] bg-ivory px-4 py-1.5 text-[13px] text-crimson hover:bg-gold-pale sm:min-h-[44px] sm:px-5 sm:py-2 sm:text-[14px]'
                : 'min-h-[44px] bg-sindoor px-6 py-2.5 text-[14px] text-ivory shadow-[0_8px_20px_rgba(158,27,50,0.24)] hover:brightness-110 sm:min-h-[50px] sm:px-8 sm:py-3 sm:text-[15px]'
            }`}
          >
            {open ? t('rsvpCloseForm') : status === 'done' ? t('rsvpViewReply') : t('rsvpOpenForm')}
            <svg viewBox="0 0 16 16" className={`h-4 w-4 shrink-0 ${open ? 'rotate-180' : ''}`} aria-hidden="true">
              <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div id="rsvp-form-panel" hidden={!open} className="-mx-3 scroll-mt-16 px-3 sm:-mx-6 sm:px-6">
        {open && <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
        <RoyalScroll className="mt-4 sm:mt-6">
          <AnimatePresence mode="wait" initial={false}>
            {status === 'done' ? (
              <Confirmation
                key="thanks"
                values={values}
                delivered={delivered}
                justSent={justSent}
                popupBlocked={popupBlocked}
                contacts={contacts}
                waText={waText}
                familyNumber={contacts[0].whatsapp}
                wedding={wedding}
                onEdit={() => {
                  setJustSent(false);
                  setStatus('idle');
                }}
              />
            ) : (
              <motion.form
                key="form"
                noValidate
                onSubmit={onSubmit}
                onFocus={(e) => {
                  const target = e.target;
                  if (target?.matches?.('input, textarea, select') && window.matchMedia?.('(pointer: coarse)').matches) {
                    window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 260);
                  }
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-3 sm:space-y-4"
              >
                <div>
                  <label htmlFor={`${uid}-name`} className={labelCls}>
                    {t('fullName')}
                  </label>
                  <input
                    id={`${uid}-name`}
                    dir="auto"
                    className={inputCls}
                    value={values.name}
                    onChange={set('name')}
                    autoComplete="name"
                    placeholder={t('namePh')}
                    aria-invalid={!!errors.name}
                    aria-describedby={describedBy('name')}
                  />
                  <FieldError id={`${uid}-name-error`}>{errors.name}</FieldError>
                </div>

                <ChoiceGroup id={`${uid}-attending`} legend={t('attendingQ')} error={errors.attending} className="grid-cols-2">
                  <Choice name={`${uid}-attending-radio`} checked={values.attending === 'yes'} onChange={() => setValue('attending', 'yes')}>
                    {t('accept')}
                  </Choice>
                  <Choice name={`${uid}-attending-radio`} checked={values.attending === 'no'} onChange={() => setValue('attending', 'no')}>
                    {t('decline')}
                  </Choice>
                </ChoiceGroup>

                {/* Conditional celebrations, guest count & optional arrival when attending */}
                {yes && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 sm:space-y-4">
                    {rsvp.weddings.length > 1 && <fieldset aria-describedby={describedBy('weddings')}>
                      <legend className={labelCls}>{t('weddingsQ')}</legend>
                      <div id={`${uid}-weddings`} tabIndex={-1} className="mt-1.5 grid gap-2 focus:outline-none">
                        {rsvp.weddings.map((w) => (
                          <Check key={w.id} checked={values.weddings.includes(w.id)} onChange={() => toggleWedding(w.id)}>
                            {w.labelKey
                              ? t(w.labelKey)
                              : t('weddingOf', {
                                  couple: `${couples[w.couple].groom} & ${couples[w.couple].bride}`,
                                  dates: formatDayRange(w.from, w.to, language),
                                })}
                          </Check>
                        ))}
                      </div>
                      <FieldError id={`${uid}-weddings-error`}>{errors.weddings}</FieldError>
                    </fieldset>}

                    <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                      <div>
                        <span id={`${uid}-guests-label`} className={labelCls}>
                          {t('guests')}
                        </span>
                        <div className="mt-1.5 flex h-[45px] items-center justify-between rounded-[11px] border border-[#C9A24B]/70 bg-[#FFFCF5] px-1 sm:h-[48px]" role="group" aria-labelledby={`${uid}-guests-label`}>
                          <button
                            type="button"
                            onClick={() => setGuests(values.guests - 1)}
                            disabled={values.guests <= 1}
                            aria-label={t('fewer')}
                            className="h-10 w-10 rounded-lg font-display text-2xl leading-none text-crimson transition hover:bg-gold-pale disabled:opacity-30"
                          >
                            −
                          </button>
                          <output aria-live="polite" className="font-sans text-[17px] font-semibold tabular-nums text-charcoal">
                            {values.guests}
                          </output>
                          <button
                            type="button"
                            onClick={() => setGuests(values.guests + 1)}
                            disabled={values.guests >= rsvp.maxGuests}
                            aria-label={t('more')}
                            className="h-10 w-10 rounded-lg font-display text-2xl leading-none text-crimson transition hover:bg-gold-pale disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {rsvp.arrivalDates.length > 0 && <div>
                        <label htmlFor={`${uid}-arrivalDate`} className={labelCls}>
                          {t('arrivalDate')}
                          <Optional />
                        </label>
                        <div className="relative mt-1.5">
                          <select
                            id={`${uid}-arrivalDate`}
                            className={`${inputCls} !mt-0 cursor-pointer appearance-none pe-10`}
                            value={values.arrivalDate}
                            onChange={set('arrivalDate')}
                          >
                            <option value="">{t('arrivalChoose')}</option>
                            {rsvp.arrivalDates.map((d) => (
                              <option key={d} value={d}>
                                {formatShortDay(d, language)}
                              </option>
                            ))}
                          </select>
                          <svg viewBox="0 0 16 16" className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-crimson" aria-hidden="true">
                            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      </div>}
                    </div>
                  </motion.div>
                )}

                <div>
                  <label htmlFor={`${uid}-note`} className={labelCls}>
                    {t('blessing')}
                    <Optional />
                  </label>
                  <textarea
                    id={`${uid}-note`}
                    rows={2}
                    dir="auto"
                    data-lenis-prevent
                    className={`${inputCls} min-h-[74px] sm:min-h-[76px] resize-none overflow-hidden`}
                    value={values.note}
                    onChange={(e) => {
                      set('note')(e);
                      e.target.style.height = 'auto';
                      e.target.style.height = `${Math.max(74, Math.min(180, e.target.scrollHeight))}px`;
                    }}
                    maxLength={600}
                    placeholder={t('blessingPh')}
                  />
                </div>

                {/* Left empty by people; bots that fill every field are ignored */}
                <div className="hidden" aria-hidden="true">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                  </label>
                </div>

                {status === 'error' && (
                  <div className="rounded-[11px] bg-crimson/10 px-3.5 py-2.5 font-sans text-[14px] font-medium leading-relaxed text-crimson-dark" role="alert">
                    <p>{t('sendError')}</p>
                    <p className="mt-2 font-semibold">{t('sendWaInstead')}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <WhatsAppLinks contacts={contacts} text={waText} onClick={() => finish('whatsapp')} />
                    </div>
                  </div>
                )}

                <div className="flex flex-col items-center gap-2 pt-0.5">
                  <Ornament className="h-2 w-28 sm:h-2.5 sm:w-36" />

                  {!rsvp.endpoint && (
                    <div className="mt-0.5 text-center">
                      <p className="font-display text-[1.25rem] font-semibold leading-tight text-crimson sm:text-[1.35rem]">{t('submitWa')}</p>
                      {contacts.length > 1 && <p className="mt-0.5 font-sans text-[13px] text-charcoal-soft sm:text-[13.5px]">{t('waOneOnly')}</p>}
                    </div>
                  )}

                  {!rsvp.endpoint && (
                    <div className="mt-1 grid w-full grid-cols-2 gap-2.5 sm:max-w-[26rem]">
                      {contacts.map((c, i) => (
                        <button key={c.name} type="submit" value={i} className={WA_BUTTON} aria-label={`${t('submitWa')}: ${c.name}`}>
                          <WhatsAppIcon />
                          <bdi className="whitespace-nowrap">{c.name}</bdi>
                        </button>
                      ))}
                    </div>
                  )}

                  {rsvp.endpoint && (
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="mt-1 inline-flex min-h-[46px] max-w-full items-center justify-center gap-2 rounded-[11px] border border-gold bg-sindoor px-6 py-2.5 text-center font-sans text-[14px] font-semibold text-ivory shadow-sm transition hover:brightness-110 disabled:opacity-70 sm:px-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                    >
                      {submitLabel}
                    </button>
                  )}

                  {!rsvp.endpoint && (
                    <div className="flex flex-col items-center gap-0.5 pt-0.5">
                      <button
                        type="button"
                        onClick={copyFallback}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] px-3 py-1.5 font-sans text-[13.5px] font-semibold text-crimson transition hover:bg-gold-pale/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        {copiedFallback ? (
                          <span className="text-[#1F7A4D]">✓ {t('rsvpMessageCopied')}</span>
                        ) : (
                          <>
                            <CopyIcon />
                            <span className="underline decoration-[#C9A24B]/70 underline-offset-4">{t('copyRsvpMessage')}</span>
                          </>
                        )}
                      </button>
                      <p className="text-center font-sans text-[13px] text-charcoal-soft">{t('waNote')}</p>
                    </div>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </RoyalScroll>
        </motion.div>}
        </div>
      </div>
    </section>
  );
}
