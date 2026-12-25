import type { LangCode } from '../lib/bookingStore';

export interface TestimonialItem {
  name: string;
  role: string;
  quote: string;
  service: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: string;
}

export interface TranslationBundle {
  nav: {
    about: string;
    services: string;
    master: string;
    reviews: string;
    contact: string;
    bookCta: string;
  };
  promoBanner: string;
  hero: {
    locationLine: string;
    headline: string;
    slogan: string;
    subtitle: string;
    primaryCta: string;
    whatsappCta: string;
    hoursLabel: string;
    hoursShort: string;
  };
  heroStats: {
    value: string;
    hasStar?: boolean;
    label: string;
  }[];
  heroCard: {
    statusOpenToday: string;
    statusOpenTomorrow: string;
    titleToday: string;
    titleTomorrow: string;
    subtitle: string;
    hoursFooter: string;
    addressFooter: string;
    noSlots: string;
  };
  marqueeItems: string[];
  about: {
    kicker: string;
    title: string;
    description: string;
    pillars: {
      value: string;
      label: string;
      detail: string;
    }[];
  };
  services: {
    kicker: string;
    title: string;
    subtitle: string;
    bookServiceBtn: string;
    durationUnit: string;
  };
  master: {
    kicker: string;
    name: string;
    role: string;
    bio: string;
    highlights: {
      title: string;
      detail: string;
    }[];
    cta: string;
  };
  hours: {
    kicker: string;
    title: string;
    monSatLabel: string;
    monSatTime: string;
    sunLabel: string;
    sunTime: string;
    addressLabel: string;
    addressValue: string;
  };
  booking: {
    kicker: string;
    title: string;
    subtitle: string;
    stepService: string;
    stepDate: string;
    stepTime: string;
    stepDetails: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    confirmBtn: string;
    submittingBtn: string;
    loadingSlots: string;
    noSlots: string;
    slotTaken: string;
    sundayNote: string;
    weekdayNote: string;
    validationError: string;
    successTitle: string;
    successSubtitle: string;
    refLabel: string;
    bookAnother: string;
    sendWhatsApp: string;
    todayTag: string;
    tomorrowTag: string;
    payBtn: string;
    payAtShopBtn: string;
    zelleBtn: string;
    zelleTitle: string;
    zelleAmountLabel: string;
    zelleRecipientLabel: string;
    zelleNameLabel: string;
    zelleMemoLabel: string;
    zelleNote: string;
    zelleAwaiting: string;
    copyBtn: string;
    copiedBtn: string;
    redirectingToPayment: string;
    paymentChecking: string;
    paymentPaid: string;
    paymentCancelled: string;
    paymentFailed: string;
    testModeNote: string;
  };
  gallery: {
    kicker: string;
    title: string;
    subtitle: string;
    followInstagram: string;
    items: (Omit<GalleryItem, 'src'> & { src?: string })[];
  };
  testimonials: {
    kicker: string;
    title: string;
    items: TestimonialItem[];
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    instagramBtn: string;
    instagramHandle: string;
    whatsappBtn: string;
    whatsappSub: string;
    mapsBtn: string;
    mapsSub: string;
    callBtn: string;
    callSub: string;
    emailBtn: string;
    mapTitle: string;
    mapOpenBtn: string;
  };
  chat: {
    launcherLabel: string;
    title: string;
    subtitle: string;
    welcomeMessage: string;
    inputPlaceholder: string;
    sendBtn: string;
    thinking: string;
    openBookingBtn: string;
    openWhatsappBtn: string;
    quickPrompts: string[];
    errorFallback: string;
    quotaExceeded: string;
    retryBtn: string;
  };
  footer: {
    rights: string;
    city: string;
    masterCredit: string;
  };
}

export const STUDIO_INFO = {
  brand: '996 Barbershop',
  phoneDisplay: '+1 (312) 909-3646',
  email: '996barber@gmail.com',
  emailHref: 'mailto:996barber@gmail.com',
  phoneHref: 'tel:+13129093646',
  whatsappUrl: 'https://wa.me/13129093646',
  instagramUrl: 'https://instagram.com/barber.amerika',
  instagramHandle: '@barber.amerika',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=416+W+Higgins+Rd+Schaumburg+IL+60195',
  address: '416 W Higgins Rd, Schaumburg, IL 60195',
};

