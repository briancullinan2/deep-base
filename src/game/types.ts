export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'VICTORY';

export type BaseTier = 1 | 2;

export type SpeciesType = 'operative' | 'scientist' | 'grey' | 'reptilian' | 'worker' | 'noble';

export type RoomType =
  // Tier 1: Earth Surface / MIB Underground Base
  | 'lobby'
  | 'hallway'
  | 'command'
  | 'quarters'
  | 'mess'
  | 'breakroom'
  | 'hydrofarm'
  | 'utilities'
  | 'research'
  | 'transit'
  | 'power'
  | 'training'
  | 'armory'
  | 'memory'
  | 'hangar'
  | 'reptilian'
  | 'embassy'
  | 'vault'
  | 'zeropoint'
  | 'aether'
  // Tier 2: Inner Earth Reptilian Dominion (2X bigger chambers, Snowpiercer low vs Armani high + Exotic Power)
  | 'ie_lobby'
  | 'ie_corridor'
  | 'ie_rail'
  | 'ie_geothermal'
  | 'ie_bunks'
  | 'ie_canteen'
  | 'ie_worm_nursery'
  | 'ie_orchid_house'
  | 'ie_banquet'
  | 'ie_penthouse'
  | 'ie_armani_lab'
  | 'ie_neuro_salon'
  | 'ie_venom_foundry'
  | 'ie_throne_ops'
  | 'ie_high_conclave'
  | 'ie_free_energy'
  | 'ie_dark_energy'
  | 'ie_chaos_reactor';

export type AlienVariant = 'standard' | 'jelly' | 'serpent' | 'starburst' | 'embryo' | 'insectoid';

export type SupplyKey = 'food' | 'snacks' | 'parts';

export type ToolType = 'select' | 'demolish' | 'elevator' | RoomType;

export type RoomCategory =
  // Tier 1 categories
  | 'infra'
  | 'crew'
  | 'science'
  | 'diplomacy'
  | 'power'
  // Tier 2 Inner Earth categories (clears alien/MIB groups)
  | 'lower'
  | 'flora'
  | 'dominion';

export type OpsTab = 'goals' | 'accounting' | 'bookings' | 'schedule' | 'roster';

export interface TierLayoutConfig {
  tier: BaseTier;
  name: string;
  subtitle: string;
  currencyLabel: string;
  gridCols: number;
  maxFloor: number;
  tileW: number;
  floorH: number;
  floorSlabH: number;
  elevatorCostPerFloor: number;
  elevatorCarCost: number;
  floorLabels: Record<number, string>;
}

export const TIER_CONFIGS: Record<BaseTier, TierLayoutConfig> = {
  1: {
    tier: 1,
    name: 'Deep Base · Surface Sector',
    subtitle: 'Mountain Radar & Subterranean MIB Outpost',
    currencyLabel: 'CR',
    gridCols: 26,
    maxFloor: 9,
    tileW: 108,
    floorH: 216,
    floorSlabH: 30,
    elevatorCostPerFloor: 450,
    elevatorCarCost: 900,
    floorLabels: {
      0: 'Surface',
      1: '01',
      2: '02',
      3: '03',
      4: '04',
      5: '05',
      6: '06',
      7: '07',
      8: '08',
      9: '09',
    },
  },
  2: {
    tier: 2,
    name: 'Inner Earth · Reptilian Dominion',
    subtitle: 'Hollow Crust Metropolis · 2X Scale · 1:10 Exchange',
    currencyLabel: 'IE',
    gridCols: 44, // Much wider horizontal space
    maxFloor: 15, // Expanded vertical depth (Terrace 00 + S01..S15)
    tileW: 108,
    floorH: 256, // Taller grand cavern floors
    floorSlabH: 34,
    elevatorCostPerFloor: 950,
    elevatorCarCost: 1900,
    floorLabels: {
      0: 'Cavern',
      1: 'S1',
      2: 'S2',
      3: 'S3',
      4: 'S4',
      5: 'S5',
      6: 'S6',
      7: 'S7',
      8: 'S8',
      9: 'S9',
      10: 'S10',
      11: 'S11',
      12: 'S12',
      13: 'S13',
      14: 'S14',
      15: 'S15',
    },
  },
};

export function getTierConfig(tier: BaseTier): TierLayoutConfig {
  return TIER_CONFIGS[tier];
}

// Legacy exports kept for backward compatibility (reflecting Tier 1 defaults)
export const GRID_COLS = TIER_CONFIGS[1].gridCols;
export const MAX_FLOOR = TIER_CONFIGS[1].maxFloor;
export const TILE_W = TIER_CONFIGS[1].tileW;
export const FLOOR_H = TIER_CONFIGS[1].floorH;
export const FLOOR_SLAB_H = TIER_CONFIGS[1].floorSlabH;
export const ELEVATOR_COST_PER_FLOOR = TIER_CONFIGS[1].elevatorCostPerFloor;
export const ELEVATOR_CAR_COST = TIER_CONFIGS[1].elevatorCarCost;
export const MAX_CARS_PER_SHAFT = 3;
export const TIER1_DESCENT_GOAL_CR = 1_000_000;
export const TIER2_EXCHANGE_DIVISOR = 10;

export const FLOOR_LABELS: Record<number, string> = TIER_CONFIGS[1].floorLabels;

export interface RoomDefinition {
  type: RoomType;
  tier: BaseTier;
  name: string;
  shortName: string;
  plateLabel: string;
  category: RoomCategory;
  width: number; // in grid tiles
  cost: number;
  upkeepPerDay: number;
  powerDraw: number; // negative means generates power
  incomePerVisit: number;
  rpPerCycle: number;
  lodgingCap: number;
  rationCap: number;
  utilityCap: number;
  coverCap: number;
  capacity: number;
  unlockRp: number;
  minFloor: number;
  maxFloor: number;
  preferredSpecies: SpeciesType[];
  description: string;
  outputSummary: string;
  accentHex: string;
  imagePath?: string; // Static placement preview image
  placedPlatePath?: string; // Empty interior image (when using generated empty artwork)
}

export const TIER1_EMPTY_ART = {
  trainingEmpty: '/src/assets/images/training_room_empty_1798772331334.jpg',
  armoryEmpty: '/src/assets/images/armory_lab_empty_1798772332813.jpg',
  memoryEmpty: '/src/assets/images/memory_chamber_empty_1798772332135.jpg',
  hydrofarmEmpty: '/src/assets/images/hydrofarm_bay_empty_1798772333953.jpg',
  breakroomEmpty: '/src/assets/images/breakroom_lounge_empty_1798772332921.jpg',
  transitEmpty: '/src/assets/images/transit_station_empty_1798772333242.jpg',
};

