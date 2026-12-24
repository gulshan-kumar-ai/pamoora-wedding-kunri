import { formatTimeRange, hasConfirmedEnd } from './calendar';

export const muhuratText = (event, timeZone, language) =>
  event.muhurat && (typeof event.muhurat === 'string' ? event.muhurat : formatTimeRange(event.muhurat.start, event.muhurat.end, timeZone, language));

/** A celebration as the calendars take it (Google link and .ics file), in the guest's language. */
export function toCalendarEvent(event, venue, { t, language, timeZone, confirmed }) {
  const muhurat = muhuratText(event, timeZone, language);
  return {
    id: event.id,
    title: event.title,
    ...(event.start ? { start: event.start, end: event.end } : { date: event.date }),
    location: venue ? `${venue.name ?? t('venueTba')}${t('comma')}${venue.address}` : '',
    tentative: !confirmed || !event.start,
    details: [
      event.description,
      event.hostedBy && t('calHosted', { v: event.hostedBy }),
      event.dressCode && t('calDress', { v: event.dressCode }),
      muhurat && t('calMuhurat', { v: muhurat }),
      event.start && !event.end && event.route && `${t('arrives', { place: event.route.to })}: ${t('timeTba')}`,
      event.start && !hasConfirmedEnd(event) && t('calEndTba'),
      !event.start && t('calTimeTba'),
      event.start && !confirmed && t('calProvisional'),
    ]
      .filter(Boolean)
      .join('\n'),
  };
}
