// Starter catalogue for a fresh project. Dependency-free on purpose: the admin
// scripts (`seed-catalog.mts`) and the web app's "Load starter items" button
// both read it, so there is a single copy to edit.

export type Fragrance = 'none' | 'light' | 'moderate' | 'strong'

export type SeedFlowerType = {
  id: string
  name: string
  scientificName: string
  tagline: string
  description: string
  meaning: string
  colours: string[]
  occasions: string[]
  fragrance: Fragrance
  vaseLife: string
  season: string
  careTips: string[]
  pricePerStemKsh: number
  imageUrl?: string
  imageAlt?: string
  inStock: boolean
  active: boolean
  order: number
}

export type SeedBouquetOption = {
  id: string
  kind: 'wrap' | 'extra'
  name: string
  description: string
  priceKsh: number
  unlocksQr: boolean
  active: boolean
  order: number
}

export type SeedDesign = {
  id: string
  category: string
  nickname: string
  price: number
  imageUrl: string
  imageAlt: string
  active: boolean
}

export const SEED_FLOWER_TYPES: SeedFlowerType[] = [
  {
    id: 'rose',
    name: 'Rose',
    scientificName: 'Rosa hybrida',
    tagline: 'Kenya’s signature stem, grown on the shores of Lake Naivasha.',
    description:
      'Long-stemmed roses from Naivasha and Mount Kenya farms are among the most exported flowers in the world, and the same stems fill our bouquets. Large, tightly furled heads open slowly over a week, which is why a rose bouquet still looks fresh for the photos after the ceremony. Choose red for love and admiration, pink for gratitude, white for new beginnings and yellow for celebration.',
    meaning: 'Love, admiration and congratulations',
    colours: ['Red', 'Pink', 'White', 'Yellow', 'Peach', 'Orange'],
    occasions: ['Graduation', 'Anniversary', 'Birthday', 'Valentine’s Day'],
    fragrance: 'light',
    vaseLife: '7 to 10 days',
    season: 'Year-round',
    careTips: [
      'Cut 2 cm off the stems at an angle before placing them in water.',
      'Remove any leaves that would sit below the water line.',
      'Change the water every two days and keep roses out of direct sun.',
      'Keep them away from ripening fruit, which gives off ethylene gas.',
    ],
    pricePerStemKsh: 60,
    imageUrl: '/images/bouquets/grand-pink-roses.jpg',
    imageAlt: 'Large pink roses with green foliage',
    inStock: true,
    active: true,
    order: 1,
  },
  {
    id: 'spray-rose',
    name: 'Spray rose',
    scientificName: 'Rosa hybrida (spray)',
    tagline: 'Many small blooms on one stem, for a fuller bouquet.',
    description:
      'Each spray rose stem carries four to seven small blooms, so a handful fills out a bouquet quickly and affordably. They soften the edges of a bouquet built around large roses and last just as long.',
    meaning: 'Friendship, joy and appreciation',
    colours: ['Pink', 'White', 'Peach', 'Cream'],
    occasions: ['Graduation', 'Birthday', 'Thank you'],
    fragrance: 'light',
    vaseLife: '7 days',
    season: 'Year-round',
    careTips: [
      'Trim the stems and strip lower leaves before arranging.',
      'Remove spent blooms so the buds behind them can open.',
    ],
    pricePerStemKsh: 45,
    imageUrl: '/images/bouquets/pink-spray-roses.jpg',
    imageAlt: 'Pink spray roses',
    inStock: true,
    active: true,
    order: 2,
  },
  {
    id: 'carnation',
    name: 'Carnation',
    scientificName: 'Dianthus caryophyllus',
    tagline: 'Ruffled, spicy-sweet and the longest lasting flower here.',
    description:
      'Kenyan carnations are grown in cool highland greenhouses and are famous for holding their shape. Their ruffled petals give a bouquet volume at a friendly price, and many colours carry a faint clove scent.',
    meaning: 'Pride, admiration and devotion',
    colours: ['Red', 'Pink', 'White', 'Purple', 'Green'],
    occasions: ['Graduation', 'Mother’s Day', 'Birthday'],
    fragrance: 'moderate',
    vaseLife: '10 to 14 days',
    season: 'Year-round',
    careTips: [
      'Cut just above a node on the stem so it can drink easily.',
      'Use flower food: carnations respond well to it.',
    ],
    pricePerStemKsh: 35,
    inStock: true,
    active: true,
    order: 3,
  },
  {
    id: 'gypsophila',
    name: 'Gypsophila',
    scientificName: 'Gypsophila paniculata',
    tagline: 'The cloud of tiny white flowers also called baby’s breath.',
    description:
      'Gypsophila adds airy texture between larger blooms and photographs beautifully. It is a classic filler in graduation bouquets and dries well if you want to keep a sprig as a memory.',
    meaning: 'Everlasting love and innocence',
    colours: ['White', 'Pink'],
    occasions: ['Graduation', 'Wedding', 'Birthday'],
    fragrance: 'light',
    vaseLife: '7 to 10 days',
    season: 'Year-round',
    careTips: [
      'Handle gently: the fine stems bruise easily.',
      'Hang a few sprigs upside down in a dry room to keep them for months.',
    ],
    pricePerStemKsh: 30,
    inStock: true,
    active: true,
    order: 4,
  },
  {
    id: 'alstroemeria',
    name: 'Alstroemeria',
    scientificName: 'Alstroemeria hybrida',
    tagline: 'The Peruvian lily: speckled petals and weeks of vase life.',
    description:
      'Several lily-like flowers bloom from each stem, opening in turn, so a single stem looks different from day to day. They are sturdy, lightly marked with streaks and good value for colour.',
    meaning: 'Friendship and lasting bonds',
    colours: ['Pink', 'Orange', 'Yellow', 'White', 'Purple'],
    occasions: ['Graduation', 'Birthday', 'Thank you'],
    fragrance: 'none',
    vaseLife: '10 to 14 days',
    season: 'Year-round',
    careTips: [
      'Do not cut the stems on a sharp angle; a straight cut is fine.',
      'Yellowing leaves are normal and can simply be pulled off.',
    ],
    pricePerStemKsh: 40,
    inStock: true,
    active: true,
    order: 5,
  },
  {
    id: 'lily',
    name: 'Oriental lily',
    scientificName: 'Lilium orientalis',
    tagline:
      'Big, fragrant trumpets that make a bouquet the centre of attention.',
    description:
      'A single lily stem carries several buds that open one after another, filling a room with scent. Pull off the orange anthers as the flowers open so the pollen does not stain petals or clothes.',
    meaning: 'Purity, renewal and admiration',
    colours: ['White', 'Pink', 'Orange'],
    occasions: ['Graduation', 'Sympathy', 'Anniversary'],
    fragrance: 'strong',
    vaseLife: '7 to 10 days',
    season: 'Year-round',
    careTips: [
      'Remove the anthers with a tissue as soon as the flowers open.',
      'Lilies are toxic to cats, so keep them out of reach of pets.',
    ],
    pricePerStemKsh: 120,
    imageUrl: '/images/bouquets/vase-lilies.jpg',
    imageAlt: 'Lilies in a glass vase',
    inStock: true,
    active: true,
    order: 6,
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    scientificName: 'Helianthus annuus',
    tagline: 'Pure sunshine for a graduate who lights up the room.',
    description:
      'Bold golden heads and sturdy green stems make sunflowers the cheeriest stem in a bouquet. They need plenty of water and are best arranged with simple greenery.',
    meaning: 'Loyalty, warmth and happiness',
    colours: ['Yellow'],
    occasions: ['Graduation', 'Get well', 'Birthday'],
    fragrance: 'none',
    vaseLife: '5 to 7 days',
    season: 'Year-round',
    careTips: [
      'Sunflowers drink a lot, so top up the vase daily.',
      'Re-cut the stems every other day to keep the water flowing.',
    ],
    pricePerStemKsh: 70,
    inStock: true,
    active: true,
    order: 7,
  },
  {
    id: 'chrysanthemum',
    name: 'Chrysanthemum',
    scientificName: 'Chrysanthemum morifolium',
    tagline: 'Fluffy, long-lasting and available in almost every colour.',
    description:
      'Spray chrysanthemums fill out a bouquet with round, daisy-like blooms. They stay fresh for weeks, so they are a dependable choice when the flowers need to travel to a ceremony ground.',
    meaning: 'Joy, loyalty and long life',
    colours: ['White', 'Yellow', 'Green', 'Purple', 'Pink'],
    occasions: ['Graduation', 'Birthday', 'Thank you'],
    fragrance: 'light',
    vaseLife: '14 days or more',
    season: 'Year-round',
    careTips: [
      'Strip leaves below the water line to keep the water fresh.',
      'Cut a little off the stem ends when you refresh the water.',
    ],
    pricePerStemKsh: 40,
    inStock: true,
    active: true,
    order: 8,
  },
  {
    id: 'gerbera',
    name: 'Gerbera',
    scientificName: 'Gerbera jamesonii',
    tagline: 'Giant, colourful daisies that bring instant happiness.',
    description:
      'Gerberas carry one large daisy on a long stem and come in bright, saturated colours. They love shallow water and a spot out of the midday sun.',
    meaning: 'Cheerfulness and innocence',
    colours: ['Pink', 'Orange', 'Red', 'Yellow'],
    occasions: ['Graduation', 'Birthday', 'Get well'],
    fragrance: 'none',
    vaseLife: '7 to 10 days',
    season: 'Year-round',
    careTips: [
      'Use only 5 cm of water; deep water makes the stems go soft.',
      'Re-cut the stems every few days.',
    ],
    pricePerStemKsh: 45,
    inStock: true,
    active: true,
    order: 9,
  },
  {
    id: 'hydrangea',
    name: 'Hydrangea',
    scientificName: 'Hydrangea macrophylla',
    tagline: 'One stem makes a bouquet look generous.',
    description:
      'A hydrangea head is made of dozens of small florets, so a few stems give a bouquet real volume. They are thirsty flowers, so keep the water topped up and give them a drink early.',
    meaning: 'Gratitude and heartfelt emotion',
    colours: ['Blue', 'Pink', 'White', 'Green'],
    occasions: ['Graduation', 'Wedding', 'Thank you'],
    fragrance: 'none',
    vaseLife: '5 to 7 days',
    season: 'Year-round',
    careTips: [
      'If the head droops, submerge it in cool water for 30 minutes.',
      'Keep hydrangeas out of draughts and direct sun.',
    ],
    pricePerStemKsh: 150,
    inStock: true,
    active: true,
    order: 10,
  },
  {
    id: 'lisianthus',
    name: 'Lisianthus',
    scientificName: 'Eustoma grandiflorum',
    tagline: 'A rose lookalike with a softer, ruffled petal.',
    description:
      'Lisianthus has layered, silky petals and several buds on each stem. It looks luxurious next to roses and is a favourite for wedding and graduation bouquets.',
    meaning: 'Appreciation and lasting bonds',
    colours: ['White', 'Purple', 'Pink', 'Green'],
    occasions: ['Graduation', 'Wedding', 'Anniversary'],
    fragrance: 'none',
    vaseLife: '10 to 14 days',
    season: 'Year-round',
    careTips: [
      'Remove open flowers as they fade so the buds can open.',
      'Cut the stems under running water.',
    ],
    pricePerStemKsh: 80,
    inStock: true,
    active: true,
    order: 11,
  },
  {
    id: 'eryngium',
    name: 'Eryngium',
    scientificName: 'Eryngium planum',
    tagline: 'Spiky blue-green thistles for texture and contrast.',
    description:
      'Also called sea holly, eryngium adds a steely blue accent and a modern, textured edge to a bouquet. It dries well and keeps its colour.',
    meaning: 'Independence and attraction',
    colours: ['Blue', 'Green'],
    occasions: ['Graduation', 'Wedding'],
    fragrance: 'none',
    vaseLife: '10 to 14 days',
    season: 'Year-round',
    careTips: [
      'Handle with care: the bracts are prickly.',
      'Dry a few stems upside down to keep them for years.',
    ],
    pricePerStemKsh: 50,
    inStock: true,
    active: true,
    order: 12,
  },
  {
    id: 'statice',
    name: 'Statice',
    scientificName: 'Limonium sinuatum',
    tagline: 'Papery clusters of colour that last, then dry beautifully.',
    description:
      'Statice has small papery flowers in bright, long-lasting colours. It is a classic filler that keeps its colour when dried, so the bouquet can live on as a keepsake.',
    meaning: 'Remembrance and success',
    colours: ['Purple', 'White', 'Yellow', 'Pink'],
    occasions: ['Graduation', 'Sympathy', 'Birthday'],
    fragrance: 'none',
    vaseLife: '14 days or more',
    season: 'Year-round',
    careTips: [
      'Statice needs little care: fresh water every few days is enough.',
    ],
    pricePerStemKsh: 30,
    inStock: true,
    active: true,
    order: 13,
  },
  {
    id: 'eucalyptus',
    name: 'Eucalyptus',
    scientificName: 'Eucalyptus cinerea',
    tagline: 'Silvery foliage with a fresh, clean scent.',
    description:
      'Eucalyptus stems add soft silver-green colour and a fresh aroma. A few stems frame a bouquet and make the flowers look fuller.',
    meaning: 'Protection and renewal',
    colours: ['Green'],
    occasions: ['Graduation', 'Wedding', 'Home'],
    fragrance: 'moderate',
    vaseLife: '10 to 14 days',
    season: 'Year-round',
    careTips: [
      'Eucalyptus dries well: hang a few stems upside down to keep them.',
    ],
    pricePerStemKsh: 25,
    inStock: true,
    active: true,
    order: 14,
  },
]