export const TIER2_ART = {
  innerEarthSky: '/src/assets/images/inner_earth_cavern_sky_1798771133758.jpg',
  armaniLab: '/src/assets/images/ie_armani_lab_empty_1798771134321.jpg',
  poisonOrchids: '/src/assets/images/ie_poison_orchids_empty_1798771135120.jpg',
  wormNursery: '/src/assets/images/ie_worm_nursery_empty_1798771135686.jpg',
  darkChaoticPower: '/src/assets/images/ie_dark_chaotic_power_empty_1798771135340.jpg',
  banquetHall: '/src/assets/images/ie_reptilian_banquet_empty_1798771135678.jpg',
};

export const ROOM_CATALOG: Record<RoomType, RoomDefinition> = {
  // ================= TIER 1: SURFACE & MIB FACILITY =================
  lobby: {
    type: 'lobby',
    tier: 1,
    name: 'Surface Outpost',
    shortName: 'Outpost',
    plateLabel: 'OUTPOST',
    category: 'infra',
    width: 6,
    cost: 0,
    upkeepPerDay: 0,
    powerDraw: 4,
    incomePerVisit: 0,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 10,
    coverCap: 10,
    capacity: 12,
    unlockRp: 0,
    minFloor: 0,
    maxFloor: 0,
    preferredSpecies: ['operative', 'scientist', 'grey'],
    description: 'Mountain radar bunker and surface entry connecting arrivals to the brass elevator shaft.',
    outputSummary: 'Entry · +10 Cover',
    accentHex: '#D4A24E',
  },
  hallway: {
    type: 'hallway',
    tier: 1,
    name: 'Excavated Corridor',
    shortName: 'Corridor',
    plateLabel: '',
    category: 'infra',
    width: 2,
    cost: 180,
    upkeepPerDay: 10,
    powerDraw: 1,
    incomePerVisit: 0,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 0,
    capacity: 0,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 9,
    preferredSpecies: [],
    description: 'Reinforced stone tunnel connecting rooms across the same floor.',
    outputSummary: 'Transit link',
    accentHex: '#8E8474',
  },
  command: {
    type: 'command',
    tier: 1,
    name: 'Command & Monitoring',
    shortName: 'Command',
    plateLabel: 'COMMAND',
    category: 'crew',
    width: 8,
    cost: 2800,
    upkeepPerDay: 220,
    powerDraw: 12,
    incomePerVisit: 185,
    rpPerCycle: 1.2,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 4,
    coverCap: 24,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 4,
    preferredSpecies: ['operative', 'reptilian'],
    description: 'Holographic global planning deck with conference table. Generates command stipends and Cover.',
    outputSummary: '+420 CR/day · +24 Cover',
    accentHex: '#38BDF8',
    imagePath: '/assets/rooms/command.jpg',
    placedPlatePath: '/assets/rooms/command.jpg',
  },
  quarters: {
    type: 'quarters',
    tier: 1,
    name: 'Living Quarters',
    shortName: 'Quarters',
    plateLabel: 'QUARTERS',
    category: 'crew',
    width: 4,
    cost: 1100,
    upkeepPerDay: 65,
    powerDraw: 4,
    incomePerVisit: 95,
    rpPerCycle: 0,
    lodgingCap: 10,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 0,
    capacity: 6,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 9,
    preferredSpecies: ['operative', 'scientist'],
    description: 'Warm bunk spaces filled by resting operatives and overnight alien guests.',
    outputSummary: '+10 Beds · Lodging CR',
    accentHex: '#E0A84E',
    imagePath: '/assets/rooms/quarters.jpg',
    placedPlatePath: '/assets/rooms/quarters.jpg',
  },
  mess: {
    type: 'mess',
    tier: 1,
    name: 'Cafeteria & Buffet',
    shortName: 'Cafeteria',
    plateLabel: 'CAFETERIA',
    category: 'crew',
    width: 4,
    cost: 1350,
    upkeepPerDay: 85,
    powerDraw: 5,
    incomePerVisit: 130,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 14,
    utilityCap: 0,
    coverCap: 0,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 9,
    preferredSpecies: ['operative', 'scientist', 'grey'],
    description: 'Steaming buffet serving line and communal dining tables boosting crew & guest satisfaction.',
    outputSummary: '+14 Rations · Buffet CR',
    accentHex: '#D98E4A',
    imagePath: '/assets/rooms/mess.jpg',
    placedPlatePath: '/assets/rooms/mess.jpg',
  },
  breakroom: {
    type: 'breakroom',
    tier: 1,
    name: 'Break Room & Snacks',
    shortName: 'Break Room',
    plateLabel: 'SNACK LOUNGE',
    category: 'crew',
    width: 4,
    cost: 1200,
    upkeepPerDay: 55,
    powerDraw: 4,
    incomePerVisit: 140,
    rpPerCycle: 0.4,
    lodgingCap: 0,
    rationCap: 8,
    utilityCap: 0,
    coverCap: 4,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 9,
    preferredSpecies: ['operative', 'scientist', 'grey'],
    description: 'Vending machines, espresso buffet counter & leather booths. Restock snacks for morale.',
    outputSummary: '+8 Snacks · Morale Boost',
    accentHex: '#34D399',
    imagePath: '/assets/rooms/breakroom.jpg',
    placedPlatePath: TIER1_EMPTY_ART.breakroomEmpty,
  },
  hydrofarm: {
    type: 'hydrofarm',
    tier: 1,
    name: 'Underground Hydro-Farm',
    shortName: 'Hydro-Farm',
    plateLabel: 'HYDRO-FARM',
    category: 'crew',
    width: 6,
    cost: 1850,
    upkeepPerDay: 90,
    powerDraw: 7,
    incomePerVisit: 110,
    rpPerCycle: 1.4,
    lodgingCap: 0,
    rationCap: 16,
    utilityCap: 6,
    coverCap: 0,
    capacity: 6,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 9,
    preferredSpecies: ['scientist', 'grey', 'operative'],
    description: 'Vertical hydroponic towers growing fresh produce & snacks that supply Cafeteria and Break Room.',
    outputSummary: '+Food & Snacks · +RP',
    accentHex: '#4ADE80',
    imagePath: '/assets/rooms/hydrofarm.jpg',
    placedPlatePath: TIER1_EMPTY_ART.hydrofarmEmpty,
  },
  utilities: {
    type: 'utilities',
    tier: 1,
    name: 'Utilities & O₂ Bay',
    shortName: 'Utilities',
    plateLabel: 'UTILITIES',
    category: 'infra',
    width: 4,
    cost: 1250,
    upkeepPerDay: 55,
    powerDraw: 6,
    incomePerVisit: 0,
    rpPerCycle: 0.3,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 22,
    coverCap: 4,
    capacity: 4,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 9,
    preferredSpecies: ['operative', 'scientist'],
    description: 'Atmospheric scrubbers, coolant loops, water recycling, and maintenance pumps.',
    outputSummary: '+22 Utilities · Lowers failures',
    accentHex: '#67E8F9',
    imagePath: '/assets/rooms/power.jpg',
    placedPlatePath: '/assets/rooms/power.jpg',
  },
  research: {
    type: 'research',
    tier: 1,
    name: 'Bio Lab & Printer',
    shortName: 'Bio Lab',
    plateLabel: 'BIO LAB',
    category: 'science',
    width: 6,
    cost: 2400,
    upkeepPerDay: 180,
    powerDraw: 10,
    incomePerVisit: 190,
    rpPerCycle: 3.4,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 0,
    capacity: 6,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: 9,
    preferredSpecies: ['scientist', 'grey', 'reptilian'],
    description: 'Glowing bio-containment cylinders for growing and printing new life specimens. Generates Research Points.',
    outputSummary: '+RP · Print new life',
    accentHex: '#2DD4BF',
    imagePath: '/assets/rooms/biolab.jpg',
    placedPlatePath: '/assets/rooms/biolab.jpg',
  },
  transit: {
    type: 'transit',
    tier: 1,
    name: 'Maglev Transit Hub',
    shortName: 'Transit Hub',
    plateLabel: 'TRANSIT HUB',
    category: 'infra',
    width: 8,
    cost: 3200,
    upkeepPerDay: 220,
    powerDraw: 14,
    incomePerVisit: 165,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 6,
    coverCap: 8,
    capacity: 12,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: 9,
    preferredSpecies: ['operative', 'scientist', 'grey', 'reptilian'],
    description: 'Subterranean bullet-train station bringing high-paying alien envoys and scientists into the base.',
    outputSummary: 'VIP Waves · Ticket CR',
    accentHex: '#22D3EE',
    imagePath: '/assets/rooms/transit.jpg',
    placedPlatePath: TIER1_EMPTY_ART.transitEmpty,
  },
  power: {
    type: 'power',
    tier: 1,
    name: 'Fusion Power Core',
    shortName: 'Power Core',
    plateLabel: 'POWER CORE',
    category: 'power',
    width: 6,
    cost: 2200,
    upkeepPerDay: 130,
    powerDraw: -85,
    incomePerVisit: 0,
    rpPerCycle: 0.4,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 10,
    coverCap: 0,
    capacity: 4,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: 9,
    preferredSpecies: ['scientist', 'operative'],
    description: 'Primary blue plasma energy reactor supplying 85 MW plus surplus energy grid credits.',
    outputSummary: '+85 MW · Surplus CR',
    accentHex: '#3B82F6',
    imagePath: '/assets/rooms/power.jpg',
    placedPlatePath: '/assets/rooms/power.jpg',
  },
  training: {
    type: 'training',
    tier: 1,
    name: 'Agent Training Lab',
    shortName: 'Training Lab',
    plateLabel: 'TRAINING LAB',
    category: 'crew',
    width: 6,
    cost: 2100,
    upkeepPerDay: 135,
    powerDraw: 8,
    incomePerVisit: 195,
    rpPerCycle: 1.8,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 20,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 9,
    preferredSpecies: ['operative', 'reptilian'],
    description: 'Black-suit tactical firing range with holographic targets and laser drills.',
    outputSummary: '+20 Cover · +RP · Training CR',
    accentHex: '#38BDF8',
    imagePath: '/assets/rooms/training.jpg',
    placedPlatePath: TIER1_EMPTY_ART.trainingEmpty,
  },
  armory: {
    type: 'armory',
    tier: 1,
    name: 'Advanced Equipment Lab',
    shortName: 'Equipment Lab',
    plateLabel: 'EQUIPMENT LAB',
    category: 'science',
    width: 6,
    cost: 2950,
    upkeepPerDay: 195,
    powerDraw: 11,
    incomePerVisit: 280,
    rpPerCycle: 3.1,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 6,
    coverCap: 18,
    capacity: 6,
    unlockRp: 6,
    minFloor: 1,
    maxFloor: 9,
    preferredSpecies: ['operative', 'scientist', 'grey'],
    description: 'High-tech weapons wall, gadget briefcases, and suspended saucer propulsion workbench.',
    outputSummary: 'Tech CR · +RP · +18 Cover',
    accentHex: '#22D3EE',
    imagePath: '/assets/rooms/armory.jpg',
    placedPlatePath: TIER1_EMPTY_ART.armoryEmpty,
  },
  memory: {
    type: 'memory',
    tier: 1,
    name: 'Neuralyzer Bureau',
    shortName: 'Neuralyzer',
    plateLabel: 'NEURALYZER',
    category: 'diplomacy',
    width: 4,
    cost: 2500,
    upkeepPerDay: 165,
    powerDraw: 9,
    incomePerVisit: 250,
    rpPerCycle: 2.0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 4,
    coverCap: 32,
    capacity: 6,
    unlockRp: 10,
    minFloor: 1,
    maxFloor: 9,
    preferredSpecies: ['operative', 'grey'],
    description: 'Optical flash debriefing chamber where witnesses are visibly neuralyzed in the flash chair.',
    outputSummary: '+32 Cover · Debrief CR',
    accentHex: '#E2E8F0',
    imagePath: '/assets/rooms/memory.jpg',
    placedPlatePath: TIER1_EMPTY_ART.memoryEmpty,
  },
  hangar: {
    type: 'hangar',
    tier: 1,
    name: 'Interceptor Hangar',
    shortName: 'Interceptor',
    plateLabel: 'HANGAR',
    category: 'diplomacy',
    width: 8,
    cost: 4400,
    upkeepPerDay: 280,
    powerDraw: 16,
    incomePerVisit: 440,
    rpPerCycle: 3.6,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 6,
    coverCap: 24,
    capacity: 8,
    unlockRp: 20,
    minFloor: 2,
    maxFloor: 9,
    preferredSpecies: ['operative', 'grey', 'reptilian'],
    description: 'Cloaked orbital craft bay landing black-suit interceptors that bring VIP alien & agent arrivals.',
    outputSummary: 'VIP Waves · ++RP · +24 Cover',
    accentHex: '#60A5FA',
    imagePath: '/assets/rooms/armory.jpg',
    placedPlatePath: TIER1_EMPTY_ART.armoryEmpty,
  },
  embassy: {
    type: 'embassy',
    tier: 1,
    name: 'Grey Delegation Suite',
    shortName: 'Grey Embassy',
    plateLabel: 'GREY EMBASSY',
    category: 'diplomacy',
    width: 6,
    cost: 3600,
    upkeepPerDay: 250,
    powerDraw: 14,
    incomePerVisit: 310,
    rpPerCycle: 2.6,
    lodgingCap: 4,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 8,
    capacity: 6,
    unlockRp: 12,
    minFloor: 3,
    maxFloor: 9,
    preferredSpecies: ['grey', 'scientist'],
    description: 'High-clearance conference suite hosting Grey Envoys around an illuminated treaty table.',
    outputSummary: 'High CR · +RP · VIPs',
    accentHex: '#94A3B8',
    imagePath: '/assets/rooms/command.jpg',
    placedPlatePath: '/assets/rooms/command.jpg',
  },
  reptilian: {
    type: 'reptilian',
    tier: 1,
    name: 'Alien Conference Hall',
    shortName: 'Council Hall',
    plateLabel: 'COUNCIL HALL',
    category: 'diplomacy',
    width: 8,
    cost: 4600,
    upkeepPerDay: 300,
    powerDraw: 16,
    incomePerVisit: 490,
    rpPerCycle: 2.4,
    lodgingCap: 4,
    rationCap: 6,
    utilityCap: 0,
    coverCap: 12,
    capacity: 10,
    unlockRp: 24,
    minFloor: 4,
    maxFloor: 9,
    preferredSpecies: ['reptilian', 'grey'],
    description: 'Grand gilded Reptilian Chambers with vaulted arches and round meeting table for high-stakes summits.',
    outputSummary: 'Summit CR · Prestige',
    accentHex: '#EAB656',
    imagePath: '/assets/rooms/council.jpg',
    placedPlatePath: TIER2_ART.banquetHall,
  },
  vault: {
    type: 'vault',
    tier: 1,
    name: 'Bio-Stasis Vault',
    shortName: 'Bio-Stasis',
    plateLabel: 'BIO-STASIS',
    category: 'science',
    width: 6,
    cost: 4200,
    upkeepPerDay: 260,
    powerDraw: 18,
    incomePerVisit: 350,
    rpPerCycle: 5.8,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 8,
    coverCap: 0,
    capacity: 6,
    unlockRp: 40,
    minFloor: 4,
    maxFloor: 9,
    preferredSpecies: ['scientist', 'grey'],
    description: 'Deep cryogenic containment array multiplying research yields and stasis bookings.',
    outputSummary: '++RP · Cryo revenue',
    accentHex: '#14B8A6',
    imagePath: '/assets/rooms/biolab.jpg',
    placedPlatePath: '/assets/rooms/biolab.jpg',
  },
  zeropoint: {
    type: 'zeropoint',
    tier: 1,
    name: 'Zero-Point Core',
    shortName: 'Zero-Point',
    plateLabel: 'ZERO-POINT',
    category: 'power',
    width: 6,
    cost: 5000,
    upkeepPerDay: 230,
    powerDraw: -130,
    incomePerVisit: 0,
    rpPerCycle: 1.8,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 16,
    coverCap: 0,
    capacity: 4,
    unlockRp: 55,
    minFloor: 5,
    maxFloor: 9,
    preferredSpecies: ['scientist', 'reptilian'],
    description: 'Reverse-engineered vacuum reactor outputting 130 MW for deep-level megastructures.',
    outputSummary: '+130 MW · Surplus CR',
    accentHex: '#60A5FA',
    imagePath: '/assets/rooms/power.jpg',
    placedPlatePath: '/assets/rooms/power.jpg',
  },
  aether: {
    type: 'aether',
    tier: 1,
    name: 'Free Energy Harvester',
    shortName: 'Free Energy',
    plateLabel: 'FREE ENERGY',
    category: 'power',
    width: 8,
    cost: 6800,
    upkeepPerDay: 40,
    powerDraw: -260,
    incomePerVisit: 380,
    rpPerCycle: 4.5,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 28,
    coverCap: 10,
    capacity: 6,
    unlockRp: 65,
    minFloor: 6,
    maxFloor: 9,
    preferredSpecies: ['scientist', 'grey', 'reptilian'],
    description: 'Mythic bottom-level toroidal Tesla & crystal core tapping free ambient vacuum energy.',
    outputSummary: '+260 MW FREE · Huge CR',
    accentHex: '#C084FC',
    imagePath: '/assets/rooms/freeenergy.jpg',
    placedPlatePath: '/assets/rooms/freeenergy.jpg',
  },

  // ================= TIER 2: INNER EARTH REPTILIAN DOMINION (2X BIGGER & MORE EXPENSIVE) =================
  ie_lobby: {
    type: 'ie_lobby',
    tier: 2,
    name: 'Inner Earth Gatehouse',
    shortName: 'Cavern Gate',
    plateLabel: 'CAVERN GATE',
    category: 'infra',
    width: 10,
    cost: 0,
    upkeepPerDay: 0,
    powerDraw: 10,
    incomePerVisit: 0,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 22,
    coverCap: 24,
    capacity: 16,
    unlockRp: 0,
    minFloor: 0,
    maxFloor: 0,
    preferredSpecies: ['reptilian', 'worker', 'noble'],
    description: 'Obsidian gatehouse connecting the Hollow Earth promenade to your 15-level subterranean descent shafts.',
    outputSummary: 'Gatehouse · +24 Cover',
    accentHex: '#EAB656',
    imagePath: TIER2_ART.innerEarthSky,
  },
  ie_corridor: {
    type: 'ie_corridor',
    tier: 2,
    name: 'Basalt Access Tunnel',
    shortName: 'Basalt Tunnel',
    plateLabel: '',
    category: 'infra',
    width: 4, // 2X wider than Tier 1 hallway (2 -> 4)
    cost: 420,
    upkeepPerDay: 24,
    powerDraw: 2,
    incomePerVisit: 0,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 0,
    capacity: 0,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: [],
    description: 'Double-span carved basalt arterial tunnel bridging deep Inner Earth vaults.',
    outputSummary: '4w Link Tunnel',
    accentHex: '#94A3B8',
  },
  ie_rail: {
    type: 'ie_rail',
    tier: 2,
    name: 'Sub-Crust Spine Train',
    shortName: 'Spine Train',
    plateLabel: 'SPINE TRAIN',
    category: 'infra',
    width: 16, // 2X wider than Tier 1 transit (8 -> 16)
    cost: 7800,
    upkeepPerDay: 480,
    powerDraw: 36,
    incomePerVisit: 420,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 14,
    coverCap: 14,
    capacity: 16,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: 15,
    preferredSpecies: ['worker', 'reptilian', 'noble', 'scientist'],
    description: 'Snowpiercer-armored subterranean rail express ferrying labor castes and noble Reptilian houses.',
    outputSummary: 'Castes & VIP Waves',
    accentHex: '#38BDF8',
    imagePath: '/assets/rooms/transit.jpg',
    placedPlatePath: TIER1_EMPTY_ART.transitEmpty,
  },
  ie_geothermal: {
    type: 'ie_geothermal',
    tier: 2,
    name: 'Thermal Vent & Scrubbers',
    shortName: 'Thermal Vent',
    plateLabel: 'THERMAL VENT',
    category: 'infra',
    width: 8, // 2X Tier 1 utilities (4 -> 8)
    cost: 3400,
    upkeepPerDay: 140,
    powerDraw: 14,
    incomePerVisit: 0,
    rpPerCycle: 0.8,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 46,
    coverCap: 8,
    capacity: 6,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['worker', 'scientist'],
    description: 'Pressurized magma-steam scrubbers & industrial alloy fabricators keeping deep levels breathable.',
    outputSummary: '+46 Utilities · Parts',
    accentHex: '#67E8F9',
    imagePath: TIER2_ART.wormNursery,
    placedPlatePath: '/assets/rooms/power.jpg',
  },
  ie_bunks: {
    type: 'ie_bunks',
    tier: 2,
    name: 'Iron Berth Car',
    shortName: 'Iron Berths',
    plateLabel: 'IRON BERTHS',
    category: 'lower',
    width: 8, // 2X Tier 1 quarters (4 -> 8)
    cost: 2600,
    upkeepPerDay: 130,
    powerDraw: 8,
    incomePerVisit: 240,
    rpPerCycle: 0,
    lodgingCap: 22,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 0,
    capacity: 10,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['worker', 'reptilian'],
    description: 'Snowpiercer-style riveted multi-tier iron sleeping berths crammed along steam pipes.',
    outputSummary: '+22 Berths · Caste Housing',
    accentHex: '#94A3B8',
    imagePath: '/assets/rooms/quarters.jpg',
    placedPlatePath: '/assets/rooms/quarters.jpg',
  },
  ie_canteen: {
    type: 'ie_canteen',
    tier: 2,
    name: 'Grime Buffet Canteen',
    shortName: 'Grime Buffet',
    plateLabel: 'GRIME BUFFET',
    category: 'lower',
    width: 10,
    cost: 3200,
    upkeepPerDay: 165,
    powerDraw: 12,
    incomePerVisit: 310,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 28,
    utilityCap: 0,
    coverCap: 0,
    capacity: 12,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['worker', 'reptilian'],
    description: 'Heavy steel protein-gel buffet line and bolted mess benches serving lower-tier laborers.',
    outputSummary: '+28 Rations · Buffet Line',
    accentHex: '#D97706',
    imagePath: '/assets/rooms/mess.jpg',
    placedPlatePath: '/assets/rooms/mess.jpg',
  },
  ie_worm_nursery: {
    type: 'ie_worm_nursery',
    tier: 2,
    name: 'Insect Worm Nursery',
    shortName: 'Worm Nursery',
    plateLabel: 'WORM NURSERY',
    category: 'lower',
    width: 12,
    cost: 4400,
    upkeepPerDay: 190,
    powerDraw: 16,
    incomePerVisit: 360,
    rpPerCycle: 2.2,
    lodgingCap: 0,
    rationCap: 34,
    utilityCap: 10,
    coverCap: 0,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['worker', 'scientist', 'reptilian'],
    description: 'Riveted glass terrariums cultivating giant chitinous worms & protein larvae for base rations.',
    outputSummary: '+Food & Larvae · +RP',
    accentHex: '#F59E0B',
    imagePath: TIER2_ART.wormNursery,
    placedPlatePath: TIER2_ART.wormNursery,
  },
  ie_orchid_house: {
    type: 'ie_orchid_house',
    tier: 2,
    name: 'Poison Orchid Conservatory',
    shortName: 'Orchid House',
    plateLabel: 'POISON ORCHIDS',
    category: 'flora',
    width: 12,
    cost: 6800,
    upkeepPerDay: 290,
    powerDraw: 22,
    incomePerVisit: 540,
    rpPerCycle: 4.8,
    lodgingCap: 0,
    rationCap: 14,
    utilityCap: 8,
    coverCap: 6,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['noble', 'scientist', 'reptilian'],
    description: 'Dark botanical vault nurturing luminescent venomous black & crimson orchids for aristocratic toxins.',
    outputSummary: 'Exotic Spores · ++RP',
    accentHex: '#EC4899',
    imagePath: TIER2_ART.poisonOrchids,
    placedPlatePath: TIER2_ART.poisonOrchids,
  },
  ie_banquet: {
    type: 'ie_banquet',
    tier: 2,
    name: 'Gilded Scale Banquet',
    shortName: 'Scale Banquet',
    plateLabel: 'SCALE BANQUET',
    category: 'flora',
    width: 14,
    cost: 9600,
    upkeepPerDay: 420,
    powerDraw: 28,
    incomePerVisit: 840,
    rpPerCycle: 2.0,
    lodgingCap: 0,
    rationCap: 24,
    utilityCap: 0,
    coverCap: 16,
    capacity: 14,
    unlockRp: 12,
    minFloor: 2,
    maxFloor: 15,
    preferredSpecies: ['noble', 'reptilian'],
    description: 'Crystal-lit gilded buffet spread & velvet round banquet tables for high-house Reptilian elites.',
    outputSummary: 'Luxury Buffet · Huge IE',
    accentHex: '#EAB656',
    imagePath: TIER2_ART.banquetHall,
    placedPlatePath: TIER2_ART.banquetHall,
  },
  ie_penthouse: {
    type: 'ie_penthouse',
    tier: 2,
    name: 'Obsidian Silk Suites',
    shortName: 'Silk Suites',
    plateLabel: 'SILK SUITES',
    category: 'flora',
    width: 10,
    cost: 7400,
    upkeepPerDay: 310,
    powerDraw: 20,
    incomePerVisit: 620,
    rpPerCycle: 0,
    lodgingCap: 18,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 12,
    capacity: 8,
    unlockRp: 8,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['noble', 'reptilian'],
    description: 'Couture obsidian-and-silk slumbering suites with heated stone beds for visiting Inner Earth lords.',
    outputSummary: '+18 Elite Beds · Luxury IE',
    accentHex: '#F472B6',
    imagePath: TIER2_ART.banquetHall,
    placedPlatePath: TIER2_ART.banquetHall,
  },
  ie_armani_lab: {
    type: 'ie_armani_lab',
    tier: 2,
    name: 'Atelier Chronos Lab',
    shortName: 'Atelier Lab',
    plateLabel: 'ATELIER LAB',
    category: 'science',
    width: 12,
    cost: 8800,
    upkeepPerDay: 390,
    powerDraw: 32,
    incomePerVisit: 760,
    rpPerCycle: 7.5,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 8,
    coverCap: 10,
    capacity: 8,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: 15,
    preferredSpecies: ['scientist', 'noble', 'reptilian'],
    description: 'Armani-inspired haute-couture laboratory with brushed titanium vitrines, alabaster monoliths & holo-genetics.',
    outputSummary: 'Sleek Tech · +++RP · Spawn',
    accentHex: '#F8FAFC',
    imagePath: TIER2_ART.armaniLab,
    placedPlatePath: TIER2_ART.armaniLab,
  },
  ie_neuro_salon: {
    type: 'ie_neuro_salon',
    tier: 2,
    name: 'Mind-Veil Salon',
    shortName: 'Mind Salon',
    plateLabel: 'MIND SALON',
    category: 'science',
    width: 10,
    cost: 7900,
    upkeepPerDay: 330,
    powerDraw: 26,
    incomePerVisit: 690,
    rpPerCycle: 5.2,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 6,
    coverCap: 48,
    capacity: 8,
    unlockRp: 15,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['noble', 'scientist', 'worker'],
    description: 'Sleek obsidian optical conditioning chairs where guests undergo ceremonial memory-veil calibrations.',
    outputSummary: '+48 Cover · Salon IE',
    accentHex: '#E2E8F0',
    imagePath: TIER2_ART.armaniLab,
    placedPlatePath: TIER1_EMPTY_ART.memoryEmpty,
  },
  ie_venom_foundry: {
    type: 'ie_venom_foundry',
    tier: 2,
    name: 'Haute Toxin Synthesizer',
    shortName: 'Toxin Atelier',
    plateLabel: 'TOXIN ATELIER',
    category: 'science',
    width: 12,
    cost: 11200,
    upkeepPerDay: 460,
    powerDraw: 38,
    incomePerVisit: 980,
    rpPerCycle: 9.4,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 10,
    coverCap: 16,
    capacity: 8,
    unlockRp: 32,
    minFloor: 3,
    maxFloor: 15,
    preferredSpecies: ['scientist', 'noble'],
    description: 'Designer crystal stills refining poisonous orchid nectar & chitin silk into priceless couture elixirs.',
    outputSummary: 'Elite IE · ++++RP',
    accentHex: '#A78BFA',
    imagePath: TIER2_ART.poisonOrchids,
    placedPlatePath: TIER2_ART.poisonOrchids,
  },
  ie_throne_ops: {
    type: 'ie_throne_ops',
    tier: 2,
    name: 'Inner Earth Strategic Dais',
    shortName: 'Strategic Dais',
    plateLabel: 'STRATEGIC DAIS',
    category: 'dominion',
    width: 16, // 2X Tier 1 command (8 -> 16)
    cost: 12500,
    upkeepPerDay: 520,
    powerDraw: 34,
    incomePerVisit: 920,
    rpPerCycle: 4.2,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 12,
    coverCap: 55,
    capacity: 12,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 7,
    preferredSpecies: ['reptilian', 'noble'],
    description: 'Colossal mantle-projection war table where Inner Earth warlords coordinate tectonic fleets.',
    outputSummary: '+1,400 IE/day · +55 Cover',
    accentHex: '#38BDF8',
    imagePath: TIER2_ART.banquetHall,
    placedPlatePath: '/assets/rooms/command.jpg',
  },
  ie_high_conclave: {
    type: 'ie_high_conclave',
    tier: 2,
    name: 'Sovereign Archon Hall',
    shortName: 'Archon Hall',
    plateLabel: 'ARCHON HALL',
    category: 'dominion',
    width: 16,
    cost: 18500,
    upkeepPerDay: 780,
    powerDraw: 46,
    incomePerVisit: 1450,
    rpPerCycle: 6.5,
    lodgingCap: 8,
    rationCap: 12,
    utilityCap: 0,
    coverCap: 40,
    capacity: 16,
    unlockRp: 45,
    minFloor: 4,
    maxFloor: 15,
    preferredSpecies: ['noble', 'reptilian'],
    description: 'The supreme golden Inner Earth parliament where bloodline houses convene around the grand council ring.',
    outputSummary: 'Supreme Summit IE · Prestige',
    accentHex: '#FBBF24',
    imagePath: TIER2_ART.banquetHall,
    placedPlatePath: TIER2_ART.banquetHall,
  },
  ie_free_energy: {
    type: 'ie_free_energy',
    tier: 2,
    name: 'Free Energy Resonance Grid',
    shortName: 'Free Energy',
    plateLabel: 'FREE ENERGY',
    category: 'power',
    width: 12,
    cost: 11000,
    upkeepPerDay: 90,
    powerDraw: -420,
    incomePerVisit: 620,
    rpPerCycle: 4.5,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 34,
    coverCap: 12,
    capacity: 6,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: 15,
    preferredSpecies: ['scientist', 'reptilian'],
    description: 'Harmonic geomagnetic torus tapping limitless planetary spin energy with minimal upkeep.',
    outputSummary: '+420 MW FREE · Export IE',
    accentHex: '#C084FC',
    imagePath: '/assets/rooms/freeenergy.jpg',
    placedPlatePath: '/assets/rooms/freeenergy.jpg',
  },
  ie_dark_energy: {
    type: 'ie_dark_energy',
    tier: 2,
    name: 'Dark Energy Abyssal Well',
    shortName: 'Dark Energy',
    plateLabel: 'DARK ENERGY',
    category: 'power',
    width: 12,
    cost: 16800,
    upkeepPerDay: 480,
    powerDraw: -920,
    incomePerVisit: 950,
    rpPerCycle: 8.5,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 42,
    coverCap: 18,
    capacity: 6,
    unlockRp: 22,
    minFloor: 5,
    maxFloor: 15,
    preferredSpecies: ['scientist', 'noble'],
    description: 'Negative-pressure vacuum singularity warping gravitational light into 920 MW of deep indigo power.',
    outputSummary: '+920 MW · Deep Void IE',
    accentHex: '#818CF8',
    imagePath: TIER2_ART.darkChaoticPower,
    placedPlatePath: TIER2_ART.darkChaoticPower,
  },
  ie_chaos_reactor: {
    type: 'ie_chaos_reactor',
    tier: 2,
    name: 'Paradox Rift Singularity',
    shortName: 'Paradox Rift',
    plateLabel: 'PARADOX RIFT',
    category: 'power',
    width: 16,
    cost: 26500,
    upkeepPerDay: 850,
    powerDraw: -2200,
    incomePerVisit: 1650,
    rpPerCycle: 16.0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 68,
    coverCap: 25,
    capacity: 8,
    unlockRp: 55,
    minFloor: 8,
    maxFloor: 15,
    preferredSpecies: ['noble', 'scientist', 'reptilian'],
    description: 'Volatile acausal tesseract beyond Dark Energy—bends local time & entropy to unleash 2,200 MW + massive RP.',
    outputSummary: '+2,200 MW CHAOS · ++++RP',
    accentHex: '#F43F5E',
    imagePath: TIER2_ART.darkChaoticPower,
    placedPlatePath: TIER2_ART.darkChaoticPower,
  },
};

