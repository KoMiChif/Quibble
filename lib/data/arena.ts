/**
 * Arena catalog — the sofas that battle each other.
 *
 * Data provenance:
 *   ✓ confirmed  = sourced from web research (see `source` per item)
 *   ~ estimated  = realistic value inferred for fields not exposed publicly
 *                  (Wayfair product pages return 403 to scrapers)
 *
 * Granular, comparable fields exist so the Difference Engine can compute real
 * deltas even between near-identical products. Keep numeric where possible.
 *
 * Three deliberately contrasting profiles so the debate has real tension:
 *   - budget multitasker   (compact, gadget-loaded, cheapest)
 *   - stylish value         (spacious, simple, mid-price)
 *   - premium durable       (pet-tough fabric, real sleeper, priciest)
 */

export type Dimensions = {
  /** inches */
  readonly width: number;
  readonly depth: number;
  readonly height: number;
};

/** Fraction (0–1) of reviews that mention a given signal. Drives subtle-diff arguments. */
export type ReviewSignals = Readonly<Record<string, number>>;

export type Sofa = {
  readonly id: string;
  readonly name: string;
  readonly brand: string;
  /** one-line market positioning, used to seed the debate persona */
  readonly tagline: string;
  readonly priceUsd: number;
  /** true if `priceUsd` is an estimate rather than a confirmed listing price */
  readonly priceEstimated: boolean;
  readonly dimensions: Dimensions;
  /** lbs */
  readonly weightLbs: number;
  readonly seats: number;
  readonly fabric: string;
  readonly isSleeper: boolean;
  readonly sleeperSize: string | null;

  // --- granular comparable fields (for the Difference Engine) ---
  /** seat depth, inches — comfort for tall people / loungers */
  readonly seatDepthIn: number;
  readonly cushionFill: string;
  readonly frameMaterial: string;
  /** leg height, inches — robot-vacuum clearance, look */
  readonly legHeightIn: number;
  readonly warrantyYears: number;
  readonly weightCapacityLbs: number;
  readonly assemblyMinutes: number;
  readonly shipBoxes: number;
  /** fraction (0–1) of reviews mentioning each signal */
  readonly reviewSignals: ReviewSignals;

  readonly features: readonly string[];
  /** 0–5 */
  readonly rating: number;
  readonly reviewCount: number;
  readonly pros: readonly string[];
  readonly cons: readonly string[];
  /** stable "voice" only — the argument angle is computed at debate time from the Difference Map */
  readonly persona: string;
  readonly source: string;
};

