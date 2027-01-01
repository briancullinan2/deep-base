export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'VICTORY';

export type BaseTier = 1 | 2;

export type SpeciesType =
  | 'operative'
  | 'scientist'
  | 'grey'
  | 'reptilian'
  | 'worker'
  | 'noble'
  | 'tall_white'
  | 'atlantean'
  | 'crystalline'
  | 'mycelian';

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
  // Tier 2: Inner Earth Metropolis (2X taller floors + 2X×2X heritage megachambers + Atlantean / Med / Photonic Universe)
  | 'ie_lobby'
  | 'ie_corridor'
  | 'ie_rail'
  | 'ie_geothermal'
  | 'ie_bunks'
  | 'ie_canteen'
  | 'ie_worm_nursery'
  | 'ie_hydro_dome'
  | 'ie_orchid_house'
  | 'ie_banquet'
  | 'ie_penthouse'
  | 'ie_armani_lab'
  | 'ie_med_bay'
  | 'ie_photonic_sim'
  | 'ie_neuro_salon'
  | 'ie_venom_foundry'
  | 'ie_armory_vault'
  | 'ie_cryo_vault'
  | 'ie_training_arena'
  | 'ie_interceptor_bay'
  | 'ie_throne_ops'
  | 'ie_high_conclave'
  | 'ie_atlantean_embassy'
  | 'ie_free_energy'
  | 'ie_dark_energy'
  | 'ie_chaos_reactor';

export type AlienVariant =
  | 'standard'
  | 'jelly'
  | 'serpent'
  | 'starburst'
  | 'embryo'
  | 'insectoid'
  | 'nautilus'
  | 'monolith'
  | 'hydra'
  | 'cyber_orb'
  | 'spore_drifter';

export type SupplyKey = 'food' | 'snacks' | 'parts';

export type ToolType = 'select' | 'demolish' | 'elevator' | RoomType;

export type RoomCategory =
  // Tier 1 categories
  | 'infra'
  | 'crew'
  | 'science'
  | 'diplomacy'
  | 'power'
  // Tier 2 Inner Earth categories
  | 'lower'
  | 'flora'
  | 'dominion';

export type OpsTab = 'goals' | 'accounting' | 'bookings' | 'schedule' | 'roster' | 'lore';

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
    name: 'Inner Earth · Atlantean & Reptilian Abyss',
    subtitle: 'Hollow Crust Metropolis · 2X Tall Floors · 1:10 Exchange',
    currencyLabel: 'IE',
    gridCols: 44,
    maxFloor: 15,
    tileW: 108,
    floorH: 432, // 2X vertically compared to Tier 1 (216 -> 432)
    floorSlabH: 42,
    elevatorCostPerFloor: 1100,
    elevatorCarCost: 2200,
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