export const SEED_BOUQUET_OPTIONS: SeedBouquetOption[] = [
  {
    id: 'wrap-clear',
    kind: 'wrap',
    name: 'Clear cellophane',
    description: 'Simple and transparent, so the flowers do the talking.',
    priceKsh: 0,
    unlocksQr: false,
    active: true,
    order: 1,
  },
  {
    id: 'wrap-kraft',
    kind: 'wrap',
    name: 'Kraft paper',
    description: 'Natural brown paper tied with jute twine.',
    priceKsh: 50,
    unlocksQr: false,
    active: true,
    order: 2,
  },
  {
    id: 'wrap-black-gold',
    kind: 'wrap',
    name: 'Black and gold wrap',
    description: 'A graduation favourite: matte black paper edged in gold.',
    priceKsh: 100,
    unlocksQr: false,
    active: true,
    order: 3,
  },
  {
    id: 'wrap-blush',
    kind: 'wrap',
    name: 'Blush luxury wrap',
    description: 'Soft blush paper layered with a satin finish.',
    priceKsh: 150,
    unlocksQr: false,
    active: true,
    order: 4,
  },
  {
    id: 'wrap-hatbox',
    kind: 'wrap',
    name: 'Round hatbox',
    description: 'Flowers arranged in a keepsake hatbox instead of wrap.',
    priceKsh: 450,
    unlocksQr: false,
    active: true,
    order: 5,
  },
  {
    id: 'extra-qr',
    kind: 'extra',
    name: 'QR voice or video message card',
    description:
      'Record a message to be played when the graduate scans the card.',
    priceKsh: 100,
    unlocksQr: true,
    active: true,
    order: 1,
  },
  {
    id: 'extra-card',
    kind: 'extra',
    name: 'Congratulations card',
    description: 'A printed card with your handwritten-style message.',
    priceKsh: 50,
    unlocksQr: false,
    active: true,
    order: 2,
  },
  {
    id: 'extra-chocolate',
    kind: 'extra',
    name: 'Chocolate bar',
    description: 'A milk chocolate bar tucked in with the stems.',
    priceKsh: 150,
    unlocksQr: false,
    active: true,
    order: 3,
  },
  {
    id: 'extra-sweets',
    kind: 'extra',
    name: 'Eclairs and toffees',
    description: 'A handful of sweets tied to the bouquet.',
    priceKsh: 200,
    unlocksQr: false,
    active: true,
    order: 4,
  },
  {
    id: 'extra-chocolate-box',
    kind: 'extra',
    name: 'Box of chocolates',
    description: 'A small gift box of assorted chocolates.',
    priceKsh: 400,
    unlocksQr: false,
    active: true,
    order: 5,
  },
  {
    id: 'extra-balloon',
    kind: 'extra',
    name: 'Congratulations balloon',
    description: 'A foil balloon on a stick, tucked into the bouquet.',
    priceKsh: 150,
    unlocksQr: false,
    active: true,
    order: 6,
  },
  {
    id: 'extra-teddy',
    kind: 'extra',
    name: 'Mini teddy bear',
    description: 'A small graduation teddy to sit with the flowers.',
    priceKsh: 450,
    unlocksQr: false,
    active: true,
    order: 7,
  },
]