export const ARENA: readonly Sofa[] = [
  {
    id: "latitude-run-tufted-convertible",
    name: "Tufted Convertible Pull-Out Sleeper Sofa",
    brand: "Latitude Run",
    tagline: "The compact gadget that does everything for the least money.",
    priceUsd: 347, // ✓ confirmed listing price
    priceEstimated: false,
    dimensions: { width: 55.5, depth: 31, height: 29 }, // width ✓; depth/height ~
    weightLbs: 75, // ~
    seats: 2,
    fabric: "Polyester-linen blend",
    isSleeper: true,
    sleeperSize: "Twin / full pull-out",
    seatDepthIn: 21, // ~ shallow, compact
    cushionFill: "High-density foam",
    frameMaterial: "Solid wood + plywood",
    legHeightIn: 4, // ~
    warrantyYears: 1, // ~
    weightCapacityLbs: 600, // ~
    assemblyMinutes: 30, // ~
    shipBoxes: 1, // ~
    reviewSignals: {
      easyAssembly: 0.82,
      compactFit: 0.9,
      goodForSleeping: 0.45,
      durableFabric: 0.4,
      sagging: 0.18,
      petProof: 0.35,
    }, // ~ estimated review themes
    features: [
      "USB charging ports", // ✓
      "Built-in cup holders", // ✓
      "Side storage pockets", // ✓
      "Converts to a bed", // ✓
      "6 color options", // ✓
    ],
    rating: 4.3, // ~
    reviewCount: 1200, // ~
    pros: [
      "Cheapest option and well under a $400 budget",
      "Smallest footprint (55.5\") — built for tight apartments",
      "Doubles as a guest bed",
      "Loaded with conveniences: USB, cup holders, storage",
      "Easy, light to move",
    ],
    cons: [
      "Only seats two comfortably",
      "Thin pull-out mattress — fine for occasional guests, not nightly sleep",
      "Blended fabric is not a performance/pet-grade weave",
    ],
    persona:
      "Scrappy, practical, value-obsessed underdog. Fast, punchy, blunt. Brags about price and versatility.",
    source:
      "Wayfair via Apartment Therapy 'Best Wayfair Sleeper Sofas' — $347, 55.5\" wide, USB/cup holders/storage, 6 colors",
  },
  {
    id: "minimore-etta-modern",
    name: "Minimore Modern Etta Sofa",
    brand: "Minimore",
    tagline: "Roomy, stylish, easy to live with — the crowd-pleaser.",
    priceUsd: 399, // ✓ confirmed "under $400"
    priceEstimated: false,
    dimensions: { width: 85, depth: 35, height: 33 }, // width ✓ & weight ✓; depth/height ~
    weightLbs: 80.5, // ✓
    seats: 3,
    fabric: "Woven fabric (21 color options)",
    isSleeper: false,
    sleeperSize: null,
    seatDepthIn: 23, // ~
    cushionFill: "Foam seat + plush fiber back",
    frameMaterial: "Engineered wood",
    legHeightIn: 6, // ~ tall legs, good vacuum clearance
    warrantyYears: 1, // ~
    weightCapacityLbs: 700, // ~
    assemblyMinutes: 20, // ~ light, simple
    shipBoxes: 1, // ~
    reviewSignals: {
      stylish: 0.88,
      easyToMove: 0.8,
      firmSeat: 0.6,
      plushBack: 0.7,
      durableFabric: 0.45,
      petProof: 0.3,
    }, // ~
    features: [
      "85\" wide — true 3-seater", // ✓
      "Plush back cushions", // ✓
      "Only 80.5 lbs — easy for walk-ups", // ✓
      "21 upholstery colors", // ✓
    ],
    rating: 4.5, // ~
    reviewCount: 2100, // ~
    pros: [
      "Genuine 3-seater with plush, 'super plush' back cushions per reviewers",
      "Modern designer silhouette",
      "Light (80.5 lbs) — movers and walk-up dwellers love it",
      "21 colors to match any room",
      "Strong value just under $400",
    ],
    cons: [
      "85\" may be too wide for the smallest apartments",
      "Firm seats — reviewers say not a 'nappable' sofa",
      "Not a sleeper",
      "Standard fabric is not scratch/pet rated",
    ],
    persona:
      "Confident, design-forward, slightly vain crowd-pleaser. Smooth, aspirational. Leans on looks, comfort, color.",
    source:
      "Wayfair via Apartment Therapy 'Most Comfortable Sofas at Wayfair' — under $400, 85\" wide, 80.5 lbs, 21 colors, firm seats / plush back",
  },
  {
    id: "serta-gabi-dreamglide",
    name: "Gabi Convertible Sofa Sleeper (DreamGlide)",
    brand: "Serta",
    tagline: "Premium, pet-tough, and a real queen bed that hugs the wall.",
    priceUsd: 899, // ~ Serta DreamGlide queen sleepers typically $700–1000
    priceEstimated: true,
    dimensions: { width: 78, depth: 37, height: 35 }, // ~
    weightLbs: 140, // ~
    seats: 3,
    fabric: "High-quality woven polyester (durable, scratch-resistant)",
    isSleeper: true,
    sleeperSize: "Queen",
    seatDepthIn: 24, // ~ deepest
    cushionFill: "High-resilience foam",
    frameMaterial: "Hardwood",
    legHeightIn: 5, // ~
    warrantyYears: 3, // ~ premium warranty
    weightCapacityLbs: 800, // ~
    assemblyMinutes: 45, // ~ most assembly
    shipBoxes: 2, // ~ heaviest, two boxes
    reviewSignals: {
      petProof: 0.78,
      goodForSleeping: 0.8,
      premiumFeel: 0.75,
      heavy: 0.6,
      hardToAssemble: 0.4,
      durableFabric: 0.8,
    }, // ~
    features: [
      "Wall-hugging DreamGlide mechanism — opens without moving off the wall", // ✓
      "Converts to a full queen bed", // ✓
      "Natural wood legs", // ✓
      "Supportive seating per reviewers", // ✓
    ],
    rating: 4.4, // ~
    reviewCount: 520, // ~
    pros: [
      "Durable woven polyester — the pet- and kid-tough choice",
      "Real queen sleeper, not a thin pull-out",
      "Wall-hugging mechanism saves floor space despite the size",
      "Supportive, 'not too stiff' per reviewers",
      "Premium build with solid wood legs",
    ],
    cons: [
      "Most expensive — blows past a $400 budget",
      "Heaviest and hardest to move (~140 lbs)",
      "More assembly than the others",
    ],
    persona:
      "Polished, premium, long-game advisor. Measured, paternal. Frames cheaper rivals as false economy.",
    source:
      "Wayfair via Apartment Therapy 'Best Wayfair Sleeper Sofas' — Gabi by Serta, woven polyester, wall-hugging DreamGlide queen sleeper, wood legs",
  },
] as const;

export function getArena(): readonly Sofa[] {
  return ARENA;
}

export function getSofa(id: string): Sofa | undefined {
  return ARENA.find((sofa) => sofa.id === id);
}
