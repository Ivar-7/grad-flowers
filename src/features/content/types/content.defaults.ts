import { DEFAULT_PRICING } from '../../../../functions/src/app/catalog'
import type { SectionData, SectionId } from './content.schema'

const PICKUP_STATION_NAME =
  'Graduation Event Pickup (exact spot shared via WhatsApp)'

/** What the site shows until an admin saves a section. */
export const SECTION_DEFAULTS: { [K in SectionId]: SectionData<K> } = {
  brand: {
    name: 'Azuri Flowers',
    badge: 'KE',
    whatsappNumber:
      (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(
        /\D/g,
        '',
      ) || '254701638653',
    whatsappDisplay: '0701 638 653',
  },

  hero: {
    eyebrow: 'Hongera, Class of 2026',
    headlineLead: 'Graduation flowers',
    headlineEmphasis: 'in Nairobi.',
    body: 'From single fresh roses to premium bouquets grown by Kenyan farmers. Pay with M-Pesa and pick up at your Nairobi graduation or have flowers delivered to your door.',
    primaryCta: 'Order in 60 seconds',
    secondaryCta: 'See our bouquets',
    promises: [
      'Pay with M-Pesa',
      'Graduation pickup or doorstep delivery',
      'No account needed',
    ],
    mainImage: {
      url: '/images/bouquets/grand-pink-roses.jpg',
      alt: 'Grand pink rose graduation bouquet with greenery, Nairobi',
    },
    thumbnails: [
      {
        url: '/images/bouquets/black-red-roses.jpg',
        alt: 'Red roses with baby’s breath in black and gold wrap',
      },
      {
        url: '/images/bouquets/blush-luxury.jpg',
        alt: 'Blush pink and cream rose graduation bouquet',
      },
      {
        url: '/images/bouquets/hatbox.jpg',
        alt: 'Red and white roses arranged in a black hatbox',
      },
    ],
  },

  menu: {
    eyebrow: 'Our bouquets',
    title: 'Fresh bouquets for every graduate.',
    description:
      'From single fresh roses to premium bouquets, with pickup at your Nairobi graduation or delivery to your door.',
    linkLabel: 'Compare everything',
  },

  howItWorks: {
    eyebrow: 'How it works',
    title: 'Order in a minute. Pick up or get it delivered.',
    steps: [
      {
        title: 'Pick a bouquet',
        body: 'Choose a bouquet design and personalise it with a short card note or a QR voice or video message. No account needed.',
      },
      {
        title: 'Pay with M-Pesa',
        body: 'Choose graduation pickup or address delivery, enter your 07… or 01… M-Pesa number, and approve the prompt on your phone.',
      },
      {
        title: 'Pickup or delivery',
        body: 'For graduation pickup we connect you with an available vendor. For delivery, in-stock bouquets go out same day (small fee) or within 2–4 days when freshly sourced.',
      },
    ],
    qrTitle: 'A card that talks.',
    qrBody:
      'Record a voice note or upload a short video when you order. They scan the card tucked into the bouquet and hear it from you.',
    candyTitle: 'Add something sweet.',
    candyBody:
      'Flip the candy switch on a bouquet and we tuck treats in with the roses.',
  },

  calendar: {
    eyebrow: 'Graduation calendar',
    title: 'Find your ceremony.',
    description:
      'Pre-order for your graduation ceremony or request delivery to your address. Exact pickup points are shared with you after booking.',
    emptyTitle: 'This season’s ceremonies are done.',
    emptyBody:
      'New dates go up as universities announce them. You can still order for address delivery.',
    stations: [
      {
        id: 'tuk',
        campus: 'Technical University of Kenya (TUK)',
        stationName: PICKUP_STATION_NAME,
        nextGraduationDate: '2026-11-24',
        schoolColors: 'Emerald Green & Gold',
      },
      {
        id: 'kise',
        campus: 'Kenya Institute of Special Education (KISE)',
        stationName: PICKUP_STATION_NAME,
        nextGraduationDate: '2026-11-25',
        schoolColors: 'Royal Blue & White',
      },
      {
        id: 'kca',
        campus: 'KCA University',
        stationName: PICKUP_STATION_NAME,
        nextGraduationDate: '2026-11-27',
        schoolColors: 'Navy Blue & Gold',
      },
      {
        id: 'jkuat-juja',
        campus: 'JKUAT (Juja)',
        stationName: PICKUP_STATION_NAME,
        nextGraduationDate: '2026-11-27',
        schoolColors: 'Emerald Green & Gold',
      },
      {
        id: 'kmtc',
        campus: 'Kenya Medical Training College (KMTC)',
        stationName: PICKUP_STATION_NAME,
        nextGraduationDate: '2026-12-04',
        startsAtLocal: '08:00',
      },
      {
        id: 'co-operative-university',
        campus: 'Co-operative University of Kenya',
        stationName: PICKUP_STATION_NAME,
        nextGraduationDate: '2026-12-04',
        startsAtLocal: '08:00',
      },
      {
        id: 'mku-thika',
        campus: 'Mount Kenya University (MKU)',
        stationName: PICKUP_STATION_NAME,
        nextGraduationDate: '2026-12-04',
        startsAtLocal: '09:00',
        schoolColors: 'Royal Blue & White',
      },
      {
        id: 'uon-main',
        campus: 'University of Nairobi (UoN)',
        stationName: PICKUP_STATION_NAME,
        nextGraduationDate: '2026-12-11',
        schoolColors: 'Royal Blue & Gold',
      },
      {
        id: 'ku-main',
        campus: 'Kenyatta University (KU)',
        stationName: PICKUP_STATION_NAME,
        nextGraduationDate: '2026-12-11',
        startsAtLocal: '08:30',
        schoolColors: 'Navy Blue & Gold',
      },
    ],
  },

  jokes: {
    eyebrow: 'Joke of the day',
    title: 'Happy tears are fine. So is a laugh.',
    description:
      'Campus jokes from our bouquet cards. Only a comrade will fully understand.',
    jokes: [
      {
        setup:
          'What did the HELB loan say to the graduate on ceremony morning?',
        punchline:
          '“Hongera sana! Take all the photos today. We’ll talk on Monday.”',
      },
      {
        setup:
          'How do you spot the group project leader at the graduation square?',
        punchline:
          'Their shoulders are still strong from carrying four group members since second year.',
      },
      {
        setup:
          'Why do Kenyan parents arrive at the graduation gate at 5:30 AM?',
        punchline:
          'To make sure the Registrar didn’t misplace that one CAT from 2023.',
      },
      {
        setup: 'Why is a graduation gown the most expensive outfit in Nairobi?',
        punchline:
          'It comes with four years of sukuma wiki, group work and sleepless CAT nights.',
      },
      {
        setup:
          'What is the difference between a first year and a final year project?',
        punchline: 'The project eventually gets bound and submitted on time.',
      },
      {
        setup: 'Why did the graduate bring a ladder to the graduation square?',
        punchline:
          'They heard the degree was of the highest level: First Class.',
      },
    ],
  },

  faq: {
    eyebrow: 'Questions',
    title: 'Asked at the gate, answered here.',
    items: [
      {
        question: 'Do I need an account to order?',
        answer:
          'No. Tap “Order in 60 seconds”, pick your bouquet, choose graduation pickup or address delivery, and enter your 07… or 01… M-Pesa number. You approve the payment prompt on your phone and get your order code straight away.',
      },
      {
        question: 'Can I get my bouquet delivered instead of picking it up?',
        answer:
          'Yes! At checkout you can choose either pickup at the graduation event or delivery to your address. If your bouquet is in stock, we offer same-day delivery for a small delivery fee. If we need to source fresh stems for your order, delivery takes 2–4 days.',
      },
      {
        question: 'How does graduation pickup work?',
        answer:
          'After payment, we connect you with an available vendor for your graduation ceremony and confirm the exact pickup spot with you on WhatsApp/SMS. Show your order code and collect your fresh bouquet.',
      },
      {
        question: 'How does the QR message card work?',
        answer:
          'Classic, Classic Candy and Premium come with a printed QR card. When you order you can record a voice note or upload a video. The graduate scans the card with their phone camera and your message plays.',
      },
      {
        question: 'What is the difference between a Mini and a Mini Candy?',
        answer:
          'The flowers are the same. Mini Candy adds a chocolate and a success card to the Mini. Classic Candy adds Eclairs, toffees, a biscuit and a gift card to the Classic.',
      },
      {
        question: 'Can I design my own bouquet?',
        answer:
          'Yes. Open the bouquet builder, pick your flowers stem by stem, choose a wrap and any extras, and see the price update as you go. We arrange it fresh for your ceremony.',
      },
    ],
  },

  builderPromo: {
    eyebrow: 'Make it yours',
    title: 'Build your own bouquet.',
    description:
      'Pick the flowers, wrap, ribbon and extras yourself, and watch the price add up. Fresh stems, arranged for your ceremony.',
    cta: 'Start building',
    image: {
      url: '/images/bouquets/vase-lilies.jpg',
      alt: 'Fresh lilies and roses arranged in a vase',
    },
  },

  cta: {
    titleLead: 'Their name gets called once.',
    titleEmphasis: 'Be the one holding flowers.',
    body: 'Pick a bouquet, pay with M-Pesa, and collect at the ceremony or get it delivered.',
    buttonLabel: 'Order in 60 seconds',
    image: {
      url: '/images/bouquets/pink-red-roses.jpg',
      alt: 'Pink and red roses',
    },
  },

  catalogPage: {
    badge: 'Hongera! Official Graduation Menu',
    title: 'Graduation Bouquets',
    description:
      'Fresh Kenyan roses, candy upgrades, and scannable QR voice/video message cards, available for graduation event pickup or doorstep delivery.',
    highlights: [
      'Candy Upgrades on Mini, Classic & Premium',
      'Voice & Video QR Cards on Classic & Premium',
      'Event Pickup or Same-Day / 2–4 Day Delivery',
    ],
  },

  footer: {
    blurb:
      'Fresh Kenyan rose bouquets for graduation day. Pay with M-Pesa for pickup at your graduation event or delivery to your address.',
    location: 'Nairobi graduations',
    trust: 'Instant M-Pesa Checkout',
    creditLine: 'for Kenyan graduates & proud families.',
  },

  navigation: {
    home: 'Home',
    bouquets: 'Bouquets',
    build: 'Build Your Own',
    guide: 'Flower Guide',
    reviews: 'Reviews',
    orders: 'My Orders',
    ordersMobile: 'My Orders & Pass',
    orderButton: 'Order in 60s',
    signIn: 'Sign in',
    footerMenuTitle: 'Bouquet Menu',
    footerBuild: 'Build your own bouquet',
    footerSupportTitle: 'Orders & Support',
    footerOrders: 'My Orders & Collection Pass',
    footerGuide: 'Know Your Flowers',
    footerReviews: 'Reviews',
  },

  guide: {
    eyebrow: 'Know your flowers',
    title: 'What is in your bouquet, and what it says.',
    description:
      'Every flower carries a meaning, a season and a few care tricks. Learn what you are gifting, how to keep it fresh, and which stems to pick for the graduate in your life.',
  },

  reviews: {
    eyebrow: 'Reviews',
    title: 'Kind words from graduates and families.',
    description:
      'Real feedback from people who ordered. Bought a bouquet? Tell us how it went.',
  },

  builder: {
    eyebrow: 'Build your own',
    title: 'Design a bouquet stem by stem.',
    description:
      'Choose your flowers, wrap and extras. The price updates as you build, and we arrange it fresh for your ceremony.',
    presets: [
      { name: 'Mini', stems: 10 },
      { name: 'Classic', stems: 20 },
      { name: 'Premium', stems: 40 },
    ],
    ribbonColours: [
      { name: 'Royal Blue', hex: '#1d4ed8' },
      { name: 'Gold', hex: '#d4a017' },
      { name: 'Crimson Red', hex: '#b91c1c' },
      { name: 'Emerald Green', hex: '#047857' },
      { name: 'Purple', hex: '#7e22ce' },
      { name: 'White', hex: '#f5f5f4' },
    ],
  },

  ribbons: {
    eyebrow: 'School colours',
    title: 'Tied in their colours.',
    description:
      'Every bouquet is finished with a ribbon. Pick the one that matches the gown and we’ll tie it on, at no extra cost.',
    image: {
      url: '/images/bouquets/vase-lilies.jpg',
      alt: 'A wrapped bouquet of pale roses',
    },
    matchedText: 'Worn at',
    unmatchedText:
      'Not a school colour at our current stations, but we carry it.',
    cta: 'Order with a ribbon in this colour',
  },

  pricing: DEFAULT_PRICING,
}
