/**
 * ─────────────────────────────────────────────────────────────
 *  URDU AND SINDHI WORDING for the details in wedding.js.
 *
 *  Each language only lists the text that changes; everything
 *  else (names, dates, times, map pins, photos) comes from
 *  wedding.js. Lists of events and venues are
 *  matched by `id`; other lists (stories' galleries, guide
 *  points, coordinators) by position.
 *
 *  Personal names are kept in English letters on purpose, so
 *  nobody's name is misspelt. Have a native reader check this
 *  wording before the invitation goes out.
 * ─────────────────────────────────────────────────────────────
 */
export const weddingTranslations = {
  ur: {
    subtitle: 'دوہرا شاہی ملن',
    tagline: 'جڑواں بھائی۔ محبت کی دو کہانیاں۔ ایک شاندار جشن۔',
    gateFamily: 'Pamoora پریوار',
    location: 'کنری، سندھ، پاکستان',
    startLine: 'تقریبات کا آغاز 17 جنوری سے · کنری، سندھ',
    invitation: {
      request: 'اجداد کی دعاؤں اور رب کے فضل سے، ہم آپ کو اپنے عزیز بیٹوں کی شادیوں کی دلی دعوت دیتے ہیں۔',
      closing: 'آپ کی شرکت ہمارے لیے سب سے بڑا آشیرواد ہو گی۔',
      quote: 'سج دھج کر آنا، خوشیاں سنگ لانا، میرے جڑواں بھائیوں کی شادی میں ضرور ضرور آنا۔',
      complimentsPrefix: 'دلی احترام اور محبت کے ساتھ،',
      complimentsFamily: 'Pamoora & Ratnani پریوار',
      compliments: 'بہترین سلام اور نیک تمناؤں کے ساتھ، Pamoora اور Ratnani پریوار',
    },
    venue: {
      address: 'کنری، ضلع عمرکوٹ، سندھ، پاکستان',
    },
    village: {
      eyebrow: 'ہمارا آبائی گاؤں',
      alt: 'Chelhar کا اوم چوک: سفید محرابوں کے نیچے سرخ رنگ کے دو بڑے اوم، سنہری نوکوں والے جنگلے کے گھیرے میں',
    },
    twinStory:
      'کنری میں ایک ساتھ پلے بڑھے، جڑواں بھائیوں نے بچپن اور بے شمار خواب آپس میں بانٹے۔ ایک ڈاکٹر بنا، دوسرا انجینئر۔ اب دونوں زندگی کا ایک خوبصورت نیا باب شروع کر رہے ہیں۔',
    couples: [
      {
        tagline: 'جڑواں بھائیوں میں ڈاکٹر',
        story:
          'دو ڈاکٹر، ہمدردی کے جذبے سے جُڑے، محبت اور ساتھ کی ایک نئی زندگی کا آغاز کر رہے ہیں۔',
        gallery: [
          { caption: 'جہاں سے آغاز ہوا' },
          { caption: 'روکا کی رسم' },
          { caption: 'ساتھ منائے تہوار' },
          { caption: 'منگنی' },
          { caption: 'شادی سے پہلے کی تصاویر' },
        ],
      },
      {
        tagline: 'جڑواں بھائیوں میں انجینئر',
        story:
          'ایک انجینئر اور ایک ڈاکٹر، محبت اور احساس کے ساتھ ایک خوبصورت مستقبل تعمیر کر رہے ہیں۔',
        gallery: [
          { caption: 'جہاں سے آغاز ہوا' },
          { caption: 'روکا کی رسم' },
          { caption: 'ساتھ منائے تہوار' },
          { caption: 'منگنی' },
          { caption: 'شادی سے پہلے کی تصاویر' },
        ],
      },
    ],
    events: [
      { id: 'lagan-sohan', title: 'لگن سوہن', short: 'لگن سوہن', dressCode: 'روایتی',
        description: 'لگن سوہن کی مبارک رسم شادی کی تقریبات کا باقاعدہ آغاز ہے، جس میں بزرگوں کی دعائیں اور مقدس رسومات ادا کی جاتی ہیں۔' },
      { id: 'lunch', title: 'لگن دعوت', short: 'لگن دعوت',
        description: 'لگن سوہن کے بعد خاندان اور مہمانوں کے ساتھ دوپہر کی پُرتپاک دعوت۔' },
      { id: 'haldi-carnival', title: 'ہلدی', short: 'ہلدی', dressCode: 'پیلا اور نارنجی',
        description: 'ہلدی، آشیرواد اور ہنسی — رنگوں کا میلہ، جس میں دونوں دولہوں پر خاندان اور دوستوں کی طرف سے ہلدی کی برسات ہو گی۔' },
      { id: 'mehndi-sangeet', title: 'مہندی', short: 'مہندی', dressCode: 'شوخ اور رنگین',
        description: 'مہندی، ڈھولکی اور گیت — خاندان اور دوستوں کے ساتھ مہندی کی رنگین رات۔' },
      { id: 'vinayak-grouve', title: 'Gaurav بِنایک', short: 'Gaurav بِنایک', dressCode: 'روایتی',
        description: 'ڈاکٹر Grouve Kumar (Gaurav) کا مقدس بِنایک (وِنایک پوجا) — بارات سے پہلے بھگوان گنیش سے آشیرواد۔' },
      { id: 'pre-wedding-party', title: 'پری ویڈنگ پارٹی', short: 'پری ویڈنگ پارٹی', dressCode: 'تہواری',
        description: 'موسیقی، کھیلوں اور خوشگوار صحبت سے سجی ایک پُرمسرت دعوت: شادیوں سے پہلے خاندان اور دوستوں کے ساتھ خوشیوں بھری دوپہر۔' },
      { id: 'rasam-ghori', title: 'رسمِ گھوڑی', short: 'رسمِ گھوڑی', dressCode: 'شاہی روایتی',
        description: 'دولہے ڈھول کی تھاپ پر سجی سجائی گھوڑی پر سوار ہوتے ہیں، اور خاندان شاہی بارات کی تیاری کرتا ہے۔' },
      { id: 'mehfil', title: 'محفل', short: 'محفل', dressCode: 'شوخ اور رنگین',
        description: 'گیت، موسیقی اور رقص — سندھی لوک موسیقی کے ساتھ خاندان اور دوستوں کی شام کی محفل۔' },
      { id: 'baraat-grouve', title: 'بارات کی روانگی — ڈاکٹر Grouve Kumar', short: 'Grouve بارات',
        route: { from: 'کنری', to: 'مٹھی' }, dressCode: 'شاہی روایتی',
        description: 'ڈاکٹر Grouve Kumar کی شاہی بارات Pamoora House، کنری سے مٹھی کے لیے روانہ ہو گی، خاندان کی خوشیاں اور دعائیں دلہن کے گھر لے جاتے ہوئے۔' },
      { id: 'vinayak-gulshan', title: 'Gulshan بِنایک', short: 'Gulshan بِنایک', dressCode: 'روایتی',
        description: 'انجینئر Gulshan Kumar کا مقدس بِنایک (وِنایک پوجا) — بارات سے پہلے بھگوان گنیش سے آشیرواد۔' },
      { id: 'baraat-gulshan', title: 'بارات کی روانگی — انجینئر Gulshan Kumar', short: 'Gulshan بارات',
        route: { from: 'کنری', to: 'کراچی' }, dressCode: 'شاہی روایتی',
        description: 'انجینئر Gulshan Kumar کی شاہی بارات Pamoora House، کنری سے کراچی کے لیے روانہ ہو گی، خاندان کی محبت اور دعائیں دلہن کے خاندان تک لے جاتے ہوئے۔' },
    ],
    venues: [
      {
        id: 'residence',
        tab: 'Pamoora House · بارات',
        town: 'کنری',
        address: 'کنری، ضلع عمرکوٹ، سندھ',
        landmarks: [
          'کنری میں Pamoora پریوار کی خاندانی رہائش گاہ',
          'کنری پہنچ کر خاندان کو اطلاع دیں، ہم آپ کو دروازے تک لے آئیں گے',
        ],
        hosts: 'بِنایک، رسمِ گھوڑی اور بارات کی روانگی',
      },
      {
        id: 'hall',
        tab: 'الفتح میرج ہال · تقریبات',
        name: 'الفتح میرج ہال',
        town: 'کنری',
        address: 'کنری، ضلع عمرکوٹ، سندھ',
        landmarks: [
          'لگن سوہن، لگن دعوت، ہلدی، مہندی، پری ویڈنگ پارٹی اور محفل کا مقام',
          'شام 7 بجے سے رضاکار پارکنگ تک گاڑیوں کی رہنمائی کریں گے',
        ],
        hosts: 'لگن سوہن، لگن دعوت، ہلدی، مہندی، پری ویڈنگ پارٹی اور محفل',
      },
      {
        id: 'vivah-mithi',
        tab: 'مٹھی · وِواہ',
        town: 'مٹھی',
        address: 'مٹھی',
      },
      {
        id: 'vivah-karachi',
        tab: 'کراچی · وِواہ',
        town: 'کراچی',
        address: 'کراچی',
      },
    ],
    rsvp: {
      deadline: 'براہ کرم 10 جنوری 2027 تک جواب دیں',
    },
    guide: {
      attire: {
        title: 'لباس اور موسم',
        points: [
          'جنوری میں سندھ کے دن دھوپ والے اور راتیں ٹھنڈی ہوتی ہیں، درجہ حرارت 10 ڈگری سے بھی نیچے جا سکتا ہے۔',
          'شام کی تقریبات کے لیے گرم شال یا جیکٹ ضرور ساتھ رکھیں۔',
          'ہلدی: پیلا اور نارنجی۔ مہندی اور محفل: شوخ اور رنگین۔ شادی: روایتی رسمی۔',
          'آرام دہ جوتے پہنیں: بارات ناچتی گاتی گلیوں سے گزرے گی۔',
        ],
      },
      hospitality: {
        title: 'آشیرواد اور مہمان نوازی',
        intro: 'سفر، قیام یا کسی بھی ضرورت کے لیے رابطہ کریں:',
        coordinators: [{ role: 'والد · سفر، قیام اور ہر طرح کی مدد' }],
      },
    },
    finale: {
      eyebrow: 'شُبھ گھڑی قریب ہے',
      title: 'تقریبات شروع ہونے میں باقی',
      subtitle: '17 جنوری 2027 · کنری',
      milestones: [
        { id: 'mithi', town: 'مٹھی' },
        { id: 'karachi', town: 'کراچی' },
      ],
      arrivedMessage: 'جشن شروع ہو چکا ہے۔ کنری میں خوش آمدید!',
      regards: 'محبت اور شکرگزاری کے ساتھ،',
      family: 'Pamoora & Ratnani پریوار',
    },
  },

  sd: {
    subtitle: 'ٻٽو شاهي ميلاپ',
    tagline: 'جاڙا ڀائر. محبت جون ٻه ڪهاڻيون. هڪ شاندار جشن.',
    gateFamily: 'Pamoora پريوار',
    location: 'ڪنري، سنڌ، پاڪستان',
    startLine: 'تقريبن جي شروعات 17 جنوري کان · ڪنري، سنڌ',
    invitation: {
      request: 'وڏڙن جي دعائن ۽ رب جي فضل سان، اسين توهان کي پنهنجن پيارن پٽن جي شادين جي دلي دعوت ڏيون ٿا.',
      closing: 'توهان جي شرڪت اسان لاءِ سڀ کان وڏو آشيرواد هوندي.',
      quote: 'سج ڌڄ سان اچجو، خوشيون گڏ کڻي اچجو، منهنجي جاڙن ڀائرن جي شاديءَ ۾ ضرور ضرور اچجو.',
      complimentsPrefix: 'دلي احترام ۽ محبت سان،',
      complimentsFamily: 'Pamoora & Ratnani پريوار',
      compliments: 'بهترين سلام ۽ نيڪ تمنائن سان، Pamoora ۽ Ratnani پريوار',
    },
    venue: {
      address: 'ڪنري، ضلعو عمرڪوٽ، سنڌ، پاڪستان',
    },
    village: {
      eyebrow: 'اسان جو اباڻو ڳوٺ',
      alt: 'Chelhar جو اوم چوڪ: اڇين محرابن هيٺ ڳاڙها ٻه وڏا اوم، سونهري چوٽين واري جهنگلي جي گهيري ۾',
    },
    twinStory:
      'ڪنري ۾ گڏ پلي وڏا ٿيا، جاڙن ڀائرن ننڍپڻ ۽ اڻ ڳڻيا خواب گڏ ونڊيا. هڪ ڊاڪٽر بڻيو، ٻيو انجنيئر. هاڻي ٻئي زندگيءَ جو هڪ سهڻو نئون باب شروع ڪري رهيا آهن.',
    couples: [
      {
        tagline: 'جاڙن ڀائرن مان ڊاڪٽر',
        story:
          'ٻه ڊاڪٽر، همدرديءَ سان جُڙيل، محبت ۽ ساٿ جي هڪ نئين زندگيءَ جي شروعات ڪري رهيا آهن.',
        gallery: [
          { caption: 'جتان شروعات ٿي' },
          { caption: 'روڪا جي رسم' },
          { caption: 'گڏ ملهايل ڏڻ' },
          { caption: 'مڱڻو' },
          { caption: 'شاديءَ کان اڳ جون تصويرون' },
        ],
      },
      {
        tagline: 'جاڙن ڀائرن مان انجنيئر',
        story:
          'هڪ انجنيئر ۽ هڪ ڊاڪٽر، محبت ۽ سار سنڀال سان هڪ سهڻي مستقبل جي اڏاوت ڪري رهيا آهن.',
        gallery: [
          { caption: 'جتان شروعات ٿي' },
          { caption: 'روڪا جي رسم' },
          { caption: 'گڏ ملهايل ڏڻ' },
          { caption: 'مڱڻو' },
          { caption: 'شاديءَ کان اڳ جون تصويرون' },
        ],
      },
    ],
    events: [
      { id: 'lagan-sohan', title: 'لڳن سوهن', short: 'لڳن سوهن', dressCode: 'روايتي',
        description: 'لڳن سوهن جي مبارڪ رسم شاديءَ جي تقريبن جو باقاعدو آغاز آهي، جنهن ۾ وڏڙن جون دعائون ۽ مقدس رسمون ادا ڪيون وينديون.' },
      { id: 'lunch', title: 'لڳن دعوت', short: 'لڳن دعوت',
        description: 'لڳن سوهن کان پوءِ خاندان ۽ مهمانن سان گڏ منجهند جي دعوت.' },
      { id: 'haldi-carnival', title: 'هلدي', short: 'هلدي', dressCode: 'پيلو ۽ نارنگي',
        description: 'هلدي، آشيرواد ۽ کل — رنگن جو ميلو، جنهن ۾ ٻنهي گهوٽن تي خاندان ۽ دوستن طرفان هلدي جي برسات ٿيندي.' },
      { id: 'mehndi-sangeet', title: 'مهندي', short: 'مهندي', dressCode: 'شوخ ۽ رنگين',
        description: 'مهندي، ڍولڪي ۽ گيت — خاندان ۽ دوستن سان گڏ مهنديءَ جي رنگين رات.' },
      { id: 'vinayak-grouve', title: 'Gaurav بنايڪ', short: 'Gaurav بنايڪ', dressCode: 'روايتي',
        description: 'ڊاڪٽر Grouve Kumar (Gaurav) جو مقدس بنايڪ (ونايڪ پوجا) — ڄڃ کان اڳ ڀڳوان گڻيش کان آشيرواد.' },
      { id: 'pre-wedding-party', title: 'پري ويڊنگ پارٽي', short: 'پري ويڊنگ پارٽي', dressCode: 'تهواري',
        description: 'موسيقي، راندين ۽ سٺي صحبت سان هڪ خوشين ڀري دعوت: شادين کان اڳ خاندان ۽ دوستن سان گڏ هڪ مسرت ڀري منجهند.' },
      { id: 'rasam-ghori', title: 'گهوڙيءَ جي رسم', short: 'گهوڙيءَ جي رسم', dressCode: 'شاهي روايتي',
        description: 'گهوٽ ڍول جي تاڙ تي سينگاريل گهوڙيءَ تي سوار ٿين ٿا، ۽ خاندان شاهي ڄڃ جي تياري ڪري ٿو.' },
      { id: 'mehfil', title: 'محفل', short: 'محفل', dressCode: 'شوخ ۽ رنگين',
        description: 'گيت، موسيقي ۽ ناچ — سنڌي لوڪ موسيقيءَ سان خاندان ۽ دوستن جي شام جي محفل.' },
      { id: 'baraat-grouve', title: 'ڄڃ جي روانگي — ڊاڪٽر Grouve Kumar', short: 'Grouve ڄڃ',
        route: { from: 'ڪنري', to: 'مٺي' }, dressCode: 'شاهي روايتي',
        description: 'ڊاڪٽر Grouve Kumar جي شاهي ڄڃ Pamoora House، ڪنري کان مٺي لاءِ روانو ٿيندي، خاندان جون خوشيون ۽ دعائون ڪنوار جي گهر کڻي ويندي.' },
      { id: 'vinayak-gulshan', title: 'Gulshan بنايڪ', short: 'Gulshan بنايڪ', dressCode: 'روايتي',
        description: 'انجنيئر Gulshan Kumar جو مقدس بنايڪ (ونايڪ پوجا) — ڄڃ کان اڳ ڀڳوان گڻيش کان آشيرواد.' },
      { id: 'baraat-gulshan', title: 'ڄڃ جي روانگي — انجنيئر Gulshan Kumar', short: 'Gulshan ڄڃ',
        route: { from: 'ڪنري', to: 'ڪراچي' }, dressCode: 'شاهي روايتي',
        description: 'انجنيئر Gulshan Kumar جي شاهي ڄڃ Pamoora House، ڪنري کان ڪراچي لاءِ روانو ٿيندي، خاندان جي محبت ۽ دعائون ڪنوار جي خاندان تائين کڻي ويندي.' },
    ],
    venues: [
      {
        id: 'residence',
        tab: 'Pamoora House · ڄڃ',
        town: 'ڪنري',
        address: 'ڪنري، ضلعو عمرڪوٽ، سنڌ',
        landmarks: [
          'ڪنري ۾ Pamoora پريوار جي خانداني رهائش',
          'ڪنري پهچي خاندان کي اطلاع ڏيو، اسين توهان کي دروازي تائين وٺي اينداسين',
        ],
        hosts: 'بنايڪ، گهوڙيءَ جي رسم ۽ ڄڃ جي روانگي',
      },
      {
        id: 'hall',
        tab: 'الفتح ميرج هال · تقريبون',
        name: 'الفتح ميرج هال',
        town: 'ڪنري',
        address: 'ڪنري، ضلعو عمرڪوٽ، سنڌ',
        landmarks: [
          'لڳن سوهن، لڳن دعوت، هلدي، مهندي، پري ويڊنگ پارٽي ۽ محفل جو هنڌ',
          'شام 7 وڳي کان رضاڪار پارڪنگ تائين گاڏين جي رهنمائي ڪندا',
        ],
        hosts: 'لڳن سوهن، لڳن دعوت، هلدي، مهندي، پري ويڊنگ پارٽي ۽ محفل',
      },
      {
        id: 'vivah-mithi',
        tab: 'مٺي · وواهه',
        town: 'مٺي',
        address: 'مٺي',
      },
      {
        id: 'vivah-karachi',
        tab: 'ڪراچي · وواهه',
        town: 'ڪراچي',
        address: 'ڪراچي',
      },
    ],
    rsvp: {
      deadline: 'مهرباني ڪري 10 جنوري 2027 تائين جواب ڏيو',
    },
    guide: {
      attire: {
        title: 'لباس ۽ موسم',
        points: [
          'جنوري ۾ سنڌ جا ڏينهن اُس وارا ۽ راتيون ٿڌيون هونديون آهن، گرمي پد 10 ڊگريءَ کان به هيٺ وڃي سگهي ٿو.',
          'شام جي تقريبن لاءِ گرم شال يا جيڪٽ ضرور گڏ آڻجو.',
          'هلدي: پيلو ۽ نارنگي. مهندي ۽ محفل: شوخ ۽ رنگين. شادي: روايتي رسمي.',
          'آرامده جُتي پايو: ڄڃ نچندي ڳائيندي گهٽين مان لنگهندي.',
        ],
      },
      hospitality: {
        title: 'آشيرواد ۽ مهمان نوازي',
        intro: 'سفر، رهائش يا ڪنهن به ضرورت لاءِ رابطو ڪريو:',
        coordinators: [{ role: 'والد · سفر، رهائش ۽ هر قسم جي مدد' }],
      },
    },
    finale: {
      eyebrow: 'شڀ گهڙي ويجهي آهي',
      title: 'تقريبون شروع ٿيڻ ۾ باقي',
      subtitle: '17 جنوري 2027 · ڪنري',
      milestones: [
        { id: 'mithi', town: 'مٺي' },
        { id: 'karachi', town: 'ڪراچي' },
      ],
      arrivedMessage: 'جشن شروع ٿي چڪو آهي. ڪنري ۾ ڀليڪار!',
      regards: 'محبت ۽ شڪرگذاريءَ سان،',
      family: 'Pamoora & Ratnani پريوار',
    },
  },
};

const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Lay a translation over the English details: objects key by key, lists by id (or position). */
function overlay(base, over) {
  if (over === undefined) return base;
  if (Array.isArray(base) && Array.isArray(over)) {
    const byId = base.every((b) => isObject(b) && b.id) && over.every((o) => isObject(o) && o.id);
    if (byId) return base.map((b) => overlay(b, over.find((o) => o.id === b.id)));
    if (base.every(isObject)) return base.map((b, i) => overlay(b, over[i]));
    return over;
  }
  if (isObject(base) && isObject(over)) {
    const out = { ...base };
    for (const key of Object.keys(over)) out[key] = overlay(base[key], over[key]);
    return out;
  }
  return over;
}

export function localizeWedding(wedding, language) {
  return overlay(wedding, weddingTranslations[language]);
}