export const SEED_DESIGNS: SeedDesign[] = [
  {
    id: 'blush-whisper',
    category: 'single',
    nickname: 'Blush Whisper',
    price: 150,
    imageUrl: '/images/bouquets/examples/single-pink-rose.webp',
    imageAlt: 'One blush-pink rose with white gypsophila in clear wrap',
    active: true,
  },
  {
    id: 'rosy-mini',
    category: 'mini',
    nickname: 'Rosy Mini',
    price: 450,
    imageUrl: '/images/bouquets/examples/mini-pink-red.webp',
    imageAlt: 'Small posy of pink and red roses, ivory mums and gypsophila',
    active: true,
  },
  {
    id: 'black-gold-reds',
    category: 'classic',
    nickname: 'Black and Gold Reds',
    price: 950,
    imageUrl: '/images/bouquets/examples/classic-black-gold.webp',
    imageAlt:
      'Medium bouquet of red roses and gypsophila in black and gold wrap',
    active: true,
  },
  {
    id: 'blush-luxury',
    category: 'classic',
    nickname: 'Blush Luxury',
    price: 1100,
    imageUrl: '/images/bouquets/examples/classic-blush.webp',
    imageAlt:
      'Medium bouquet of pink roses, ivory roses and mums in blush wrap',
    active: true,
  },
  {
    id: 'lily-vase',
    category: 'premium',
    nickname: 'Lily Vase',
    price: 1800,
    imageUrl: '/images/bouquets/vase-lilies.jpg',
    imageAlt: 'Lilies and roses arranged in a glass vase',
    active: true,
  },
  {
    id: 'grand-pink',
    category: 'premium',
    nickname: 'Grand Pink',
    price: 2200,
    imageUrl: '/images/bouquets/grand-pink-roses.jpg',
    imageAlt: 'Grand pink rose bouquet with greenery',
    active: true,
  },
  {
    id: 'hatbox-reds',
    category: 'premium',
    nickname: 'Hatbox Reds',
    price: 2600,
    imageUrl: '/images/bouquets/examples/premium-hatbox-reds.webp',
    imageAlt:
      'Large black hatbox filled with red and ivory roses and gypsophila',
    active: true,
  },
]
