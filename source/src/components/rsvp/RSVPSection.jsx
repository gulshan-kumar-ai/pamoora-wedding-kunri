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

const labelCls = 'block font-sans text-xs font-semibold uppercase tracking-[0.18em] text-crimson sm:text-[13px]';
const inputCls =
  'mt-2 w-full scroll-my-20 rounded-xl border border-gold/70 bg-white/70 px-4 py-3 font-sans text-base text-charcoal placeholder:text-charcoal-soft/75 transition focus:border-saffron focus:bg-white focus:outline-none focus:ring-2 focus:ring-saffron/30 aria-[invalid=true]:border-crimson';
const WHATSAPP_GREEN = 'bg-[#1F7A4D]';

function FieldError({ id, children }) {
  return children ? (
    <p id={id} className="mt-1.5 font-sans text-sm font-medium text-crimson">
      {children}
    </p>
  ) : null;
}

function Optional() {
  const { t } = useLanguage();
  return <span className="normal-case tracking-normal text-charcoal-soft"> ({t('optional')})</span>;
}

/** A radio button drawn as a tappable card. */
function Choice({ name, checked, onChange, children, strong = false }) {
  const on = strong ? 'border-crimson bg-crimson text-white shadow-md' : 'border-saffron bg-saffron/15 text-charcoal shadow-sm';
  return (
    <label
      className={`flex min-h-[3rem] cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-center font-sans text-[15px] font-semibold leading-snug transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-saffron ${
        checked ? on : 'border-gold/60 bg-white/60 text-charcoal hover:border-saffron'
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

/** A checkbox drawn as a tappable card. */
function Check({ checked, onChange, children }) {
  return (
    <label
      className={`flex min-h-[3rem] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 font-sans text-[15px] font-medium leading-snug transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-saffron ${
        checked ? 'border-saffron bg-saffron/10 text-charcoal' : 'border-gold/60 bg-white/60 text-charcoal hover:border-saffron'
      }`}
    >
      <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${checked ? 'border-saffron bg-saffron text-white' : 'border-gold'}`}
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
      {hint && <p className="mt-1 font-sans text-sm text-charcoal-soft">{hint}</p>}
      <div id={id} tabIndex={-1} className={`mt-3 grid gap-3 focus:outline-none ${className}`}>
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
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm4.9 12.6c-.2.6-1.2 1.1-1.7 1.2-.4.1-1 .1-1.6-.1a14 14 0 0 1-1.5-.6 11.6 11.6 0 0 1-4.4-3.9c-.3-.5-1-1.4-1-2.7s.7-1.9 1-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2z"
      fill="currentColor"
    />
  </svg>
);

const WA_BUTTON = `inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full ${WHATSAPP_GREEN} px-6 py-3 font-sans text-[15px] font-semibold text-white shadow-md transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory`;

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
  const name = `\u2068${full.length <= 24 ? full : full.split(' ')[0]}\u2069`; // kept whole inside Urdu and Sindhi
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
      <h3 className="mt-3 font-display text-[clamp(2rem,5vw,2.8rem)] font-semibold leading-tight text-crimson">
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
  const c1 = `${couples[0].groom} & ${couples[0].bride}`;
  const c2 = `${couples[1].groom} & ${couples[1].bride}`;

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
    <section id="rsvp" className="relative scroll-mt-20 overflow-hidden bg-ivory px-3.5 pb-12 pt-10 sm:px-8 sm:py-12" aria-labelledby="rsvp-heading">
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading id="rsvp-heading" eyebrow={t('rsvpEyebrow')} title={t('rsvpTitle')} />

        <div className="mx-auto mt-3 flex max-w-xl flex-col items-center gap-3 text-center sm:mt-4 sm:gap-4">
          {status !== 'done' && (
            <p className="text-balance font-display text-[1.06rem] font-medium leading-snug text-charcoal sm:text-[1.4rem] sm:leading-relaxed">
              {t('rsvpIntro')}
            </p>
          )}
          {undelivered && (
            <p className="rounded-xl border border-saffron/50 bg-saffron/10 px-3.5 py-2.5 font-sans text-[13.5px] font-medium leading-relaxed text-charcoal sm:px-4 sm:py-3 sm:text-[15px]" role="alert">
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
                ? 'min-h-[40px] bg-ivory px-4 py-2 text-[13px] text-crimson hover:bg-gold-pale sm:min-h-[44px] sm:px-5 sm:py-2.5 sm:text-[14px]'
                : 'min-h-[44px] bg-sindoor px-6 py-2.5 text-[14px] text-ivory shadow-[0_10px_24px_rgba(158,27,50,0.28)] hover:brightness-110 sm:min-h-[54px] sm:px-8 sm:py-3.5 sm:text-base'
            }`}
          >
            {open ? t('rsvpCloseForm') : status === 'done' ? t('rsvpViewReply') : t('rsvpOpenForm')}
            <svg viewBox="0 0 16 16" className={`h-4 w-4 shrink-0 ${open ? 'rotate-180' : ''}`} aria-hidden="true">
              <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div id="rsvp-form-panel" hidden={!open} className="-mx-4 scroll-mt-20 px-4 sm:-mx-6 sm:px-6">
        {open && <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
        <RoyalScroll className="mt-6 sm:mt-8">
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
              <motion.form key="form" noValidate onSubmit={onSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="space-y-4 sm:space-y-5">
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

                <ChoiceGroup id={`${uid}-attending`} legend={t('attendingQ')} error={errors.attending} className="sm:grid-cols-2">
                  <Choice name={`${uid}-attending-radio`} checked={values.attending === 'yes'} onChange={() => setValue('attending', 'yes')} strong>
                    {t('accept')}
                  </Choice>
                  <Choice name={`${uid}-attending-radio`} checked={values.attending === 'no'} onChange={() => setValue('attending', 'no')} strong>
                    {t('decline')}
                  </Choice>
                </ChoiceGroup>

                {/* The rest is for guests who are coming */}
                {yes && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                    <fieldset aria-describedby={describedBy('weddings')}>
                      <legend className={labelCls}>{t('weddingsQ')}</legend>
                      <div id={`${uid}-weddings`} tabIndex={-1} className="mt-2.5 grid gap-2.5 focus:outline-none">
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
                    </fieldset>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <span id={`${uid}-guests-label`} className={labelCls}>
                          {t('guests')}
                        </span>
                        <div className="mt-2 flex items-center justify-between rounded-xl border border-gold/70 bg-white/70 p-1.5" role="group" aria-labelledby={`${uid}-guests-label`}>
                          <button
                            type="button"
                            onClick={() => setGuests(values.guests - 1)}
                            disabled={values.guests <= 1}
                            aria-label={t('fewer')}
                            className="h-11 w-11 rounded-lg font-display text-2xl text-crimson transition hover:bg-gold-pale disabled:opacity-30"
                          >
                            −
                          </button>
                          <output aria-live="polite" className="font-sans text-xl font-semibold tabular-nums text-charcoal">
                            {values.guests}
                          </output>
                          <button
                            type="button"
                            onClick={() => setGuests(values.guests + 1)}
                            disabled={values.guests >= rsvp.maxGuests}
                            aria-label={t('more')}
                            className="h-11 w-11 rounded-lg font-display text-2xl text-crimson transition hover:bg-gold-pale disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div>
                        <label htmlFor={`${uid}-arrivalDate`} className={labelCls}>
                          {t('arrivalDate')}
                          <Optional />
                        </label>
                        <div className="relative mt-2">
                          <select
                            id={`${uid}-arrivalDate`}
                            className={`${inputCls} !mt-0 cursor-pointer appearance-none pe-11`}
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
                          <svg viewBox="0 0 16 16" className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-crimson" aria-hidden="true">
                            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      </div>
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
                    rows={3}
                    dir="auto"
                    data-lenis-prevent
                    className={`${inputCls} resize-y`}
                    value={values.note}
                    onChange={set('note')}
                    maxLength={600}
                    placeholder={t('blessingPh', { c1, c2 })}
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
                  <div className="rounded-xl bg-crimson/10 px-4 py-3 font-sans text-[15px] font-medium leading-relaxed text-crimson-dark" role="alert">
                    <p>{t('sendError')}</p>
                    <p className="mt-3 font-semibold">{t('sendWaInstead')}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <WhatsAppLinks contacts={contacts} text={waText} onClick={() => finish('whatsapp')} />
                    </div>
                  </div>
                )}

                <div className="flex flex-col items-center gap-3 pt-1">
                  {!rsvp.endpoint && (
                    <div className="text-center">
                      <p className="font-display text-[1.35rem] font-semibold leading-snug text-crimson">{t('submitWa')}</p>
                      {contacts.length > 1 && <p className="mt-1 text-balance font-sans text-[15px] font-semibold leading-relaxed text-charcoal">{t('waOneOnly')}</p>}
                    </div>
                  )}
                  <div className="flex w-full flex-wrap items-center justify-center gap-3">
                    {!rsvp.endpoint && (
                      <div className="grid w-full max-w-md gap-2.5 min-[360px]:grid-cols-2">
                        {contacts.map((c, i) => (
                          <button key={c.name} type="submit" value={i} className={`${WA_BUTTON} !px-3`} aria-label={`${t('submitWa')}: ${c.name}`}>
                            <WhatsAppIcon />
                            <bdi className="whitespace-nowrap">{c.name}</bdi>
                          </button>
                        ))}
                      </div>
                    )}
                    {rsvp.endpoint && <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="group relative inline-flex min-h-[48px] max-w-full items-center justify-center gap-2.5 overflow-hidden rounded-full border border-gold bg-sindoor px-6 py-3.5 text-center font-sans text-[15px] font-semibold text-ivory shadow-[0_12px_28px_rgba(158,27,50,0.3)] transition hover:brightness-110 disabled:opacity-70 sm:px-8 sm:text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                    >
                      {submitLabel}
                    </button>}
                    {!rsvp.endpoint && (
                      <button
                        type="button"
                        onClick={copyFallback}
                        className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-gold/80 bg-ivory px-5 py-3 font-sans text-[14px] font-semibold text-crimson transition hover:bg-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
                      >
                        {copiedFallback ? t('rsvpMessageCopied') : t('copyRsvpMessage')}
                      </button>
                    )}
                  </div>
                  {!rsvp.endpoint && <p className="max-w-sm text-center font-sans text-sm text-charcoal-soft">{t('waNote')}</p>}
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