// Legacy exports kept for backward compatibility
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
  height?: number; // in vertical floors (default 1, or 2 for 2X-tall megachambers)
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
  placedPlatePath?: string; // Clean unpopulated interior image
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
  atlanteanAtrium: '/src/assets/images/ie_atlantean_atrium_empty_1798774303424.jpg',
  photonicSim: '/src/assets/images/ie_photonic_sim_empty_1798774305121.jpg',
  medBay: '/src/assets/images/ie_med_bay_empty_1798774304157.jpg',
  hydroDome: '/src/assets/images/ie_hydro_dome_empty_1798774306052.jpg',
  abyssalHangar: '/src/assets/images/ie_abyssal_hangar_empty_1798774304050.jpg',
  tacticalArena: '/src/assets/images/ie_tactical_arena_empty_1798774306834.jpg',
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

  // ================= TIER 2: INNER EARTH METROPOLIS (2X TALL FLOORS & 2X×2X MEGACHAMBERS) =================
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
    utilityCap: 24,
    coverCap: 28,
    capacity: 16,
    unlockRp: 0,
    minFloor: 0,
    maxFloor: 0,
    preferredSpecies: ['reptilian', 'worker', 'noble', 'tall_white', 'atlantean'],
    description: 'Obsidian gatehouse connecting the luminous Hollow Earth promenade to your 2X-tall subterranean descent shafts.',
    outputSummary: 'Gatehouse · +28 Cover',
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
    width: 4,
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
    description: 'Double-span carved basalt arterial gallery bridging grand Inner Earth chambers.',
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
    width: 16,
    cost: 7800,
    upkeepPerDay: 480,
    powerDraw: 36,
    incomePerVisit: 460,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 14,
    coverCap: 14,
    capacity: 18,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: 15,
    preferredSpecies: ['worker', 'reptilian', 'noble', 'tall_white', 'grey'],
    description: 'Snowpiercer-armored subterranean rail express ferrying labor castes, diminutive Greys & Tall White observers.',
    outputSummary: 'Castes & VIP Waves',
    accentHex: '#38BDF8',
    imagePath: '/assets/rooms/transit.jpg',
    placedPlatePath: TIER1_EMPTY_ART.transitEmpty,
  },
  ie_interceptor_bay: {
    type: 'ie_interceptor_bay',
    tier: 2,
    name: 'Abyssal Interceptor Hangar',
    shortName: 'Abyssal Hangar',
    plateLabel: 'ABYSSAL HANGAR',
    category: 'infra',
    width: 16, // 2X Base 1 hangar width (8 -> 16)
    height: 2, // 2X vertical floor span!
    cost: 15400,
    upkeepPerDay: 640,
    powerDraw: 44,
    incomePerVisit: 1380,
    rpPerCycle: 8.4,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 16,
    coverCap: 52,
    capacity: 16,
    unlockRp: 18,
    minFloor: 2,
    maxFloor: 14,
    preferredSpecies: ['atlantean', 'tall_white', 'reptilian', 'operative'],
    description: 'Colossal two-story cavern hangar returned from Base 1 at 2X×2X scale. Cloaked sub-crust craft deliver Atlanteans & Tall Whites.',
    outputSummary: '2X×2X · Envoy Waves · +++IE',
    accentHex: '#60A5FA',
    imagePath: TIER2_ART.abyssalHangar,
    placedPlatePath: TIER2_ART.abyssalHangar,
  },
  ie_geothermal: {
    type: 'ie_geothermal',
    tier: 2,
    name: 'Thermal Vent & Scrubbers',
    shortName: 'Thermal Vent',
    plateLabel: 'THERMAL VENT',
    category: 'infra',
    width: 8,
    cost: 3400,
    upkeepPerDay: 140,
    powerDraw: 14,
    incomePerVisit: 0,
    rpPerCycle: 0.8,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 48,
    coverCap: 8,
    capacity: 6,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['worker', 'scientist', 'mycelian'],
    description: 'Pressurized magma-steam scrubbers & industrial alloy fabricators keeping deep strata breathable.',
    outputSummary: '+48 Utilities · Parts',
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
    width: 8,
    cost: 2600,
    upkeepPerDay: 130,
    powerDraw: 8,
    incomePerVisit: 240,
    rpPerCycle: 0,
    lodgingCap: 24,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 0,
    capacity: 12,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['worker', 'reptilian', 'grey'],
    description: 'Snowpiercer-style riveted multi-tier iron sleeping berths stacked high inside the 2X cavern floor.',
    outputSummary: '+24 Berths · Caste Housing',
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
    preferredSpecies: ['worker', 'reptilian', 'grey'],
    description: 'Heavy steel protein-gel buffet line and bolted mess benches serving tail-car workers & small reptilians.',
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
    rpPerCycle: 2.4,
    lodgingCap: 0,
    rationCap: 34,
    utilityCap: 10,
    coverCap: 0,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['worker', 'mycelian', 'reptilian'],
    description: 'Riveted glass terrariums cultivating giant chitinous worms & protein larvae for base rations.',
    outputSummary: '+Food & Larvae · +RP',
    accentHex: '#F59E0B',
    imagePath: TIER2_ART.wormNursery,
    placedPlatePath: TIER2_ART.wormNursery,
  },
  ie_hydro_dome: {
    type: 'ie_hydro_dome',
    tier: 2,
    name: 'Hydro-Bio Dome',
    shortName: 'Hydro Dome',
    plateLabel: 'HYDRO DOME',
    category: 'lower',
    width: 12, // 2X Base 1 hydrofarm width (6 -> 12)
    height: 2, // 2X vertical floor span!
    cost: 6400,
    upkeepPerDay: 240,
    powerDraw: 22,
    incomePerVisit: 440,
    rpPerCycle: 4.8,
    lodgingCap: 0,
    rationCap: 42,
    utilityCap: 16,
    coverCap: 0,
    capacity: 12,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 14,
    preferredSpecies: ['mycelian', 'scientist', 'worker', 'grey'],
    description: 'Two-story geodesic expansion of Base 1 Hydro-Farm—vertical fern towers, misting catwalks & endless crop feed.',
    outputSummary: '2X×2X · +42 Rations · +RP',
    accentHex: '#4ADE80',
    imagePath: TIER2_ART.hydroDome,
    placedPlatePath: TIER2_ART.hydroDome,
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
    incomePerVisit: 560,
    rpPerCycle: 4.8,
    lodgingCap: 0,
    rationCap: 16,
    utilityCap: 8,
    coverCap: 6,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['noble', 'mycelian', 'reptilian'],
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
    incomePerVisit: 880,
    rpPerCycle: 2.2,
    lodgingCap: 0,
    rationCap: 26,
    utilityCap: 0,
    coverCap: 18,
    capacity: 14,
    unlockRp: 12,
    minFloor: 2,
    maxFloor: 15,
    preferredSpecies: ['noble', 'atlantean', 'reptilian'],
    description: 'Crystal-lit gilded buffet spread & velvet round banquet tables for Inner Earth nobles & Atlantean guests.',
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
    incomePerVisit: 660,
    rpPerCycle: 0,
    lodgingCap: 22,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 14,
    capacity: 10,
    unlockRp: 8,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['noble', 'tall_white', 'atlantean'],
    description: 'Couture obsidian-and-silk slumbering suites sized from compact Tall White alcoves up to giant Atlantean baths.',
    outputSummary: '+22 Elite Beds · Luxury IE',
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
    preferredSpecies: ['scientist', 'tall_white', 'crystalline'],
    description: 'Armani-inspired haute-couture laboratory with brushed titanium vitrines & 3D bio-print incubation pods.',
    outputSummary: 'Sleek Tech · +++RP · 3D Print',
    accentHex: '#F8FAFC',
    imagePath: TIER2_ART.armaniLab,
    placedPlatePath: TIER2_ART.armaniLab,
  },
  ie_med_bay: {
    type: 'ie_med_bay',
    tier: 2,
    name: 'Regenerative Med-Bay',
    shortName: 'Med-Bay',
    plateLabel: 'REGEN MED-BAY',
    category: 'science',
    width: 12,
    cost: 9400,
    upkeepPerDay: 360,
    powerDraw: 28,
    incomePerVisit: 920,
    rpPerCycle: 6.8,
    lodgingCap: 6,
    rationCap: 0,
    utilityCap: 18,
    coverCap: 14,
    capacity: 10,
    unlockRp: 10,
    minFloor: 1,
    maxFloor: 15,
    preferredSpecies: ['tall_white', 'scientist', 'atlantean', 'worker'],
    description: 'Advanced Inner Earth medicine: telomere repair pods, nano-surgical autodoc arms & floating healing drones.',
    outputSummary: '+Happiness · Regen Pods · ++RP',
    accentHex: '#34D399',
    imagePath: TIER2_ART.medBay,
    placedPlatePath: TIER2_ART.medBay,
  },
  ie_photonic_sim: {
    type: 'ie_photonic_sim',
    tier: 2,
    name: 'Photonic Universe Sim Lab',
    shortName: 'Photonic Sim',
    plateLabel: 'PHOTONIC UNIVERSE',
    category: 'science',
    width: 14,
    height: 2, // Towering 2-story Laser & Photonic Universe Lab!
    cost: 14800,
    upkeepPerDay: 560,
    powerDraw: 46,
    incomePerVisit: 1420,
    rpPerCycle: 14.5,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 10,
    coverCap: 24,
    capacity: 12,
    unlockRp: 24,
    minFloor: 2,
    maxFloor: 14,
    preferredSpecies: ['tall_white', 'crystalline', 'scientist', 'atlantean'],
    description: 'Two-story laser-optic sanctuary housing a simulated pocket universe inside stacked diamond photonic memory crystals.',
    outputSummary: '2X Tall · Laser Sim · ++++RP',
    accentHex: '#22D3EE',
    imagePath: TIER2_ART.photonicSim,
    placedPlatePath: TIER2_ART.photonicSim,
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
    preferredSpecies: ['noble', 'tall_white', 'worker'],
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
    preferredSpecies: ['scientist', 'noble', 'mycelian'],
    description: 'Designer crystal stills refining poisonous orchid nectar & fungal spores into couture bioweapons & serums.',
    outputSummary: 'Elite IE · ++++RP · 3D Print',
    accentHex: '#A78BFA',
    imagePath: TIER2_ART.poisonOrchids,
    placedPlatePath: TIER2_ART.poisonOrchids,
  },
  ie_armory_vault: {
    type: 'ie_armory_vault',
    tier: 2,
    name: 'Orichalcum Tech Vault',
    shortName: 'Orichalcum Lab',
    plateLabel: 'ORICHALCUM VAULT',
    category: 'science',
    width: 12, // 2X Base 1 armory width (6 -> 12)
    height: 2, // 2X vertical floor span!
    cost: 10400,
    upkeepPerDay: 410,
    powerDraw: 32,
    incomePerVisit: 920,
    rpPerCycle: 7.8,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 16,
    coverCap: 40,
    capacity: 10,
    unlockRp: 14,
    minFloor: 2,
    maxFloor: 14,
    preferredSpecies: ['operative', 'atlantean', 'scientist'],
    description: 'Two-story upgrade of Base 1 Equipment Lab showcasing anti-gravity saucer drives & Atlantean bronze plasma blades.',
    outputSummary: '2X×2X · Tech IE · +40 Cover',
    accentHex: '#38BDF8',
    imagePath: TIER2_ART.tacticalArena,
    placedPlatePath: TIER2_ART.tacticalArena,
  },
  ie_cryo_vault: {
    type: 'ie_cryo_vault',
    tier: 2,
    name: 'Abyssal Cryo Cathedral',
    shortName: 'Cryo Cathedral',
    plateLabel: 'CRYO CATHEDRAL',
    category: 'science',
    width: 12, // 2X Base 1 vault width (6 -> 12)
    height: 2, // 2X vertical floor span!
    cost: 13600,
    upkeepPerDay: 490,
    powerDraw: 40,
    incomePerVisit: 1180,
    rpPerCycle: 12.2,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 20,
    coverCap: 0,
    capacity: 10,
    unlockRp: 36,
    minFloor: 3,
    maxFloor: 14,
    preferredSpecies: ['tall_white', 'crystalline', 'scientist'],
    description: 'Monumental 2X×2X return of Base 1 Bio-Stasis Vault—stacked cryogenic monoliths preserving ancient bloodlines & 3D prints.',
    outputSummary: '2X×2X · ++++RP · 3D Print',
    accentHex: '#14B8A6',
    imagePath: '/assets/rooms/biolab.jpg',
    placedPlatePath: '/assets/rooms/biolab.jpg',
  },
  ie_training_arena: {
    type: 'ie_training_arena',
    tier: 2,
    name: 'Grand Tactical Arena',
    shortName: 'Tactical Arena',
    plateLabel: 'TACTICAL ARENA',
    category: 'dominion',
    width: 12, // 2X Base 1 training width (6 -> 12)
    height: 2, // 2X vertical floor span!
    cost: 8200,
    upkeepPerDay: 340,
    powerDraw: 26,
    incomePerVisit: 680,
    rpPerCycle: 5.4,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 48,
    capacity: 12,
    unlockRp: 8,
    minFloor: 1,
    maxFloor: 14,
    preferredSpecies: ['operative', 'reptilian', 'atlantean'],
    description: 'Two-story evolution of Base 1 Training Lab with dual-level firing catwalks, holo-gauntlets & live plasma drills.',
    outputSummary: '2X×2X · +48 Cover · ++RP',
    accentHex: '#38BDF8',
    imagePath: TIER2_ART.tacticalArena,
    placedPlatePath: TIER2_ART.tacticalArena,
  },
  ie_throne_ops: {
    type: 'ie_throne_ops',
    tier: 2,
    name: 'Inner Earth Strategic Dais',
    shortName: 'Strategic Dais',
    plateLabel: 'STRATEGIC DAIS',
    category: 'dominion',
    width: 16,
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
    preferredSpecies: ['reptilian', 'noble', 'tall_white'],
    description: 'Colossal mantle-projection war table where Inner Earth warlords coordinate tectonic fleets & surface liaisons.',
    outputSummary: '+1,400 IE/day · +55 Cover',
    accentHex: '#38BDF8',
    imagePath: TIER2_ART.banquetHall,
    placedPlatePath: '/assets/rooms/command.jpg',
  },
  ie_atlantean_embassy: {
    type: 'ie_atlantean_embassy',
    tier: 2,
    name: 'Atlantean Diplomacy Atrium',
    shortName: 'Atlantean Gate',
    plateLabel: 'ATLANTEAN GATE',
    category: 'dominion',
    width: 14,
    height: 2, // Towering 2-story Orichalcum Sea-Gate Embassy!
    cost: 16500,
    upkeepPerDay: 680,
    powerDraw: 38,
    incomePerVisit: 1650,
    rpPerCycle: 7.2,
    lodgingCap: 6,
    rationCap: 8,
    utilityCap: 12,
    coverCap: 44,
    capacity: 16,
    unlockRp: 16,
    minFloor: 2,
    maxFloor: 14,
    preferredSpecies: ['atlantean', 'tall_white', 'noble'],
    description: 'Flooded two-story orichalcum diplomacy hall—your official gateway for towering Atlantean ambassadors & sub-oceanic treaties.',
    outputSummary: '2X Tall · Atlanteans · Huge IE',
    accentHex: '#2DD4BF',
    imagePath: TIER2_ART.atlanteanAtrium,
    placedPlatePath: TIER2_ART.atlanteanAtrium,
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
    preferredSpecies: ['noble', 'atlantean', 'tall_white', 'reptilian'],
    description: 'The supreme golden Inner Earth parliament where Atlanteans, Tall Whites, and Archon houses ratify deep treaties.',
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
    preferredSpecies: ['scientist', 'reptilian', 'crystalline'],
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
    preferredSpecies: ['scientist', 'noble', 'tall_white'],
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
    preferredSpecies: ['noble', 'atlantean', 'crystalline', 'tall_white'],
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
  'ie_interceptor_bay',
  'ie_geothermal',
  'ie_bunks',
  'ie_canteen',
  'ie_worm_nursery',
  'ie_hydro_dome',
  'ie_orchid_house',
  'ie_banquet',
  'ie_penthouse',
  'ie_armani_lab',
  'ie_med_bay',
  'ie_photonic_sim',
  'ie_neuro_salon',
  'ie_venom_foundry',
  'ie_armory_vault',
  'ie_cryo_vault',
  'ie_throne_ops',
  'ie_training_arena',
  'ie_atlantean_embassy',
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
  { id: 'lower', label: 'Lower Caste & Domes', accent: '#F59E0B' },
  { id: 'flora', label: 'Venom & Luxury', accent: '#EC4899' },
  { id: 'science', label: 'Atelier, Med & Photonic', accent: '#22D3EE' },
  { id: 'dominion', label: 'Atlantean & Council', accent: '#2DD4BF' },
  { id: 'infra', label: 'Spine Rail & 2X Hangars', accent: '#60A5FA' },
  { id: 'power', label: 'Exotic & Chaos Power', accent: '#F43F5E' },
];

