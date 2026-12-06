import {
  PRODUCT_IDS,
  PRODUCT_RANGES,
  type ProductId,
} from '../../../../functions/src/app/catalog'
import type { SectionId } from '@/features/content/types/content.schema'
import type { FieldSpec } from '../types/admin.types'

export interface SectionMeta {
  label: string
  /** Where the visitor sees it. */
  where: string
  fields: readonly FieldSpec[]
}

export const PRODUCT_LABELS: Record<ProductId, string> = {
  single: 'Singles',
  mini: 'Mini',
  'mini-candy': 'Mini Candy',
  classic: 'Classic',
  'classic-candy': 'Classic Candy',
  premium: 'Premium',
  'premium-candy': 'Premium Candy',
}

const text = (key: string, label: string, maxLength?: number): FieldSpec => ({
  kind: 'text',
  key,
  label,
  maxLength,
})

const textarea = (key: string, label: string, rows = 3): FieldSpec => ({
  kind: 'textarea',
  key,
  label,
  rows,
})

const money = (key: string, label: string, help?: string): FieldSpec => ({
  kind: 'number',
  key,
  label,
  min: 0,
  step: 10,
  suffix: 'KSh',
  help,
})

const heading = (): FieldSpec[] => [
  text('eyebrow', 'Small heading above the title', 60),
  text('title', 'Title', 120),
  textarea('description', 'Description'),
]

const pricingFields = (): FieldSpec[] => [
  money(
    'deliveryFeeKsh',
    'Delivery fee',
    'Charged on address-delivery orders.',
  ),
  money(
    'commissionPerOrderKsh',
    'Seller commission per order',
    'Credited to a referral seller for each confirmed order.',
  ),
  {
    kind: 'group',
    key: 'ranges',
    label: 'Bouquet price bands',
    help: 'Every design must be priced inside its bouquet’s band. A candy bouquet costs its plain bouquet’s design price plus the candy surcharge.',
    fields: PRODUCT_IDS.map((id): FieldSpec => ({
      kind: 'group',
      key: id,
      label: PRODUCT_LABELS[id],
      fields: [
        money('min', 'Lowest price'),
        money('max', 'Highest price'),
        ...(PRODUCT_RANGES[id].base
          ? [money('surcharge', 'Candy surcharge')]
          : []),
      ],
    })),
  },
  {
    kind: 'group',
    key: 'custom',
    label: 'Custom bouquet builder',
    fields: [
      {
        kind: 'number',
        key: 'minStems',
        label: 'Fewest stems in a bouquet',
        min: 1,
      },
      {
        kind: 'number',
        key: 'maxStems',
        label: 'Most stems in a bouquet',
        min: 1,
      },
      {
        kind: 'number',
        key: 'maxStemsPerType',
        label: 'Most stems of one flower',
        min: 1,
      },
      money(
        'arrangementFeeKsh',
        'Arranging fee',
        'Added once to every custom bouquet.',
      ),
    ],
  },
]

