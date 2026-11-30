// מבנה המערכת. הפורמט המלא: library/blueprint-format.md
window.BLUEPRINT = {
  id: 'pinchas-meetings',
  name: 'הפגישות שלי · פנחס הורביץ',
  purpose: 'כל הפגישות, המלווים והתשלומים במקום אחד: מה יש היום, למי לחזור, ומי עוד לא שילם.',
  owner: 'פנחס',
  style: 'navy-pro',
  styleOptions: ['navy-pro', 'clean-pro'],
  brand: { accent: '#C7263A', logo: 'logo.jpg' },
  styleAccents: { 'bold-dark': '#D2AB62', 'soft-air': '#A8234A' },
  cover: '',

  roles: [
    { id: 'owner', label: 'פנחס, בעל העסק', can: 'רואה ועורך הכל, כולל סיכומי פגישות, מוחק ומייצא' },
    { id: 'member', label: 'מזכירה', can: 'קובעת ומעדכנת פגישות, מעקבים ותשלומים. לא מוחקת', noDelete: true },
    { id: 'sales', label: 'איש מכירות', can: 'רואה רק מתעניינים (לידים), ואת שיחות המכירה והמעקבים שלהם. לא רואה לקוחות בליווי, תשלומים וחבילות. לא מוחק',
      noDelete: true,
      hide: ['payments', 'packages'],
      sees: { contacts: { stage: ['מתעניין חדש', 'בשיחות', 'לא רלוונטי'] } } }
  ],

  tables: [
    {
      id: 'meetings', label: 'פגישות', item: 'פגישה', icon: 'calendar', gender: 'f',
      title: 'topic', subtitle: 'contact', status: 'status', date: 'when',
      board: true,
      fields: [
        { id: 'contact', label: 'עם מי', type: 'relation', table: 'contacts', required: true },
        { id: 'topic', label: 'נושא הפגישה', type: 'text', required: true },
        { id: 'kind', label: 'סוג פגישה', type: 'select', options: ['ליווי ואימון', 'שיחת מכירה', 'עסקית'] },
        { id: 'status', label: 'סטטוס', type: 'status', options: [
          { v: 'נקבעה', color: 'blue' },
          { v: 'התקיימה', color: 'green', done: true },
          { v: 'נדחתה', color: 'yellow' },
          { v: 'בוטלה', color: 'gray', done: true }
        ] },
        { id: 'when', label: 'מתי', type: 'datetime', required: true },
        { id: 'duration', label: 'כמה זמן', type: 'select', options: ['30 דקות', '45 דקות', 'שעה', 'שעה וחצי', 'שעתיים'] },
        { id: 'place', label: 'איפה', type: 'select', options: ['זום', 'בקליניקה באשדוד', 'טלפון'] },
        { id: 'link', label: 'קישור לזום', type: 'text' },
        { id: 'package', label: 'שייכת לחבילה', type: 'relation', table: 'packages' },
        { id: 'summary', label: 'מה סוכם', type: 'longtext' },
        { id: 'homework', label: 'משימות למלווה עד הפגישה הבאה', type: 'longtext' },
        { id: 'reminded', label: 'נשלחה תזכורת בוואטסאפ', type: 'checkbox' },
        { id: 'inCalendar', label: 'נוספה ליומן גוגל', type: 'checkbox' }
      ],
      calendar: { title: 'topic', when: 'when', duration: 'duration', minutes: 60, place: 'place', link: 'link', contact: 'contact', added: 'inCalendar' },
      whatsapp: {
        contact: 'contact', when: 'when', place: 'place', link: 'link', topic: 'topic', sent: 'reminded',
        template: 'שלום {שם}, תזכורת קטנה לפגישה שלנו {יום} בשעה {שעה}.\nאיפה: {מקום}\nהקישור לזום: {קישור}\nאם משהו השתנה, אפשר לעדכן אותי כאן.\nמחכה לך, פנחס'
      }
    },
    {
      id: 'contacts', label: 'אנשי קשר', item: 'איש קשר', icon: 'users', gender: 'm',
      title: 'name', subtitle: 'kind', status: 'stage',
      fields: [
        { id: 'name', label: 'שם', type: 'text', required: true },
        { id: 'phone', label: 'טלפון', type: 'phone', required: true },
        { id: 'email', label: 'מייל', type: 'email' },
        { id: 'kind', label: 'מי זה', type: 'select', options: ['מלווה', 'מתעניין', 'שותף או ספק'] },
        { id: 'stage', label: 'שלב', type: 'status', options: [
          { v: 'מתעניין חדש', color: 'red' },
          { v: 'בשיחות', color: 'yellow' },
          { v: 'בליווי פעיל', color: 'green' },
          { v: 'סיים ליווי', color: 'teal', done: true },
          { v: 'לא רלוונטי', color: 'gray', done: true }
        ] },
        { id: 'field', label: 'תחום טיפול', type: 'text' },
        { id: 'source', label: 'הגיע מ', type: 'select', options: ['וובינר', 'יוטיוב', 'וואטסאפ', 'המלצה', 'האתר'] },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'followups', label: 'מעקבים', item: 'מעקב', icon: 'star', gender: 'm',
      title: 'what', subtitle: 'contact', status: 'status', date: 'due',
      fields: [
        { id: 'what', label: 'מה לעשות', type: 'text', required: true },
        { id: 'contact', label: 'עם מי', type: 'relation', table: 'contacts', required: true },
        { id: 'due', label: 'עד מתי', type: 'date', required: true },
        { id: 'status', label: 'סטטוס', type: 'status', options: [
          { v: 'פתוח', color: 'red' },
          { v: 'בוצע', color: 'green', done: true }
        ] },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'payments', label: 'תשלומים', item: 'תשלום', icon: 'wallet', gender: 'm',
      title: 'what', subtitle: 'contact', status: 'status', date: 'date', money: 'amount',
      board: true,
      fields: [
        { id: 'what', label: 'על מה', type: 'text', required: true },
        { id: 'contact', label: 'מי משלם', type: 'relation', table: 'contacts', required: true },
        { id: 'amount', label: 'סכום', type: 'money', required: true },
        { id: 'date', label: 'תאריך', type: 'date' },
        { id: 'status', label: 'סטטוס', type: 'status', options: [
          { v: 'ממתין', color: 'red' },
          { v: 'שולם', color: 'green', done: true },
          { v: 'בוטל', color: 'gray', done: true }
        ] },
        { id: 'method', label: 'אמצעי תשלום', type: 'select', options: ['העברה בנקאית', 'ביט', 'אשראי', 'מזומן'] },
        { id: 'package', label: 'על חבילה', type: 'relation', table: 'packages' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'packages', label: 'חבילות ליווי', item: 'חבילה', icon: 'box', gender: 'f',
      title: 'name', subtitle: 'contact', status: 'status', money: 'price',
      fields: [
        { id: 'name', label: 'שם החבילה', type: 'text', required: true },
        { id: 'contact', label: 'של מי', type: 'relation', table: 'contacts', required: true },
        { id: 'sessions', label: 'כמה פגישות בחבילה', type: 'number', required: true },
        { id: 'used', label: 'פגישות שהתקיימו', type: 'count', table: 'meetings', by: 'package', where: { status: 'התקיימה' } },
        { id: 'left', label: 'פגישות שנשארו', type: 'count', table: 'meetings', by: 'package', where: { status: 'התקיימה' }, minus: 'sessions' },
        { id: 'price', label: 'מחיר', type: 'money' },
        { id: 'start', label: 'תאריך התחלה', type: 'date' },
        { id: 'status', label: 'סטטוס', type: 'status', options: [
          { v: 'פעילה', color: 'green' },
          { v: 'הסתיימה', color: 'gray', done: true }
        ] }
      ]
    }
  ],

  dashboard: {
    kpis: [
      { label: 'פגישות היום', table: 'meetings', period: 'today', where: { status: 'נקבעה' } },
      { label: 'לחזור היום', table: 'followups', period: 'due', where: { status: 'פתוח' } },
      { label: 'ממתין לתשלום', table: 'payments', sum: 'amount', where: { status: 'ממתין' } },
      { label: 'נכנס החודש', table: 'payments', sum: 'amount', where: { status: 'שולם' }, period: 'month' }
    ],
    focus: { table: 'followups', where: { status: 'פתוח' }, due: true, label: 'למי לחזור היום' },
    upcoming: { table: 'meetings', field: 'when', days: 0, label: 'הפגישות של היום' },
    reminders: { table: 'meetings', day: 1, label: 'תזכורות למחר' }
  },

  automations: [
    { label: 'חבילת ליווי סופרת לבד כמה פגישות התקיימו וכמה נשארו', status: 'פעיל' },
    { label: 'מעקב שהגיע זמנו קופץ למסך הבית, ומה שאיחר מסומן באדום', status: 'פעיל' },
    { label: 'חיוג ווואטסאפ בלחיצה מכל פגישה, מעקב ותשלום', status: 'פעיל' },
    { label: 'ייצוא כל רשימה לאקסל', status: 'פעיל' },
    { label: 'תזכורת בוואטסאפ לפני כל פגישה, בלחיצה אחת, עם סימון מה נשלח', status: 'פעיל' },
    { label: 'הוספת פגישה ליומן גוגל בלחיצה, והורדת כל הפגישות הקרובות ליומן בבת אחת', status: 'פעיל' },
    { label: 'סנכרון אוטומטי מלא עם יומן גוגל', status: 'בהמשך' }
  ],

  publicForms: [],

  samples: {
    contacts: [
      { id: 'c1', name: 'יעקב לוינסון', phone: '050-4127783', email: 'yaakov.l@gmail.com', kind: 'מלווה', stage: 'בליווי פעיל', field: 'NLP ודמיון מודרך', source: 'וובינר' },
      { id: 'c2', name: 'מרים שטרן', phone: '052-7741029', kind: 'מלווה', stage: 'בליווי פעיל', field: 'טיפול רגשי לילדים', source: 'המלצה' },
      { id: 'c3', name: 'אברהם כהן', phone: '054-8830416', kind: 'מתעניין', stage: 'מתעניין חדש', field: 'אימון זוגי', source: 'יוטיוב' },
      { id: 'c4', name: 'שולמית רוזן', phone: '053-3109822', kind: 'מתעניין', stage: 'בשיחות', field: 'רפלקסולוגיה', source: 'וואטסאפ' },
      { id: 'c5', name: 'דוד פרידמן', phone: '058-6612047', kind: 'מלווה', stage: 'בליווי פעיל', field: 'אימון אישי', source: 'וובינר' },
      { id: 'c6', name: 'חיה ברגר', phone: '050-9925318', kind: 'מלווה', stage: 'סיים ליווי', field: 'נטורופתיה', source: 'האתר' },
      { id: 'c7', name: 'משה גולדברג', phone: '052-2287561', kind: 'שותף או ספק', stage: 'בשיחות', field: 'הפקת וידאו', source: 'המלצה' },
      { id: 'c8', name: 'רבקה אזולאי', phone: '054-4473390', kind: 'מתעניין', stage: 'לא רלוונטי', field: 'טיפול בתנועה', source: 'יוטיוב' }
    ],
    packages: [
      { id: 'p1', name: 'ליווי 10 פגישות', contact: 'c1', sessions: 10, price: 4800, start: '-40d', status: 'פעילה' },
      { id: 'p2', name: 'ליווי 6 פגישות', contact: 'c2', sessions: 6, price: 3000, start: '-30d', status: 'פעילה' },
      { id: 'p3', name: 'ליווי 10 פגישות', contact: 'c5', sessions: 10, price: 4800, start: '-12d', status: 'פעילה' },
      { id: 'p4', name: 'ליווי 6 פגישות', contact: 'c6', sessions: 6, price: 3000, start: '-90d', status: 'הסתיימה' }
    ],
    meetings: [
      { id: 'm1', contact: 'c1', topic: 'בניית מחירון חדש לקליניקה', kind: 'ליווי ואימון', duration: 'שעה', status: 'נקבעה', when: 'today 10:00', place: 'זום', link: 'https://zoom.us/j/0000000000', package: 'p1' },
      { id: 'm2', contact: 'c3', topic: 'שיחת היכרות', kind: 'שיחת מכירה', duration: '30 דקות', status: 'נקבעה', when: 'today 13:30', place: 'טלפון' },
      { id: 'm3', contact: 'c2', topic: 'תסריט לשיחת מכירה', kind: 'ליווי ואימון', duration: 'שעה', status: 'נקבעה', when: 'today 17:00', place: 'בקליניקה באשדוד', package: 'p2' },
      { id: 'm4', contact: 'c5', topic: 'מה הלקוח האידיאלי שלי', kind: 'ליווי ואימון', duration: 'שעה', status: 'נקבעה', when: '+1d 11:00', place: 'זום', link: 'https://zoom.us/j/0000000000', package: 'p3' },
      { id: 'm11', contact: 'c4', topic: 'שיחת המשך על הליווי', kind: 'שיחת מכירה', duration: '30 דקות', status: 'נקבעה', when: '+1d 18:30', place: 'בקליניקה באשדוד' },
      { id: 'm5', contact: 'c7', topic: 'צילום סרטוני תדמית', kind: 'עסקית', duration: 'שעה וחצי', status: 'נקבעה', when: '+2d 15:00', place: 'בקליניקה באשדוד' },
      { id: 'm6', contact: 'c1', topic: 'פוסט ראשון בפייסבוק', kind: 'ליווי ואימון', duration: 'שעה', status: 'התקיימה', when: '-7d 10:00', place: 'זום', package: 'p1', summary: 'כתבנו יחד פוסט היכרות. הוא מפרסם עד יום חמישי.', homework: 'לפרסם את הפוסט ולענות לכל תגובה.' },
      { id: 'm7', contact: 'c1', topic: 'הגדרת המטרה לשלושה חודשים', kind: 'ליווי ואימון', duration: 'שעה', status: 'התקיימה', when: '-14d 10:00', place: 'זום', package: 'p1', summary: 'מטרה: 12 מטופלים קבועים בשבוע עד פברואר.' },
      { id: 'm8', contact: 'c2', topic: 'סדר יום בקליניקה', kind: 'ליווי ואימון', duration: 'שעה', status: 'התקיימה', when: '-6d 17:00', place: 'בקליניקה באשדוד', package: 'p2', summary: 'קבענו שני בקרים קבועים לשיווק.' },
      { id: 'm9', contact: 'c4', topic: 'שיחת היכרות', kind: 'שיחת מכירה', duration: '30 דקות', status: 'התקיימה', when: '-3d 12:00', place: 'טלפון', summary: 'מתעניינת בליווי 6 פגישות. ביקשה לחשוב עד סוף השבוע.' },
      { id: 'm10', contact: 'c5', topic: 'פגישת פתיחה', kind: 'ליווי ואימון', duration: 'שעה', status: 'נדחתה', when: '-1d 09:00', place: 'זום', package: 'p3' }
    ],
    followups: [
      { id: 'f1', what: 'לחזור אליה אחרי שחשבה על הליווי', contact: 'c4', due: 'today', status: 'פתוח' },
      { id: 'f2', what: 'לשלוח הצעת מחיר לצילומים', contact: 'c7', due: '-1d', status: 'פתוח' },
      { id: 'f3', what: 'לבדוק אם פרסם את הפוסט', contact: 'c1', due: 'today', status: 'פתוח' },
      { id: 'f4', what: 'לקבוע מחדש את פגישת הפתיחה', contact: 'c5', due: '+1d', status: 'פתוח' },
      { id: 'f5', what: 'לשלוח קישור לוובינר הבא', contact: 'c3', due: '+3d', status: 'פתוח' },
      { id: 'f6', what: 'לבקש המלצה בכתב', contact: 'c6', due: '-5d', status: 'בוצע' }
    ],
    payments: [
      { id: 'pay1', what: 'ליווי 10 פגישות, תשלום 1 מתוך 2', contact: 'c1', amount: 2400, date: '-40d', status: 'שולם', method: 'העברה בנקאית', package: 'p1' },
      { id: 'pay2', what: 'ליווי 10 פגישות, תשלום 2 מתוך 2', contact: 'c1', amount: 2400, date: '-5d', status: 'ממתין', method: 'העברה בנקאית', package: 'p1' },
      { id: 'pay3', what: 'ליווי 6 פגישות', contact: 'c2', amount: 3000, date: '-30d', status: 'שולם', method: 'אשראי', package: 'p2' },
      { id: 'pay4', what: 'ליווי 10 פגישות, מקדמה', contact: 'c5', amount: 1500, date: '-12d', status: 'שולם', method: 'ביט', package: 'p3' },
      { id: 'pay5', what: 'ליווי 10 פגישות, יתרה', contact: 'c5', amount: 3300, date: '+3d', status: 'ממתין', method: 'אשראי', package: 'p3' },
      { id: 'pay6', what: 'ליווי 6 פגישות', contact: 'c6', amount: 3000, date: '-90d', status: 'שולם', method: 'העברה בנקאית', package: 'p4' }
    ]
  }
};