export const TRANSLATIONS: Record<LangCode, TranslationBundle> = {
  ky: {
    nav: {
      about: 'Биз жөнүндө',
      services: 'Кызматтар',
      master: 'Мастер',
      reviews: 'Пикирлер',
      contact: 'Байланыш',
      bookCta: 'Жазылуу',
    },
    promoBanner: 'Шаумбургдагы премиум барбершоп · Онлайн жазылуу →',
    hero: {
      locationLine: 'Шаумбург, Иллинойс',
      headline: '996 — ПРЕМИУМ БАРБЕРШОП',
      slogan: '«Сиздин стилиңиз — биздин чеберчилик!»',
      subtitle: 'Шаумбургдагы эркектер жана балдар үчүн премиум чач кыркуу кызматы. Өзүңүзгө бөлгөн убакыт, ысык сүлгү жана өз ишин билген мастер.',
      primaryCta: 'Жазылуу',
      whatsappCta: 'WhatsApp',
      hoursLabel: 'Иш убактысы',
      hoursShort: 'Дүй–Иш: 10:00–19:00 · Жек: 10:00–17:00',
    },
    heroStats: [
      { value: '4.9', hasStar: true, label: 'Шаумбургда 300+ пикир' },
      { value: '5 000+', label: 'туруктуу кардар' },
      { value: '10+', label: 'жылдык тажрыйба' },
    ],
    heroCard: {
      statusOpenToday: 'АЗЫР БОШ',
      statusOpenTomorrow: 'ЭРТЕҢ БОШ',
      titleToday: 'БҮГҮН БОШ УБАКЫТ',
      titleTomorrow: 'ЭРТЕҢ БОШ УБАКЫТ',
      subtitle: 'Убакытты басыңыз, 30 секундада жазыласыз',
      hoursFooter: 'Дүй–Иш 10:00–19:00 · Жек 10:00–17:00',
      addressFooter: 'Шаумбург, 416 W Higgins Rd',
      noSlots: 'Бош убакыттар жаңыланууда...',
    },
    marqueeItems: [
      'ФЕЙД',
      'СКИН-ФЕЙД',
      'САКАЛ',
      'УСТАРА',
      'ЛАЙН АП',
      'УКЛАДКА',
      'БЕТ ТАЗАЛОО',
    ],
    about: {
      kicker: 'Биз жөнүндө',
      title: 'Ар бир деталда тактык жана люкс мамиле',
      description:
        '996 Barbershop — Шаумбургда жайгашкан жеке премиум барбершоп. Мастерибиз ар бир кардардын баш түзүлүшүнө, чач түрүнө жана жеке стилине жараша кемчиликсиз кызмат көрсөтөт.',
      pillars: [
        {
          value: '10+',
          label: 'Жылдык тажрыйба',
          detail: 'Классикалык жана заманбап чач кыркууда он жылдан ашык чеберчилик.',
        },
        {
          value: '5,000+',
          label: 'Туруктуу кардар',
          detail: 'Шаумбургдагы миңдеген эркектердин жана ата-энелердин ишенимине ээ.',
        },
        {
          value: '100%',
          label: 'Жогорку сапат',
          detail: 'Стерилдүү премиум шаймандар, жапон болот кайчылары жана так сызыктар.',
        },
        {
          value: '1 : 1',
          label: 'Жеке мамиле',
          detail: 'Шашылышсыз, тынч атмосферада ар бир кардарга толук көңүл буруу.',
        },
      ],
    },
    services: {
      kicker: 'Кызматтар жана баалар',
      title: 'Так баалар, премиум жыйынтык',
      subtitle:
        'Ар бир кызмат консультацияны, так чач кыркууну, моюнду тазалоону жана стилдүү жасалгалоону камтыйт.',
      bookServiceBtn: 'Бул кызматты тандоо',
      durationUnit: 'мүн',
    },
    master: {
      kicker: 'Башкы мастер',
      name: '996 Barbershop',
      role: 'Негиздөөчү жана жалгыз мастер · Шаумбург',
      bio: '996 Barbershop студиясында сизди тажрыйбалуу чебер кабыл алат. 10 жылдан ашык эл аралык тажрыйба, миңдеген ыраазы кардарлар жана ар бир чач кыркууга болгон терең жоопкерчилик.',
      highlights: [
        {
          title: '10 жылдык тажрыйба',
          detail: 'Ар кандай чач түзүлүшү менен иштөөнүн мыкты билгичтиги.',
        },
        {
          title: 'Профессионалдуу чач кыркуу',
          detail: 'Ар бир сызыктын миллиметрдик тактыгы жана узакка сакталган форма.',
        },
        {
          title: 'Заманбап стилдер',
          detail: 'Эскирбес классикадан баштап эң акыркы заманбап фейддерге чейин.',
        },
        {
          title: 'Жогорку сапаттагы тейлөө',
          detail: 'Тынч VIP атмосфера, тазалык жана кардардын убактысын сыйлоо.',
        },
      ],
      cta: 'Мастерге жазылуу',
    },
    hours: {
      kicker: 'Иш убактысы жана дарек',
      title: 'Сиз үчүн ыңгайлуу график',
      monSatLabel: 'Дүйшөмбү – Ишемби',
      monSatTime: '10:00 – 19:00',
      sunLabel: 'Жекшемби',
      sunTime: '10:00 – 17:00',
      addressLabel: 'Шаумбург студиясы',
      addressValue: '416 W Higgins Rd, Schaumburg, IL 60195',
    },
    booking: {
      kicker: 'Онлайн жазылуу',
      title: 'Убактыңызды алдын ала брондоңуз',
      subtitle: 'Кызматты, күндү жана бош убакытты тандап, заматта ырастаңыз.',
      stepService: '1. Кызматты тандаңыз',
      stepDate: '2. Күндү тандаңыз',
      stepTime: '3. Убакытты тандаңыз',
      stepDetails: '4. Байланыш маалыматтары',
      nameLabel: 'Аты-жөнүңүз',
      namePlaceholder: 'Мисалы: Азамат Токтосунов',
      phoneLabel: 'Телефон номериңиз',
      phonePlaceholder: '+1 (312) 000-0000',
      confirmBtn: 'Жазылууну ырастоо',
      submittingBtn: 'Ырасталууда...',
      loadingSlots: 'Бош убакыттар текшерилүүдө...',
      noSlots: 'Бул күнгө бош убакыт калган жок. Башка күн тандаңыз.',
      slotTaken: 'Бош эмес',
      sundayNote: 'Жекшемби графиги: 10:00–17:00',
      weekdayNote: 'Күндүзгү график: 10:00–19:00',
      validationError: 'Атыңызды жана телефон номериңизди туура киргизип, бош убакытты тандаңыз.',
      successTitle: 'Жазылуу ийгиликтүү ырасталды',
      successSubtitle: 'Мастер сизди белгиленген убакытта күтөт.',
      refLabel: 'Брон номери',
      bookAnother: 'Дагы жазылуу',
      sendWhatsApp: 'WhatsAppка жөнөтүү',
      todayTag: 'Бүгүн',
      tomorrowTag: 'Эртең',
      payBtn: 'Онлайн төлөө',
      payAtShopBtn: 'Жазылуу, салондо төлөө',
      zelleBtn: 'Zelle аркылуу төлөө',
      zelleTitle: 'Zelle аркылуу төлөм',
      zelleAmountLabel: 'Сумма',
      zelleRecipientLabel: 'Алуучу (телефон же email)',
      zelleNameLabel: 'Алуучунун аты',
      zelleMemoLabel: 'Которуунун комментарийи',
      zelleNote: 'Жазылуу ырасталды. Банк тиркемеңизден Zelle аркылуу көрсөтүлгөн сумманы жөнөтүп, комментарийге брон номерин жазыңыз. Мастер которууну текшерет.',
      zelleAwaiting: 'Zelle төлөмү күтүлүүдө',
      copyBtn: 'Көчүрүү',
      copiedBtn: 'Көчүрүлдү',
      redirectingToPayment: 'Төлөм бетине өтүүдө...',
      paymentChecking: 'Төлөм текшерилүүдө...',
      paymentPaid: 'Онлайн төлөндү',
      paymentCancelled: 'Төлөм жокко чыгарылды, убакыт кайра бошоду. Башка убакыт тандасаңыз болот.',
      paymentFailed: 'Төлөмдү текшерүү мүмкүн болгон жок. WhatsApp аркылуу жазыңыз: +1 (312) 909-3646.',
      testModeNote: 'Тесттик төлөм (Stripe sandbox): 4242 4242 4242 4242 картасын, келечектеги каалаган мөөнөттү жана каалаган CVC колдонуңуз.',
    },
    gallery: {
      kicker: 'Мастердин иштери',
      title: '@barber.amerika эмгектери',
      subtitle: 'Шаумбургдагы студиябыздан жаңы стилдер, так фейддер жана люкс атмосфера.',
      followInstagram: 'Instagramга өтүү',
      items: [
        {
          id: 'work-1',
          title: 'Сүрөттүү фейд',
          caption: 'Так сызык жана жылмакай өтүү',
          category: 'Скин фейд · $40',
        },
        {
          id: 'work-2',
          title: 'Текстуралуу кроп',
          caption: 'Жанынан тери фейд, үстү текстура',
          category: 'Эркектер чач кыркуу · $35',
        },
        {
          id: 'work-3',
          title: 'Бийик фейд',
          caption: 'Таза контур жана так сызыктар',
          category: 'Скин фейд · $40',
        },
        {
          id: 'work-4',
          title: 'Мастердин куралдары',
          caption: 'Ар бир кардар үчүн таза жана стерилдүү',
          category: '996 Barbershop',
        },
        {
          id: 'work-5',
          title: 'Сакал жасалгалоо',
          caption: 'Сакалдын формасы жана так контур',
          category: 'Сакал · $20',
        },
        {
          id: 'work-6',
          title: 'Мастер иштеп жатат',
          caption: 'Шаумбургдагы студиябыз',
          category: 'Чач + сакал · $50',
        },
        {
          id: 'work-7',
          title: 'Таза өтүү',
          caption: 'Арткы жагы — төмөнкү фейд',
          category: 'Эркектер чач кыркуу · $35',
        },
        {
          id: 'work-8',
          title: 'Тейпер жана текстура',
          caption: 'Тармал чачка жеңил тейпер',
          category: 'Чач + жуу + жасалга · $40',
        },
        {
          id: 'work-9',
          title: 'Орто фейд',
          caption: 'Фейд жана сакал бир стилде',
          category: 'Скин фейд · $40',
        },
      ],
    },
    testimonials: {
      kicker: 'Кардарлардын пикирлери',
      title: 'Шаумбургдагы кардарлардын ишеними',
      items: [
        {
          name: 'Нурбек Сыдыков',
          role: 'Логистика компаниясынын директору, Hoffman Estates',
          service: 'Скин фейд · $40',
          quote:
            'Шаумбургда 4 жылдан бери ушул жерге гана келем. Ар дайым так убагында кабыл алат, фейд эки жума бою формасын жоготпойт.',
        },
        {
          name: 'Daniel Kowalski',
          role: 'Архитектор, Schaumburg',
          service: 'Скин фейд · $40',
          quote:
            'Бүт шаардан ушундай тынч жана деталдарга көңүл бурган мастер таппай жүргөм. Бул жердеги иштин деңгээли эң жогору.',
        },
        {
          name: 'Айбек & Эмир Касымов',
          role: 'Атасы жана 7 жаштагы уулу, Lincoln Park',
          service: 'Эркектер чач кыркуу · $35',
          quote:
            'Уулум мурун чач алдыргандан коркчу, мастердин жумшак мамилесинен кийин өзү суранып келет. Экөөбүз тең бир жерден кырктырабыз.',
        },
      ],
    },
    contact: {
      kicker: 'Байланыш',
      title: 'Биз менен байланышуу',
      subtitle: 'Суроолоруңуз болсо же тез жазылгыңыз келсе, ыңгайлуу ыкманы тандаңыз.',
      instagramBtn: 'Instagram',
      instagramHandle: '@barber.amerika',
      whatsappBtn: 'WhatsApp',
      whatsappSub: '+1 (312) 909-3646',
      mapsBtn: 'Google Maps',
      mapsSub: '416 W Higgins Rd, Schaumburg',
      callBtn: 'Телефон аркылуу байланышуу',
      callSub: '+1 (312) 909-3646',
      emailBtn: 'Электрондук почта',
      mapTitle: 'Интерактивдүү карта · Шаумбург',
      mapOpenBtn: 'Картадан ачуу',
    },
    chat: {
      launcherLabel: 'AI Консьерж',
      title: '996 Barbershop AI Консьерж',
      subtitle: 'Русский · Кыргызча · English',
      welcomeMessage:
        'Саламатсызбы! Мен 996 Barbershop барбершопунун акылдуу жардамчысымын. Баалар, иш убактысы, бош орундар же жазылуу боюнча суроо бериңиз.',
      inputPlaceholder: 'Сурооңузду жазыңыз (мисалы: бүгүн бош убакыт барбы?)...',
      sendBtn: 'Жөнөтүү',
      thinking: 'Жооп даярдалууда...',
      openBookingBtn: 'Жазылуу формасын ачуу',
      openWhatsappBtn: 'WhatsAppка өтүү',
      quickPrompts: [
        'Баалар канча?',
        'Бүгүн бош убакыт барбы?',
        'Иш убактысы кандай?',
      ],
      errorFallback:
        'Азыр AI жардамчы менен байланышууда ката кетти. Тез байланыш үчүн WhatsApp аркылуу жазыңыз.',
      quotaExceeded:
        'AI ачкычынын акысыз күнүмдүк лимити (күнүнө 20 сурам) аяктады. Онлайн жазылуу формасын же WhatsAppты (+1 312 909-3646) колдонуңуз.',
      retryBtn: 'Кайра аракет кылуу',
    },
    footer: {
      rights: 'Бардык укуктар корголгон.',
      city: 'Шаумбург, Иллинойс',
      masterCredit: 'Премиум барбершоп',
    },
  },
  ru: {
    nav: {
      about: 'О нас',
      services: 'Услуги',
      master: 'Мастер',
      reviews: 'Отзывы',
      contact: 'Контакты',
      bookCta: 'Записаться',
    },
    promoBanner: 'Премиум барбершоп в Шаумбурге · Онлайн-запись →',
    hero: {
      locationLine: 'Шаумбург, Иллинойс',
      headline: '996 — ПРЕМИУМ БАРБЕРШОП',
      slogan: '«Ваш стиль — наше мастерство!»',
      subtitle: 'Премиальные стрижки для мужчин и детей в Шаумбурге. Внимание к каждой детали, горячее полотенце и мастер своего дела.',
      primaryCta: 'Записаться',
      whatsappCta: 'WhatsApp',
      hoursLabel: 'Часы работы',
      hoursShort: 'Пн–Сб: 10:00–19:00 · Вс: 10:00–17:00',
    },
    heroStats: [
      { value: '4.9', hasStar: true, label: '300+ отзывов в Шаумбурге' },
      { value: '5 000+', label: 'постоянных клиентов' },
      { value: '10+', label: 'лет опыта' },
    ],
    heroCard: {
      statusOpenToday: 'СВОБОДНО СЕГОДНЯ',
      statusOpenTomorrow: 'СВОБОДНО ЗАВТРА',
      titleToday: 'СВОБОДНЫЕ ОКНА СЕГОДНЯ',
      titleTomorrow: 'СВОБОДНЫЕ ОКНА ЗАВТРА',
      subtitle: 'Нажмите на время — запись за 30 секунд',
      hoursFooter: 'Пн–Сб 10:00–19:00 · Вс 10:00–17:00',
      addressFooter: 'Шаумбург, 416 W Higgins Rd',
      noSlots: 'Загрузка свободных окон...',
    },
    marqueeItems: [
      'ФЕЙД',
      'СКИН-ФЕЙД',
      'БОРОДА',
      'БРИТЬЁ',
      'ОКАНТОВКА',
      'УКЛАДКА',
      'ЧИСТКА ЛИЦА',
    ],
    about: {
      kicker: 'О нас',
      title: 'Безупречность в каждой линии и персональный сервис',
      description:
        '996 Barbershop — авторский барбершоп премиум-класса в Шаумбурге. Наш мастер создает стрижки с учетом формы головы, структуры волос и вашего образа жизни.',
      pillars: [
        {
          value: '10+',
          label: 'Лет опыта',
          detail: 'Более десяти лет отточенного мастерства в классических и современных стрижках.',
        },
        {
          value: '5,000+',
          label: 'Постоянных клиентов',
          detail: 'Доверие тысяч мужчин и семей по всему Шаумбургу.',
        },
        {
          value: '100%',
          label: 'Высокий стандарт',
          detail: 'Стерильный инструмент, японская сталь и премиальная косметика.',
        },
        {
          value: '1 : 1',
          label: 'Особый подход',
          detail: 'Внимание к деталям без спешки в приватной атмосфере.',
        },
      ],
    },
    services: {
      kicker: 'Услуги и цены',
      title: 'Прозрачные цены, элитный результат',
      subtitle:
        'Каждая услуга включает консультацию, точную стрижку, оформление контура и укладку.',
      bookServiceBtn: 'Выбрать услугу',
      durationUnit: 'мин',
    },
    master: {
      kicker: 'Главный мастер',
      name: '996 Barbershop',
      role: 'Основатель и единственный мастер · Шаумбург',
      bio: 'В 996 Barbershop вас встречает опытный мастер. Более 10 лет профессионального опыта, тысячи постоянных клиентов и абсолютная преданность своему делу.',
      highlights: [
        {
          title: '10 лет опыта',
          detail: 'Безупречное владение любым типом волос и сложными переходами.',
        },
        {
          title: 'Профессиональная стрижка',
          detail: 'Стрижка, которая держит идеальную форму неделями после визита.',
        },
        {
          title: 'Современные стили',
          detail: 'От строгой деловой классики до ультрачистых современных фейдов.',
        },
        {
          title: 'Премиальный сервис',
          detail: 'Приватный комфорт, пунктуальность и безукоризненная чистота.',
        },
      ],
      cta: 'Записаться к мастеру',
    },
    hours: {
      kicker: 'График и адрес',
      title: 'Удобное время для вашего визита',
      monSatLabel: 'Понедельник – Суббота',
      monSatTime: '10:00 – 19:00',
      sunLabel: 'Воскресенье',
      sunTime: '10:00 – 17:00',
      addressLabel: 'Студия в Шаумбурге',
      addressValue: '416 W Higgins Rd, Schaumburg, IL 60195',
    },
    booking: {
      kicker: 'Онлайн-запись',
      title: 'Забронируйте визит за минуту',
      subtitle: 'Выберите услугу, дату и свободное время с мгновенным подтверждением.',
      stepService: '1. Выберите услугу',
      stepDate: '2. Выберите дату',
      stepTime: '3. Выберите время',
      stepDetails: '4. Ваши контакты',
      nameLabel: 'Ваше имя',
      namePlaceholder: 'Например: Тимур Алиев',
      phoneLabel: 'Номер телефона',
      phonePlaceholder: '+1 (312) 000-0000',
      confirmBtn: 'Подтвердить запись',
      submittingBtn: 'Подтверждение...',
      loadingSlots: 'Загрузка свободных окон...',
      noSlots: 'На эту дату свободных окон нет. Выберите другой день.',
      slotTaken: 'Занято',
      sundayNote: 'График воскресенья: 10:00–17:00',
      weekdayNote: 'График Пн–Сб: 10:00–19:00',
      validationError: 'Пожалуйста, выберите свободное время и введите имя и телефон.',
      successTitle: 'Запись успешно подтверждена',
      successSubtitle: 'Мастер будет ждать вас в выбранное время.',
      refLabel: 'Код брони',
      bookAnother: 'Новая запись',
      sendWhatsApp: 'Отправить в WhatsApp',
      todayTag: 'Сегодня',
      tomorrowTag: 'Завтра',
      payBtn: 'Оплатить онлайн',
      payAtShopBtn: 'Записаться, оплата в салоне',
      zelleBtn: 'Оплатить через Zelle',
      zelleTitle: 'Оплата через Zelle',
      zelleAmountLabel: 'Сумма',
      zelleRecipientLabel: 'Получатель (телефон или email)',
      zelleNameLabel: 'Имя получателя',
      zelleMemoLabel: 'Комментарий к переводу',
      zelleNote: 'Запись подтверждена. Отправьте указанную сумму через Zelle в приложении своего банка и укажите номер брони в комментарии. Мастер проверит перевод.',
      zelleAwaiting: 'Ожидается оплата Zelle',
      copyBtn: 'Копировать',
      copiedBtn: 'Скопировано',
      redirectingToPayment: 'Переходим к оплате...',
      paymentChecking: 'Проверяем оплату...',
      paymentPaid: 'Оплачено онлайн',
      paymentCancelled: 'Оплата отменена, время снова свободно. Можно выбрать другое время.',
      paymentFailed: 'Не удалось проверить оплату. Напишите нам в WhatsApp: +1 (312) 909-3646.',
      testModeNote: 'Тестовая оплата (Stripe sandbox): карта 4242 4242 4242 4242, любой будущий срок и любой CVC.',
    },
    gallery: {
      kicker: 'Работы мастера',
      title: 'Работы @barber.amerika',
      subtitle: 'Свежие мужские и детские образы из нашей студии в Шаумбурге.',
      followInstagram: 'Открыть Instagram',
      items: [
        {
          id: 'work-1',
          title: 'Фейд с рисунком',
          caption: 'Чёткая линия и плавный переход',
          category: 'Скин фейд · $40',
        },
        {
          id: 'work-2',
          title: 'Текстурный кроп',
          caption: 'Скин фейд по бокам, текстура сверху',
          category: 'Мужская стрижка · $35',
        },
        {
          id: 'work-3',
          title: 'Высокий фейд',
          caption: 'Чистый контур и ровные линии',
          category: 'Скин фейд · $40',
        },
        {
          id: 'work-4',
          title: 'Инструменты мастера',
          caption: 'Чисто и стерильно для каждого клиента',
          category: '996 Barbershop',
        },
        {
          id: 'work-5',
          title: 'Оформление бороды',
          caption: 'Форма бороды и чёткий контур',
          category: 'Борода · $20',
        },
        {
          id: 'work-6',
          title: 'Мастер за работой',
          caption: 'Наша студия в Шаумбурге',
          category: 'Стрижка + борода · $50',
        },
        {
          id: 'work-7',
          title: 'Чистый переход',
          caption: 'Вид сзади — низкий фейд',
          category: 'Мужская стрижка · $35',
        },
        {
          id: 'work-8',
          title: 'Тейпер и текстура',
          caption: 'Лёгкий тейпер для кудрявых волос',
          category: 'Стрижка + мытьё + укладка · $40',
        },
        {
          id: 'work-9',
          title: 'Мид фейд',
          caption: 'Фейд и борода в одном стиле',
          category: 'Скин фейд · $40',
        },
      ],
    },
    testimonials: {
      kicker: 'Отзывы клиентов',
      title: 'Доверие гостей из Шаумбурга',
      items: [
        {
          name: 'Нурбек Сыдыков',
          role: 'Директор логистической компании, Hoffman Estates',
          service: 'Скин фейд · $40',
          quote:
            'Хожу только сюда уже 4 года. Всегда точно по времени, а фейд идеально держит форму больше двух недель.',
        },
        {
          name: 'Daniel Kowalski',
          role: 'Архитектор, Schaumburg',
          service: 'Скин фейд · $40',
          quote:
            'Долго искал в городе спокойную студию с вниманием к деталям. Работа ножницами здесь — на высшем уровне.',
        },
        {
          name: 'Айбек и Эмир Касымовы',
          role: 'Отец и сын 7 лет, Lincoln Park',
          service: 'Мужская стрижка · $35',
          quote:
            'Раньше сын боялся стричься, но здесь все прошло спокойно и с улыбкой. Теперь ходим сюда вдвоем.',
        },
      ],
    },
    contact: {
      kicker: 'Контакты',
      title: 'Свяжитесь с нами',
      subtitle: 'Выберите удобный способ для связи, навигации или быстрой консультации.',
      instagramBtn: 'Instagram',
      instagramHandle: '@barber.amerika',
      whatsappBtn: 'WhatsApp',
      whatsappSub: '+1 (312) 909-3646',
      mapsBtn: 'Google Maps',
      mapsSub: '416 W Higgins Rd, Schaumburg',
      callBtn: 'Позвонить',
      callSub: '+1 (312) 909-3646',
      emailBtn: 'Электронная почта',
      mapTitle: 'Интерактивная карта · Шаумбург',
      mapOpenBtn: 'Открыть в Google Картах',
    },
    chat: {
      launcherLabel: 'AI Консьерж',
      title: '996 Barbershop AI Консьерж',
      subtitle: 'Русский · Кыргызча · English',
      welcomeMessage:
        'Здравствуйте! Я умный консьерж барбершопа 996 Barbershop. Подскажу цены, часы работы, свободные окна и помогу записаться.',
      inputPlaceholder: 'Задайте вопрос (например: есть ли окна сегодня?)...',
      sendBtn: 'Отправить',
      thinking: 'Печатает ответ...',
      openBookingBtn: 'К форме записи',
      openWhatsappBtn: 'Написать в WhatsApp',
      quickPrompts: [
        'Сколько стоит стрижка?',
        'Есть свободное время сегодня?',
        'Какой график работы?',
      ],
      errorFallback:
        'Не удалось связаться с AI-консьержем. Напишите нам напрямую в WhatsApp.',
      quotaExceeded:
        'Дневной лимит бесплатного API-ключа Gemini (20 запросов в день) исчерпан. Пожалуйста, используйте форму записи на сайте или напишите в WhatsApp (+1 312 909-3646).',
      retryBtn: 'Повторить попытку',
    },
    footer: {
      rights: 'Все права защищены.',
      city: 'Шаумбург, Иллинойс',
      masterCredit: 'Премиум барбершоп',
    },
  },
  en: {
    nav: {
      about: 'About',
      services: 'Services',
      master: 'Master',
      reviews: 'Reviews',
      contact: 'Contact',
      bookCta: 'Book Now',
    },
    promoBanner: 'Schaumburg Luxury Barbershop · Book online →',
    hero: {
      locationLine: 'Schaumburg, Illinois',
      headline: '996 — PREMIUM BARBERSHOP',
      slogan: '"Your Style — Our Craft!"',
      subtitle: 'Bespoke luxury haircuts for gentlemen and boys in Schaumburg. Unrushed precision, warm towel finish, and true craft.',
      primaryCta: 'Book Now',
      whatsappCta: 'WhatsApp',
      hoursLabel: 'Hours',
      hoursShort: 'Mon–Sat: 10:00–19:00 · Sun: 10:00–17:00',
    },
    heroStats: [
      { value: '4.9', hasStar: true, label: '300+ Reviews in Schaumburg' },
      { value: '5,000+', label: 'Loyal Clients' },
      { value: '10+', label: 'Years Experience' },
    ],
    heroCard: {
      statusOpenToday: 'OPEN TODAY',
      statusOpenTomorrow: 'OPEN TOMORROW',
      titleToday: 'OPEN SLOTS TODAY',
      titleTomorrow: 'OPEN SLOTS TOMORROW',
      subtitle: 'Tap a time to book in 30 seconds',
      hoursFooter: 'Mon–Sat 10:00–19:00 · Sun 10:00–17:00',
      addressFooter: 'Schaumburg, 416 W Higgins Rd',
      noSlots: 'Checking live slots...',
    },
    marqueeItems: [
      'FADE',
      'SKIN FADE',
      'BEARD',
      'RAZOR SHAVE',
      'LINE UP',
      'STYLING',
      'FACIAL',
    ],
    about: {
      kicker: 'About Us',
      title: 'Precision craftsmanship and tailored hospitality',
      description:
        '996 Barbershop is a private luxury barbershop in Schaumburg. Our master barber delivers individualized grooming tailored to your facial structure, hair texture, and lifestyle.',
      pillars: [
        {
          value: '10+',
          label: 'Years Experience',
          detail: 'Over a decade of refined artistry across classic and modern barbering.',
        },
        {
          value: '5,000+',
          label: 'Loyal Clients',
          detail: 'Trusted by thousands of gentlemen and families across Schaumburg.',
        },
        {
          value: '100%',
          label: 'Master Quality',
          detail: 'Sterilized Japanese steel shears, razor-sharp fades, zero shortcuts.',
        },
        {
          value: '1 : 1',
          label: 'Personal Care',
          detail: 'Unrushed one-on-one sessions with your master barber.',
        },
      ],
    },
    services: {
      kicker: 'Services & Pricing',
      title: 'Transparent rates, signature precision',
      subtitle:
        'Every appointment includes consultation, precision cut, clean neck finish, and styling.',
      bookServiceBtn: 'Select Service',
      durationUnit: 'min',
    },
    master: {
      kicker: 'Master Barber',
      name: '996 Barbershop',
      role: 'Founder & Sole Master Barber · Schaumburg',
      bio: 'At 996 Barbershop, you are always in the hands of a dedicated master barber. With over 10 years of experience and 5,000+ regular clients, every haircut receives undivided mastery.',
      highlights: [
        {
          title: '10 Years of Experience',
          detail: 'Deep mastery across straight, wavy, thick, and fine hair textures.',
        },
        {
          title: 'Professional Haircuts',
          detail: 'Balanced proportions that grow out cleanly weeks after your visit.',
        },
        {
          title: 'Modern Styles',
          detail: 'From timeless executive side parts to seamless modern skin fades.',
        },
        {
          title: 'High-Quality Service',
          detail: 'Private luxury studio atmosphere with strict punctuality and hygiene.',
        },
      ],
      cta: 'Book with the master',
    },
    hours: {
      kicker: 'Hours & Location',
      title: 'Open seven days a week in Schaumburg',
      monSatLabel: 'Monday – Saturday',
      monSatTime: '10:00 – 19:00',
      sunLabel: 'Sunday',
      sunTime: '10:00 – 17:00',
      addressLabel: 'Schaumburg Studio',
      addressValue: '416 W Higgins Rd, Schaumburg, IL 60195',
    },
    booking: {
      kicker: 'Online Booking',
      title: 'Reserve your chair in seconds',
      subtitle: 'Pick your service, preferred day, and live open time slot with instant confirmation.',
      stepService: '1. Select Service',
      stepDate: '2. Select Date',
      stepTime: '3. Select Time',
      stepDetails: '4. Your Details',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g., Marcus Bennett',
      phoneLabel: 'Phone Number',
      phonePlaceholder: '+1 (312) 000-0000',
      confirmBtn: 'Confirm Booking',
      submittingBtn: 'Confirming...',
      loadingSlots: 'Checking live availability...',
      noSlots: 'No open slots left on this date. Please select another day.',
      slotTaken: 'Booked',
      sundayNote: 'Sunday hours: 10:00–17:00',
      weekdayNote: 'Mon–Sat hours: 10:00–19:00',
      validationError: 'Please select an available time slot and enter your name and phone number.',
      successTitle: 'Appointment Confirmed',
      successSubtitle: 'Your master barber looks forward to welcoming you.',
      refLabel: 'Confirmation Code',
      bookAnother: 'Book Another Visit',
      sendWhatsApp: 'Send to WhatsApp',
      todayTag: 'Today',
      tomorrowTag: 'Tomorrow',
      payBtn: 'Pay online',
      payAtShopBtn: 'Book, pay at the shop',
      zelleBtn: 'Pay with Zelle',
      zelleTitle: 'Pay with Zelle',
      zelleAmountLabel: 'Amount',
      zelleRecipientLabel: 'Recipient (phone or e-mail)',
      zelleNameLabel: 'Recipient name',
      zelleMemoLabel: 'Memo',
      zelleNote: 'Your booking is confirmed. Send the amount with Zelle from your bank app and put the booking number in the memo. The master will check the transfer.',
      zelleAwaiting: 'Zelle payment pending',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      redirectingToPayment: 'Redirecting to payment...',
      paymentChecking: 'Checking your payment...',
      paymentPaid: 'Paid online',
      paymentCancelled: 'Payment cancelled — the time is free again. You can pick another time.',
      paymentFailed: 'We could not check the payment. Please message us on WhatsApp: +1 (312) 909-3646.',
      testModeNote: 'Test payment (Stripe sandbox): use card 4242 4242 4242 4242, any future expiry date and any CVC.',
    },
    gallery: {
      kicker: 'The master\'s work',
      title: 'Craft by @barber.amerika',
      subtitle: 'Recent cuts, precision scissor work, and our Schaumburg studio aesthetic.',
      followInstagram: 'View Instagram',
      items: [
        {
          id: 'work-1',
          title: 'Fade with design',
          caption: 'Sharp line and a smooth blend',
          category: 'Skin fade · $40',
        },
        {
          id: 'work-2',
          title: 'Textured crop',
          caption: 'Skin fade on the sides, texture on top',
          category: 'Men\'s haircut · $35',
        },
        {
          id: 'work-3',
          title: 'High fade',
          caption: 'Clean outline and crisp lines',
          category: 'Skin fade · $40',
        },
        {
          id: 'work-4',
          title: 'The master\'s tools',
          caption: 'Clean and sterilized for every client',
          category: '996 Barbershop',
        },
        {
          id: 'work-5',
          title: 'Beard trim',
          caption: 'Beard shape and a sharp line-up',
          category: 'Beard · $20',
        },
        {
          id: 'work-6',
          title: 'The master at work',
          caption: 'Our studio in Schaumburg',
          category: 'Haircut + beard · $50',
        },
        {
          id: 'work-7',
          title: 'Clean fade',
          caption: 'Back view — low fade',
          category: 'Men\'s haircut · $35',
        },
        {
          id: 'work-8',
          title: 'Taper & texture',
          caption: 'Light taper for curly hair',
          category: 'Cut + wash + style · $40',
        },
        {
          id: 'work-9',
          title: 'Mid fade',
          caption: 'Fade and beard in one style',
          category: 'Skin fade · $40',
        },
      ],
    },
    testimonials: {
      kicker: 'Client Testimonials',
      title: 'Trusted across Schaumburg',
      items: [
        {
          name: 'Nurbek Sydykov',
          role: 'Logistics Director, Hoffman Estates',
          service: 'Skin Fade · $40',
          quote:
            'I have been coming exclusively here in Schaumburg for four years. Always right on schedule, and the fade stays crisp for over two weeks.',
        },
        {
          name: 'Daniel Kowalski',
          role: 'Principal Architect, Schaumburg',
          service: 'Skin Fade · $40',
          quote:
            'It is rare to find a calm, private studio where every millimeter matters. The scissor-over-comb work here is unmatched in Schaumburg.',
        },
        {
          name: 'Aibek & Emir Kasymov',
          role: 'Father & 7-Year-Old Son, Lincoln Park',
          service: 'Haircut (men) · $35',
          quote:
            'My son used to dread haircuts, but the master’s patience changed everything. Now we book our appointments together every month.',
        },
      ],
    },
    contact: {
      kicker: 'Contact',
      title: 'Connect with 996 Barbershop',
      subtitle: 'Reach out directly on Instagram, WhatsApp, phone, or get directions in Schaumburg.',
      instagramBtn: 'Instagram',
      instagramHandle: '@barber.amerika',
      whatsappBtn: 'WhatsApp',
      whatsappSub: '+1 (312) 909-3646',
      mapsBtn: 'Google Maps',
      mapsSub: '416 W Higgins Rd, Schaumburg',
      callBtn: 'Call Studio',
      callSub: '+1 (312) 909-3646',
      emailBtn: 'E-mail',
      mapTitle: 'Interactive Map · Schaumburg',
      mapOpenBtn: 'Open in Google Maps',
    },
    chat: {
      launcherLabel: 'AI Concierge',
      title: '996 Barbershop AI Concierge',
      subtitle: 'Russian · Kyrgyz · English',
      welcomeMessage:
        'Welcome to 996 Barbershop Schaumburg! Ask me about haircut pricing, studio hours, live available times, or let me help you book an appointment.',
      inputPlaceholder: 'Ask anything (e.g., Any free slots today?)...',
      sendBtn: 'Send',
      thinking: 'Preparing reply...',
      openBookingBtn: 'Go to Booking Form',
      openWhatsappBtn: 'Message on WhatsApp',
      quickPrompts: [
        'What are your prices?',
        'Any open times today?',
        'What are your working hours?',
      ],
      errorFallback:
        'Unable to reach the AI Concierge right now. Please message us directly on WhatsApp.',
      quotaExceeded:
        'The free-tier Gemini API daily limit (20 requests/day) has been reached. Please use the online booking form or message us on WhatsApp (+1 312 909-3646).',
      retryBtn: 'Try again',
    },
    footer: {
      rights: 'All rights reserved.',
      city: 'Schaumburg, Illinois',
      masterCredit: 'Premium Barbershop',
    },
  },
  ar: {
    nav: {
      about: 'من نحن',
      services: 'الخدمات',
      master: 'الحلاق',
      reviews: 'الآراء',
      contact: 'اتصل بنا',
      bookCta: 'احجز الآن',
    },
    promoBanner: 'صالون حلاقة فاخر في شاومبرغ · احجز أونلاين ←',
    hero: {
      locationLine: 'شاومبرغ، إلينوي',
      headline: '996 — صالون حلاقة فاخر',
      slogan: '«أسلوبك — إتقاننا!»',
      subtitle: 'قصّات فاخرة للرجال والأولاد في شاومبرغ. اهتمام بكل التفاصيل، منشفة ساخنة وحلاق محترف.',
      primaryCta: 'احجز الآن',
      whatsappCta: 'واتساب',
      hoursLabel: 'ساعات العمل',
      hoursShort: 'الإثنين–السبت: ⁦10:00–19:00⁩ · الأحد: ⁦10:00–17:00⁩',
    },
    heroStats: [
      { value: '4.9', hasStar: true, label: 'أكثر من 300 تقييم في شاومبرغ' },
      { value: '5,000+', label: 'عميل دائم' },
      { value: '10+', label: 'سنوات خبرة' },
    ],
    heroCard: {
      statusOpenToday: 'متاح اليوم',
      statusOpenTomorrow: 'متاح غدًا',
      titleToday: 'مواعيد متاحة اليوم',
      titleTomorrow: 'مواعيد متاحة غدًا',
      subtitle: 'اضغط على الوقت — الحجز خلال 30 ثانية',
      hoursFooter: 'الإثنين–السبت ⁦10:00–19:00⁩ · الأحد ⁦10:00–17:00⁩',
      addressFooter: 'شاومبرغ، ⁦416 W Higgins Rd⁩',
      noSlots: 'جارٍ التحقق من المواعيد...',
    },
    marqueeItems: [
      'فيد',
      'سكين فيد',
      'اللحية',
      'الحلاقة بالموس',
      'تحديد الخط',
      'التصفيف',
      'تنظيف البشرة',
    ],
    about: {
      kicker: 'من نحن',
      title: 'إتقان في كل خط وخدمة شخصية',
      description:
        '⁦996 Barbershop⁩ صالون حلاقة فاخر في شاومبرغ. يصمّم حلاقنا القصّة حسب شكل الوجه ونوع الشعر وأسلوب حياتك.',
      pillars: [
        {
          value: '10+',
          label: 'سنوات خبرة',
          detail: 'أكثر من عشر سنوات من الإتقان في القصّات الكلاسيكية والعصرية.',
        },
        {
          value: '5,000+',
          label: 'عميل دائم',
          detail: 'ثقة آلاف الرجال والعائلات في شاومبرغ.',
        },
        {
          value: '100%',
          label: 'جودة عالية',
          detail: 'أدوات معقّمة، مقصّات يابانية ومستحضرات فاخرة.',
        },
        {
          value: '1 : 1',
          label: 'اهتمام شخصي',
          detail: 'جلسة خاصة مع الحلاق دون استعجال.',
        },
      ],
    },
    services: {
      kicker: 'الخدمات والأسعار',
      title: 'أسعار واضحة ونتيجة فاخرة',
      subtitle: 'كل خدمة تشمل الاستشارة والقصّ الدقيق وتحديد الخطوط والتصفيف.',
      bookServiceBtn: 'اختر الخدمة',
      durationUnit: 'دقيقة',
    },
    master: {
      kicker: 'الحلاق الرئيسي',
      name: '⁦996 Barbershop⁩',
      role: 'المؤسس والحلاق الوحيد · شاومبرغ',
      bio: 'في ⁦996 Barbershop⁩ يستقبلك حلاق محترف بخبرة تزيد على 10 سنوات وآلاف العملاء الدائمين، مع اهتمام كامل بكل قصّة.',
      highlights: [
        {
          title: '10 سنوات خبرة',
          detail: 'إتقان التعامل مع كل أنواع الشعر والتدرّجات المعقّدة.',
        },
        {
          title: 'قصّات احترافية',
          detail: 'قصّة تحافظ على شكلها لأسابيع بعد الزيارة.',
        },
        {
          title: 'أساليب عصرية',
          detail: 'من الكلاسيكية الرسمية إلى أحدث قصّات الفيد.',
        },
        {
          title: 'خدمة مميّزة',
          detail: 'أجواء خاصة ومريحة، دقّة في المواعيد ونظافة تامة.',
        },
      ],
      cta: 'احجز عند الحلاق',
    },
    hours: {
      kicker: 'المواعيد والعنوان',
      title: 'أوقات مناسبة لزيارتك',
      monSatLabel: 'الإثنين – السبت',
      monSatTime: '⁦10:00 – 19:00⁩',
      sunLabel: 'الأحد',
      sunTime: '⁦10:00 – 17:00⁩',
      addressLabel: 'الصالون في شاومبرغ',
      addressValue: '⁦416 W Higgins Rd, Schaumburg, IL 60195⁩',
    },
    booking: {
      kicker: 'الحجز أونلاين',
      title: 'احجز زيارتك خلال دقيقة',
      subtitle: 'اختر الخدمة واليوم والوقت المتاح مع تأكيد فوري.',
      stepService: '1. اختر الخدمة',
      stepDate: '2. اختر التاريخ',
      stepTime: '3. اختر الوقت',
      stepDetails: '4. بياناتك',
      nameLabel: 'الاسم',
      namePlaceholder: 'مثال: أحمد علي',
      phoneLabel: 'رقم الهاتف',
      phonePlaceholder: '⁦+1 (312) 000-0000⁩',
      confirmBtn: 'تأكيد الحجز',
      submittingBtn: 'جارٍ التأكيد...',
      loadingSlots: 'جارٍ التحقق من المواعيد المتاحة...',
      noSlots: 'لا توجد مواعيد متاحة في هذا اليوم. اختر يومًا آخر.',
      slotTaken: 'محجوز',
      sundayNote: 'الأحد: ⁦10:00–17:00⁩',
      weekdayNote: 'الإثنين–السبت: ⁦10:00–19:00⁩',
      validationError: 'اختر وقتًا متاحًا وأدخل الاسم ورقم الهاتف.',
      successTitle: 'تم تأكيد الحجز',
      successSubtitle: 'الحلاق بانتظارك.',
      refLabel: 'رقم الحجز',
      bookAnother: 'حجز جديد',
      sendWhatsApp: 'إرسال إلى واتساب',
      todayTag: 'اليوم',
      tomorrowTag: 'غدًا',
      payBtn: 'ادفع أونلاين',
      payAtShopBtn: 'احجز وادفع في الصالون',
      zelleBtn: 'ادفع عبر Zelle',
      zelleTitle: 'الدفع عبر Zelle',
      zelleAmountLabel: 'المبلغ',
      zelleRecipientLabel: 'المستلم (هاتف أو بريد)',
      zelleNameLabel: 'اسم المستلم',
      zelleMemoLabel: 'ملاحظة التحويل',
      zelleNote: 'تم تأكيد الحجز. أرسل المبلغ عبر Zelle من تطبيق البنك واكتب رقم الحجز في الملاحظة. سيتحقق الحلاق من التحويل.',
      zelleAwaiting: 'بانتظار الدفع عبر Zelle',
      copyBtn: 'نسخ',
      copiedBtn: 'تم النسخ',
      redirectingToPayment: 'جارٍ الانتقال إلى الدفع...',
      paymentChecking: 'جارٍ التحقق من الدفع...',
      paymentPaid: 'تم الدفع أونلاين',
      paymentCancelled: 'تم إلغاء الدفع — الوقت متاح من جديد. يمكنك اختيار وقت آخر.',
      paymentFailed: 'تعذّر التحقق من الدفع. راسلنا على واتساب: ⁦+1 (312) 909-3646⁩.',
      testModeNote: 'دفع تجريبي (Stripe sandbox): البطاقة 4242 4242 4242 4242، أي تاريخ مستقبلي وأي CVC.',
    },
    gallery: {
      kicker: 'أعمال الحلاق',
      title: 'أعمال @barber.amerika',
      subtitle: 'أحدث القصّات وأجواء صالوننا في شاومبرغ.',
      followInstagram: 'افتح إنستغرام',
      items: [
        {
          id: 'work-1',
          title: 'فيد مع رسمة',
          caption: 'خط حاد وتدرّج ناعم',
          category: 'سكين فيد · ⁦$40⁩',
        },
        {
          id: 'work-2',
          title: 'قصّة كروب',
          caption: 'سكين فيد على الجانبين وتكسير في الأعلى',
          category: 'قصّة رجالية · ⁦$35⁩',
        },
        {
          id: 'work-3',
          title: 'فيد عالٍ',
          caption: 'حدود نظيفة وخطوط دقيقة',
          category: 'سكين فيد · ⁦$40⁩',
        },
        {
          id: 'work-4',
          title: 'أدوات الحلاق',
          caption: 'نظيفة ومعقّمة لكل عميل',
          category: '⁦996 Barbershop⁩',
        },
        {
          id: 'work-5',
          title: 'تهذيب اللحية',
          caption: 'تشكيل اللحية وتحديد دقيق',
          category: 'اللحية · ⁦$20⁩',
        },
        {
          id: 'work-6',
          title: 'الحلاق أثناء العمل',
          caption: 'صالوننا في شاومبرغ',
          category: 'قصّة + لحية · ⁦$50⁩',
        },
        {
          id: 'work-7',
          title: 'تدرّج نظيف',
          caption: 'من الخلف — فيد منخفض',
          category: 'قصّة رجالية · ⁦$35⁩',
        },
        {
          id: 'work-8',
          title: 'تيبر مع تكسير',
          caption: 'تيبر خفيف للشعر المجعّد',
          category: 'قصّة + غسيل + تصفيف · ⁦$40⁩',
        },
        {
          id: 'work-9',
          title: 'فيد متوسط',
          caption: 'فيد ولحية بأسلوب واحد',
          category: 'سكين فيد · ⁦$40⁩',
        },
      ],
    },
    testimonials: {
      kicker: 'آراء العملاء',
      title: 'ثقة ضيوفنا في شاومبرغ',
      items: [
        {
          name: 'نوربيك سيديكوف',
          role: 'مدير شركة لوجستية، Hoffman Estates',
          service: 'سكين فيد · ⁦$40⁩',
          quote: 'أحلق هنا منذ أربع سنوات. دائمًا في الموعد، والفيد يحافظ على شكله أكثر من أسبوعين.',
        },
        {
          name: 'Daniel Kowalski',
          role: 'مهندس معماري، شاومبرغ',
          service: 'سكين فيد · ⁦$40⁩',
          quote: 'كنت أبحث عن صالون هادئ يهتم بالتفاصيل. العمل بالمقص هنا على أعلى مستوى.',
        },
        {
          name: 'أيبيك وأمير قاسيموف',
          role: 'أب وابنه (7 سنوات)، Lincoln Park',
          service: 'قصّة رجالية · ⁦$35⁩',
          quote: 'كان ابني يخاف من الحلاقة، أما هنا فكل شيء يمرّ بهدوء وابتسامة. الآن نأتي معًا.',
        },
      ],
    },
    contact: {
      kicker: 'اتصل بنا',
      title: 'تواصل معنا',
      subtitle: 'اختر الطريقة المناسبة للتواصل أو الوصول إلينا.',
      instagramBtn: 'إنستغرام',
      instagramHandle: '@barber.amerika',
      whatsappBtn: 'واتساب',
      whatsappSub: '⁦+1 (312) 909-3646⁩',
      mapsBtn: 'خرائط Google',
      mapsSub: '⁦416 W Higgins Rd, Schaumburg⁩',
      callBtn: 'اتصل',
      callSub: '⁦+1 (312) 909-3646⁩',
      emailBtn: 'البريد الإلكتروني',
      mapTitle: 'خريطة تفاعلية · شاومبرغ',
      mapOpenBtn: 'افتح في خرائط Google',
    },
    chat: {
      launcherLabel: 'المساعد الذكي',
      title: 'مساعد ⁦996 Barbershop⁩',
      subtitle: 'العربية · English · Русский',
      welcomeMessage:
        'أهلًا بك في ⁦996 Barbershop⁩! اسألني عن الأسعار وساعات العمل والمواعيد المتاحة، أو دعني أساعدك في الحجز.',
      inputPlaceholder: 'اكتب سؤالك (مثلًا: هل توجد مواعيد اليوم؟)...',
      sendBtn: 'إرسال',
      thinking: 'جارٍ تحضير الرد...',
      openBookingBtn: 'الانتقال إلى الحجز',
      openWhatsappBtn: 'راسلنا على واتساب',
      quickPrompts: ['ما هي الأسعار؟', 'هل توجد مواعيد اليوم؟', 'ما هي ساعات العمل؟'],
      errorFallback: 'المساعد غير متاح الآن. راسلنا مباشرة على واتساب.',
      quotaExceeded: 'تم بلوغ الحد اليومي للمساعد. استخدم نموذج الحجز أو راسلنا على واتساب (⁦+1 312 909-3646⁩).',
      retryBtn: 'إعادة المحاولة',
    },
    footer: {
      rights: 'جميع الحقوق محفوظة.',
      city: 'شاومبرغ، إلينوي',
      masterCredit: 'صالون حلاقة فاخر',
    },
  },
};
