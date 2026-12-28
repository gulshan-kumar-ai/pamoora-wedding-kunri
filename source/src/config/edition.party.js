/**
 * THE PRE-WEDDING PARTY CARD, published at /party/ (npm run release:party).
 *
 * A copy of the main card for friends and guests who are invited only to the Pre-Wedding Party: no
 * other celebration, date, baraat or town is shown. It is worked out from the main card's details when
 * it is built, so the other dates are not in its files either (see partyModule at the end). Names, the
 * party's own time, venue and description, phone numbers and the RSVP date all follow the main card.
 *
 * Used only by vite.config.js.
 */
import { wedding as main } from './wedding.js';
import { weddingTranslations as mainTranslations } from './wedding.i18n.js';
import { strings as mainStrings } from '../strings.js';

const PARTY = 'pre-wedding-party';
const HALL = 'hall';

/* ── Wording, by language ──────────────────────────────────── */

const text = {
  en: {
    startLine: 'Pre-Wedding Party · Monday, 18 January 2027 · 12:00 PM · Alfateh Marriage Hall, Kunri',
    request: 'With ancestral blessings & the Almighty’s grace, we cordially invite you to the Pre-Wedding Party of our sons.',
    occasion: { title: 'Pre-Wedding Party', day: 'Monday, 18 January 2027 · 12:00 PM', place: 'Alfateh Marriage Hall, Kunri' },
    landmark: 'Venue of the Pre-Wedding Party',
    finale: {
      eyebrow: 'We look forward to welcoming you',
      title: 'The Pre-Wedding Party Begins In',
      subtitle: '18 January 2027 · 12:00 PM · Kunri',
      party: 'Pre-Wedding Party',
      town: 'Kunri',
    },
    strings: {
      gateDialog: 'Pre-Wedding Invitation', invitationAria: 'Pre-Wedding Party invitation',
      quickDetailsTitle: 'Pre-Wedding Party Details',
      quickDates: 'Date', datesRangeFull: 'Monday, 18 January 2027', quickCities: 'Place', quickVenues: 'Venue & Directions',
      navEvents: 'Party',
      celebrationsEyebrow: 'The celebration', celebrationsTitle: 'You Are Warmly Invited',
      mainEvent: 'A Joyful Celebration', forAllGuests: 'Your presence is warmly requested', nextUp: 'Coming soon',
      venuesTitle: 'Venue & Directions', venuesIntro: 'The address of the party and the way there.',
      rsvpParty: 'Pre-Wedding Party (18 January)', sumWeddings: 'Celebration',
      countdownBegun: 'The celebration has begun',
    },
  },
  ur: {
    startLine: 'پری ویڈنگ پارٹی · پیر، 18 جنوری 2027 · دوپہر 12 بجے · الفتح میرج ہال، کنری',
    request: 'اجداد کی دعاؤں اور رب کے فضل سے، ہم آپ کو اپنے عزیز بیٹوں کی پری ویڈنگ پارٹی کی دلی دعوت دیتے ہیں۔',
    occasion: { title: 'پری ویڈنگ پارٹی', day: 'پیر، 18 جنوری 2027 · دوپہر 12 بجے', place: 'الفتح میرج ہال، کنری' },
    landmark: 'پری ویڈنگ پارٹی کا مقام',
    finale: {
      eyebrow: 'ہمیں آپ کی آمد کا انتظار ہے',
      title: 'پری ویڈنگ پارٹی شروع ہونے میں باقی',
      subtitle: '18 جنوری 2027 · دوپہر 12 بجے · کنری',
      party: 'پری ویڈنگ پارٹی',
      town: 'کنری',
    },
    strings: {
      gateDialog: 'پری ویڈنگ پارٹی کا دعوت نامہ', invitationAria: 'پری ویڈنگ پارٹی کا دعوت نامہ',
      quickDetailsTitle: 'پری ویڈنگ پارٹی کی تفصیلات',
      quickDates: 'تاریخ', datesRangeFull: 'پیر، 18 جنوری 2027', quickCities: 'جگہ', quickVenues: 'مقام اور راستہ',
      navEvents: 'پارٹی',
      celebrationsEyebrow: 'جشن', celebrationsTitle: 'آپ کو دلی دعوت ہے',
      mainEvent: 'خوشیوں بھری تقریب', forAllGuests: 'آپ کی تشریف آوری کے منتظر ہیں', nextUp: 'جلد آ رہی ہے',
      venuesTitle: 'مقام اور راستہ', venuesIntro: 'پارٹی کا پتہ اور وہاں پہنچنے کا راستہ۔',
      rsvpParty: 'پری ویڈنگ پارٹی (18 جنوری)', sumWeddings: 'تقریب',
      countdownBegun: 'تقریب کا آغاز ہو چکا ہے',
    },
  },
  sd: {
    startLine: 'پري ويڊنگ پارٽي · سومر، 18 جنوري 2027 · منجهند 12 وڳي · الفتح ميرج هال، ڪنري',
    request: 'وڏڙن جي دعائن ۽ رب جي فضل سان، اسين توهان کي پنهنجن پيارن پٽن جي پري ويڊنگ پارٽيءَ جي دلي دعوت ڏيون ٿا.',
    occasion: { title: 'پري ويڊنگ پارٽي', day: 'سومر، 18 جنوري 2027 · منجهند 12 وڳي', place: 'الفتح ميرج هال، ڪنري' },
    landmark: 'پري ويڊنگ پارٽيءَ جو هنڌ',
    finale: {
      eyebrow: 'اسان کي توهان جي اچڻ جو انتظار آهي',
      title: 'پري ويڊنگ پارٽي شروع ٿيڻ ۾ باقي',
      subtitle: '18 جنوري 2027 · منجهند 12 وڳي · ڪنري',
      party: 'پري ويڊنگ پارٽي',
      town: 'ڪنري',
    },
    strings: {
      gateDialog: 'پري ويڊنگ پارٽيءَ جو دعوت نامو', invitationAria: 'پري ويڊنگ پارٽيءَ جو دعوت نامو',
      quickDetailsTitle: 'پري ويڊنگ پارٽيءَ جو تفصيل',
      quickDates: 'تاريخ', datesRangeFull: 'سومر، 18 جنوري 2027', quickCities: 'جڳهه', quickVenues: 'هنڌ ۽ رستو',
      navEvents: 'پارٽي',
      celebrationsEyebrow: 'جشن', celebrationsTitle: 'توهان کي دلي دعوت آهي',
      mainEvent: 'خوشين ڀري تقريب', forAllGuests: 'توهان جي اچڻ جا منتظر آهيون', nextUp: 'جلد اچي رهي آهي',
      venuesTitle: 'هنڌ ۽ رستو', venuesIntro: 'پارٽيءَ جو پتو ۽ اتي پهچڻ جو رستو.',
      rsvpParty: 'پري ويڊنگ پارٽي (18 جنوري)', sumWeddings: 'تقريب',
      countdownBegun: 'تقريب شروع ٿي چڪي آهي',
    },
  },
};

