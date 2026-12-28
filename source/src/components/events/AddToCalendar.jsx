import { useId, useState } from 'react';
import { downloadIcs, googleCalendarUrl } from './calendar';
import { useLanguage } from '../../i18n';

/**
 * "Add to Calendar" for one celebration. A tap offers the two ways in, just below the button: Google
 * Calendar (opens with everything filled in), or a file for Apple, Outlook and Samsung calendars.
 * The choices take a line of their own in the button's row, so the row must be allowed to wrap.
 *   event   from toCalendarEvent
 *   dark    on the burgundy panels
 */
export default function AddToCalendar({ event, calendarName, className, dark = false }) {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  const id = useId();
  const choice = `inline-flex min-h-[44px] flex-auto items-center justify-center rounded-full text-center border px-3 py-2 font-sans text-[13px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
    dark ? 'border-gold/60 bg-black/20 text-gold-pale hover:bg-black/35' : 'border-gold bg-ivory text-crimson hover:bg-gold-pale'
  }`;
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={className}>
        {t('addEventCalendar')}
      </button>
      {open && (
        <span id={id} role="group" aria-label={`${t('addEventCalendar')}: ${event.title}`} className="mb-1 col-span-full flex w-full basis-full flex-wrap gap-2 pt-1">
          <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className={choice}>
            {t('calGoogle')}
          </a>
          <button
            type="button"
            onClick={() => {
              downloadIcs(event, `${event.id}.ics`, calendarName);
              setOpen(false);
            }}
            className={choice}
          >
            {t('calOther')}
          </button>
        </span>
      )}
    </>
  );
}