export const TIER1_BUILDABLE_ORDER: RoomType[] = [
  'hallway',
  'command',
  'training',
  'quarters',
  'mess',
  'breakroom',
  'hydrofarm',
  'utilities',
  'armory',
  'research',
  'memory',
  'transit',
  'power',
  'hangar',
  'embassy',
  'reptilian',
  'vault',
  'zeropoint',
  'aether',
];

export const TIER2_BUILDABLE_ORDER: RoomType[] = [
  'ie_corridor',
  'ie_rail',
  'ie_geothermal',
  'ie_bunks',
  'ie_canteen',
  'ie_worm_nursery',
  'ie_orchid_house',
  'ie_banquet',
  'ie_penthouse',
  'ie_armani_lab',
  'ie_neuro_salon',
  'ie_venom_foundry',
  'ie_throne_ops',
  'ie_high_conclave',
  'ie_free_energy',
  'ie_dark_energy',
  'ie_chaos_reactor',
];

export const BUILDABLE_ORDER: RoomType[] = TIER1_BUILDABLE_ORDER;

export const TIER1_CATEGORIES: Array<{ id: RoomCategory; label: string; accent: string }> = [
  { id: 'crew', label: 'Crew & Living', accent: '#EAB656' },
  { id: 'infra', label: 'Transit & Infra', accent: '#22D3EE' },
  { id: 'science', label: 'Labs & Tech', accent: '#2DD4BF' },
  { id: 'diplomacy', label: 'MIB & Diplomacy', accent: '#CBD5E1' },
  { id: 'power', label: 'Power & Energy', accent: '#C084FC' },
];

