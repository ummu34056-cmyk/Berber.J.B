import type { LangCode, ServiceId } from '../lib/bookingStore';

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
    items: Record<
      ServiceId,
      {
        index: string;
        name: string;
        price: string;
        duration: string;
        description: string;
        features: string[];
      }
    >;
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
  };
  gallery: {
    kicker: string;
    title: string;
    subtitle: string;
    followInstagram: string;
    items: Omit<GalleryItem, 'src'>[];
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
  brand: 'КАЙЧЫ',
  phoneDisplay: '+1 (312) 909-3646',
  phoneHref: 'tel:+13129093646',
  whatsappUrl: 'https://wa.me/13129093646',
  instagramUrl: 'https://instagram.com/barber.amerika',
  instagramHandle: '@barber.amerika',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=418+N+State+St+Chicago+IL+60654',
  address: '418 N State St, River North, Chicago, IL 60654',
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
    promoBanner: 'Чикагодогу премиум барбершоп · Мастер Кайчыга онлайн жазылуу →',
    hero: {
      locationLine: 'Чикаго, Иллинойс · River North',
      headline: 'КАЙЧЫ — ПРЕМИУМ БАРБЕРШОП',
      slogan: '«Сиздин стилиңиз — биздин чеберчилик!»',
      subtitle: 'Чикагодогу эркектер жана балдар үчүн премиум чач кыркуу кызматы. Өзүңүзгө бөлгөн убакыт, ысык сүлгү жана өз ишин билген мастер.',
      primaryCta: 'Жазылуу',
      whatsappCta: 'WhatsApp',
      hoursLabel: 'Иш убактысы',
      hoursShort: 'Дүй–Иш: 09:00–20:00 · Жек: 10:00–18:00',
    },
    heroStats: [
      { value: '4.9', hasStar: true, label: 'Чикагодо 300+ пикир' },
      { value: '5 000+', label: 'туруктуу кардар' },
      { value: '10+', label: 'жылдык тажрыйба' },
    ],
    heroCard: {
      statusOpenToday: 'АЗЫР БОШ',
      statusOpenTomorrow: 'ЭРТЕҢ БОШ',
      titleToday: 'БҮГҮН БОШ УБАКЫТ',
      titleTomorrow: 'ЭРТЕҢ БОШ УБАКЫТ',
      subtitle: 'Убакытты басыңыз, 30 секундада жазыласыз',
      hoursFooter: 'Дүй–Иш 09:00–20:00 · Жек 10:00–18:00',
      addressFooter: 'Чикаго, 418 N State St',
      noSlots: 'Бош убакыттар жаңыланууда...',
    },
    marqueeItems: [
      'ФЕЙД',
      'КЛАССИКА',
      'САКАЛ',
      'УСТАРА',
      'КРОП',
      'БАЛДАР ЧАЧЫ',
      'СКИН-ФЕЙД',
    ],
    about: {
      kicker: 'Биз жөнүндө',
      title: 'Ар бир деталда тактык жана люкс мамиле',
      description:
        'КАЙЧЫ — Чикагонун жүрөгүндө жайгашкан жеке премиум барбершоп. Мастер Кайчы ар бир кардардын баш түзүлүшүнө, чач түрүнө жана жеке стилине жараша кемчиликсиз кызмат көрсөтөт.',
      pillars: [
        {
          value: '10+',
          label: 'Жылдык тажрыйба',
          detail: 'Классикалык жана заманбап чач кыркууда он жылдан ашык чеберчилик.',
        },
        {
          value: '5,000+',
          label: 'Туруктуу кардар',
          detail: 'Чикагодогу миңдеген эркектердин жана ата-энелердин ишенимине ээ.',
        },
        {
          value: '100%',
          label: 'Жогорку сапат',
          detail: 'Стерилдүү премиум шаймандар, жапон болот кайчылары жана так сызыктар.',
        },
        {
          value: '1 : 1',
          label: 'Жеке мамиле',
          detail: 'Шашылышсыз, тынч атмосферада толук көңүл буруу — мастер Кайчы.',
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
      items: {
        kids: {
          index: '01',
          name: 'Балдарга чач кыркуу',
          price: '$30',
          duration: '45',
          description:
            'Балдар үчүн тынч, сабырдуу жана кылдат мамиледеги заманбап же классикалык чач кыркуу.',
          features: [
            'Балага ыңгайлуу жумшак кресло жана жылуу мамиле',
            'Мектепке жана майрамдарга ылайыктуу таза стиль',
            'Кайчы жана машинка менен так иштөө',
          ],
        },
        adults: {
          index: '02',
          name: 'Чоңдорго чач кыркуу',
          price: '$50',
          duration: '60',
          description:
            'Сиздин жүзүңүзгө жана стилиңизге шайкеш келген заманбап фейд, классикалык же бизнес чач кыркуу.',
          features: [
            'Жеке стиль боюнча кеңеш берүү',
            'Так Skin Fade, Taper же кайчы техникасы',
            'Жылуу сүлгү жана премиум стайлинг менен жыйынтыктоо',
          ],
        },
      },
    },
    master: {
      kicker: 'Башкы мастер',
      name: 'Кайчы',
      role: 'Негиздөөчү жана жалгыз мастер · Чикаго',
      bio: 'КАЙЧЫ студиясында сизди бир гана тажрыйбалуу чебер — мастер Кайчы кабыл алат. 10 жылдан ашык эл аралык тажрыйба, миңдеген ыраазы кардарлар жана ар бир чач кыркууга болгон терең жоопкерчилик.',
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
      cta: 'Кайчыга жазылуу',
    },
    hours: {
      kicker: 'Иш убактысы жана дарек',
      title: 'Сиз үчүн ыңгайлуу график',
      monSatLabel: 'Дүйшөмбү – Ишемби',
      monSatTime: '09:00 – 20:00',
      sunLabel: 'Жекшемби',
      sunTime: '10:00 – 18:00',
      addressLabel: 'Чикаго студиясы',
      addressValue: '418 N State St, River North, Chicago, IL 60654',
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
      sundayNote: 'Жекшемби графиги: 10:00–18:00',
      weekdayNote: 'Күндүзгү график: 09:00–20:00',
      validationError: 'Атыңызды жана телефон номериңизди туура киргизип, бош убакытты тандаңыз.',
      successTitle: 'Жазылуу ийгиликтүү ырасталды',
      successSubtitle: 'Мастер Кайчы сизди белгиленген убакытта күтөт.',
      refLabel: 'Брон номери',
      bookAnother: 'Дагы жазылуу',
      sendWhatsApp: 'WhatsAppка жөнөтүү',
      todayTag: 'Бүгүн',
      tomorrowTag: 'Эртең',
    },
    gallery: {
      kicker: 'Instagram галерея',
      title: '@barber.amerika эмгектери',
      subtitle: 'Чикагодогу студиябыздан жаңы стилдер, так фейддер жана люкс атмосфера.',
      followInstagram: 'Instagramга өтүү',
      items: [
        {
          id: 'fade',
          title: 'Executive Skin Fade',
          caption: 'Так сызыктар жана жылмакай өтүү',
          category: 'Чоңдорго чач кыркуу · $50',
        },
        {
          id: 'scissor',
          title: 'Precision Scissor Work',
          caption: 'Жапон болот кайчылары менен классикалык чеберчилик',
          category: 'Мастер Кайчы',
        },
        {
          id: 'kids',
          title: 'Junior Gentleman Cut',
          caption: 'Балдар үчүн тыкан жана заманбап чач кыркуу',
          category: 'Балдарга чач кыркуу · $30',
        },
        {
          id: 'tools',
          title: 'Obsidian & Gold Craft',
          caption: 'Ар бир сеанста стерилдүү премиум шаймандар',
          category: 'Чикаго студиясы',
        },
      ],
    },
    testimonials: {
      kicker: 'Кардарлардын пикирлери',
      title: 'Чикагодогу кардарлардын ишеними',
      items: [
        {
          name: 'Нурбек Сыдыков',
          role: 'Логистика компаниясынын директору, Chicago Loop',
          service: 'Чоңдорго чач кыркуу · $50',
          quote:
            'Чикагодо 4 жылдан бери Кайчыга гана келем. Ар дайым так убагында кабыл алат, фейд эки жума бою формасын жоготпойт.',
        },
        {
          name: 'Daniel Kowalski',
          role: 'Архитектор, River North',
          service: 'Чоңдорго чач кыркуу · $50',
          quote:
            'Бүт шаардан ушундай тынч жана деталдарга көңүл бурган мастер таппай жүргөм. Кайчы менен иштөө деңгээли эң жогору.',
        },
        {
          name: 'Айбек & Эмир Касымов',
          role: 'Атасы жана 7 жаштагы уулу, Lincoln Park',
          service: 'Балдарга чач кыркуу · $30',
          quote:
            'Уулум мурун чач алдыргандан коркчу, мастер Кайчынын жумшак мамилесинен кийин өзү суранып келет. Экөөбүз тең бир жерден кырктырабыз.',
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
      mapsSub: '418 N State St, Chicago',
      callBtn: 'Телефон аркылуу байланышуу',
      callSub: '+1 (312) 909-3646',
      mapTitle: 'Интерактивдүү карта · River North',
      mapOpenBtn: 'Картадан ачуу',
    },
    chat: {
      launcherLabel: 'AI Консьерж',
      title: 'КАЙЧЫ AI Консьерж',
      subtitle: 'Кыргызча · Русский · English',
      welcomeMessage:
        'Саламатсызбы! Мен КАЙЧЫ барбершопунун акылдуу жардамчысымын. Баалар, иш убактысы, бош орундар же жазылуу боюнча суроо бериңиз.',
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
      city: 'Чикаго, Иллинойс',
      masterCredit: 'Мастер Кайчы жеке студиясы',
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
    promoBanner: 'Премиум барбершоп в Чикаго · Онлайн-запись к мастеру Кайчы →',
    hero: {
      locationLine: 'Чикаго, Иллинойс · River North',
      headline: 'КАЙЧЫ — ПРЕМИУМ БАРБЕРШОП',
      slogan: '«Ваш стиль — наше мастерство!»',
      subtitle: 'Премиальные стрижки для мужчин и детей в Чикаго. Внимание к каждой детали, горячее полотенце и мастер своего дела.',
      primaryCta: 'Записаться',
      whatsappCta: 'WhatsApp',
      hoursLabel: 'Часы работы',
      hoursShort: 'Пн–Сб: 09:00–20:00 · Вс: 10:00–18:00',
    },
    heroStats: [
      { value: '4.9', hasStar: true, label: '300+ отзывов в Чикаго' },
      { value: '5 000+', label: 'постоянных клиентов' },
      { value: '10+', label: 'лет опыта' },
    ],
    heroCard: {
      statusOpenToday: 'СВОБОДНО СЕГОДНЯ',
      statusOpenTomorrow: 'СВОБОДНО ЗАВТРА',
      titleToday: 'СВОБОДНЫЕ ОКНА СЕГОДНЯ',
      titleTomorrow: 'СВОБОДНЫЕ ОКНА ЗАВТРА',
      subtitle: 'Нажмите на время — запись за 30 секунд',
      hoursFooter: 'Пн–Сб 09:00–20:00 · Вс 10:00–18:00',
      addressFooter: 'Чикаго, 418 N State St',
      noSlots: 'Загрузка свободных окон...',
    },
    marqueeItems: [
      'ФЕЙД',
      'КЛАССИКА',
      'БОРОДА',
      'БРИТЬЁ',
      'КРОП',
      'ДЕТСКАЯ СТРИЖКА',
      'СКИН-ФЕЙД',
    ],
    about: {
      kicker: 'О нас',
      title: 'Безупречность в каждой линии и персональный сервис',
      description:
        'КАЙЧЫ — авторский барбершоп премиум-класса в Чикаго. Мастер Кайчы создает стрижки с учетом формы головы, структуры волос и вашего образа жизни.',
      pillars: [
        {
          value: '10+',
          label: 'Лет опыта',
          detail: 'Более десяти лет отточенного мастерства в классических и современных стрижках.',
        },
        {
          value: '5,000+',
          label: 'Постоянных клиентов',
          detail: 'Доверие тысяч мужчин и семей по всему Чикаго.',
        },
        {
          value: '100%',
          label: 'Высокий стандарт',
          detail: 'Стерильный инструмент, японская сталь и премиальная косметика.',
        },
        {
          value: '1 : 1',
          label: 'Особый подход',
          detail: 'Внимание к деталям без спешки в приватной атмосфере — мастер Кайчы.',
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
      items: {
        kids: {
          index: '01',
          name: 'Детская стрижка',
          price: '$30',
          duration: '45',
          description:
            'Аккуратная и стильная стрижка для мальчиков в спокойной и дружелюбной обстановке.',
          features: [
            'Терпеливый, бережный подход к каждому ребенку',
            'Чистая форма, удобная для школы и праздников',
            'Точная работа ножницами и машинкой',
          ],
        },
        adults: {
          index: '02',
          name: 'Мужская стрижка',
          price: '$50',
          duration: '60',
          description:
            'Классическая или современная мужская стрижка, идеально адаптированная под ваш стиль.',
          features: [
            'Персональный подбор формы стрижки',
            'Чистый Skin Fade, Taper или ножницы',
            'Горячее полотенце и премиальный стайлинг',
          ],
        },
      },
    },
    master: {
      kicker: 'Главный мастер',
      name: 'Кайчы',
      role: 'Основатель и единственный мастер · Чикаго',
      bio: 'В студии КАЙЧЫ работает один-единственный мастер — Кайчы. Более 10 лет профессионального опыта, тысячи постоянных клиентов и абсолютная преданность своему делу.',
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
      cta: 'Записаться к Кайчы',
    },
    hours: {
      kicker: 'График и адрес',
      title: 'Удобное время для вашего визита',
      monSatLabel: 'Понедельник – Суббота',
      monSatTime: '09:00 – 20:00',
      sunLabel: 'Воскресенье',
      sunTime: '10:00 – 18:00',
      addressLabel: 'Студия в Чикаго',
      addressValue: '418 N State St, River North, Chicago, IL 60654',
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
      sundayNote: 'График воскресенья: 10:00–18:00',
      weekdayNote: 'График Пн–Сб: 09:00–20:00',
      validationError: 'Пожалуйста, выберите свободное время и введите имя и телефон.',
      successTitle: 'Запись успешно подтверждена',
      successSubtitle: 'Мастер Кайчы будет ждать вас в выбранное время.',
      refLabel: 'Код брони',
      bookAnother: 'Новая запись',
      sendWhatsApp: 'Отправить в WhatsApp',
      todayTag: 'Сегодня',
      tomorrowTag: 'Завтра',
    },
    gallery: {
      kicker: 'Галерея Instagram',
      title: 'Работы @barber.amerika',
      subtitle: 'Свежие мужские и детские образы из нашей студии в Чикаго.',
      followInstagram: 'Открыть Instagram',
      items: [
        {
          id: 'fade',
          title: 'Executive Skin Fade',
          caption: 'Безупречный контур и плавный переход',
          category: 'Мужская стрижка · $50',
        },
        {
          id: 'scissor',
          title: 'Precision Scissor Work',
          caption: 'Классическая техника японскими ножницами',
          category: 'Мастер Кайчы',
        },
        {
          id: 'kids',
          title: 'Junior Gentleman Cut',
          caption: 'Стильная и аккуратная детская стрижка',
          category: 'Детская стрижка · $30',
        },
        {
          id: 'tools',
          title: 'Obsidian & Gold Craft',
          caption: 'Премиальный стерильный инструмент на каждом приеме',
          category: 'Студия Чикаго',
        },
      ],
    },
    testimonials: {
      kicker: 'Отзывы клиентов',
      title: 'Доверие гостей из Чикаго',
      items: [
        {
          name: 'Нурбек Сыдыков',
          role: 'Директор логистической компании, Chicago Loop',
          service: 'Мужская стрижка · $50',
          quote:
            'Хожу в Чикаго только к Кайчы уже 4 года. Всегда точно по времени, а фейд идеально держит форму больше двух недель.',
        },
        {
          name: 'Daniel Kowalski',
          role: 'Архитектор, River North',
          service: 'Мужская стрижка · $50',
          quote:
            'Долго искал в городе спокойную студию с вниманием к деталям. Работа ножницами у Кайчы — на высшем уровне.',
        },
        {
          name: 'Айбек и Эмир Касымовы',
          role: 'Отец и сын 7 лет, Lincoln Park',
          service: 'Детская стрижка · $30',
          quote:
            'Раньше сын боялся стричься, но с Кайчы все прошло спокойно и с улыбкой. Теперь ходим сюда вдвоем.',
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
      mapsSub: '418 N State St, Chicago',
      callBtn: 'Позвонить',
      callSub: '+1 (312) 909-3646',
      mapTitle: 'Интерактивная карта · River North',
      mapOpenBtn: 'Открыть в Google Картах',
    },
    chat: {
      launcherLabel: 'AI Консьерж',
      title: 'КАЙЧЫ AI Консьерж',
      subtitle: 'Кыргызча · Русский · English',
      welcomeMessage:
        'Здравствуйте! Я умный консьерж барбершопа КАЙЧЫ. Подскажу цены, часы работы, свободные окна и помогу записаться.',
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
      city: 'Чикаго, Иллинойс',
      masterCredit: 'Авторская студия мастера Кайчы',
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
    promoBanner: 'Chicago Luxury Barbershop · Book online with Master Кайчы →',
    hero: {
      locationLine: 'Chicago, Illinois · River North',
      headline: 'КАЙЧЫ — PREMIUM BARBERSHOP',
      slogan: '"Your Style — Our Craft!"',
      subtitle: 'Bespoke luxury haircuts for gentlemen and boys in Chicago. Unrushed precision, warm towel finish, and true craft.',
      primaryCta: 'Book Now',
      whatsappCta: 'WhatsApp',
      hoursLabel: 'Hours',
      hoursShort: 'Mon–Sat: 09:00–20:00 · Sun: 10:00–18:00',
    },
    heroStats: [
      { value: '4.9', hasStar: true, label: '300+ Chicago Reviews' },
      { value: '5,000+', label: 'Loyal Clients' },
      { value: '10+', label: 'Years Experience' },
    ],
    heroCard: {
      statusOpenToday: 'OPEN TODAY',
      statusOpenTomorrow: 'OPEN TOMORROW',
      titleToday: 'OPEN SLOTS TODAY',
      titleTomorrow: 'OPEN SLOTS TOMORROW',
      subtitle: 'Tap a time to book in 30 seconds',
      hoursFooter: 'Mon–Sat 09:00–20:00 · Sun 10:00–18:00',
      addressFooter: 'Chicago, 418 N State St',
      noSlots: 'Checking live slots...',
    },
    marqueeItems: [
      'FADE',
      'CLASSIC',
      'BEARD',
      'RAZOR',
      'CROP',
      'KIDS CUT',
      'SKIN FADE',
    ],
    about: {
      kicker: 'About Us',
      title: 'Precision craftsmanship and tailored hospitality',
      description:
        'КАЙЧЫ is a private luxury barbershop in downtown Chicago. Master Кайчы delivers individualized grooming tailored to your facial structure, hair texture, and lifestyle.',
      pillars: [
        {
          value: '10+',
          label: 'Years Experience',
          detail: 'Over a decade of refined artistry across classic and modern barbering.',
        },
        {
          value: '5,000+',
          label: 'Loyal Clients',
          detail: 'Trusted by thousands of gentlemen and families across Chicago.',
        },
        {
          value: '100%',
          label: 'Master Quality',
          detail: 'Sterilized Japanese steel shears, razor-sharp fades, zero shortcuts.',
        },
        {
          value: '1 : 1',
          label: 'Personal Care',
          detail: 'Unrushed one-on-one sessions led exclusively by Master Кайчы.',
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
      items: {
        kids: {
          index: '01',
          name: 'Kids Haircut',
          price: '$30',
          duration: '45',
          description:
            'Calm, patient, and stylish haircut tailored for young gentlemen in a welcoming chair.',
          features: [
            'Gentle, attentive approach for kids of all ages',
            'Clean, long-lasting cut for school or special events',
            'Precision scissor and clipper detailing',
          ],
        },
        adults: {
          index: '02',
          name: 'Adult Haircut',
          price: '$50',
          duration: '60',
          description:
            'Tailored skin fade, taper, or classic scissor haircut shaped precisely to your features.',
          features: [
            'Personal style and growth-pattern consultation',
            'Crisp Skin Fade, Taper, or bespoke scissor work',
            'Warm towel finish and luxury styling product',
          ],
        },
      },
    },
    master: {
      kicker: 'Master Barber',
      name: 'Кайчы',
      role: 'Founder & Sole Master Barber · Chicago',
      bio: 'At КАЙЧЫ, you are always in the hands of one dedicated master—Кайчы himself. With over 10 years of experience and 5,000+ regular clients, every haircut receives undivided mastery.',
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
      cta: 'Book with Кайчы',
    },
    hours: {
      kicker: 'Hours & Location',
      title: 'Open seven days a week in River North',
      monSatLabel: 'Monday – Saturday',
      monSatTime: '09:00 – 20:00',
      sunLabel: 'Sunday',
      sunTime: '10:00 – 18:00',
      addressLabel: 'Chicago Studio',
      addressValue: '418 N State St, River North, Chicago, IL 60654',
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
      sundayNote: 'Sunday hours: 10:00–18:00',
      weekdayNote: 'Mon–Sat hours: 09:00–20:00',
      validationError: 'Please select an available time slot and enter your name and phone number.',
      successTitle: 'Appointment Confirmed',
      successSubtitle: 'Master Кайчы looks forward to welcoming you.',
      refLabel: 'Confirmation Code',
      bookAnother: 'Book Another Visit',
      sendWhatsApp: 'Send to WhatsApp',
      todayTag: 'Today',
      tomorrowTag: 'Tomorrow',
    },
    gallery: {
      kicker: 'Instagram Gallery',
      title: 'Craft by @barber.amerika',
      subtitle: 'Recent cuts, precision scissor work, and our Chicago studio aesthetic.',
      followInstagram: 'View Instagram',
      items: [
        {
          id: 'fade',
          title: 'Executive Skin Fade',
          caption: 'Razor-sharp temple work and seamless blend',
          category: 'Adult Haircut · $50',
        },
        {
          id: 'scissor',
          title: 'Precision Scissor Work',
          caption: 'Hand-crafted silhouette with Japanese steel shears',
          category: 'Master Кайчы',
        },
        {
          id: 'kids',
          title: 'Junior Gentleman Cut',
          caption: 'Clean, comfortable modern cut for boys',
          category: 'Kids Haircut · $30',
        },
        {
          id: 'tools',
          title: 'Obsidian & Gold Craft',
          caption: 'Curated luxury instruments prepared for every guest',
          category: 'Chicago Studio',
        },
      ],
    },
    testimonials: {
      kicker: 'Client Testimonials',
      title: 'Trusted across Chicago',
      items: [
        {
          name: 'Nurbek Sydykov',
          role: 'Logistics Director, Chicago Loop',
          service: 'Adult Haircut · $50',
          quote:
            'I have been coming exclusively to Кайчы in Chicago for four years. Always right on schedule, and the fade stays crisp for over two weeks.',
        },
        {
          name: 'Daniel Kowalski',
          role: 'Principal Architect, River North',
          service: 'Adult Haircut · $50',
          quote:
            'It is rare to find a calm, private studio where every millimeter matters. Кайчы’s scissor-over-comb work is unmatched in River North.',
        },
        {
          name: 'Aibek & Emir Kasymov',
          role: 'Father & 7-Year-Old Son, Lincoln Park',
          service: 'Kids Haircut · $30',
          quote:
            'My son used to dread haircuts, but Кайчы’s patience changed everything. Now we book our appointments together every month.',
        },
      ],
    },
    contact: {
      kicker: 'Contact',
      title: 'Connect with КАЙЧЫ',
      subtitle: 'Reach out directly on Instagram, WhatsApp, phone, or get directions in Chicago.',
      instagramBtn: 'Instagram',
      instagramHandle: '@barber.amerika',
      whatsappBtn: 'WhatsApp',
      whatsappSub: '+1 (312) 909-3646',
      mapsBtn: 'Google Maps',
      mapsSub: '418 N State St, Chicago',
      callBtn: 'Call Studio',
      callSub: '+1 (312) 909-3646',
      mapTitle: 'Interactive Map · River North',
      mapOpenBtn: 'Open in Google Maps',
    },
    chat: {
      launcherLabel: 'AI Concierge',
      title: 'КАЙЧЫ AI Concierge',
      subtitle: 'Kyrgyz · Russian · English',
      welcomeMessage:
        'Welcome to КАЙЧЫ Chicago! Ask me about haircut pricing, studio hours, live available times, or let me help you book an appointment.',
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
      city: 'Chicago, Illinois',
      masterCredit: 'Private Studio of Master Кайчы',
    },
  },
};
