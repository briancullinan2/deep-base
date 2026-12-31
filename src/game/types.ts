export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'VICTORY';

export type SpeciesType = 'operative' | 'scientist' | 'grey' | 'reptilian';

export type RoomType =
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
  | 'aether';

export type AlienVariant = 'standard' | 'jelly' | 'serpent' | 'starburst' | 'embryo' | 'insectoid';

export type SupplyKey = 'food' | 'snacks' | 'parts';

export type ToolType = 'select' | 'demolish' | 'elevator' | RoomType;

export type RoomCategory = 'infra' | 'crew' | 'science' | 'diplomacy' | 'power';

export type OpsTab = 'goals' | 'accounting' | 'bookings' | 'schedule' | 'roster';

export interface RoomDefinition {
  type: RoomType;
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
  minFloor: number; // 0 = surface, 1 = B1 ... 8 = B8
  maxFloor: number;
  preferredSpecies: SpeciesType[];
  description: string;
  outputSummary: string;
  accentHex: string;
  imagePath?: string;
}

export const GRID_COLS = 26;
export const MAX_FLOOR = 9; // 0 = Surface Outpost, 1..9 = Subterranean B1..B9
export const TILE_W = 108; // Doubled floor scale
export const FLOOR_H = 216; // Doubled floor height
export const FLOOR_SLAB_H = 30; // Doubled architectural slab thickness
export const ELEVATOR_COST_PER_FLOOR = 450;
export const ELEVATOR_CAR_COST = 900;
export const MAX_CARS_PER_SHAFT = 3;

export const FLOOR_LABELS: Record<number, string> = {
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
};

