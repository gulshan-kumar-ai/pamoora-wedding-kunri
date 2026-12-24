/**
 * ─────────────────────────────────────────────────────────────
 *  WEDDING DETAILS — edit this file to personalise the invite.
 *  Lines marked TODO still hold placeholder or estimated details.
 * ─────────────────────────────────────────────────────────────
 */
export const wedding = {
  invocation: 'Om Shri Ganeshaya Namah', // opening doors and hero line; set to '' to hide

  subtitle: 'A Double Royal Union',
  // The line under it on the opening doors; set to '' to hide
  tagline: 'Twin Brothers. Two Love Stories. One Grand Celebration.',
  // Under "Wedding Invitation" on the band of the closed card (when the link names no guest); '' to hide
  gateFamily: 'Pamoora Pariwar',

  location: 'Kunri, Sindh, Pakistan',
  // Under the couples on the hero and the invitation card: where the celebrations begin, then one line
  // per wedding, "Grouve & Payal — 19 January 2027 · Mithi". Those two lines are made from `couples`
  // and the two baraats (the events with a `route`, in the couples' order): the baraat's date and the
  // town it goes to. The page description, link preview and share message use the same lines.
  startLine: 'Celebrations begin on 17 January · Kunri, Sindh',

  // Auspicious emblem shown above the hero title
  emblem: {
    om: true,
    swastika: true, // the Hindu sathiya, drawn upright with four dots
  },

  music: {
    // A sitar & tabla raga, edited for the invitation (soft level, fades for a seamless loop):
    // audio/ambient.mp3 (and public/audio/ambient.mp3). Its licence (CC BY-SA 3.0) asks for the
    // credit below, which the footer shows. To use another track, replace both files and update
    // the credit. If the file is missing, a soft synthesized tanpura drone plays instead.
    src: 'audio/ambient.mp3', // relative, so it also works when the page is opened from disk
    volume: 0.8, // computers and Android; iPhones play the file at its own (soft) level
    credit: {
      title: 'Raga Kaushi Kanra',
      artist: 'Ranjit Makkuni (sitar) & Akram Khan (tabla)',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
      source: 'https://commons.wikimedia.org/wiki/File:RanjitMakkuniRagaKaushiKanra.ogg',
    },
  },

  /* ── Elders' blessings (Blessings section, before Meet the Couples) ───── */

  // The two late grandfathers whose blessings open the Meet-the-Couples chapter.
  // Shown in English letters in every language; both must be filled in to show the section.
  elders: {
    // TODO: [PATERNAL GRANDFATHER'S NAME — father's father, as it should be printed]
    paternal: 'Prem Chand',
    maternal: 'Jeevraj Mal',
  },

  /* ── Formal invitation ───────────────────────────────────── */

  // The grooms' parents: the hosts of the invitation
  family: {
    // Father's name as printed on the card (matches guide.hospitality.coordinators[0].name).
    // Urdu and Sindhi show it as written here, in English letters (names are never transliterated).
    hosts: 'Mr. & Mrs. Prem U. Pamoora',
    // Optional line above the hosts; set to '' to hide
    blessings: '',
  },

  invitation: {
    mantra: 'Om Shri Ganeshaya Namah',
    request: 'With the blessings of ancestors and grace of the Almighty, we cordially invite you to join us for the wedding ceremony of our beloved sons.',
    closing: 'Your presence will make the celebrations complete.',
    quote: 'Saj-dhaj kar aana, khushiyaan sang laana, mere judwa bhaiyon ki shaadi mein zaroor-zaroor aana.',
    quoteBy: 'Chohiet Pamoora',
    // Optional sign-off line at the bottom of the card; '' to hide
    compliments: 'With warm regards, the Pamoora & Ratnani Pariwar',
  },

  venue: {
    name: 'Alfateh Marriage Hall',
    address: 'Kunri, Sindh, Pakistan',
  },

  /* ── Meet the couples ────────────────────────────────────── */

  twinStory:
    'Born together and raised together in Kunri, they have shared everything: a cradle, a classroom and countless dreams. One became a doctor, the other an engineer. Now, in the same auspicious month, each begins a new life beside the person who completes him.',

  /* ── Our native village (its own page, after the couples) ── */

  village: {
    eyebrow: 'Our native village',
    title: 'Om Chowk',
    place: 'Chelhar',
    region: 'Sindh',
    alt: 'Om Chowk in Chelhar: two large red Om symbols under white arches, ringed by a gold-tipped railing',
  },

  // Couple order matters: [0] is Groom 1 / Bride 1, [1] is Groom 2 / Bride 2.
  //   groom / bride            short first names (toggle, footer, link preview)
  //   groomName / brideName    full names shown on the hero and the card
  //   groomTitle / brideTitle  honorifics shown before the full name
  couples: [
    {
      groom: 'Grouve',
      groomName: 'Grouve Kumar',
      // Displayed once in the formal invitation where the complete name is appropriate
      groomFormalName: 'Grouve Kumar (Gaurav)',
      groomTitle: 'Dr.',
      bride: 'Payal',
      brideName: 'Payal Kumari',
      brideTitle: 'Dr.',
      groomPrefix: '', // optional word before the title, e.g. 'Chi.' (Chiranjeevi)
      bridePrefix: '',
      brideParents: 'Seth Kelash Harani',
      brideHometown: '',
      // Portraits: put files in public/photos/ and set e.g. 'photos/grouve.jpg'
      // (no leading slash, so it also works from the GitHub Pages sub-folder)
      groomPhoto: null,
      bridePhoto: null,
      tagline: 'The doctor of the twins',
      // TODO: replace with their own story
      story:
        'Two doctors, one shared calling to care for others. Dr. Grouve and Dr. Payal bring together healing hands and kind hearts, and both families feel blessed to see them begin this journey together.',
      gallery: [
        { src: null, caption: 'Where it began' },
        { src: null, caption: 'Roka ceremony' },
        { src: null, caption: 'Festivals together' },
        { src: null, caption: 'Engagement' },
        { src: null, caption: 'Pre-wedding shoot' },
      ],
    },
    {
      groom: 'Gulshan',
      groomName: 'Gulshan Kumar',
      groomTitle: 'Engr.',
      bride: 'Prena',
      brideName: 'Prena Kumari',
      brideTitle: 'Dr.',
      groomPrefix: '',
      bridePrefix: '',
      brideParents: 'Seth Tarachand Dedha',
      brideHometown: '',
      groomPhoto: null,
      bridePhoto: null,
      tagline: 'The engineer of the twins',
      // TODO: replace with their own story
      story:
        'An engineer who builds and a doctor who heals. Engr. Gulshan and Dr. Prena make a partnership built on strong foundations and gentle care, and their families cannot wait to celebrate them.',
      gallery: [
        { src: null, caption: 'Where it began' },
        { src: null, caption: 'Roka ceremony' },
        { src: null, caption: 'Festivals together' },
        { src: null, caption: 'Engagement' },
        { src: null, caption: 'Pre-wedding shoot' },
      ],
    },
  ],

  /* ── Celebration timeline ────────────────────────────────── */

  // All times are Pakistan Standard Time (UTC+05:00, no daylight saving).
  timeZone: 'Asia/Karachi',

  // Set to false to mark the timings "provisional" on the cards (and save calendar
  // entries as tentative) if they are ever uncertain again.
  timingsConfirmed: true,

  // An event whose `end` is null shows only its start. Calendars need an end, so there it takes one hour and
  // its notes say the end time is still to be confirmed (PLACEHOLDER_MINUTES in components/events/calendar.js).
  // Each event: start / end as '2027-01-19T10:00:00+05:00'. While a time is not known yet, set
  // start and end to null and give the day as `date`: the card then says "Time to be announced"
  // and calendars get an all-day entry for that day.
  //   route    a procession: the card shows "Departs <from>" (start) and "Arrives <to>" (end); either
  //            can be given on its own, and while only the departure is known the calendar entry
  //            starts then, with the arrival "to be announced" in its notes
  //   phere    the time shown is the shubh muhurat of the phere
  //   featured the main event for all guests: shown large above the days
  //   hostedBy shown on the card as "Hosted by"

  events: [
    // ── Sunday 17 January · Kunri ──
    {
      id: 'lagan-sohan',
      motif: 'marigold',
      title: 'Lagan Sohan',
      short: 'Lagan Sohan',
      start: '2027-01-17T10:00:00+05:00',
      end: null, // TODO: [END TIME], as '2027-01-17THH:MM:00+05:00' (the card shows the start time until then)
      venueId: 'hall',
      dressCode: 'Traditional',
      dressColors: ['sindoor', 'gold'],
      description: 'The auspicious Lagan Sohan marks the formal beginning of the wedding celebrations, with sacred rites and blessings from the family elders.',
    },
    {
      id: 'lunch',
      motif: 'lotus',
      title: 'Lunch',
      short: 'Lunch',
      start: '2027-01-17T13:00:00+05:00',
      end: null,
      venueId: 'hall',
      description: 'A warm afternoon meal together with family and guests after the Lagan.',
    },
    {
      id: 'haldi-carnival',
      motif: 'marigold',
      title: 'Haldi Carnival',
      short: 'Haldi Carnival',
      start: '2027-01-17T15:00:00+05:00',
      end: null,
      venueId: 'hall',
      dressCode: 'Yellow & Marigold',
      dressColors: ['yellow', 'marigold'],
      description: 'Turmeric, blessings and laughter: a carnival of colour as the grooms are showered with haldi by family and friends.',
      image: {
        fallback: 'photos/haldi.png',
        webp: 'photos/haldi.webp',
        width: 931,
        height: 931,
        alt: 'Grouve and Gulshan at their Haldi ceremony',
      },
    },
    {
      id: 'lagan-dinner',
      motif: 'fire',
      title: 'Lagan Dinner',
      short: 'Lagan Dinner',
      start: '2027-01-17T20:00:00+05:00',
      end: null,
      venueId: 'hall',
      description: 'The first day of celebrations closes with a festive dinner for family and guests.',
    },
    // ── Monday 18 January · Kunri ──
    {
      id: 'vinayak-grouve',
      motif: 'lotus',
      title: 'Grouve Vinayak',
      short: 'Grouve Vinayak',
      start: '2027-01-18T09:00:00+05:00',
      end: null,
      venueId: 'residence', // TODO: [CONFIRM VENUE] of Grouve's Vinayak (not given; Gulshan's is at Pamoora House)
      dressCode: 'Traditional',
      dressColors: ['sindoor', 'gold'],
      description: 'The sacred Vinayak Puja for Dr. Grouve Kumar, seeking Lord Ganesha\'s blessings before the baraat.',
    },
    {
      id: 'pre-wedding-party',
      featured: true, // the main event for all guests: a large card above the days, and a gold row on its day
      motif: 'dhol',
      title: 'Pre-Wedding Party',
      short: 'Pre-Wedding Party',
      start: '2027-01-18T12:00:00+05:00',
      end: null,
      venueId: 'hall',
      dressCode: 'Festive',
      dressColors: ['marigold', 'sindoor'],
      description: 'Music, games and good company: a joyful afternoon with family and friends before the weddings.',
    },
    {
      id: 'rasam-ghori',
      motif: 'lotus',
      title: 'Rasam Ghori',
      short: 'Rasam Ghori',
      start: '2027-01-18T17:00:00+05:00',
      end: null,
      venueId: 'residence',
      dressCode: 'Royal Traditional',
      dressColors: ['sindoor', 'gold'],
      description: 'The grooms mount the decorated mare to the sound of the dhol, as the family prepares for the royal baraat.',
      image: {
        fallback: 'photos/ghori.png',
        webp: 'photos/ghori.webp',
        width: 335,
        height: 371,
        alt: 'Grouve and Gulshan on decorated horses for the Rasam Ghori',
      },
    },
    {
      id: 'mehndi-dinner',
      motif: 'fire',
      title: 'Mehndi Dinner',
      short: 'Mehndi Dinner',
      start: '2027-01-18T20:00:00+05:00',
      end: null,
      venueId: 'hall',
      description: 'Dinner with family and guests, ahead of the Mehndi & Sangeet Night.',
    },
    {
      id: 'mehndi-sangeet',
      motif: 'dhol',
      title: 'Mehndi & Sangeet Night',
      short: 'Mehndi & Sangeet',
      start: '2027-01-18T22:00:00+05:00',
      end: null,
      venueId: 'hall',
      dressCode: 'Vibrant Festive',
      dressColors: ['green', 'pink'],
      description: 'Henna, dholki, songs and dance: a night of mehndi and sangeet with Sindhi folk music into the early hours.',
    },
    // ── Tuesday 19 January · Kunri → Mithi ──
    {
      id: 'baraat-breakfast',
      motif: 'lotus',
      title: 'Baraat Breakfast',
      short: 'Baraat Breakfast',
      start: '2027-01-19T09:00:00+05:00',
      end: null,
      venueId: 'residence',
      description: 'Breakfast at Pamoora House for the family and the baraatis before the baraat sets out.',
    },
    {
      // The baraats (route) also give the date and town of each wedding, in the couples' order:
      // "Grouve & Payal — 19 January 2027 · Mithi" (see config/weddingDays.js)
      id: 'baraat-grouve',
      motif: 'fire',
      title: 'Baraat Departure — Dr. Grouve Kumar',
      short: 'Grouve Baraat',
      start: '2027-01-19T11:00:00+05:00', // departs Pamoora House, Kunri
      end: null, // TODO: [ARRIVAL TIME] in Mithi, as '2027-01-19THH:MM:00+05:00'
      venueId: 'residence',
      route: { from: 'Kunri', to: 'Mithi' },
      dressCode: 'Royal Traditional',
      dressColors: ['sindoor', 'gold'],
      description: 'Dr. Grouve Kumar\'s royal baraat sets out from Pamoora House, Kunri for Mithi, carrying the family\'s joy and blessings to the bride\'s home.',
    },
    // ── Saturday 30 and Sunday 31 January · Kunri → Karachi ──
    {
      id: 'vinayak-gulshan',
      motif: 'lotus',
      title: 'Gulshan Vinayak',
      short: 'Gulshan Vinayak',
      start: '2027-01-30T11:00:00+05:00',
      end: null,
      venueId: 'residence',
      dressCode: 'Traditional',
      dressColors: ['sindoor', 'gold'],
      description: 'The sacred Vinayak Puja for Engr. Gulshan Kumar, seeking Lord Ganesha\'s blessings before the baraat to Karachi.',
    },
    {
      id: 'baraat-gulshan',
      motif: 'fire',
      title: 'Baraat Departure — Engr. Gulshan Kumar',
      short: 'Gulshan Baraat',
      start: '2027-01-31T11:00:00+05:00', // departs Pamoora House, Kunri
      end: null, // TODO: [ARRIVAL TIME] in Karachi, as '2027-01-31THH:MM:00+05:00'
      venueId: 'residence',
      route: { from: 'Kunri', to: 'Karachi' },
      dressCode: 'Royal Traditional',
      dressColors: ['sindoor', 'gold'],
      description: 'Engr. Gulshan Kumar\'s royal baraat sets out from Pamoora House, Kunri for Karachi, carrying the family\'s love and blessings to the bride\'s family.',
    },
  ],

  /* ── Venues & maps ───────────────────────────────────────── */

  // `mapQuery` is what Google Maps shows on the map and gives directions to: best a Plus Code
  // ('5HF8+WMG, Kunri, Pakistan') or coordinates ('25.1780,69.5660', right-click the spot in
  // Google Maps to copy them). `mapUrl` (optional): a Google Maps pin link (https://maps.app.goo.gl/…);
  // when set, Get Directions opens it. A venue with neither shows "Directions to be announced".
  // `town` is shown after the venue's name on the event cards; `name: null` shows "Venue to be announced".
  venues: [
    {
      id: 'residence',
      tab: 'Pamoora House · Baraat',
      name: 'Pamoora House',
      town: 'Kunri',
      address: 'Kunri, District Umerkot, Sindh',
      mapQuery: '5HF8+WMG, Kunri, Pakistan',
      landmarks: [
        'The family residence of the Pamoora Pariwar in Kunri',
        'Message the family when you reach Kunri and we will guide you to the door',
      ],
      hosts: 'Vinayak Puja, Rasam Ghori, Baraat Breakfast and the Baraat departures',
    },
    {
      id: 'hall',
      tab: 'Alfateh Marriage Hall · Celebrations',
      name: 'Alfateh Marriage Hall',
      town: 'Kunri',
      address: 'Kunri, District Umerkot, Sindh',
      // Google's own listing (Eidgah Road, Kunri), spelt as Google spells it and with its Plus Code:
      // searching for "Alfateh Marriage Hall, Kunri, Sindh" pointed to a desert in Punjab
      mapQuery: 'Al Fateh Marriage Hall, 5HP8+23X, Kunri, Pakistan',
      landmarks: [
        'Venue for the Lagan Sohan, Haldi Carnival, Pre-Wedding Party and Mehndi & Sangeet Night',
        'Volunteers will guide cars to the parking area from 7:00 PM',
      ],
      hosts: 'Lagan Sohan, Haldi Carnival, Pre-Wedding Party, Mehndi & Sangeet and the dinners',
    },
    {
      id: 'vivah-mithi',
      tab: 'Mithi · Vivah', // TODO: '[Mithi venue name] · Vivah' once the venue is known
      name: null, // TODO: [VENUE NAME] in Mithi
      town: 'Mithi',
      address: 'Mithi',
      mapQuery: null, // TODO: [GOOGLE MAPS PIN LINK or PLUS CODE] (a pin link goes in mapUrl)
    },
    {
      id: 'vivah-karachi',
      tab: 'Karachi · Vivah', // TODO: '[Karachi venue name] · Vivah' once the venue is known
      name: null, // TODO: [VENUE NAME] in Karachi
      town: 'Karachi',
      address: 'Karachi',
      mapQuery: null, // TODO: [GOOGLE MAPS PIN LINK or PLUS CODE] (a pin link goes in mapUrl)
    },
  ],

  /* ── RSVP ────────────────────────────────────────────────── */

  rsvp: {
    deadline: 'Kindly respond by 10 January 2027',
    // Where replies go (see README, "RSVP delivery"):
    //   endpoint  the Google Apps Script web-app URL from rsvp/google-apps-script.gs;
    //             every reply is then written to your Google Sheet.
    //   whatsapp  a family WhatsApp number, international format without '+'
    //             (e.g. '923001234567'). Replies open in WhatsApp addressed to it.
    //   contacts  who the guest can send the reply to: one WhatsApp button per person, with
    //             their name. Takes the place of `whatsapp` in the reply form.
    // With none of them set, the reply opens in WhatsApp and the guest picks who to send
    // it to (usually whoever sent them the invitation), so it still reaches you.
    endpoint: null, // TODO: paste the Apps Script web-app URL here
    whatsapp: '923003300546', // the father's number, as in guide.hospitality.coordinators (+92 300 3300546)
    contacts: [
      { name: 'Dr. Gaurav', whatsapp: '923353300543' },
      { name: 'Engr. Gulshan', whatsapp: '393474216258' },
    ],
    // With an endpoint, also count how often the invitation is opened (Summary and Visits tabs)
    countVisits: true,
    maxGuests: 10,
    // "Which celebrations?": simple choices for Kunri, Mithi Baraat, Karachi Baraat.
    weddings: [
      { id: 'kunri', labelKey: 'rsvpKunri', from: '2027-01-17', to: '2027-01-18' },
      { id: 'mithi', couple: 0, labelKey: 'rsvpMithi', from: '2027-01-19', to: '2027-01-19' },
      { id: 'karachi', couple: 1, labelKey: 'rsvpKarachi', from: '2027-01-30', to: '2027-01-31' },
    ],
    // Travel questions for guests coming from outside Kunri
    arrivalDates: ['2027-01-16', '2027-01-17', '2027-01-18', '2027-01-19'],
  },

  /* ── Guest guide ─────────────────────────────────────────── */

  // "Guest Assistance" shows who to contact (`hospitality`). A `travel: { title, points }` block,
  // here and in wedding.i18n.js, would add a travel column beside it.
  guide: {
    attire: {
      title: 'Dress Code & Weather',
      points: [
        'January in Sindh brings sunny days and chilly nights that can drop below 10 °C.',
        'Bring a warm shawl or jacket for the evening ceremonies.',
        'Haldi: yellow & marigold. Sangeet: vibrant festive. Wedding: traditional formal.',
        'Comfortable footwear helps: the baraat dances its way through the streets.',
      ],
    },
    hospitality: {
      title: 'Blessings & Hospitality',
      intro: 'For travel, stays or anything you need, please get in touch:',
      // Use full international numbers (+92 …), so the Call and WhatsApp buttons work from abroad too.
      // To add another contact, add a line here and its translated role in wedding.i18n.js (same position).
      coordinators: [
        { name: 'Prem U. Pamoora', role: 'Father · travel, stays and any help', phone: '+92 300 3300546', photo: { webp: 'photos/prem-pamoora.webp', fallback: 'photos/prem-pamoora.jpg' } },
      ],
    },
  },

  /* ── Grand finale ────────────────────────────────────────── */

  finale: {
    eyebrow: 'The auspicious hour approaches',
    title: 'Celebrations Begin In', // above the countdown, with the date under it
    subtitle: '17 January 2027 · Kunri',
    // The moment the countdown runs to (with time zone offset): the start of Lagan Sohan, the
    // first confirmed celebration. Subsequent milestones transition cleanly by date.
    countdownTo: '2027-01-17T10:00:00+05:00',
    milestones: [
      { id: 'mithi', couple: 0, date: '2027-01-19', town: 'Mithi' },
      { id: 'karachi', couple: 1, date: '2027-01-31', town: 'Karachi' },
    ],
    arrivedMessage: 'The celebrations have begun. Welcome to Kunri!',
    regards: 'With love and gratitude,',
    family: 'Pamoora & Ratnani Pariwar',
  },

  footer: {
    hashtag: '#JudwaaKiShaadi',
  },

  /* ── Website address & link previews (WhatsApp / social) ─── */
  // Where the invitation is published (no trailing slash). WhatsApp needs it to show
  // the preview picture, and the Share button uses it when the card is opened from a
  // file on your computer. Title and description (linkPreview, below) are
  // written into the page at build time (vite.config.js). A VITE_SITE_URL environment variable overrides it.
  siteUrl: 'https://gulshan-kumar-ai.github.io/pamoora-wedding-kunri',
  // What WhatsApp, Facebook and others show under the link. The picture is public/pamoora-wedding-preview.jpg
  // (1200 × 630, under 250 KB). They keep a copy of it for weeks: to change it, save the new one under a new
  // name and write that name here. (share-card.jpg, its earlier name, stays for links already sent.)
  linkPreview: {
    title: 'Wedding Invitation | Dr. Gaurav & Engr. Gulshan',
    description: 'Pre-Wedding Party · 18 January 2027 · 12:00 PM · Kunri, Sindh',
    image: 'pamoora-wedding-preview.jpg',
    imageAlt: 'Wedding invitation of the twin brothers Dr. Gaurav and Engr. Gulshan: Pre-Wedding Party, Monday, 18 January 2027, 12:00 PM, Kunri, Sindh',
  },
};
