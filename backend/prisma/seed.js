import prisma from "../src/db/db.js";

/**
 * Curated Nepal destinations aligned with the recommender engine:
 * - difficulty: EASY | MODERATE | HARD
 * - bestSeasons: uppercase month names
 * - tags: lowercase forms matching frontend AVAILABLE_INTERESTS
 * - estimatedBudget: approximate per-person cost in NPR
 */
const DESTINATIONS = [
  {
    name: "Pokhara Lakeside & Phewa Valley",
    region: "Gandaki, Kaski",
    imageUrl: "/images/destinations/pokhara-lakeside.jpg",
    description:
      "Scenic lakeside city surrounded by the Annapurna range, offering boating on Phewa Lake, World Peace Pagoda, waterfalls, caves, and paragliding.",
    latitude: 28.2096,
    longitude: 83.9856,
    maxAltitudeM: 1600,
    durationDays: 3,
    estimatedBudget: 15000,
    difficulty: "EASY",
    bestSeasons: ["FEBRUARY", "MARCH", "APRIL", "OCTOBER", "NOVEMBER", "DECEMBER"],
    tags: [
      "lakes & waterfalls",
      "mountain views",
      "adventure sports",
      "peace & relaxation",
      "local food & culture",
      "photography",
    ],
  },
  {
    name: "Chitwan National Park Safari",
    region: "Bagmati, Chitwan",
    imageUrl: "/images/destinations/chitwan-safari.jpg",
    description:
      "UNESCO World Heritage wildlife reserve in Nepal's Terai lowlands featuring jungle safaris, one-horned rhinos, gharials, canoeing, and Tharu cultural performances.",
    latitude: 27.5291,
    longitude: 84.3542,
    maxAltitudeM: 415,
    durationDays: 3,
    estimatedBudget: 18000,
    difficulty: "EASY",
    bestSeasons: ["JANUARY", "FEBRUARY", "MARCH", "OCTOBER", "NOVEMBER", "DECEMBER"],
    tags: [
      "wildlife & safari",
      "local food & culture",
      "photography",
      "peace & relaxation",
    ],
  },
  {
    name: "Nagarkot & Dhulikhel Ridge",
    region: "Bagmati, Bhaktapur",
    imageUrl: "/images/destinations/nagarkot-ridge.jpg",
    description:
      "Peaceful hill stations near Kathmandu famed for panoramic Himalayan sunrises, gentle ridge hikes, and views stretching toward Everest on clear mornings.",
    latitude: 27.7174,
    longitude: 85.5208,
    maxAltitudeM: 2175,
    durationDays: 2,
    estimatedBudget: 8500,
    difficulty: "EASY",
    bestSeasons: ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "OCTOBER", "NOVEMBER", "DECEMBER"],
    tags: [
      "mountain views",
      "peace & relaxation",
      "photography",
      "trekking & hiking",
    ],
  },
  {
    name: "Lumbini Sacred Garden",
    region: "Lumbini, Rupandehi",
    imageUrl: "/images/destinations/lumbini-garden.jpg",
    description:
      "Birthplace of Lord Buddha and UNESCO World Heritage site featuring the Maya Devi Temple, Ashoka Pillar, and international monastic zones.",
    latitude: 27.4698,
    longitude: 83.2757,
    maxAltitudeM: 150,
    durationDays: 3,
    estimatedBudget: 14000,
    difficulty: "EASY",
    bestSeasons: ["JANUARY", "FEBRUARY", "MARCH", "OCTOBER", "NOVEMBER", "DECEMBER"],
    tags: [
      "spiritual & temples",
      "cultural heritage",
      "peace & relaxation",
      "photography",
    ],
  },
  {
    name: "Bandipur Heritage Hilltop",
    region: "Gandaki, Tanahun",
    imageUrl: "/images/destinations/bandipur-hilltop.jpg",
    description:
      "Preserved Newari hilltop town with traffic-free stone-paved streets, traditional architecture, Siddha Cave, and sweeping views of Manaslu and Annapurna.",
    latitude: 27.9375,
    longitude: 84.4063,
    maxAltitudeM: 1030,
    durationDays: 2,
    estimatedBudget: 10000,
    difficulty: "EASY",
    bestSeasons: ["FEBRUARY", "MARCH", "APRIL", "SEPTEMBER", "OCTOBER", "NOVEMBER"],
    tags: [
      "cultural heritage",
      "local food & culture",
      "peace & relaxation",
      "mountain views",
      "photography",
    ],
  },
  {
    name: "Kathmandu Valley Cultural Circuit",
    region: "Bagmati, Kathmandu",
    imageUrl: "/images/destinations/kathmandu-cultural.jpg",
    description:
      "Immersive heritage trail connecting Swayambhunath, Boudhanath, Pashupatinath, and the historic Durbar Squares of Kathmandu, Patan, and Bhaktapur.",
    latitude: 27.7172,
    longitude: 85.324,
    maxAltitudeM: 1400,
    durationDays: 3,
    estimatedBudget: 12000,
    difficulty: "EASY",
    bestSeasons: ["FEBRUARY", "MARCH", "APRIL", "OCTOBER", "NOVEMBER", "DECEMBER"],
    tags: [
      "cultural heritage",
      "spiritual & temples",
      "local food & culture",
      "photography",
    ],
  },
  {
    name: "Ghorepani Poon Hill Trek",
    region: "Annapurna, Myagdi",
    imageUrl: "/images/destinations/ghorepani-poon-hill.jpg",
    description:
      "Classic short Himalayan trek through blooming rhododendron forests and Gurung villages culminating in a sunrise panorama over Dhaulagiri and Annapurna South.",
    latitude: 28.4009,
    longitude: 83.6897,
    maxAltitudeM: 3210,
    durationDays: 5,
    estimatedBudget: 24000,
    difficulty: "MODERATE",
    bestSeasons: ["MARCH", "APRIL", "MAY", "SEPTEMBER", "OCTOBER", "NOVEMBER"],
    tags: [
      "trekking & hiking",
      "mountain views",
      "cultural heritage",
      "photography",
    ],
  },
  {
    name: "Mardi Himal Base Camp",
    region: "Annapurna, Kaski",
    imageUrl: "/images/destinations/mardi-himal.jpg",
    description:
      "Quiet high-ridge trek near Pokhara climbing above the treeline for close-up views of Machapuchare (Fishtail), Annapurna South, and Hiunchuli.",
    latitude: 28.4774,
    longitude: 83.9147,
    maxAltitudeM: 4500,
    durationDays: 6,
    estimatedBudget: 28000,
    difficulty: "MODERATE",
    bestSeasons: ["MARCH", "APRIL", "MAY", "OCTOBER", "NOVEMBER"],
    tags: [
      "trekking & hiking",
      "mountain views",
      "photography",
      "peace & relaxation",
    ],
  },
  {
    name: "Langtang Valley & Kyanjin Ri",
    region: "Bagmati, Rasuwa",
    imageUrl: "/images/destinations/langtang-valley.jpg",
    description:
      "Accessible alpine valley north of Kathmandu blending Tamang heritage, yak pastures, glacial moraines, and panoramic climbs to Kyanjin Ri.",
    latitude: 28.2133,
    longitude: 85.5659,
    maxAltitudeM: 4773,
    durationDays: 8,
    estimatedBudget: 35000,
    difficulty: "MODERATE",
    bestSeasons: ["MARCH", "APRIL", "MAY", "OCTOBER", "NOVEMBER"],
    tags: [
      "trekking & hiking",
      "mountain views",
      "cultural heritage",
      "local food & culture",
      "photography",
    ],
  },
  {
    name: "Gosaikunda Alpine Lakes Trek",
    region: "Bagmati, Rasuwa",
    imageUrl: "/images/destinations/gosaikunda-lakes.jpg",
    description:
      "Sacred high-altitude pilgrimage and trekking route through Langtang National Park to turquoise glacial lakes revered by both Hindus and Buddhists.",
    latitude: 28.0819,
    longitude: 85.4149,
    maxAltitudeM: 4380,
    durationDays: 6,
    estimatedBudget: 26000,
    difficulty: "MODERATE",
    bestSeasons: ["MARCH", "APRIL", "MAY", "OCTOBER", "NOVEMBER"],
    tags: [
      "trekking & hiking",
      "lakes & waterfalls",
      "spiritual & temples",
      "mountain views",
    ],
  },
  {
    name: "Annapurna Base Camp (ABC)",
    region: "Annapurna, Kaski",
    imageUrl: "/images/destinations/annapurna-base-camp.jpg",
    description:
      "Iconic sanctuary trek ascending through terraced valleys, bamboo gorges, and hot springs into a 360-degree amphitheater of towering Himalayan peaks.",
    latitude: 28.5303,
    longitude: 83.878,
    maxAltitudeM: 4130,
    durationDays: 9,
    estimatedBudget: 42000,
    difficulty: "MODERATE",
    bestSeasons: ["MARCH", "APRIL", "MAY", "SEPTEMBER", "OCTOBER", "NOVEMBER"],
    tags: [
      "trekking & hiking",
      "mountain views",
      "lakes & waterfalls",
      "photography",
    ],
  },
  {
    name: "Rara Lake Wilderness",
    region: "Karnali, Mugu",
    imageUrl: "/images/destinations/rara-lake.jpg",
    description:
      "Remote trek and overland journey to Nepal's largest and deepest freshwater lake, surrounded by pine-clad hills and snow-dusted Himalayan ridges.",
    latitude: 29.5276,
    longitude: 82.0837,
    maxAltitudeM: 2990,
    durationDays: 8,
    estimatedBudget: 55000,
    difficulty: "MODERATE",
    bestSeasons: ["APRIL", "MAY", "JUNE", "SEPTEMBER", "OCTOBER"],
    tags: [
      "lakes & waterfalls",
      "peace & relaxation",
      "wildlife & safari",
      "photography",
      "trekking & hiking",
    ],
  },
  {
    name: "Upper Mustang Forbidden Kingdom",
    region: "Gandaki, Mustang",
    imageUrl: "/images/destinations/upper-mustang.jpg",
    description:
      "Trans-Himalayan rain-shadow desert featuring ancient walled Lo Manthang, sky caves, Tibetan Buddhist monasteries, and dramatic eroded canyons.",
    latitude: 29.1835,
    longitude: 83.9571,
    maxAltitudeM: 4200,
    durationDays: 12,
    estimatedBudget: 95000,
    difficulty: "MODERATE",
    bestSeasons: ["APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER"],
    tags: [
      "cultural heritage",
      "spiritual & temples",
      "mountain views",
      "photography",
      "trekking & hiking",
    ],
  },
  {
    name: "Everest Base Camp (EBC)",
    region: "Khumbu, Solukhumbu",
    imageUrl: "/images/destinations/everest-base-camp.jpg",
    description:
      "Legendary high-altitude expedition trail through Namche Bazaar, Tengboche Monastery, and the Khumbu Glacier to the foot of Mount Everest.",
    latitude: 28.0026,
    longitude: 86.8528,
    maxAltitudeM: 5545,
    durationDays: 14,
    estimatedBudget: 95000,
    difficulty: "HARD",
    bestSeasons: ["MARCH", "APRIL", "MAY", "OCTOBER", "NOVEMBER"],
    tags: [
      "trekking & hiking",
      "mountain views",
      "adventure sports",
      "spiritual & temples",
      "photography",
    ],
  },
  {
    name: "Annapurna Circuit via Thorong La",
    region: "Annapurna, Manang & Mustang",
    imageUrl: "/images/destinations/annapurna-circuit.jpg",
    description:
      "Epic multi-climate traverse from lush subtropical gorges through Manang's alpine valleys across the 5,416 m Thorong La Pass to Muktinath.",
    latitude: 28.7944,
    longitude: 83.9378,
    maxAltitudeM: 5416,
    durationDays: 15,
    estimatedBudget: 75000,
    difficulty: "HARD",
    bestSeasons: ["MARCH", "APRIL", "MAY", "OCTOBER", "NOVEMBER"],
    tags: [
      "trekking & hiking",
      "mountain views",
      "adventure sports",
      "cultural heritage",
      "spiritual & temples",
    ],
  },
  {
    name: "Manaslu Circuit & Larkya La",
    region: "Gandaki, Gorkha",
    imageUrl: "/images/destinations/manaslu-circuit.jpg",
    description:
      "Wild, less-crowded high-altitude circuit around the world's eighth highest peak, crossing the dramatic 5,106 m Larkya La Pass.",
    latitude: 28.6289,
    longitude: 84.5608,
    maxAltitudeM: 5106,
    durationDays: 15,
    estimatedBudget: 85000,
    difficulty: "HARD",
    bestSeasons: ["MARCH", "APRIL", "MAY", "SEPTEMBER", "OCTOBER", "NOVEMBER"],
    tags: [
      "trekking & hiking",
      "mountain views",
      "adventure sports",
      "cultural heritage",
      "photography",
    ],
  },
];

async function seed() {
  console.log(`Seeding ${DESTINATIONS.length} Nepal destinations...`);

  for (const dest of DESTINATIONS) {
    await prisma.destination.upsert({
      where: { name: dest.name },
      update: dest,
      create: dest,
    });
  }

  console.log(`Successfully seeded ${DESTINATIONS.length} destinations.`);
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