export const TIER2_CATEGORIES: Array<{ id: RoomCategory; label: string; accent: string }> = [
  { id: 'lower', label: 'Lower Caste & Feed', accent: '#F59E0B' },
  { id: 'flora', label: 'Venom & Luxury', accent: '#EC4899' },
  { id: 'science', label: 'Atelier Science', accent: '#F8FAFC' },
  { id: 'dominion', label: 'Inner Council', accent: '#EAB656' },
  { id: 'infra', label: 'Tunnels & Spine Rail', accent: '#38BDF8' },
  { id: 'power', label: 'Exotic & Chaos Power', accent: '#F43F5E' },
];

export interface RoomInventory {
  supplyType: SupplyKey;
  label: string;
  stock: number;
  maxStock: number;
  autoAction: boolean;
  manualLabel: string;
  autoLabel: string;
  restockCost: number;
}

export interface BioPrinterState {
  phase: 'idle' | 'incubating' | 'draining' | 'opening' | 'releasing';
  progress: number;
  targetSpecies: SpeciesType;
  targetVariant: AlienVariant;
  autoPrint: boolean;
  lastPrintedName?: string;
}

export interface PlacedRoom {
  id: string;
  type: RoomType;
  floor: number;
  col: number;
  width: number;
  level: number;
  occupantIds: string[];
  totalRevenue: number;
  totalVisits: number;
  powered: boolean;
  rpProgress: number;
  builtAtDay: number;
  specimenSeed: number;
  inventory?: RoomInventory;
  bioPrinter?: BioPrinterState;
}