export const ROOM_CATALOG: Record<RoomType, RoomDefinition> = {
  lobby: {
    type: 'lobby',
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
    maxFloor: MAX_FLOOR,
    preferredSpecies: [],
    description: 'Reinforced stone tunnel connecting rooms across the same floor.',
    outputSummary: 'Transit link',
    accentHex: '#8E8474',
  },
  command: {
    type: 'command',
    name: 'Command & Monitoring',
    shortName: 'Command',
    plateLabel: 'COMMAND',
    category: 'crew',
    width: 8,
    cost: 2800,
    upkeepPerDay: 220,
    powerDraw: 12,
    incomePerVisit: 155,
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
    description: 'Holographic global planning deck. Generates daily command stipends, Cover, and strategic RP.',
    outputSummary: '+420 CR/day grant · +24 Cover',
    accentHex: '#38BDF8',
    imagePath: '/assets/rooms/command.jpg',
  },
  quarters: {
    type: 'quarters',
    name: 'Living Quarters',
    shortName: 'Quarters',
    plateLabel: 'QUARTERS',
    category: 'crew',
    width: 4,
    cost: 1100,
    upkeepPerDay: 65,
    powerDraw: 4,
    incomePerVisit: 85,
    rpPerCycle: 0,
    lodgingCap: 10,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 0,
    capacity: 6,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['operative', 'scientist'],
    description: 'Warm bunk spaces required to house operatives and overnight alien guests.',
    outputSummary: '+10 Beds · Lodging CR',
    accentHex: '#E0A84E',
    imagePath: '/assets/rooms/quarters.jpg',
  },
  mess: {
    type: 'mess',
    name: 'Mess Hall & Kitchen',
    shortName: 'Mess Hall',
    plateLabel: 'MESS HALL',
    category: 'crew',
    width: 4,
    cost: 1350,
    upkeepPerDay: 85,
    powerDraw: 5,
    incomePerVisit: 110,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 14,
    utilityCap: 0,
    coverCap: 0,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['operative', 'scientist', 'grey'],
    description: 'Communal dining hall serving rations and boosting crew & guest satisfaction. Restock food from Hydro-Farms.',
    outputSummary: '+14 Rations · Meal CR',
    accentHex: '#D98E4A',
    imagePath: '/assets/rooms/mess.jpg',
  },
  breakroom: {
    type: 'breakroom',
    name: 'Break Room & Snacks',
    shortName: 'Break Room',
    plateLabel: 'SNACK LOUNGE',
    category: 'crew',
    width: 4,
    cost: 1200,
    upkeepPerDay: 55,
    powerDraw: 4,
    incomePerVisit: 125,
    rpPerCycle: 0.4,
    lodgingCap: 0,
    rationCap: 8,
    utilityCap: 0,
    coverCap: 4,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['operative', 'scientist', 'grey'],
    description: 'Vending machines, espresso counter & leather booths. Restock snacks to boost morale & snack sales.',
    outputSummary: '+8 Snacks · Morale Boost',
    accentHex: '#34D399',
    imagePath: '/assets/rooms/breakroom.jpg',
  },
  hydrofarm: {
    type: 'hydrofarm',
    name: 'Underground Hydro-Farm',
    shortName: 'Hydro-Farm',
    plateLabel: 'HYDRO-FARM',
    category: 'crew',
    width: 6,
    cost: 1850,
    upkeepPerDay: 90,
    powerDraw: 7,
    incomePerVisit: 95,
    rpPerCycle: 1.4,
    lodgingCap: 0,
    rationCap: 16,
    utilityCap: 6,
    coverCap: 0,
    capacity: 6,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['scientist', 'grey', 'operative'],
    description: 'Vertical hydroponic towers growing fresh produce & snacks that supply the Mess Hall and Break Room.',
    outputSummary: '+Food & Snacks · +RP',
    accentHex: '#4ADE80',
    imagePath: '/assets/rooms/hydrofarm.jpg',
  },
  utilities: {
    type: 'utilities',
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
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['operative', 'scientist'],
    description: 'Atmospheric scrubbers, coolant loops, water recycling, and maintenance pumps for deep levels.',
    outputSummary: '+22 Utilities · Lowers failures',
    accentHex: '#67E8F9',
    imagePath: '/assets/rooms/power.jpg',
  },
  research: {
    type: 'research',
    name: 'Bio Lab & Printer',
    shortName: 'Bio Lab',
    plateLabel: 'BIO LAB',
    category: 'science',
    width: 6,
    cost: 2400,
    upkeepPerDay: 180,
    powerDraw: 10,
    incomePerVisit: 165,
    rpPerCycle: 3.4,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 0,
    capacity: 6,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['scientist', 'grey', 'reptilian'],
    description: 'Glowing bio-containment cylinders for growing and printing new life specimens. Generates Research Points.',
    outputSummary: '+RP · Print new life',
    accentHex: '#2DD4BF',
    imagePath: '/assets/rooms/biolab.jpg',
  },
  transit: {
    type: 'transit',
    name: 'Maglev Transit Hub',
    shortName: 'Transit Hub',
    plateLabel: 'TRANSIT HUB',
    category: 'infra',
    width: 8,
    cost: 3200,
    upkeepPerDay: 220,
    powerDraw: 14,
    incomePerVisit: 140,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 6,
    coverCap: 8,
    capacity: 12,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['operative', 'scientist', 'grey', 'reptilian'],
    description: 'Subterranean bullet-train station bringing high-paying alien envoys and scientists into the base.',
    outputSummary: 'VIP Waves · Ticket CR',
    accentHex: '#22D3EE',
    imagePath: '/assets/rooms/transit.jpg',
  },
  power: {
    type: 'power',
    name: 'Fusion Power Core',
    shortName: 'Power Core',
    plateLabel: 'POWER CORE',
    category: 'power',
    width: 6,
    cost: 2200,
    upkeepPerDay: 130,
    powerDraw: -85, // supplies 85 MW
    incomePerVisit: 0,
    rpPerCycle: 0.4,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 10,
    coverCap: 0,
    capacity: 4,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['scientist', 'operative'],
    description: 'Primary blue plasma energy development reactor supplying 85 MW plus surplus energy grid credits.',
    outputSummary: '+85 MW · Surplus CR',
    accentHex: '#3B82F6',
    imagePath: '/assets/rooms/power.jpg',
  },
  training: {
    type: 'training',
    name: 'Agent Training Lab',
    shortName: 'Training Lab',
    plateLabel: 'TRAINING LAB',
    category: 'crew',
    width: 6,
    cost: 2100,
    upkeepPerDay: 135,
    powerDraw: 8,
    incomePerVisit: 170,
    rpPerCycle: 1.8,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 20,
    capacity: 8,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['operative', 'reptilian'],
    description: 'Black-suit tactical firing range with holographic alien targets and laser obstacle drills.',
    outputSummary: '+20 Cover · +RP · Training CR',
    accentHex: '#38BDF8',
    imagePath: '/assets/rooms/training.jpg',
  },
  armory: {
    type: 'armory',
    name: 'Advanced Equipment Lab',
    shortName: 'Equipment Lab',
    plateLabel: 'EQUIPMENT LAB',
    category: 'science',
    width: 6,
    cost: 2950,
    upkeepPerDay: 195,
    powerDraw: 11,
    incomePerVisit: 255,
    rpPerCycle: 3.1,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 6,
    coverCap: 18,
    capacity: 6,
    unlockRp: 6,
    minFloor: 1,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['operative', 'scientist', 'grey'],
    description: 'High-tech weapons wall, gadget briefcases, and suspended saucer propulsion workbench.',
    outputSummary: 'Tech CR · +RP · +18 Cover',
    accentHex: '#22D3EE',
    imagePath: '/assets/rooms/armory.jpg',
  },
  memory: {
    type: 'memory',
    name: 'Neuralyzer Bureau',
    shortName: 'Neuralyzer',
    plateLabel: 'NEURALYZER',
    category: 'diplomacy',
    width: 4,
    cost: 2500,
    upkeepPerDay: 165,
    powerDraw: 9,
    incomePerVisit: 220,
    rpPerCycle: 2.0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 4,
    coverCap: 32,
    capacity: 6,
    unlockRp: 10,
    minFloor: 1,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['operative', 'grey'],
    description: 'Optical flash debriefing chamber and redacted dossier wing keeping public sightings quiet.',
    outputSummary: '+32 Cover · Debrief CR',
    accentHex: '#E2E8F0',
    imagePath: '/assets/rooms/memory.jpg',
  },
  hangar: {
    type: 'hangar',
    name: 'Interceptor Hangar',
    shortName: 'Interceptor',
    plateLabel: 'HANGAR',
    category: 'diplomacy',
    width: 8,
    cost: 4400,
    upkeepPerDay: 280,
    powerDraw: 16,
    incomePerVisit: 380,
    rpPerCycle: 3.6,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 6,
    coverCap: 24,
    capacity: 8,
    unlockRp: 20,
    minFloor: 2,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['operative', 'grey', 'reptilian'],
    description: 'Cloaked orbital craft bay servicing black-suit interceptor jets and saucer tech.',
    outputSummary: 'Elite CR · ++RP · +24 Cover',
    accentHex: '#60A5FA',
    imagePath: '/assets/rooms/armory.jpg',
  },
  embassy: {
    type: 'embassy',
    name: 'Grey Delegation Suite',
    shortName: 'Grey Embassy',
    plateLabel: 'GREY EMBASSY',
    category: 'diplomacy',
    width: 6,
    cost: 3600,
    upkeepPerDay: 250,
    powerDraw: 14,
    incomePerVisit: 270,
    rpPerCycle: 2.6,
    lodgingCap: 4,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 8,
    capacity: 6,
    unlockRp: 12,
    minFloor: 3,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['grey', 'scientist'],
    description: 'High-clearance conference suite hosting Grey Envoys for tech exchanges and lucrative bookings.',
    outputSummary: 'High CR · +RP · VIPs',
    accentHex: '#94A3B8',
    imagePath: '/assets/rooms/command.jpg',
  },
  reptilian: {
    type: 'reptilian',
    name: 'Alien Conference Hall',
    shortName: 'Council Hall',
    plateLabel: 'COUNCIL HALL',
    category: 'diplomacy',
    width: 8,
    cost: 4600,
    upkeepPerDay: 300,
    powerDraw: 16,
    incomePerVisit: 420,
    rpPerCycle: 2.4,
    lodgingCap: 4,
    rationCap: 6,
    utilityCap: 0,
    coverCap: 12,
    capacity: 10,
    unlockRp: 24,
    minFloor: 4,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['reptilian', 'grey'],
    description: 'Grand gilded Reptilian Chambers with vaulted arches for high-stakes interspecies summits.',
    outputSummary: 'Summit CR · Prestige',
    accentHex: '#EAB656',
    imagePath: '/assets/rooms/council.jpg',
  },
  vault: {
    type: 'vault',
    name: 'Bio-Stasis Vault',
    shortName: 'Bio-Stasis',
    plateLabel: 'BIO-STASIS',
    category: 'science',
    width: 6,
    cost: 4200,
    upkeepPerDay: 260,
    powerDraw: 18,
    incomePerVisit: 310,
    rpPerCycle: 5.8,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 8,
    coverCap: 0,
    capacity: 6,
    unlockRp: 40,
    minFloor: 4,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['scientist', 'grey'],
    description: 'Deep cryogenic containment array multiplying research yields and stasis bookings.',
    outputSummary: '++RP · Cryo revenue',
    accentHex: '#14B8A6',
    imagePath: '/assets/rooms/biolab.jpg',
  },
  zeropoint: {
    type: 'zeropoint',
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
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['scientist', 'reptilian'],
    description: 'Reverse-engineered vacuum reactor outputting 130 MW for deep-level megastructures.',
    outputSummary: '+130 MW · Surplus CR',
    accentHex: '#60A5FA',
    imagePath: '/assets/rooms/power.jpg',
  },
  aether: {
    type: 'aether',
    name: 'Free Energy Harvester',
    shortName: 'Free Energy',
    plateLabel: 'FREE ENERGY',
    category: 'power',
    width: 8,
    cost: 6800,
    upkeepPerDay: 40,
    powerDraw: -260, // zero-cost ambient toroidal energy!
    incomePerVisit: 320,
    rpPerCycle: 4.5,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 28,
    coverCap: 10,
    capacity: 6,
    unlockRp: 65,
    minFloor: 6,
    maxFloor: MAX_FLOOR,
    preferredSpecies: ['scientist', 'grey', 'reptilian'],
    description: 'Mythic bottom-level toroidal Tesla & crystal core tapping free ambient vacuum energy with nearly zero upkeep.',
    outputSummary: '+260 MW FREE · Huge CR',
    accentHex: '#C084FC',
    imagePath: '/assets/rooms/freeenergy.jpg',
  },
};

export const BUILDABLE_ORDER: RoomType[] = [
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
  progress: number; // 0..1 within current phase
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
  level: number; // 1..3 upgrade level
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

export const STAR_THRESHOLDS = [
  { star: 1, minPop: 0, minRooms: 0, minResearch: 0, label: 'Outpost' },
  { star: 2, minPop: 10, minRooms: 6, minResearch: 10, label: 'Secret Base' },
  { star: 3, minPop: 18, minRooms: 9, minResearch: 25, label: 'Black Site' },
  { star: 4, minPop: 28, minRooms: 12, minResearch: 45, label: 'Deep Spire' },
  { star: 5, minPop: 38, minRooms: 15, minResearch: 70, label: 'Subterranean Citadel' },
];