export interface LoreEntry {
  id: string;
  tier: 1 | 2;
  title: string;
  subtitle: string;
  body: string;
  unlockRoom?: RoomType;
}

export const LORE_ENTRIES: LoreEntry[] = [
  {
    id: 'lore_mib_compacts',
    tier: 1,
    title: 'The Sub-Surface Treaty & Neuralyzer Protocol',
    subtitle: 'Surface Sector · MIB Operations',
    body: 'Constructed beneath a dormant radar installation, Base 1 processes off-world arrivals, wipes surface memory leaks in optical flash booths, and funds deep excavation through Free Energy resonance.',
  },
  {
    id: 'lore_size_hierarchy',
    tier: 2,
    title: 'Scale & Morphology of the Deep Accord',
    subtitle: 'Xenobiology · Morphological Records',
    body: 'Diminutive Greys and compact Reptilian scouts move briskly through low basalt tunnels; towering, pencil-thin Tall White geneticists command the Photonic Labs; and massive, broad-shouldered Atlantean ambassadors tower over nearly every mortal envoy.',
  },
  {
    id: 'lore_atlantean_gate',
    tier: 2,
    title: 'The Orichalcum Sea-Gates of Atlantis',
    subtitle: 'Diplomacy · Mantle Conduits',
    body: 'Submerged trenches beneath the Inner Crust link directly to flooded Atlantean cities. Building the two-story Diplomacy Atrium opens brackish portal channels for giant armored emissaries bearing abyssal patents and bullion.',
    unlockRoom: 'ie_atlantean_embassy',
  },
  {
    id: 'lore_photonic_sim',
    tier: 2,
    title: 'Photonic Crystal Storage & Simulation Universes',
    subtitle: 'Quantum Optics · 5D Laser Archives',
    body: 'Instead of fragile silicon, Inner Earth scientists etch femtosecond interference lattices into flawless diamond monoliths. A single crystal tower stores an entire laser-simulated pocket universe—yielding endless research insights as timelines branch inside.',
    unlockRoom: 'ie_photonic_sim',
  },
  {
    id: 'lore_regen_med',
    tier: 2,
    title: 'Telomere Regeneration & Auto-Doc Medicine',
    subtitle: 'Advanced Medicine · Mantle Clinics',
    body: 'Pressurized healing cylinders bathe tired workers, frail Greys, and ancient Atlanteans in synchronized biophotonic frequencies, reversing radiation fatigue and cellular decay within hours.',
    unlockRoom: 'ie_med_bay',
  },
  {
    id: 'lore_snowpiercer_armani',
    tier: 2,
    title: 'Tail-Car Chitin vs. Armani Archon Luxury',
    subtitle: 'Inner Earth Society · Dichotomy',
    body: 'Near the geothermal vents, riveted Spine Trains haul grub larvae for iron-berth crews. Above them, Armani-sleek titanium ateliers distill venomous black orchid perfumes and tap Paradox Rifts for timeless sovereign houses.',
    unlockRoom: 'ie_orchid_house',
  },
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
  height?: number; // vertical floors spanned (default 1, or 2 for 2X-tall chambers)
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
  species: 'reptilian' | 'noble' | 'tall_white' | 'atlantean';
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