export interface ElevatorCar {
  id: string;
  floorPos: number;
  velocity: number;
  direction: -1 | 0 | 1;
  state: 'idle' | 'moving' | 'opening' | 'boarding' | 'closing';
  stateTimer: number;
  targetFloor: number | null;
  passengerIds: string[];
  capacity: number;
  doorOpen: number;
}

export interface ElevatorShaft {
  id: string;
  col: number;
  topFloor: number;
  bottomFloor: number;
  cars: ElevatorCar[];
}

export type AgentState =
  | 'entering'
  | 'walking_to_elevator'
  | 'waiting_elevator'
  | 'riding_elevator'
  | 'walking_to_room'
  | 'in_room'
  | 'leaving_to_elevator'
  | 'leaving_to_exit'
  | 'despawn';

export interface Agent {
  id: string;
  species: SpeciesType;
  bioVariant: AlienVariant;
  name: string;
  roleTitle: string;
  currentNeed: string;
  aiScore: number;
  aiGoalReason: string;
  floor: number;
  xCol: number;
  targetCol: number;
  targetRoomId: string | null;
  targetFloor: number;
  exitFloor: number;
  exitCol: number;
  state: AgentState;
  waitTime: number;
  roomTimer: number;
  emergeTimer: number;
  elevatorId: string | null;
  carId: string | null;
  happiness: number;
  walkPhase: number;
  facing: -1 | 1;
  visitsRemaining: number;
  accentColor: string;
}