/** Texts about the other celebrations, which this card does not carry at all. */
const LEFT_OUT = /^(heroBegin|datesJan|dateJan|cityMithi$|cityKarachi$|travelling$|baraatRoutes|rsvpKunri$|rsvpMithi$|rsvpKarachi$|saatVachan|vachan\d)/;

/* ── The details, with only the party left in ──────────────── */

const party = main.events.find((e) => e.id === PARTY);
if (!party?.start) throw new Error('party card: the Pre-Wedding Party or its time is missing in wedding.js');
if (party.start !== '2027-01-18T12:00:00+05:00') throw new Error('party card: the party has moved, so update the dates written in edition.party.js');
const day = party.start.slice(0, 10);

/** The parts that are worded the same way in every language's details. */
const shared = (from, w) => ({
  startLine: w.startLine,
  events: from.events.filter((e) => e.id === PARTY),
  venues: from.venues.filter((v) => v.id === HALL).map((v) => ({ ...v, tab: v.name, landmarks: [w.landmark], hosts: w.occasion.title })),
  // The quote asks guests to come to the wedding itself, so it is left to the main card
  invitation: { ...from.invitation, request: w.request, quote: '', occasion: w.occasion },
  guide: { hospitality: from.guide.hospitality },
});

export const partyWedding = {
  ...main,
  ...shared(main, text.en),
  rsvp: {
    ...main.rsvp,
    storageKey: 'pamoora-party-rsvp', // a reply on the main card is a different reply
    weddings: [{ id: 'party', labelKey: 'rsvpParty', sheet: 'Pre-Wedding Party', from: day, to: day }],
    arrivalDates: [],
  },
  finale: {
    ...main.finale,
    eyebrow: text.en.finale.eyebrow,
    title: text.en.finale.title,
    subtitle: text.en.finale.subtitle,
    countdownTo: party.start,
    milestones: [{ id: 'party', date: day, title: text.en.finale.party, town: text.en.finale.town }],
    arrivedMessage: '',
  },
  siteUrl: `${main.siteUrl}/party`,
  linkPreview: {
    ...main.linkPreview,
    title: 'Pre-Wedding Party Invitation | Dr. Gaurav & Engr. Gulshan',
    description: 'Monday, 18 January 2027 · 12:00 PM · Alfateh Marriage Hall, Kunri, Sindh',
  },
};

const partyTranslations = Object.fromEntries(
  Object.entries(mainTranslations).map(([lang, from]) => {
    const w = text[lang];
    const { title, eyebrow, subtitle, party: name, town } = w.finale;
    return [
      lang,
      {
        ...from,
        ...shared(from, w),
        finale: { ...from.finale, eyebrow, title, subtitle, arrivedMessage: '', milestones: [{ id: 'party', title: name, town }] },
      },
    ];
  }),
);

const partyStrings = Object.fromEntries(
  Object.entries(mainStrings).map(([lang, all]) => [
    lang,
    { ...Object.fromEntries(Object.entries(all).filter(([key]) => !LEFT_OUT.test(key))), ...text[lang].strings },
  ]),
);

const REPLACED = {
  'config/wedding.js': ['wedding', partyWedding],
  'config/wedding.i18n.js': ['weddingTranslations', partyTranslations],
  'strings.js': ['strings', partyStrings],
};

/** For the build: the source of one of the three files above with the party's details in place of its own, else null. */
export function partyModule(id, code) {
  const file = id.replace(/\\/g, '/').split('?')[0].split('/src/').pop();
  const found = REPLACED[file];
  if (!found) return null;
  const [name, value] = found;
  const whole = new RegExp(`export const ${name} = \\{[\\s\\S]*?\\n\\};`);
  if (!whole.test(code)) throw new Error(`party card: "${name}" not found in ${file}`);
  return code.replace(whole, () => `export const ${name} = ${JSON.stringify(value)};`);
}