export const SECTION_META: Record<SectionId, SectionMeta> = {
  brand: {
    label: 'Brand & contact',
    where: 'Header, footer, WhatsApp button and every message to customers',
    fields: [
      text('name', 'Shop name', 60),
      text('badge', 'Country badge (e.g. KE)', 6),
      {
        kind: 'text',
        key: 'whatsappNumber',
        label: 'WhatsApp number (digits only, with country code)',
        placeholder: '254701638653',
        maxLength: 15,
      },
      text('whatsappDisplay', 'WhatsApp number as shown', 30),
    ],
  },

  hero: {
    label: 'Home: hero',
    where: 'Top of the home page',
    fields: [
      text('eyebrow', 'Small line above the headline', 80),
      text('headlineLead', 'Headline, first part', 80),
      text('headlineEmphasis', 'Headline, highlighted part', 80),
      textarea('body', 'Intro paragraph'),
      text('primaryCta', 'Main button', 40),
      text('secondaryCta', 'Second button', 40),
      {
        kind: 'strings',
        key: 'promises',
        label: 'Promises',
        itemLabel: 'Promise',
        maxItems: 6,
      },
      { kind: 'image', key: 'mainImage', label: 'Main photo', folder: 'hero' },
      {
        kind: 'list',
        key: 'thumbnails',
        label: 'Small photos',
        itemLabel: 'Photo',
        maxItems: 3,
        newItem: () => ({ url: '', alt: '' }),
        fields: [{ kind: 'image', label: 'Photo', folder: 'hero' }],
      },
    ],
  },

  menu: {
    label: 'Home: bouquet menu',
    where: 'The bouquet list on the home page',
    fields: [...heading(), text('linkLabel', 'Link text', 40)],
  },

  howItWorks: {
    label: 'Home: how it works',
    where: 'The dark green steps section',
    fields: [
      text('eyebrow', 'Small heading above the title', 60),
      text('title', 'Title', 120),
      {
        kind: 'list',
        key: 'steps',
        label: 'Steps',
        itemLabel: 'Step',
        maxItems: 4,
        itemTitle: (item) => String(item.title ?? ''),
        newItem: () => ({ title: '', body: '' }),
        fields: [
          text('title', 'Step title', 60),
          textarea('body', 'Step description'),
        ],
      },
      text('qrTitle', 'QR card heading', 80),
      textarea('qrBody', 'QR card text'),
      text('candyTitle', 'Candy heading', 80),
      textarea('candyBody', 'Candy text'),
    ],
  },

  calendar: {
    label: 'Graduation calendar',
    where: 'Home page calendar, checkout ceremony list and the hero countdown',
    fields: [
      ...heading(),
      text('emptyTitle', 'Heading when no ceremonies are left', 120),
      textarea('emptyBody', 'Text when no ceremonies are left'),
      {
        kind: 'list',
        key: 'stations',
        label: 'Ceremonies',
        itemLabel: 'Ceremony',
        maxItems: 60,
        itemTitle: (item) =>
          [item.campus, item.nextGraduationDate].filter(Boolean).join(' · '),
        newItem: () => ({
          id: '',
          campus: '',
          stationName:
            'Graduation Event Pickup (exact spot shared via WhatsApp)',
          nextGraduationDate: '',
          startsAtLocal: '',
          startTimeProvisional: false,
          schoolColors: '',
        }),
        fields: [
          {
            kind: 'text',
            key: 'id',
            label: 'Short id (lowercase letters, numbers, dashes)',
            placeholder: 'uon-main',
            maxLength: 60,
          },
          text('campus', 'University or campus', 120),
          text('stationName', 'Pickup description', 160),
          {
            kind: 'text',
            key: 'nextGraduationDate',
            label: 'Ceremony date',
            inputType: 'date',
          },
          {
            kind: 'text',
            key: 'startsAtLocal',
            label: 'Start time (leave empty for 08:00)',
            inputType: 'time',
          },
          {
            kind: 'boolean',
            key: 'startTimeProvisional',
            label: 'Start time is still to be confirmed',
          },
          text('schoolColors', 'School colours (e.g. Royal Blue & Gold)', 80),
        ],
      },
    ],
  },

  jokes: {
    label: 'Home: jokes',
    where: 'The joke card on the home page',
    fields: [
      ...heading(),
      {
        kind: 'list',
        key: 'jokes',
        label: 'Jokes',
        itemLabel: 'Joke',
        maxItems: 40,
        itemTitle: (item) => String(item.setup ?? ''),
        newItem: () => ({ setup: '', punchline: '' }),
        fields: [
          textarea('setup', 'Setup', 2),
          textarea('punchline', 'Punchline', 2),
        ],
      },
    ],
  },

  faq: {
    label: 'Home: questions',
    where: 'The FAQ on the home page',
    fields: [
      text('eyebrow', 'Small heading above the title', 60),
      text('title', 'Title', 120),
      {
        kind: 'list',
        key: 'items',
        label: 'Questions',
        itemLabel: 'Question',
        maxItems: 30,
        itemTitle: (item) => String(item.question ?? ''),
        newItem: () => ({ question: '', answer: '' }),
        fields: [
          text('question', 'Question', 160),
          textarea('answer', 'Answer', 4),
        ],
      },
    ],
  },

  builderPromo: {
    label: 'Home: builder invitation',
    where: 'The “build your own bouquet” banner on the home page',
    fields: [
      ...heading(),
      text('cta', 'Button text', 40),
      { kind: 'image', key: 'image', label: 'Photo', folder: 'builder' },
    ],
  },

  cta: {
    label: 'Home: closing banner',
    where: 'The photo banner at the bottom of the home page',
    fields: [
      text('titleLead', 'Headline, first part', 120),
      text('titleEmphasis', 'Headline, highlighted part', 120),
      textarea('body', 'Text'),
      text('buttonLabel', 'Button text', 40),
      {
        kind: 'image',
        key: 'image',
        label: 'Background photo',
        folder: 'hero',
      },
    ],
  },

  ribbons: {
    label: 'Home: school colours',
    where: 'The ribbon colour picker on the home page',
    fields: [
      ...heading(),
      { kind: 'image', key: 'image', label: 'Photo', folder: 'hero' },
      text('matchedText', 'Text before the campuses that wear the colour', 80),
      text('unmatchedText', 'Text when no campus wears the colour', 200),
      text('cta', 'Button text', 60),
    ],
  },

  catalogPage: {
    label: 'Bouquets page',
    where: 'The heading and highlights at the top of /flowers',
    fields: [
      text('badge', 'Badge', 60),
      text('title', 'Title', 80),
      textarea('description', 'Description'),
      {
        kind: 'strings',
        key: 'highlights',
        label: 'Highlights',
        itemLabel: 'Highlight',
        maxItems: 4,
      },
    ],
  },

  guide: {
    label: 'Flower guide',
    where: 'The heading of the flower guide and its home page preview',
    fields: heading(),
  },

  reviews: {
    label: 'Reviews',
    where: 'The heading of the reviews page and the home page reviews',
    fields: heading(),
  },

  builder: {
    label: 'Bouquet builder',
    where: 'The /build page: heading, quick sizes and ribbon colours',
    fields: [
      ...heading(),
      {
        kind: 'list',
        key: 'presets',
        label: 'Quick sizes',
        itemLabel: 'Size',
        maxItems: 6,
        itemTitle: (item) => String(item.name ?? ''),
        newItem: () => ({ name: '', stems: 12 }),
        fields: [
          text('name', 'Name', 40),
          { kind: 'number', key: 'stems', label: 'Number of stems', min: 1 },
        ],
      },
      {
        kind: 'list',
        key: 'ribbonColours',
        label: 'Ribbon colours',
        itemLabel: 'Colour',
        maxItems: 16,
        itemTitle: (item) => String(item.name ?? ''),
        newItem: () => ({ name: '', hex: '#e11d48' }),
        fields: [
          text('name', 'Name', 40),
          { kind: 'text', key: 'hex', label: 'Colour', inputType: 'color' },
        ],
      },
    ],
  },

  footer: {
    label: 'Footer',
    where: 'The footer on every page',
    fields: [
      textarea('blurb', 'About text'),
      text('location', 'Location line', 60),
      text('trust', 'Trust line', 60),
      text('creditLine', 'Credit line', 100),
    ],
  },

  navigation: {
    label: 'Menu & link names',
    where: 'The top menu, the order button and the footer links on every page',
    fields: [
      text('home', 'Menu: home', 30),
      text('bouquets', 'Menu: bouquets', 30),
      text('build', 'Menu: build your own', 30),
      text('guide', 'Menu: flower guide', 30),
      text('reviews', 'Menu: reviews', 30),
      text('orders', 'Menu: my orders', 30),
      text('ordersMobile', 'Phone menu: my orders', 40),
      text('orderButton', 'Order button', 30),
      text('signIn', 'Sign in button', 30),
      text('footerMenuTitle', 'Footer: bouquet column title', 40),
      text('footerBuild', 'Footer: build your own link', 60),
      text('footerSupportTitle', 'Footer: support column title', 40),
      text('footerOrders', 'Footer: my orders link', 60),
      text('footerGuide', 'Footer: flower guide link', 60),
      text('footerReviews', 'Footer: reviews link', 60),
    ],
  },

  pricing: {
    label: 'Prices & fees',
    where: 'Every price on the site and in the server’s order totals',
    fields: pricingFields(),
  },
}

export const SECTION_ORDER: readonly SectionId[] = [
  'hero',
  'menu',
  'howItWorks',
  'calendar',
  'ribbons',
  'jokes',
  'faq',
  'builderPromo',
  'cta',
  'catalogPage',
  'guide',
  'builder',
  'reviews',
  'footer',
  'navigation',
  'brand',
  'pricing',
]