export interface SceneryActor {
  id: string;
  xCol: number;
  targetCol: number;
  speed: number;
  facing: -1 | 1;
  walkPhase: number;
  species: 'reptilian' | 'noble';
  pauseTimer: number;
}

export interface TrainState {
  active: boolean;
  hubRoomId: string | null;
  xOffset: number;
  phase: 'approaching' | 'stopped' | 'departing' | 'away';
  timer: number;
}

export interface FloatingText {
  id: string;
  text: string;
  xCol: number;
  floor: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface NotificationItem {
  id: string;
  text: string;
  kind: 'info' | 'success' | 'warning';
  timeLeft: number;
}

export interface GoalItem {
  id: string;
  title: string;
  hint: string;
  progressText: string;
  progressPct: number;
  completed: boolean;
  claimed: boolean;
  rewardCredits: number;
  rewardRp: number;
}

export interface BookingRequest {
  id: string;
  guestName: string;
  species: SpeciesType;
  targetType: RoomType;
  guestsCount: number;
  stayLabel: string;
  payoutCredits: number;
  payoutRp: number;
  expiresInSec: number;
  status: 'pending' | 'accepted' | 'completed';
}

export interface BookingCollision {
  id: string;
  roomType: RoomType;
  candidates: BookingRequest[];
}

export interface EventChoice {
  id: string;
  label: string;
  effectText: string;
  creditsDelta?: number;
  rpDelta?: number;
  satisfactionDelta?: number;
  spawnSpecies?: SpeciesType;
  spawnCount?: number;
  coverBoost?: number;
}

export interface ActiveEvent {
  id: string;
  title: string;
  category: 'diplomacy' | 'power' | 'bio' | 'security';
  description: string;
  choices: EventChoice[];
}

export interface AccountingDay {
  day: number;
  roomRevenue: number;
  bookingRevenue: number;
  energySurplus: number;
  grantIncome: number;
  upkeepExpense: number;
  net: number;
}

export interface BasePolicies {
  reactorMode: 'economy' | 'balanced' | 'overdrive';
  tariffMode: 'discount' | 'standard' | 'premium';
  shiftMode: 'day' | 'night' | 'continuous';
  shuttleMode: 'economy' | 'standard' | 'express';
  autoAcceptBookings: boolean;
  autoPickHighestBidder: boolean;
  autoResolveDispatches: boolean;
  autoHarvestFarms: boolean;
}

export interface BaseSupplies {
  food: number;
  snacks: number;
  parts: number;
  pairedCouples: number;
  pairProgress: number;
}

export interface BaseNeeds {
  lodgingCap: number;
  lodgingNeed: number;
  rationCap: number;
  rationNeed: number;
  utilityCap: number;
  utilityNeed: number;
  coverCap: number;
  coverNeed: number;
}

export interface GameSnapshot {
  tier: BaseTier;
  tier2Unlocked: boolean;
  canDescendToTier2: boolean;
  descendOfferDismissed: boolean;
  upperBaseCredits: number;
  upperBaseSimulatedDailyNet: number;
  upperBaseRemittancePerDay: number;
  upperBaseTotalRemitted: number;
  currencyLabel: string;
  credits: number;
  research: number;
  powerProduced: number;
  powerUsed: number;
  energySurplusRate: number;
  population: number;
  totalVisits: number;
  satisfaction: number;
  rating: number;
  day: number;
  hour: number;
  speed: 0 | 1 | 2 | 4;
  dailyIncome: number;
  dailyRoomRevenue: number;
  dailyBookingRevenue: number;
  dailyEnergyIncome: number;
  dailyUpkeep: number;
  roomCount: number;
  elevatorCount: number;
  queuedCount: number;
  selectedRoomId: string | null;
  selectedShaftId: string | null;
  victoryShown: boolean;
  notifications: NotificationItem[];
  needs: BaseNeeds;
  supplies: BaseSupplies;
  policies: BasePolicies;
  goals: GoalItem[];
  unclaimedGoals: number;
  bookings: BookingRequest[];
  pendingBookings: number;
  activeCollision: BookingCollision | null;
  activeEvent: ActiveEvent | null;
  ledger: AccountingDay[];
  bioLabCount: number;
  bioPrintCooldown: number;
  bioPrintCost: number;
  agentsSummary: Array<{
    id: string;
    name: string;
    species: SpeciesType;
    bioVariant: AlienVariant;
    roleTitle: string;
    floor: number;
    state: AgentState;
    currentNeed: string;
    aiScore: number;
    aiGoalReason: string;
    happiness: number;
  }>;
  speciesCounts: Record<SpeciesType, number>;
}

export interface SaveData {
  version: number;
  tier?: BaseTier;
  credits: number;
  research: number;
  day: number;
  hour: number;
  totalVisits: number;
  dailyIncome: number;
  victoryShown: boolean;
  rooms: PlacedRoom[];
  shafts: ElevatorShaft[];
  satisfactionHistory: number[];
  claimedGoalIds?: string[];
  acceptedBookingCount?: number;
  printedCount?: number;
  policies?: BasePolicies;
  supplies?: BaseSupplies;
  ledger?: AccountingDay[];
}

export interface MetaSaveState {
  activeTier: BaseTier;
  tier2Unlocked: boolean;
  tier1Credits: number;
  tier1SimulatedDailyNet: number;
  tier2TotalRemittedFromT1: number;
}

export const STAR_THRESHOLDS = [
  { star: 1, minPop: 0, minRooms: 0, minResearch: 0, label: 'Outpost' },
  { star: 2, minPop: 10, minRooms: 6, minResearch: 10, label: 'Secret Base' },
  { star: 3, minPop: 18, minRooms: 9, minResearch: 25, label: 'Black Site' },
  { star: 4, minPop: 28, minRooms: 12, minResearch: 45, label: 'Deep Spire' },
  { star: 5, minPop: 38, minRooms: 15, minResearch: 70, label: 'Citadel' },
];
