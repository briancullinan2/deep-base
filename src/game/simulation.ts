import {
  AccountingDay,
  ActiveEvent,
  Agent,
  AlienVariant,
  BaseNeeds,
  BasePolicies,
  BaseSupplies,
  BaseTier,
  BioPrinterState,
  BookingCollision,
  BookingRequest,
  ELEVATOR_CAR_COST,
  ElevatorCar,
  ElevatorShaft,
  EventChoice,
  FloatingText,
  GameSnapshot,
  GoalItem,
  MAX_CARS_PER_SHAFT,
  MetaSaveState,
  NotificationItem,
  PlacedRoom,
  ROOM_CATALOG,
  RoomInventory,
  RoomType,
  SaveData,
  SceneryActor,
  SpeciesType,
  STAR_THRESHOLDS,
  TIER_CONFIGS,
  TIER1_DESCENT_GOAL_CR,
  TIER2_EXCHANGE_DIVISOR,
  TierLayoutConfig,
  TrainState,
} from './types';
import { soundEngine } from './audio';

import {
  DIMENSION_REALMS,
  getElevatorStyle,
  getThemedRoomDef,
  MAX_TRAINS_PER_STATION,
  SUPPLY_CATALOG,
  SUPPLY_KEYS,
  SupplyKey,
  TIER2_DESCENT_GOAL_IE,
  TIER3_DESCENT_GOAL_LX,
} from './types';

const SAVE_KEY_TIER1 = 'deep_base_save_tier1_v1';
const SAVE_KEY_TIER2 = 'deep_base_save_tier2_v1';
const META_KEY = 'deep_base_meta_v1';

function saveKeyForTier(tier: BaseTier): string {
  if (tier === 1) return SAVE_KEY_TIER1;
  if (tier === 2) return SAVE_KEY_TIER2;
  return `deep_base_save_tier${tier}_v1`;
}

export const ALL_BIO_VARIANTS: AlienVariant[] = [
  'jelly',
  'serpent',
  'starburst',
  'embryo',
  'insectoid',
  'nautilus',
  'monolith',
  'hydra',
  'cyber_orb',
  'spore_drifter',
  'tesseract',
  'icosahedron',
  'mobius',
  'star_weird_morph',
  'ophanim_wheel',
  'singularity_orb',
  'helix_loom',
  'paradox_prism',
  'void_crown',
  'aurora_seraph',
  'hyper_glyph',
  'baby_baphomet',
];

const BIO_VARIANTS: AlienVariant[] = ALL_BIO_VARIANTS;

function variantLabel(v: AlienVariant): string {
  switch (v) {
    case 'jelly': return 'Aether Jelly';
    case 'serpent': return 'Orbital Serpent';
    case 'starburst': return 'Solaris Star';
    case 'embryo': return 'Psi-Pod Hybrid';
    case 'insectoid': return 'Mantis Drone';
    case 'nautilus': return 'Orichalcum Nautilus';
    case 'monolith': return 'Photonic Monolith';
    case 'hydra': return 'Hydra Bloom';
    case 'cyber_orb': return 'Holo-Core Orb';
    case 'spore_drifter': return 'Mycelian Drifter';
    case 'tesseract': return '4D Tesseract';
    case 'icosahedron': return 'Sparkle Icosahedron';
    case 'mobius': return 'Möbius Loop';
    case 'star_weird_morph': return 'Star-Weird Morph';
    case 'ophanim_wheel': return 'Ophanim Wheel';
    case 'singularity_orb': return 'Singularity Orb';
    case 'helix_loom': return 'Helix Loom';
    case 'paradox_prism': return 'Paradox Prism';
    case 'void_crown': return 'Void Crown';
    case 'aurora_seraph': return 'Aurora Seraph';
    case 'hyper_glyph': return 'Greek Phase-Glyph';
    case 'baby_baphomet': return 'Baby Baphomet';
    default: return 'Standard';
  }
}

const FIRST_NAMES: Record<SpeciesType, string[]> = {
  operative: ['Agent K', 'Agent J', 'Agent M', 'Agent O', 'Agent Zed', 'Agent V', 'Agent T', 'Agent W', 'Agent L', 'Agent R'],
  scientist: ['Dr. Chen', 'Dr. Aris', 'Dr. Patel', 'Dr. Lind', 'Dr. Novak', 'Dr. Okafor', 'Dr. Klein', 'Dr. Cho'],
  grey: ['Zet-4', 'Oris', 'Kael-9', 'Vex', 'Lumis', 'Taren', 'Solin', 'Nyx-2'],
  reptilian: ['Lord Vrak', 'Consul Ssar', 'Magister Keth', 'Archon Drak', 'Envoy Thul', 'Dignitary Zar'],
  worker: ['Castesman Kor', 'Stoker Vash', 'Grub-Keeper Tulk', 'Rivet Draxx', 'Furnace Olek', 'Pipe-Hand Brek'],
  noble: ['Sovereign Kaelith', 'Lady Ssarah', 'Duke Vaelor', 'Matriarch Zora', 'Marquis Threx', 'Arch-Viceroy Nal'],
  tall_white: ['Aelior-7', 'Seryn Vael', 'High-Lumen Ori', 'Caelestis-2', 'Pale Envoy Lyra', 'Vaelen-9'],
  atlantean: ['Admiral Thalassos', 'Archon Poseidonius', 'Legate Orichalk', 'Triton Neris', 'Warden Pelagios'],
  crystalline: ['Facet-Sigma', 'Prism-9', 'Resonator Kyan', 'Lattice-Echo', 'Quartz-Vesper'],
  mycelian: ['Spore-Elder Vael', 'Hypha-Scribe Mor', 'Morel-Adept Nym', 'Lichen-Sage Oru', 'Gloe-Warden'],
  ophanim: ['Wheel-of-Aurelia', 'Ezekiel-IX', 'Choir-Ring IV', 'Oculus-Prime', 'Seraph-Gyro'],
  aqueous: ['Tide-Voice Nera', 'Pelagic Sol', 'Coral-Archon', 'Brine-Warden', 'Abysmal Lira'],
  foam_hominoid: ['Foam-Vessel 08', 'Planck-Host K', 'Bubble-Kin Vex', 'Quantum-Husk', 'Spume-Sage'],
  vampiric_antimatter: ['Count Positron', 'Vespere-Zero', 'Crimson-Annihil', 'Night-Lepton', 'Siphon-Vael'],
  star_weird: ['Nebula-Drift', 'Vega-Weird', 'Pulsar-Sigh', 'Quasar-Mimic', 'Aether-Specter'],
  geometric_archon: ['Poly-Archon', 'Euler-Sovereign', 'Symmetry-IX', 'Octa-Lord', 'Matrix-V'],
  chrono_spider: ['Spinner-T0', 'Silk-Chronos', 'Loom-Weaver', 'Tick-Arachne', 'Epoch-Thread'],
  demon_scribe: ['Arch-Scribe Bel', 'Fate-Notary', 'Ash-Ledger', 'Glyph-Daemon', 'Contract-IX'],
  living_river: ['River-Caelum', 'Estuary-Mind', 'Cascade-Soul', 'Delta-Voice', 'Rivulet-O'],
  living_scroll: ['Folio-Prime', 'Vellum-Sage', 'Codex-Alive', 'Glyph-Ribbon', 'Margin-Echo'],
  living_star: ['Sol-Infant', 'Helio-Bard', 'Corona-Child', 'Rigel-Spark', 'Nova-Muse'],
  synthesis_being: ['Twin-Arc Omega', 'Dusk-Dawn One', 'Concord-X', 'Equinox-Prime', 'Synthesis-All'],
  titan_homunculus: ['Kronos-Tot', 'Bapho-Sprout', 'Hyper-Childe', 'Omega-Brat', 'Aion-Imp', 'Lambda-Cub'],
};

const ROLE_TITLES: Record<SpeciesType, string[]> = {
  operative: ['Field Handler', 'Tactical Trainer', 'Neuralyzer Tech', 'Armory Officer', 'Cover Archivist'],
  scientist: ['Xenobiologist', 'Bio-Printer Lead', 'Saucer Engineer', 'Atelier Director'],
  grey: ['Signal Envoy', 'Tech Auditor', 'Star Diplomat', 'Stasis Observer'],
  reptilian: ['Council Delegate', 'High Archon', 'Treaty Envoy', 'Elder Magistrate'],
  worker: ['Tail-Car Crew', 'Nursery Harvester', 'Vent Stoker', 'Spine Rail Tech'],
  noble: ['Orchid Connoisseur', 'Silk Patron', 'Bloodline Archon', 'Paradox Financier'],
  tall_white: ['Photonic Architect', 'Laser Sim Arbiter', 'Telomere Surgeon', 'Tall-White Envoy'],
  atlantean: ['Abyssal Ambassador', 'Orichalcum Admiral', 'Trench Plenipotentiary', 'Sea-Gate Titan'],
  crystalline: ['5D Optic Lattice', 'Photonic Matrix', 'Harmonic Prism', 'Void Resonator'],
  mycelian: ['Venom Botanist', 'Hydro-Spore Steward', 'Regen Biochemist', 'Canopy Alchemist'],
  ophanim: ['Celestial Gyro', 'Sacred Wheel', 'Ring Arbitrator', 'Orbital Watcher'],
  aqueous: ['Tidal Envoy', 'Solaris Diver', 'Sub-Ocean Consul', 'Pelagic Guest'],
  foam_hominoid: ['Vacuum Symbiote', 'Planck Carrier', 'Quantum Host', 'Foam Technician'],
  vampiric_antimatter: ['Flux Siphoner', 'Void Aristocrat', 'Antimatter Broker', 'Entropy Guest'],
  star_weird: ['Dimensional Buyer', 'Cosmic Nomad', 'Prism Tourist', 'Star Drifter'],
  geometric_archon: ['Simulation Broker', 'Facet Merchant', 'Dimension Curator', 'Grid Sovereign'],
  chrono_spider: ['Wormhole Weaver', 'Timeline Hopper', 'Silk Cartographer', 'Portal Artisan'],
  demon_scribe: ['Fate Broker', 'Contract Archon', 'Singularity Notary', 'Logos Clerk'],
  living_river: ['Sentient Current', 'Tidal Chorus', 'Aqua Muse', 'Flowing Being'],
  living_scroll: ['Logos Manuscript', 'Esoteric Text', 'Living Grammar', 'Arcane Ribbon'],
  living_star: ['Orrery Heart', 'Fusion Poet', 'Dyson Seed', 'Radiant Guest'],
  synthesis_being: ['Dual-Arc Herald', 'Light/Shadow Envoy', 'Equinox Sovereign', 'Omega Citizen'],
  titan_homunculus: ['Spoiled Constant', 'Baby Baphomet', 'Foaming Titan', 'Vector Gremlin'],
};

const SPECIES_ACCENT: Record<SpeciesType, string> = {
  operative: '#CBD5E1',
  scientist: '#E2E8F0',
  grey: '#94A3B8',
  reptilian: '#86A85A',
  worker: '#9CA3AF',
  noble: '#FBBF24',
  tall_white: '#F8FAFC',
  atlantean: '#2DD4BF',
  crystalline: '#67E8F9',
  mycelian: '#F472B6',
  ophanim: '#FDE047',
  aqueous: '#38BDF8',
  foam_hominoid: '#5EEAD4',
  vampiric_antimatter: '#F43F5E',
  star_weird: '#C084FC',
  geometric_archon: '#818CF8',
  chrono_spider: '#A3E635',
  demon_scribe: '#FB923C',
  living_river: '#06B6D4',
  living_scroll: '#F59E0B',
  living_star: '#FEF08A',
  synthesis_being: '#E879F9',
  titan_homunculus: '#FACC15',
};

const TIER1_EVENT_POOL: Array<Omit<ActiveEvent, 'id'>> = [
  {
    title: 'Reptilian Summit Banquet',
    category: 'diplomacy',
    description: 'Two elder delegates arrived early demanding heated stone chambers and rare mineral rations before tonight’s treaty vote.',
    choices: [
      {
        id: 'banquet',
        label: 'Host Gilded Banquet',
        effectText: '-450 CR · +8 RP · +14% Satisfaction',
        creditsDelta: -450,
        rpDelta: 8,
        satisfactionDelta: 14,
        spawnSpecies: 'reptilian',
        spawnCount: 2,
      },
      {
        id: 'standard',
        label: 'Standard Mess Protocol',
        effectText: '+280 CR · -5% Satisfaction',
        creditsDelta: 280,
        satisfactionDelta: -5,
      },
    ],
  },
  {
    title: 'Plasma Coolant Surge',
    category: 'power',
    description: 'The main fusion reactor is running 18% above rated thermal output. Sell excess power to a surface relay or vent safely.',
    choices: [
      {
        id: 'sell_grid',
        label: 'Sell Surplus to Relay',
        effectText: '+820 CR · +3 RP · -4% Satisfaction',
        creditsDelta: 820,
        rpDelta: 3,
        satisfactionDelta: -4,
      },
      {
        id: 'vent_cool',
        label: 'Vent & Stabilize Core',
        effectText: '+180 CR · +6% Satisfaction',
        creditsDelta: 180,
        satisfactionDelta: 6,
      },
    ],
  },
  {
    title: 'Witness Spotted the Maglev',
    category: 'security',
    description: 'Two hikers near the mountain radar outpost filmed a glowing rail vent. The Neuralyzer Bureau recommends immediate cover-up.',
    choices: [
      {
        id: 'flash_cover',
        label: 'Dispatch Black-Suit Team',
        effectText: '-240 CR · +14 Cover · +8% Satisfaction',
        creditsDelta: -240,
        satisfactionDelta: 8,
        coverBoost: 14,
      },
      {
        id: 'weather_balloon',
        label: 'Release Weather Balloon Story',
        effectText: '+190 CR · -5% Satisfaction',
        creditsDelta: 190,
        satisfactionDelta: -5,
      },
    ],
  },
  {
    title: 'Mini-Blaster Calibration Test',
    category: 'bio',
    description: 'The Advanced Equipment Lab finished tuning a palm-sized plasma sidearm. Scientists request live range clearance.',
    choices: [
      {
        id: 'range_test',
        label: 'Run Training Lab Trial',
        effectText: '+560 CR · +6 RP · +5% Satisfaction',
        creditsDelta: 560,
        rpDelta: 6,
        satisfactionDelta: 5,
      },
      {
        id: 'sell_spec',
        label: 'License Schematic to Orbital Wing',
        effectText: '+920 CR · +2 RP',
        creditsDelta: 920,
        rpDelta: 2,
      },
    ],
  },
];

const TIER2_EVENT_POOL: Array<Omit<ActiveEvent, 'id'>> = [
  {
    title: 'Poison Orchid Bloom Surge',
    category: 'bio',
    description: 'Your nocturnal black orchids released iridescent neuro-spores. Noble buyers offer steep sums for the first harvest.',
    choices: [
      {
        id: 'auction_spores',
        label: 'Auction to High Houses',
        effectText: '+4,800 IE · +12 RP · +6% Satisfaction',
        creditsDelta: 4800,
        rpDelta: 12,
        satisfactionDelta: 6,
      },
      {
        id: 'atelier_distill',
        label: 'Route to Atelier Lab',
        effectText: '+1,900 IE · +22 RP',
        creditsDelta: 1900,
        rpDelta: 22,
      },
    ],
  },
  {
    title: 'Tail-Car Worm Ration Riot',
    category: 'security',
    description: 'Lower-caste crew in the Spine Train demand richer buffet servings instead of raw larva paste.',
    choices: [
      {
        id: 'upgrade_buffet',
        label: 'Open Gilded Buffet Surplus',
        effectText: '-1,400 IE · +14% Satisfaction · +18 Cover',
        creditsDelta: -1400,
        satisfactionDelta: 14,
        coverBoost: 18,
      },
      {
        id: 'enforce_quota',
        label: 'Double Nursery Quotas',
        effectText: '+2,200 IE · -8% Satisfaction',
        creditsDelta: 2200,
        satisfactionDelta: -8,
      },
    ],
  },
  {
    title: 'Paradox Rift Chrono-Harmonic',
    category: 'power',
    description: 'Exotic vacuum fluctuations inside the lower strata are bending time-cones and spitting out crystallized Dark Energy.',
    choices: [
      {
        id: 'harvest_rift',
        label: 'Channel into Obsidian Capacitors',
        effectText: '+6,500 IE · +18 RP · -4% Satisfaction',
        creditsDelta: 6500,
        rpDelta: 18,
        satisfactionDelta: -4,
      },
      {
        id: 'stabilize_veil',
        label: 'Stabilize & Shield Promenade',
        effectText: '+2,100 IE · +10% Satisfaction',
        creditsDelta: 2100,
        satisfactionDelta: 10,
      },
    ],
  },
  {
    title: 'Armani Haute-Tech Expo',
    category: 'diplomacy',
    description: 'Sovereign Reptilian patrons wish to inspect your Atelier Chronos Lab and Mind-Veil Salon.',
    choices: [
      {
        id: 'gala_tour',
        label: 'Host Scale Banquet Gala',
        effectText: '-1,800 IE · +2 Nobles · +16 RP · +10% Sat',
        creditsDelta: -1800,
        rpDelta: 16,
        satisfactionDelta: 10,
        spawnSpecies: 'noble',
        spawnCount: 2,
      },
      {
        id: 'private_brief',
        label: 'Private Patron Viewing',
        effectText: '+3,400 IE · +8 RP',
        creditsDelta: 3400,
        rpDelta: 8,
      },
    ],
  },
  {
    title: 'Atlantean Sea-Gate Accord',
    category: 'diplomacy',
    description: 'Two towering Atlantean ambassadors arrived through flooded mantle locks bearing orichalcum bullion and photonic treaty tablets.',
    choices: [
      {
        id: 'seal_atlantean_pact',
        label: 'Host Orichalcum Diplomatic Gala',
        effectText: '-1,600 IE · +2 Atlanteans · +20 RP · +14% Sat',
        creditsDelta: -1600,
        rpDelta: 20,
        satisfactionDelta: 14,
        spawnSpecies: 'atlantean',
        spawnCount: 2,
      },
      {
        id: 'tariff_trench',
        label: 'Collect Sea-Gate Transit Toll',
        effectText: '+5,800 IE · +8 RP',
        creditsDelta: 5800,
        rpDelta: 8,
      },
    ],
  },
  {
    title: 'Photonic Universe Simulation Drift',
    category: 'bio',
    description: 'A simulated spiral galaxy etched inside your 5D diamond crystal stacks spawned a self-consistent sub-civilization sending mathematical proofs.',
    choices: [
      {
        id: 'sample_timeline',
        label: 'Archive Branch into Optical Towers',
        effectText: '+3,900 IE · +26 RP · +8% Sat',
        creditsDelta: 3900,
        rpDelta: 26,
        satisfactionDelta: 8,
        spawnSpecies: 'tall_white',
        spawnCount: 1,
      },
      {
        id: 'license_optics',
        label: 'Auction Encryption Keys to Nobles',
        effectText: '+7,400 IE · +10 RP',
        creditsDelta: 7400,
        rpDelta: 10,
      },
    ],
  },
];

const TIER1_BOOKING_TEMPLATES: Array<{
  guestName: string;
  species: SpeciesType;
  targetType: RoomType;
  guestsCount: number;
  stayLabel: string;
  payoutCredits: number;
  payoutRp: number;
}> = [
  { guestName: 'Black-Suit Recruit Class', species: 'operative', targetType: 'training', guestsCount: 3, stayLabel: 'Tactical Drill', payoutCredits: 1250, payoutRp: 4 },
  { guestName: 'Midnight Snack Delegation', species: 'grey', targetType: 'breakroom', guestsCount: 2, stayLabel: 'Lounge Visit', payoutCredits: 980, payoutRp: 3 },
  { guestName: 'Botanical Harvest Inspection', species: 'scientist', targetType: 'hydrofarm', guestsCount: 2, stayLabel: 'Farm Tour', payoutCredits: 1120, payoutRp: 5 },
  { guestName: 'Armory Field Inspection', species: 'operative', targetType: 'armory', guestsCount: 2, stayLabel: 'Tech Audit', payoutCredits: 1580, payoutRp: 6 },
  { guestName: 'Neuralyzer Cover Debrief', species: 'grey', targetType: 'memory', guestsCount: 2, stayLabel: 'Memory Wipe', payoutCredits: 1490, payoutRp: 5 },
  { guestName: 'Orbital Interceptor Crew', species: 'operative', targetType: 'hangar', guestsCount: 3, stayLabel: 'Refit Bay', payoutCredits: 2600, payoutRp: 9 },
  { guestName: 'Aether Resonance Audit', species: 'reptilian', targetType: 'aether', guestsCount: 3, stayLabel: 'Free Energy', payoutCredits: 4200, payoutRp: 14 },
  { guestName: 'Nordic Telemetry Team', species: 'operative', targetType: 'command', guestsCount: 3, stayLabel: '1-Day Ops', payoutCredits: 1050, payoutRp: 2 },
  { guestName: 'Vega Bio-Research Cohort', species: 'scientist', targetType: 'research', guestsCount: 2, stayLabel: '2-Day Lab', payoutCredits: 1320, payoutRp: 6 },
  { guestName: 'Zeta Envoy Delegation', species: 'grey', targetType: 'research', guestsCount: 2, stayLabel: '1-Day Audit', payoutCredits: 1480, payoutRp: 7 },
  { guestName: 'Surface Contractor Crew', species: 'operative', targetType: 'quarters', guestsCount: 4, stayLabel: 'Overnight', payoutCredits: 840, payoutRp: 1 },
  { guestName: 'Sub-Crust Culinary Tour', species: 'scientist', targetType: 'mess', guestsCount: 3, stayLabel: 'Buffet Block', payoutCredits: 940, payoutRp: 2 },
  { guestName: 'Grey Treaty Mission', species: 'grey', targetType: 'embassy', guestsCount: 3, stayLabel: 'Summit', payoutCredits: 1950, payoutRp: 9 },
  { guestName: 'High Archon Conclave', species: 'reptilian', targetType: 'reptilian', guestsCount: 3, stayLabel: 'VIP Council', payoutCredits: 2850, payoutRp: 10 },
  { guestName: 'Cryo Preservation Grant', species: 'grey', targetType: 'vault', guestsCount: 2, stayLabel: 'Stasis Block', payoutCredits: 2450, payoutRp: 12 },
];

const TIER2_BOOKING_TEMPLATES: Array<{
  guestName: string;
  species: SpeciesType;
  targetType: RoomType;
  guestsCount: number;
  stayLabel: string;
  payoutCredits: number;
  payoutRp: number;
}> = [
  { guestName: 'Tail-Car Shift Rotation', species: 'worker', targetType: 'ie_bunks', guestsCount: 4, stayLabel: 'Berth Block', payoutCredits: 3200, payoutRp: 2 },
  { guestName: 'Spine Crew Buffet Charter', species: 'worker', targetType: 'ie_canteen', guestsCount: 4, stayLabel: 'Protein Line', payoutCredits: 3600, payoutRp: 2 },
  { guestName: 'Chitin Harvest Guild', species: 'worker', targetType: 'ie_worm_nursery', guestsCount: 3, stayLabel: 'Nursery Shift', payoutCredits: 4200, payoutRp: 5 },
  { guestName: 'Geodesic Fern Ecology Board', species: 'mycelian', targetType: 'ie_hydro_dome', guestsCount: 3, stayLabel: '2X Hydro Dome', payoutCredits: 5600, payoutRp: 9 },
  { guestName: 'Nightshade Orchid Syndicate', species: 'noble', targetType: 'ie_orchid_house', guestsCount: 3, stayLabel: 'Venom Tasting', payoutCredits: 6400, payoutRp: 10 },
  { guestName: 'Telomere Longevity Patients', species: 'tall_white', targetType: 'ie_med_bay', guestsCount: 3, stayLabel: 'Regen Therapy', payoutCredits: 8400, payoutRp: 14 },
  { guestName: 'Atelier Haute-Science Board', species: 'scientist', targetType: 'ie_armani_lab', guestsCount: 3, stayLabel: 'Couture Tech', payoutCredits: 7800, payoutRp: 14 },
  { guestName: 'Photonic Cosmos Observers', species: 'tall_white', targetType: 'ie_photonic_sim', guestsCount: 3, stayLabel: 'Laser Universe', payoutCredits: 12800, payoutRp: 24 },
  { guestName: 'Obsidian Silk Retinue', species: 'noble', targetType: 'ie_penthouse', guestsCount: 3, stayLabel: 'Royal Suite', payoutCredits: 7100, payoutRp: 5 },
  { guestName: 'Mind-Veil Memory Gala', species: 'noble', targetType: 'ie_neuro_salon', guestsCount: 2, stayLabel: 'Salon Session', payoutCredits: 6900, payoutRp: 9 },
  { guestName: 'Gilded Scale Banquet Court', species: 'noble', targetType: 'ie_banquet', guestsCount: 4, stayLabel: 'Grand Buffet', payoutCredits: 9400, payoutRp: 8 },
  { guestName: 'Orichalcum Tech Inspection', species: 'atlantean', targetType: 'ie_armory_vault', guestsCount: 3, stayLabel: '2X Tech Vault', payoutCredits: 9200, payoutRp: 15 },
  { guestName: 'Abyssal Interceptor Wing', species: 'atlantean', targetType: 'ie_interceptor_bay', guestsCount: 3, stayLabel: '2X Flight Deck', payoutCredits: 11400, payoutRp: 16 },
  { guestName: 'Tactical Arena Gauntlet', species: 'reptilian', targetType: 'ie_training_arena', guestsCount: 3, stayLabel: '2X Combat Drill', payoutCredits: 7600, payoutRp: 11 },
  { guestName: 'Haute Toxin Perfume House', species: 'scientist', targetType: 'ie_venom_foundry', guestsCount: 3, stayLabel: 'Elixir Run', payoutCredits: 10600, payoutRp: 16 },
  { guestName: 'Abyssal Cryo Dynasty', species: 'crystalline', targetType: 'ie_cryo_vault', guestsCount: 3, stayLabel: '2X Stasis Hall', payoutCredits: 11200, payoutRp: 20 },
  { guestName: 'Mantle Fleet Warlords', species: 'reptilian', targetType: 'ie_throne_ops', guestsCount: 4, stayLabel: 'War Council', payoutCredits: 8800, payoutRp: 8 },
  { guestName: 'Atlantean Sea-Gate Embassy', species: 'atlantean', targetType: 'ie_atlantean_embassy', guestsCount: 4, stayLabel: 'Diplomacy Pact', payoutCredits: 15600, payoutRp: 20 },
  { guestName: 'Sovereign Bloodline Conclave', species: 'noble', targetType: 'ie_high_conclave', guestsCount: 4, stayLabel: 'Inner Summit', payoutCredits: 14200, payoutRp: 18 },
  { guestName: 'Dark Energy Vacuum Lease', species: 'scientist', targetType: 'ie_dark_energy', guestsCount: 3, stayLabel: 'Abyssal Run', payoutCredits: 11800, payoutRp: 15 },
  { guestName: 'Paradox Singularity Charter', species: 'noble', targetType: 'ie_chaos_reactor', guestsCount: 3, stayLabel: 'Chaos Surge', payoutCredits: 18500, payoutRp: 24 },
];

const TIER3_EVENT_POOL: Array<Omit<ActiveEvent, 'id'>> = [
  {
    title: 'Stargate Dimension Fluctuation',
    category: 'diplomacy',
    description: 'Shoppers crossed into Prismatica-IX and triggered a lucrative arbitrage ripple across ten pocket dimensions.',
    choices: [
      { id: 'open_auction', label: 'Auction Excess Dimensions', effectText: '+24,000 LX · +28 RP · +10% Sat', creditsDelta: 24000, rpDelta: 28, satisfactionDelta: 10 },
      { id: 'invite_ophanim', label: 'Summon Ophanim Choir', effectText: '+14,000 LX · +2 Ophanim · +35 RP', creditsDelta: 14000, rpDelta: 35, spawnSpecies: 'ophanim', spawnCount: 2 },
    ],
  },
  {
    title: 'Aqueous Leviathan Docking Wave',
    category: 'diplomacy',
    description: 'Three bioluminescent manta ships descended under the laser sun seeking pelagic suites and MRI scans.',
    choices: [
      { id: 'greet_fleet', label: 'Open Aqueous Villas', effectText: '+19,500 LX · +2 Aqueous · +14% Sat', creditsDelta: 19500, rpDelta: 18, satisfactionDelta: 14, spawnSpecies: 'aqueous', spawnCount: 2 },
      { id: 'priority_dock', label: 'Charge Express Slip Fee', effectText: '+29,000 LX · +8 RP', creditsDelta: 29000, rpDelta: 8 },
    ],
  },
  {
    title: 'Dyson-Kythera Gear Resonance',
    category: 'power',
    description: 'The Antikythera brass rings locked into harmonic sync with the artificial sun, releasing surplus exotic flux.',
    choices: [
      { id: 'sell_flux', label: 'Sell Flux to Neighboring Realms', effectText: '+32,000 LX · +20 RP', creditsDelta: 32000, rpDelta: 20 },
      { id: 'print_weird', label: 'Channel Into Star-Weird Hatchery', effectText: '+12,000 LX · +2 Star Weirds · +28 RP', creditsDelta: 12000, rpDelta: 28, spawnSpecies: 'star_weird', spawnCount: 2 },
    ],
  },
];

const TIER3_BOOKING_TEMPLATES: Array<{
  guestName: string;
  species: SpeciesType;
  targetType: RoomType;
  guestsCount: number;
  stayLabel: string;
  payoutCredits: number;
  payoutRp: number;
}> = [
  { guestName: 'Ophanim Ring Delegation', species: 'ophanim', targetType: 'd3_dim_market', guestsCount: 3, stayLabel: 'Dimension Sale', payoutCredits: 28500, payoutRp: 32 },
  { guestName: 'Aqueous Manta Charter', species: 'aqueous', targetType: 'd3_aqueous_suite', guestsCount: 4, stayLabel: 'Pelagic Villa', payoutCredits: 24000, payoutRp: 18 },
  { guestName: 'Star-Weird Tourists', species: 'star_weird', targetType: 'd3_theme_park', guestsCount: 4, stayLabel: 'Mirage Park', payoutCredits: 34000, payoutRp: 24 },
  { guestName: 'Hyper-Tesla MRI Cohort', species: 'foam_hominoid', targetType: 'd3_mri_suite', guestsCount: 3, stayLabel: 'MRI Scan Block', payoutCredits: 19500, payoutRp: 22 },
  { guestName: 'BCI Dreamfold Study', species: 'geometric_archon', targetType: 'd3_bci_eeg_lab', guestsCount: 3, stayLabel: 'EEG Link', payoutCredits: 26000, payoutRp: 30 },
  { guestName: 'Bottled Universe Buyers', species: 'demon_scribe', targetType: 'd3_universe_exchange', guestsCount: 3, stayLabel: 'Universe Auction', payoutCredits: 48000, payoutRp: 45 },
  { guestName: 'MAID Serenity Retreat', species: 'living_star', targetType: 'd3_maid_pavilion', guestsCount: 2, stayLabel: 'Calm Suite', payoutCredits: 22000, payoutRp: 16 },
  { guestName: 'Paradox Memory Audit', species: 'vampiric_antimatter', targetType: 'd3_lobotomy_clinic', guestsCount: 2, stayLabel: 'Pruning Block', payoutCredits: 24500, payoutRp: 26 },
  { guestName: 'Chrono-Spider Portal Pact', species: 'chrono_spider', targetType: 'd3_portal_gate', guestsCount: 3, stayLabel: 'Stargate Toll', payoutCredits: 38000, payoutRp: 36 },
  { guestName: 'Dyson-Kythera Inspectors', species: 'synthesis_being', targetType: 'd3_dyson_kythera', guestsCount: 3, stayLabel: 'Orrery Audit', payoutCredits: 58000, payoutRp: 55 },
  { guestName: 'ADHD Hyper-Verse Collective', species: 'titan_homunculus', targetType: 'd3_hyperverse_bazaar', guestsCount: 3, stayLabel: 'Hyper-Verse Auction', payoutCredits: 64000, payoutRp: 62 },
  { guestName: 'Spoiled-Constant Titans', species: 'titan_homunculus', targetType: 'd3_titan_nursery', guestsCount: 3, stayLabel: 'Titan Playdate', payoutCredits: 46000, payoutRp: 48 },
];

let uidCounter = 1;
function nextId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}`;
}

export class GameSimulation {
  public tier: BaseTier = 1;
  public highestUnlockedTier: BaseTier = 1;
  public tier2Unlocked = false;
  public descendOfferDismissed = false;
  public tier1CreditsSnapshot = 0;
  public tier1SimulatedDailyNet = 0;
  public tier2TotalRemittedFromT1 = 0;
  public tierCreditsMap: Partial<Record<BaseTier, number>> = {};
  public tierSimulatedNetMap: Partial<Record<BaseTier, number>> = {};

  public credits = 18500;
  public research = 8;
  public day = 1;
  public hour = 7.2;
  public speed: 0 | 1 | 2 | 4 = 1;
  public totalVisits = 0;
  public dailyIncome = 0;
  public dailyRoomRevenue = 0;
  public dailyBookingRevenue = 0;
  public dailyEnergyIncome = 0;
  public dailySupplyRevenue = 0;
  public victoryShown = false;

  public rooms: PlacedRoom[] = [];
  public shafts: ElevatorShaft[] = [];
  public agents: Agent[] = [];
  public sceneryActors: SceneryActor[] = [];
  public floatingTexts: FloatingText[] = [];
  public notifications: NotificationItem[] = [];
  public satisfactionHistory: number[] = [86, 88, 90];

  public claimedGoalIds: string[] = [];
  public acceptedBookingCount = 0;
  public printedCount = 0;
  public supplyUnitsSold = 0;
  public bioPrintCooldown = 0;
  public grantCooldown = 0;
  public temporaryCoverBonus = 0;

  public policies: BasePolicies = {
    reactorMode: 'balanced',
    tariffMode: 'standard',
    shiftMode: 'continuous',
    shuttleMode: 'standard',
    autoAcceptBookings: false,
    autoPickHighestBidder: false,
    autoResolveDispatches: false,
    autoHarvestFarms: true,
  };

  public supplies: BaseSupplies = {
    food: 18,
    snacks: 14,
    parts: 12,
    serums: 8,
    crystals: 6,
    exotics: 4,
    coolant: 10,
    elixirs: 6,
    hyper_foam: 2,
    titans_tears: 1,
    pairedCouples: 1,
    pairProgress: 0,
  };

  public autoSellSupplies: Partial<Record<SupplyKey, boolean>> = {};
  public supplyDemandMult: Record<SupplyKey, number> = {
    food: 1.0,
    snacks: 1.05,
    parts: 1.1,
    serums: 1.15,
    crystals: 1.25,
    exotics: 1.45,
    coolant: 1.0,
    elixirs: 1.2,
    hyper_foam: 1.5,
    titans_tears: 1.55,
  };
  public hotSupply: SupplyKey = 'exotics';

  public bookings: BookingRequest[] = [];
  public activeCollision: BookingCollision | null = null;
  public activeEvent: ActiveEvent | null = null;
  public ledger: AccountingDay[] = [];

  public selectedRoomId: string | null = null;
  public selectedShaftId: string | null = null;

  public train: TrainState = {
    active: false,
    hubRoomId: null,
    xOffset: -1.8,
    phase: 'away',
    timer: 5.5,
    laneIndex: 0,
    direction: 1,
  };
  public trains: Record<string, TrainState> = {};
  public roomTrains: Record<string, TrainState[]> = {};

  public simTime = 0;
  private spawnTimer = 1.2;
  private eventTimer = 22;
  private bookingTimer = 8;
  private energyTickAccum = 0;
  private remittanceToastAccum = 0;
  private lastDayProcessed = 1;
  private lastStarRating = 1;
  private autoSaveTimer = 15;

  constructor() {
    this.loadMeta();
    this.initStarterBase();
  }

  public getLayoutConfig(): TierLayoutConfig {
    return TIER_CONFIGS[this.tier];
  }

  public getTrainStates(roomId: string): TrainState[] {
    return this.roomTrains[roomId] ?? (this.trains[roomId] ? [this.trains[roomId]] : []);
  }

  public getTrainState(roomId: string): TrainState | null {
    const arr = this.getTrainStates(roomId);
    return arr[0] ?? (this.train.hubRoomId === roomId ? this.train : null);
  }

  private ensureRoomTrains(room: PlacedRoom, initialTimer = 3.0): TrainState[] {
    const targetCount = Math.max(1, Math.min(MAX_TRAINS_PER_STATION, room.trainCount ?? 1));
    room.trainCount = targetCount;
    if (!this.roomTrains[room.id]) {
      this.roomTrains[room.id] = [];
    }
    const list = this.roomTrains[room.id];
    while (list.length < targetCount) {
      const idx = list.length;
      const dir: 1 | -1 = idx % 2 === 0 ? 1 : -1;
      list.push({
        active: true,
        hubRoomId: room.id,
        xOffset: dir === 1 ? -1.9 : 1.9,
        phase: 'away',
        timer: Math.max(0.8, initialTimer + idx * 2.4),
        laneIndex: idx,
        direction: dir,
      });
    }
    if (list.length > targetCount) {
      list.length = targetCount;
    }
    this.trains[room.id] = list[0];
    return list;
  }

  public getAddTrainCost(roomId: string): number {
    const room = this.rooms.find((r) => r.id === roomId);
    if (!room) return 0;
    const def = getThemedRoomDef(room.type, this.tier);
    const count = room.trainCount ?? 1;
    return Math.round(def.cost * 0.45 * count);
  }

  public addTransitTrain(roomId: string): boolean {
    const room = this.rooms.find((r) => r.id === roomId);
    if (!room || !this.isTransitRoom(room.type)) return false;
    const curCount = room.trainCount ?? 1;
    if (curCount >= MAX_TRAINS_PER_STATION) {
      soundEngine.playError();
      this.pushNotification(`Maximum ${MAX_TRAINS_PER_STATION} active lines on this hub.`, 'info');
      return false;
    }
    const cost = this.getAddTrainCost(roomId);
    const cur = this.getLayoutConfig().currencyLabel;
    if (this.credits < cost) {
      soundEngine.playError();
      this.pushNotification(`Need ${cost.toLocaleString()} ${cur} to add another line.`, 'warning');
      return false;
    }
    this.credits -= cost;
    room.trainCount = curCount + 1;
    const list = this.ensureRoomTrains(room, 0.5);
    const added = list[list.length - 1];
    if (added) {
      added.timer = 0.2;
      added.phase = 'approaching';
      added.xOffset = added.direction === -1 ? 1.85 : -1.85;
    }
    const def = getThemedRoomDef(room.type, this.tier);
    const unitLabel = room.type === 'transit' || room.type === 'ie_rail' || room.type === 'd3_star_rail' ? 'Train' : 'Vessel';
    this.addFloatingText(`+${unitLabel} #${room.trainCount}`, room.col + room.width * 0.5, room.floor, '#2DD4BF');
    this.pushNotification(`${def.shortName} expanded to ${room.trainCount} active ${unitLabel.toLowerCase()}s!`, 'success');
    soundEngine.playBuild();
    this.saveToLocal();
    return true;
  }

  public rollDailyMarket(): void {
    const hot = SUPPLY_KEYS[Math.floor(Math.random() * SUPPLY_KEYS.length)];
    this.hotSupply = hot;
    for (const k of SUPPLY_KEYS) {
      if (k === hot) {
        this.supplyDemandMult[k] = 1.45 + Math.random() * 0.2;
      } else {
        this.supplyDemandMult[k] = 0.85 + Math.random() * 0.38;
      }
    }
  }

  public getSupplyUnitPrice(key: SupplyKey): number {
    const base = SUPPLY_CATALOG[key].basePrice;
    const tierScale =
      this.tier >= 3
        ? 14 * Math.pow(1.42, Math.max(0, this.tier - 3))
        : this.tier === 2
          ? 3.2
          : 1.0;
    const demand = this.supplyDemandMult[key] ?? 1.0;
    return Math.max(5, Math.round(base * tierScale * demand));
  }

  public sellSupply(key: SupplyKey, qty: number, quiet = false): number {
    const avail = Math.floor(this.supplies[key] ?? 0);
    const sellQty = Math.min(avail, Math.max(0, Math.floor(qty)));
    if (sellQty <= 0) {
      if (!quiet) {
        soundEngine.playError();
        this.pushNotification(`No ${SUPPLY_CATALOG[key].label} available to export.`, 'warning');
      }
      return 0;
    }
    const unitPrice = this.getSupplyUnitPrice(key);
    const earned = sellQty * unitPrice;
    this.supplies[key] = avail - sellQty;
    this.credits += earned;
    this.dailySupplyRevenue += earned;
    this.dailyIncome += earned;
    this.supplyUnitsSold += sellQty;

    if (!quiet) {
      const cur = this.getLayoutConfig().currencyLabel;
      const lobby = this.rooms[0];
      if (lobby) {
        this.addFloatingText(`+${earned.toLocaleString()} ${cur} (${SUPPLY_CATALOG[key].label})`, lobby.col + lobby.width * 0.5, lobby.floor, SUPPLY_CATALOG[key].accentHex);
      }
      this.pushNotification(`Sold ${sellQty} ${SUPPLY_CATALOG[key].label} for +${earned.toLocaleString()} ${cur}.`, 'success');
      soundEngine.playCash();
      this.saveToLocal();
    }
    return earned;
  }

  public sellAllSurplus(reserve = 12): number {
    let totalEarned = 0;
    let totalUnits = 0;
    for (const k of SUPPLY_KEYS) {
      const excess = Math.floor((this.supplies[k] ?? 0) - reserve);
      if (excess > 0) {
        totalUnits += excess;
        totalEarned += this.sellSupply(k, excess, true);
      }
    }
    if (totalEarned <= 0) {
      soundEngine.playClick();
      this.pushNotification(`No surplus above ${reserve} reserve units to export yet.`, 'info');
      return 0;
    }
    const cur = this.getLayoutConfig().currencyLabel;
    const lobby = this.rooms[0];
    if (lobby) {
      this.addFloatingText(`+${totalEarned.toLocaleString()} ${cur} Export`, lobby.col + lobby.width * 0.5, lobby.floor, '#4ADE80');
    }
    this.pushNotification(`Exported ${totalUnits} surplus units for +${totalEarned.toLocaleString()} ${cur}!`, 'success');
    soundEngine.playCash();
    this.saveToLocal();
    return totalEarned;
  }

  public toggleAutoSellSupply(key: SupplyKey): void {
    this.autoSellSupplies[key] = !this.autoSellSupplies[key];
    soundEngine.playClick();
    this.saveToLocal();
  }

  private isTransitRoom(type: RoomType): boolean {
    return (
      type === 'transit' ||
      type === 'ie_rail' ||
      type === 'hangar' ||
      type === 'ie_interceptor_bay' ||
      type === 'd3_spaceport' ||
      type === 'd3_solar_sail_port' ||
      type === 'd3_star_rail' ||
      type === 'd3_kardashev_dock'
    );
  }

  private isBioPrinterRoom(type: RoomType): boolean {
    return (
      type === 'research' ||
      type === 'vault' ||
      type === 'ie_armani_lab' ||
      type === 'ie_med_bay' ||
      type === 'ie_venom_foundry' ||
      type === 'ie_photonic_sim' ||
      type === 'ie_cryo_vault' ||
      type === 'ie_ouroboros_core' ||
      type === 'd3_star_printer' ||
      type === 'd3_runic_loom' ||
      type === 'd3_chrono_reef' ||
      type === 'd3_fate_orrery' ||
      type === 'd3_ophanim_sanctum' ||
      type === 'd3_bci_eeg_lab' ||
      type === 'd3_mri_suite' ||
      type === 'd3_biomed_foundry' ||
      type === 'd3_titan_nursery'
    );
  }

  private isDimensionMarketRoom(type: RoomType): boolean {
    return (
      type === 'd3_portal_gate' ||
      type === 'd3_dim_market' ||
      type === 'd3_fate_orrery' ||
      type === 'd3_mirror_labyrinth' ||
      type === 'd3_universe_exchange' ||
      type === 'd3_hyperverse_bazaar' ||
      type === 'd3_stargate_bazaar'
    );
  }

  private hasRoomOverlap(
    floor: number,
    col: number,
    width: number,
    height: number,
    shaftCol?: number
  ): boolean {
    const fEnd = floor + height - 1;
    const cEnd = col + width - 1;
    if (shaftCol !== undefined && col <= shaftCol && cEnd >= shaftCol) {
      return true;
    }
    for (const r of this.rooms) {
      const rH = r.height ?? ROOM_CATALOG[r.type].height ?? 1;
      const rFEnd = r.floor + rH - 1;
      const rCEnd = r.col + r.width - 1;
      const floorsOverlap = floor <= rFEnd && fEnd >= r.floor;
      const colsOverlap = col <= rCEnd && cEnd >= r.col;
      if (floorsOverlap && colsOverlap) return true;
    }
    return false;
  }

  private placeInitialRoom(
    type: RoomType,
    preferFloor: number,
    preferCol: number,
    shaftCol: number,
    maxStartFloor: number,
    jitterCols = 4,
    jitterFloors = 1
  ): PlacedRoom | null {
    const def = ROOM_CATALOG[type];
    const cfg = TIER_CONFIGS[this.tier];
    const w = def.width;
    const h = def.height ?? 1;
    const minCol = Math.max(0, shaftCol + 1);
    const maxCol = Math.max(minCol, cfg.gridCols - w);
    const minF = Math.max(def.minFloor ?? 1, 1);
    const maxF = Math.max(minF, Math.min(maxStartFloor, cfg.maxFloor - (h - 1)));

    const trySlot = (f: number, c: number): PlacedRoom | null => {
      if (f < minF || f > maxF || c < minCol || c > maxCol) return null;
      if (this.hasRoomOverlap(f, c, w, h, shaftCol)) return null;
      const rm = this.createRoom(type, f, c, 1);
      this.rooms.push(rm);
      return rm;
    };

    // 1. Try randomized slots near preferred anchor first (keeps base organic yet distinct every run!)
    const attempts = 28;
    for (let i = 0; i < attempts; i += 1) {
      const df = i === 0 ? 0 : Math.floor((Math.random() - 0.5) * 2 * (jitterFloors + 0.6));
      const dc = i === 0 ? 0 : Math.floor((Math.random() - 0.5) * 2 * (jitterCols + 0.6));
      const placed = trySlot(
        Math.max(minF, Math.min(maxF, preferFloor + df)),
        Math.max(minCol, Math.min(maxCol, preferCol + dc))
      );
      if (placed) return placed;
    }

    // 2. Deterministic non-overlapping scan fallback starting at preferred floor, expanding outward
    for (let fOff = 0; fOff <= cfg.maxFloor; fOff += 1) {
      const candidates = fOff === 0 ? [preferFloor] : [preferFloor + fOff, preferFloor - fOff];
      for (const f of candidates) {
        if (f < minF || f > cfg.maxFloor - (h - 1)) continue;
        for (let c = minCol; c <= maxCol; c += 1) {
          if (!this.hasRoomOverlap(f, c, w, h, shaftCol)) {
            const rm = this.createRoom(type, f, c, 1);
            this.rooms.push(rm);
            return rm;
          }
        }
      }
    }
    return null;
  }

  private getSpeciesWalkSpeed(species: SpeciesType, bioVariant?: AlienVariant, sizeScale = 1): number {
    let base = 1.0;
    switch (species) {
      case 'chrono_spider': base = 1.48; break;
      case 'star_weird': base = 1.38; break;
      case 'vampiric_antimatter': base = 1.32; break;
      case 'synthesis_being': base = 1.28; break;
      case 'living_star': base = 1.24; break;
      case 'ophanim': base = 1.18; break;
      case 'titan_homunculus': base = 1.22; break;
      case 'tall_white': base = 1.12; break;
      case 'operative': base = 1.1; break;
      case 'grey': base = 1.04; break;
      case 'demon_scribe': base = 1.02; break;
      case 'scientist': base = 0.96; break;
      case 'geometric_archon': base = 0.94; break;
      case 'noble': base = 0.92; break;
      case 'worker': base = 0.88; break;
      case 'reptilian': base = 0.86; break;
      case 'atlantean': base = 0.82; break;
      case 'crystalline': base = 0.78; break;
      case 'mycelian': base = 0.74; break;
      case 'aqueous': base = 0.72; break;
      case 'living_river': base = 0.68; break;
      case 'living_scroll': base = 0.76; break;
      case 'foam_hominoid': base = 0.66; break;
      default: base = 1.0;
    }
    if (bioVariant === 'baby_baphomet' || bioVariant === 'hyper_glyph') base *= 1.18;
    else if (bioVariant === 'jelly' || bioVariant === 'spore_drifter') base *= 0.8;
    else if (bioVariant === 'serpent' || bioVariant === 'star_weird_morph') base *= 1.15;
    // Larger beings take slightly slower, weightier strides; tiny ones scuttle faster!
    const sizeFactor = Math.max(0.75, Math.min(1.25, 1.08 - (sizeScale - 1) * 0.16));
    const variance = 0.78 + Math.random() * 0.54; // 0.78x–1.32x per-individual pace
    return Number(Math.max(0.42, Math.min(2.15, base * sizeFactor * variance)).toFixed(2));
  }

  private isLobbyOrHall(type: RoomType): boolean {
    return (
      type === 'lobby' ||
      type === 'hallway' ||
      type === 'ie_lobby' ||
      type === 'ie_corridor' ||
      type === 'd3_lobby' ||
      type === 'd3_corridor'
    );
  }

  public getRoomHeight(r: PlacedRoom): number {
    return r.height ?? ROOM_CATALOG[r.type].height ?? 1;
  }

  public getRoomEntryFloor(r: PlacedRoom): number {
    return r.floor + this.getRoomHeight(r) - 1;
  }

  public roomOccupiesCell(r: PlacedRoom, floor: number, col: number): boolean {
    const h = this.getRoomHeight(r);
    return floor >= r.floor && floor < r.floor + h && col >= r.col && col < r.col + r.width;
  }

  public cycleRoomDimension(roomId: string): void {
    const room = this.rooms.find((r) => r.id === roomId);
    if (!room) return;
    room.dimensionIdx = ((room.dimensionIdx ?? 0) + 1) % DIMENSION_REALMS.length;
    const realm = DIMENSION_REALMS[room.dimensionIdx];
    this.addFloatingText(`Realm: ${realm.name}`, room.col + room.width * 0.5, room.floor, realm.secondaryHex);
    soundEngine.playElevatorDing();
    this.saveToLocal();
  }

  private loadMeta(): void {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (!raw) return;
      const meta = JSON.parse(raw) as MetaSaveState;
      this.tier2Unlocked = Boolean(meta.tier2Unlocked);
      this.highestUnlockedTier = (meta.highestUnlockedTier ?? (meta.tier2Unlocked ? 2 : 1)) as BaseTier;
      this.tier1CreditsSnapshot = meta.tier1Credits ?? 0;
      this.tier1SimulatedDailyNet = meta.tier1SimulatedDailyNet ?? 0;
      this.tier2TotalRemittedFromT1 = meta.tier2TotalRemittedFromT1 ?? 0;
      this.tierCreditsMap = meta.tierCreditsMap ?? { 1: this.tier1CreditsSnapshot };
      this.tierSimulatedNetMap = meta.tierSimulatedNetMap ?? { 1: this.tier1SimulatedDailyNet };
    } catch {
      // ignore
    }
  }

  private saveMeta(): void {
    try {
      this.tierCreditsMap[this.tier] = Math.round(this.credits);
      this.tierSimulatedNetMap[this.tier] = this.estimateSimulatedDailyNet();
      if (this.tier > this.highestUnlockedTier) this.highestUnlockedTier = this.tier;
      const meta: MetaSaveState = {
        activeTier: this.tier,
        highestUnlockedTier: this.highestUnlockedTier,
        tier2Unlocked: this.tier2Unlocked || this.highestUnlockedTier >= 2,
        tier1Credits: this.tier === 1 ? Math.round(this.credits) : this.tier1CreditsSnapshot,
        tier1SimulatedDailyNet: this.tier === 1 ? this.estimateSimulatedDailyNet() : this.tier1SimulatedDailyNet,
        tier2TotalRemittedFromT1: Math.round(this.tier2TotalRemittedFromT1),
        tierCreditsMap: { ...this.tierCreditsMap },
        tierSimulatedNetMap: { ...this.tierSimulatedNetMap },
      };
      localStorage.setItem(META_KEY, JSON.stringify(meta));
    } catch {
      // ignore
    }
  }

  public initStarterBase(): void {
    this.tier = 1;
    this.descendOfferDismissed = false;
    this.credits = 16500;
    this.research = 8;
    this.day = 1;
    this.hour = 7.5;
    this.speed = 1;
    this.totalVisits = 0;
    this.dailyIncome = 0;
    this.dailyRoomRevenue = 0;
    this.dailyBookingRevenue = 0;
    this.dailyEnergyIncome = 0;
    this.dailySupplyRevenue = 0;
    this.supplyUnitsSold = 0;
    this.victoryShown = false;
    this.lastDayProcessed = 1;
    this.lastStarRating = 1;
    this.selectedRoomId = null;
    this.selectedShaftId = null;
    this.floatingTexts = [];
    this.notifications = [];
    this.agents = [];
    this.sceneryActors = [];
    this.satisfactionHistory = [88, 90, 91];
    this.claimedGoalIds = [];
    this.acceptedBookingCount = 0;
    this.printedCount = 0;
    this.bioPrintCooldown = 0;
    this.grantCooldown = 0;
    this.temporaryCoverBonus = 0;
    this.activeEvent = null;
    this.activeCollision = null;
    this.eventTimer = 20;
    this.bookingTimer = 10;
    this.energyTickAccum = 0;

    this.policies = {
      reactorMode: 'balanced',
      tariffMode: 'standard',
      shiftMode: 'continuous',
      shuttleMode: 'standard',
      autoAcceptBookings: false,
      autoPickHighestBidder: false,
      autoResolveDispatches: false,
      autoHarvestFarms: true,
    };

    this.supplies = {
      food: 18,
      snacks: 14,
      parts: 12,
      serums: 8,
      crystals: 6,
      exotics: 4,
      coolant: 10,
      elixirs: 6,
      hyper_foam: 2,
      titans_tears: 1,
      pairedCouples: 1,
      pairProgress: 0,
    };
    this.rollDailyMarket();

    this.ledger = [
      {
        day: 0,
        roomRevenue: 640,
        bookingRevenue: 780,
        energySurplus: 140,
        grantIncome: 420,
        upkeepExpense: 1090,
        net: 890,
      },
    ];

    this.shafts = [
      {
        id: nextId('shaft'),
        col: 3,
        topFloor: 0,
        bottomFloor: 5,
        cars: [this.createCar(1), this.createCar(4)],
      },
    ];

    const shaftCol = 3;
    this.rooms = [this.createRoom('lobby', 0, 4, 1)];
    this.placeInitialRoom('command', 1, 4, shaftCol, 5, 3, 0);
    this.placeInitialRoom('training', 1, 12, shaftCol, 5, 4, 1);
    this.placeInitialRoom('quarters', 2, 4, shaftCol, 5, 3, 1);
    this.placeInitialRoom('mess', 2, 8, shaftCol, 5, 3, 1);
    this.placeInitialRoom('breakroom', 2, 12, shaftCol, 5, 3, 1);
    this.placeInitialRoom('utilities', 2, 16, shaftCol, 5, 3, 1);
    this.placeInitialRoom('research', 3, 4, shaftCol, 5, 3, 1);
    this.placeInitialRoom('hydrofarm', 3, 10, shaftCol, 5, 4, 1);
    this.placeInitialRoom('quarters', 3, 16, shaftCol, 5, 3, 1);
    this.placeInitialRoom('transit', 4, 4, shaftCol, 5, 4, 0);
    this.placeInitialRoom('power', 5, 4, shaftCol, 5, 4, 0);

    this.syncTrainStates(4.5);

    this.bookings = [];
    this.generateBooking(TIER1_BOOKING_TEMPLATES[0]);
    this.generateBooking(TIER1_BOOKING_TEMPLATES[1]);
    this.generateBooking(TIER1_BOOKING_TEMPLATES[2]);

    this.spawnAgent('operative', 0, 7, 'command');
    this.spawnAgent('operative', 1, 14, 'training');
    this.spawnAgent('scientist', 3, 12, 'hydrofarm');
    this.spawnAgent('scientist', 2, 14, 'breakroom');
    this.spawnAgent('grey', 4, 6, 'research', 'jelly');
    this.spawnAgent('grey', 3, 8, 'research', 'starburst');
    this.spawnAgent('operative', 5, 6, 'power');
    this.spawnAgent('operative', 2, 9, 'mess');
    this.spawnAgent('reptilian', 4, 8, 'command', 'serpent');

    this.recomputePower();
    this.pushNotification('Base 1 online. Reach 1,000,000 CR to unlock the Inner Earth Descent!', 'info');
  }

  public initTier2Base(startingCredits = 100_000): void {
    this.tier = 2;
    this.tier2Unlocked = true;
    this.descendOfferDismissed = true;
    this.credits = startingCredits;
    this.research = 10;
    this.day = 1;
    this.hour = 8.0;
    this.speed = 1;
    this.totalVisits = 0;
    this.dailyIncome = 0;
    this.dailyRoomRevenue = 0;
    this.dailyBookingRevenue = 0;
    this.dailyEnergyIncome = 0;
    this.dailySupplyRevenue = 0;
    this.supplyUnitsSold = 0;
    this.victoryShown = false;
    this.lastDayProcessed = 1;
    this.lastStarRating = 1;
    this.selectedRoomId = null;
    this.selectedShaftId = null;
    this.floatingTexts = [];
    this.notifications = [];
    this.agents = [];
    this.satisfactionHistory = [90, 91, 92];
    this.claimedGoalIds = [];
    this.acceptedBookingCount = 0;
    this.printedCount = 0;
    this.bioPrintCooldown = 0;
    this.grantCooldown = 0;
    this.temporaryCoverBonus = 0;
    this.activeEvent = null;
    this.activeCollision = null;
    this.eventTimer = 22;
    this.bookingTimer = 9;
    this.energyTickAccum = 0;
    this.remittanceToastAccum = 0;

    this.policies = {
      reactorMode: 'balanced',
      tariffMode: 'standard',
      shiftMode: 'continuous',
      shuttleMode: 'standard',
      autoAcceptBookings: false,
      autoPickHighestBidder: this.policies.autoPickHighestBidder,
      autoResolveDispatches: this.policies.autoResolveDispatches,
      autoHarvestFarms: true,
    };

    this.supplies = {
      food: 24,
      snacks: 18,
      parts: 16,
      serums: 12,
      crystals: 10,
      exotics: 8,
      coolant: 14,
      elixirs: 10,
      hyper_foam: 4,
      titans_tears: 2,
      pairedCouples: 2,
      pairProgress: 0,
    };
    this.rollDailyMarket();

    this.ledger = [
      {
        day: 0,
        roomRevenue: 2400,
        bookingRevenue: 3100,
        energySurplus: 650,
        grantIncome: 1400,
        upkeepExpense: 2950,
        net: 4600,
      },
    ];

    // Wider 44-col, 16-floor Inner Earth layout with randomized collision-free 2X room footprints!
    const shaftCol = 5;
    this.shafts = [
      {
        id: nextId('shaft'),
        col: shaftCol,
        topFloor: 0,
        bottomFloor: 6,
        cars: [this.createCar(1), this.createCar(4)],
      },
    ];

    this.rooms = [this.createRoom('ie_lobby', 0, 6, 1)];
    this.placeInitialRoom('ie_throne_ops', 1, 6, shaftCol, 6, 4, 0);
    this.placeInitialRoom('ie_armani_lab', 1, 22, shaftCol, 6, 5, 1);
    this.placeInitialRoom('ie_bunks', 2, 6, shaftCol, 6, 4, 1);
    this.placeInitialRoom('ie_canteen', 2, 14, shaftCol, 6, 5, 1);
    this.placeInitialRoom('ie_worm_nursery', 2, 24, shaftCol, 6, 5, 1);
    this.placeInitialRoom('ie_orchid_house', 3, 6, shaftCol, 6, 4, 1);
    this.placeInitialRoom('ie_penthouse', 3, 18, shaftCol, 6, 5, 1);
    this.placeInitialRoom('ie_geothermal', 3, 28, shaftCol, 6, 5, 1);
    this.placeInitialRoom('ie_rail', 4, 6, shaftCol, 6, 4, 1);
    this.placeInitialRoom('ie_free_energy', 5, 6, shaftCol, 6, 4, 1);

    this.syncTrainStates(3.5);
    this.initSceneryActors();

    this.bookings = [];
    this.generateBooking(TIER2_BOOKING_TEMPLATES[0]);
    this.generateBooking(TIER2_BOOKING_TEMPLATES[3]);
    this.generateBooking(TIER2_BOOKING_TEMPLATES[4]);

    this.spawnAgent('reptilian', 0, 10, 'ie_throne_ops');
    this.spawnAgent('tall_white', 1, 25, 'ie_armani_lab');
    this.spawnAgent('worker', 2, 10, 'ie_bunks');
    this.spawnAgent('grey', 2, 18, 'ie_canteen');
    this.spawnAgent('mycelian', 2, 28, 'ie_worm_nursery');
    this.spawnAgent('noble', 3, 11, 'ie_orchid_house');
    this.spawnAgent('atlantean', 0, 12, 'ie_throne_ops');
    this.spawnAgent('crystalline', 5, 11, 'ie_free_energy', 'monolith');

    this.recomputePower();
    this.saveToLocal();
    this.saveMeta();
    this.pushNotification(
      `Welcome to Inner Earth! Converted treasury: ${startingCredits.toLocaleString()} IE (1:10 rate).`,
      'success'
    );
  }

  public initCosmicTierBase(targetTier: BaseTier, startingCredits: number): void {
    this.tier = targetTier;
    this.tier2Unlocked = true;
    if (targetTier > this.highestUnlockedTier) this.highestUnlockedTier = targetTier;
    this.descendOfferDismissed = true;
    const cfg = TIER_CONFIGS[targetTier];
    this.credits = Math.max(200_000, startingCredits);
    this.research = 18 + (targetTier - 3) * 16;
    this.day = 1;
    this.hour = 9.0;
    this.speed = 1;
    this.totalVisits = 0;
    this.dailyIncome = 0;
    this.dailyRoomRevenue = 0;
    this.dailyBookingRevenue = 0;
    this.dailyEnergyIncome = 0;
    this.dailySupplyRevenue = 0;
    this.supplyUnitsSold = 0;
    this.victoryShown = false;
    this.lastDayProcessed = 1;
    this.lastStarRating = 1;
    this.selectedRoomId = null;
    this.selectedShaftId = null;
    this.floatingTexts = [];
    this.notifications = [];
    this.agents = [];
    this.satisfactionHistory = [92, 93, 94];
    this.claimedGoalIds = [];
    this.acceptedBookingCount = 0;
    this.printedCount = 0;
    this.bioPrintCooldown = 0;
    this.grantCooldown = 0;
    this.temporaryCoverBonus = 0;
    this.activeEvent = null;
    this.activeCollision = null;
    this.eventTimer = 20;
    this.bookingTimer = 8;
    this.energyTickAccum = 0;
    this.remittanceToastAccum = 0;

    this.supplies = {
      food: 40,
      snacks: 32,
      parts: 28,
      serums: 22,
      crystals: 18,
      exotics: 14,
      coolant: 24,
      elixirs: 16,
      hyper_foam: targetTier >= 5 ? 10 : 4,
      titans_tears: targetTier >= 5 ? 6 : 2,
      pairedCouples: 3,
      pairProgress: 0,
    };
    this.rollDailyMarket();
    this.ledger = [{ day: 0, roomRevenue: 14000, bookingRevenue: 16000, energySurplus: 4500, grantIncome: 6000, upkeepExpense: 9200, net: 31300 }];

    const shaftCol = 5;
    const maxShaftFloor = Math.min(cfg.maxFloor, 12);
    this.shafts = [
      {
        id: nextId('shaft'),
        col: shaftCol,
        topFloor: 0,
        bottomFloor: maxShaftFloor,
        cars: [this.createCar(1), this.createCar(4.5), this.createCar(8.0)],
      },
    ];

    this.rooms = [this.createRoom('d3_lobby', 0, shaftCol + 1, 1)];
    const startMaxF = Math.min(cfg.maxFloor - 1, 11);
    const starterSpecs: Array<[RoomType, number, number]> = [
      ['d3_spaceport', 1, 6],
      ['d3_dim_market', 1, 22],
      ['d3_aqueous_habitat', 3, 6],
      ['d3_biomed_foundry', 3, 22],
      ['d3_mri_suite', 5, 6],
      ['d3_sun_garden_cafe', 5, 20],
      ['d3_portal_gate', 5, 32],
      ['d3_singularity_core', 7, 6],
      ['d3_theme_park', 7, 22],
    ];
    if (targetTier >= 5) {
      starterSpecs.push(['d3_hyperverse_bazaar', 9, 6]);
      starterSpecs.push(['d3_titan_nursery', 9, 24]);
    } else {
      starterSpecs.push(['d3_star_printer', 9, 6]);
    }
    // Shuffle secondary rooms slightly per new base so every tier feels freshly generated!
    const coreFirst = starterSpecs.slice(0, 2);
    const rest = starterSpecs.slice(2).sort(() => Math.random() - 0.5);
    for (const [rtype, pf, pc] of [...coreFirst, ...rest]) {
      this.placeInitialRoom(rtype, pf, pc, shaftCol, startMaxF, 8, 2);
    }

    this.syncTrainStates(2.2);
    this.initSceneryActors();

    this.bookings = [];
    this.generateBooking(TIER3_BOOKING_TEMPLATES[0]);
    this.generateBooking(TIER3_BOOKING_TEMPLATES[1]);
    this.generateBooking(TIER3_BOOKING_TEMPLATES[2]);

    this.spawnAgent('ophanim', 1, 10, 'd3_dim_market');
    this.spawnAgent('aqueous', 3, 12, 'd3_aqueous_habitat');
    this.spawnAgent('star_weird', 5, 34, 'd3_portal_gate', 'star_weird_morph');
    this.spawnAgent('geometric_archon', 1, 26, 'd3_dim_market', 'tesseract');
    this.spawnAgent('foam_hominoid', 5, 10, 'd3_mri_suite');
    this.spawnAgent('vampiric_antimatter', 7, 12, 'd3_singularity_core', 'singularity_orb');
    this.spawnAgent(targetTier >= 8 ? 'living_river' : 'chrono_spider', 3, 24, 'd3_biomed_foundry', 'icosahedron');
    if (targetTier >= 5) {
      this.spawnAgent('titan_homunculus', 9, 12, 'd3_hyperverse_bazaar', 'hyper_glyph');
      this.spawnAgent('titan_homunculus', 9, 28, 'd3_titan_nursery', 'baby_baphomet');
    }
    if (targetTier >= 8) {
      this.spawnAgent('living_scroll', 5, 22, 'd3_sun_garden_cafe', 'paradox_prism');
      this.spawnAgent('living_star', 7, 26, 'd3_theme_park', 'aurora_seraph');
    }
    if (targetTier >= 10) {
      this.spawnAgent('synthesis_being', 1, 16, 'd3_dim_market', 'void_crown');
    }

    this.recomputePower();
    this.saveToLocal();
    this.saveMeta();
    this.pushNotification(`Entered ${cfg.name}! Treasury: ${this.credits.toLocaleString()} ${cfg.currencyLabel}`, 'success');
  }

  private initSceneryActors(): void {
    this.sceneryActors = [];
    if (this.tier < 2) return;
    const cols = this.getLayoutConfig().gridCols;
    const mix: SceneryActor['species'][] =
      this.tier === 2
        ? ['reptilian', 'noble', 'tall_white', 'atlantean', 'reptilian', 'tall_white', 'atlantean', 'noble']
        : this.tier >= 8
          ? ['ophanim', 'titan_homunculus', 'living_river', 'living_scroll', 'living_star', 'synthesis_being', 'star_weird', 'aqueous']
          : this.tier >= 5
            ? ['ophanim', 'titan_homunculus', 'aqueous', 'star_weird', 'ophanim', 'aqueous', 'atlantean', 'tall_white']
            : ['ophanim', 'aqueous', 'star_weird', 'ophanim', 'aqueous', 'atlantean', 'tall_white', 'star_weird'];
    for (let i = 0; i < mix.length; i += 1) {
      const startCol = 2 + Math.random() * (cols - 4);
      this.sceneryActors.push({
        id: nextId('sc'),
        xCol: startCol,
        targetCol: 2 + Math.random() * (cols - 4),
        speed: mix[i] === 'atlantean' ? 0.62 : mix[i] === 'ophanim' ? 0.96 : 0.8 + Math.random() * 0.45,
        facing: Math.random() < 0.5 ? 1 : -1,
        walkPhase: Math.random() * Math.PI * 2,
        species: mix[i],
        pauseTimer: 0,
      });
    }
  }

  private syncTrainStates(baseDelay = 4.5): void {
    this.trains = {};
    this.roomTrains = {};
    const hubs = this.rooms.filter((r) => this.isTransitRoom(r.type));
    hubs.forEach((hub, idx) => {
      const list = this.ensureRoomTrains(hub, baseDelay + idx * 3.5);
      this.trains[hub.id] = list[0];
    });
    const firstHub = hubs[0];
    this.train = firstHub
      ? this.trains[firstHub.id]
      : {
          active: false,
          hubRoomId: null,
          xOffset: -1.8,
          phase: 'away',
          timer: baseDelay,
          laneIndex: 0,
          direction: 1,
        };
  }

  private createCar(initialFloor: number): ElevatorCar {
    return {
      id: nextId('car'),
      floorPos: initialFloor,
      velocity: 0,
      direction: 0,
      state: 'idle',
      stateTimer: 0,
      targetFloor: null,
      passengerIds: [],
      capacity: this.tier === 2 ? 8 : 6,
      doorOpen: 0,
    };
  }

  private createDefaultInventory(type: RoomType): RoomInventory | undefined {
    switch (type) {
      // Tier 1 Producers
      case 'hydrofarm':
        return {
          supplyType: 'food',
          role: 'producer',
          produces: ['food', 'snacks'],
          label: 'Ripe Crops & Snacks',
          stock: 6,
          maxStock: 12,
          autoAction: true,
          manualLabel: 'Harvest Food & Snacks',
          autoLabel: 'Auto-harvest & route to Buffet/Lounge',
          restockCost: 0,
        };
      case 'utilities':
        return {
          supplyType: 'parts',
          role: 'producer',
          produces: ['parts', 'coolant'],
          label: 'Parts & Coolant Cells',
          stock: 6,
          maxStock: 12,
          autoAction: true,
          manualLabel: 'Fabricate Parts & Coolant',
          autoLabel: 'Auto-fabricate parts & cryo coolant',
          restockCost: 0,
        };
      case 'research':
        return {
          supplyType: 'serums',
          role: 'producer',
          produces: ['serums'],
          label: 'Cryo Bio-Serums',
          stock: 5,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Synthesize Bio-Serums',
          autoLabel: 'Auto-synth serums for clinic & market',
          restockCost: 0,
        };
      case 'power':
      case 'zeropoint':
        return {
          supplyType: 'crystals',
          role: 'producer',
          produces: ['crystals'],
          label: 'Charged Power Crystals',
          stock: 5,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Harvest Power Crystals',
          autoLabel: 'Auto-crystallize surplus core output',
          restockCost: 0,
        };
      case 'reptilian':
        return {
          supplyType: 'exotics',
          role: 'producer',
          produces: ['exotics'],
          label: 'Treaty Relics & Artifacts',
          stock: 4,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Mint Alien Relics',
          autoLabel: 'Auto-issue high-value envoy relics',
          restockCost: 0,
        };
      case 'alpine_lodge':
        return {
          supplyType: 'food',
          role: 'producer',
          produces: ['food', 'snacks'],
          label: 'Alpine Hearth Pantry',
          stock: 7,
          maxStock: 12,
          autoAction: true,
          manualLabel: 'Restock Lodge Provisions',
          autoLabel: 'Auto-route alpine rations & snacks',
          restockCost: 0,
        };
      // Tier 1 Consumers
      case 'mess':
        return {
          supplyType: 'food',
          role: 'consumer',
          label: 'Buffet Rations',
          stock: 8,
          maxStock: 12,
          autoAction: true,
          manualLabel: 'Restock Food Supply',
          autoLabel: 'Auto-restock rations from Supply',
          restockCost: 85,
        };
      case 'breakroom':
        return {
          supplyType: 'snacks',
          role: 'consumer',
          label: 'Snacks & Espresso',
          stock: 6,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Restock Snacks',
          autoLabel: 'Auto-restock snacks from Supply',
          restockCost: 70,
        };
      case 'quarters':
        return {
          supplyType: 'snacks',
          role: 'consumer',
          label: 'Welcome Packs',
          stock: 6,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Restock Snacks',
          autoLabel: 'Auto-stock guest bunks for pairing',
          restockCost: 60,
        };
      case 'armory':
      case 'training':
      case 'hangar':
        return {
          supplyType: 'parts',
          role: 'consumer',
          label: type === 'hangar' ? 'Airframe Parts' : 'Gadget & Training Parts',
          stock: 6,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Restock Alloy Parts',
          autoLabel: 'Auto-restock parts from Supply',
          restockCost: 95,
        };
      case 'memory':
        return {
          supplyType: 'serums',
          role: 'consumer',
          label: 'Neural Wipe Serums',
          stock: 6,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Restock Bio-Serums',
          autoLabel: 'Auto-restock serums from Bio Labs',
          restockCost: 130,
        };
      case 'vault':
        return {
          supplyType: 'crystals',
          role: 'consumer',
          label: 'Containment Crystals',
          stock: 6,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Restock Power Crystals',
          autoLabel: 'Auto-restock crystals from Reactors',
          restockCost: 155,
        };
      case 'embassy':
        return {
          supplyType: 'exotics',
          role: 'consumer',
          label: 'Diplomatic Relics',
          stock: 5,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Restock Alien Relics',
          autoLabel: 'Auto-stock envoy gift trays',
          restockCost: 190,
        };
      case 'transit':
      case 'aether':
        return {
          supplyType: 'coolant',
          role: 'consumer',
          label: 'Maglev / Core Coolant',
          stock: 7,
          maxStock: 12,
          autoAction: true,
          manualLabel: 'Refill Cryo Coolant',
          autoLabel: 'Auto-route coolant from Utilities',
          restockCost: 120,
        };

      // Tier 2 Producers
      case 'ie_worm_nursery':
        return {
          supplyType: 'food',
          role: 'producer',
          produces: ['food'],
          label: 'Grub Biomass',
          stock: 8,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Harvest Larvae Protein',
          autoLabel: 'Auto-harvest larvae to canteens',
          restockCost: 0,
        };
      case 'ie_hydro_dome':
        return {
          supplyType: 'food',
          role: 'producer',
          produces: ['food', 'snacks'],
          label: 'Fern & Fungal Crops',
          stock: 10,
          maxStock: 18,
          autoAction: true,
          manualLabel: 'Harvest Crops & Nectar',
          autoLabel: 'Auto-harvest 2X dome crops into Supply',
          restockCost: 0,
        };
      case 'ie_orchid_house':
        return {
          supplyType: 'snacks',
          role: 'producer',
          produces: ['snacks', 'serums'],
          label: 'Nectar & Orchid Extracts',
          stock: 8,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Harvest Orchid Nectar',
          autoLabel: 'Auto-harvest orchid nectar & serums',
          restockCost: 0,
        };
      case 'ie_geothermal':
        return {
          supplyType: 'parts',
          role: 'producer',
          produces: ['parts', 'crystals'],
          label: 'Orichalcum & Mantle Shards',
          stock: 8,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Forge Parts & Shards',
          autoLabel: 'Auto-forge alloy parts & shards',
          restockCost: 0,
        };
      case 'ie_med_bay':
      case 'ie_venom_foundry':
        return {
          supplyType: 'serums',
          role: 'producer',
          produces: ['serums'],
          label: 'Telomere Serum Vats',
          stock: 8,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Distill Telomere Serums',
          autoLabel: 'Auto-supply Inner Earth serums',
          restockCost: 0,
        };
      case 'ie_free_energy':
      case 'ie_dark_energy':
      case 'ie_photonic_sim':
        return {
          supplyType: 'crystals',
          role: 'producer',
          produces: ['crystals'],
          label: '5D Photonic Shards',
          stock: 8,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Synthesize 5D Shards',
          autoLabel: 'Auto-harvest photonic crystals',
          restockCost: 0,
        };
      case 'ie_atlantean_embassy':
      case 'ie_high_conclave':
      case 'ie_ouroboros_core':
        return {
          supplyType: 'exotics',
          role: 'producer',
          produces: ['exotics'],
          label: type === 'ie_ouroboros_core' ? 'Ouroboros Cyber-Artifacts' : 'Abyssal Treaty Artifacts',
          stock: 7,
          maxStock: 14,
          autoAction: true,
          manualLabel: type === 'ie_ouroboros_core' ? 'Mint Cyber-Artifacts' : 'Collect Treaty Artifacts',
          autoLabel: 'Auto-route artifacts to Supply Market',
          restockCost: 0,
        };
      // Tier 2 Consumers
      case 'ie_canteen':
        return {
          supplyType: 'food',
          role: 'consumer',
          label: 'Protein Paste Vat',
          stock: 10,
          maxStock: 16,
          autoAction: true,
          manualLabel: 'Refill Buffet Line',
          autoLabel: 'Auto-refill canteen line from nurseries',
          restockCost: 220,
        };
      case 'ie_bunks':
        return {
          supplyType: 'snacks',
          role: 'consumer',
          label: 'Nectar Rations',
          stock: 8,
          maxStock: 12,
          autoAction: true,
          manualLabel: 'Restock Berths',
          autoLabel: 'Auto-stock berths for caste pairing',
          restockCost: 190,
        };
      case 'ie_banquet':
      case 'ie_penthouse':
        return {
          supplyType: 'exotics',
          role: 'consumer',
          label: 'Royal Treaty Spread',
          stock: 8,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Restock Treaty Goods',
          autoLabel: 'Auto-stock royal hospitality spread',
          restockCost: 340,
        };
      case 'ie_armory_vault':
      case 'ie_training_arena':
        return {
          supplyType: 'parts',
          role: 'consumer',
          label: 'Orichalcum Gear',
          stock: 8,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Restock Orichalcum Parts',
          autoLabel: 'Auto-restock Orichalcum parts',
          restockCost: 260,
        };
      case 'ie_armani_lab':
      case 'ie_cryo_vault':
        return {
          supplyType: 'serums',
          role: 'consumer',
          label: 'Cryo Regen Serums',
          stock: 8,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Restock Telomere Serums',
          autoLabel: 'Auto-route serums from Med-Bay',
          restockCost: 290,
        };
      case 'ie_neuro_salon':
      case 'ie_interceptor_bay':
        return {
          supplyType: 'crystals',
          role: 'consumer',
          label: 'Optic & Cloaking Shards',
          stock: 8,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Restock 5D Shards',
          autoLabel: 'Auto-route photonic crystals',
          restockCost: 320,
        };
      case 'ie_rail':
      case 'ie_chaos_reactor':
        return {
          supplyType: 'coolant',
          role: 'consumer',
          label: 'Abyssal Brine Coolant',
          stock: 9,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Refill Abyssal Coolant',
          autoLabel: 'Auto-route brine coolant',
          restockCost: 280,
        };

      // Tier 3–10 Producers
      case 'd3_sun_garden_cafe':
        return {
          supplyType: 'food',
          role: 'producer',
          produces: ['food', 'snacks'],
          label: 'Sun-Algae & Ambrosia',
          stock: 10,
          maxStock: 18,
          autoAction: true,
          manualLabel: 'Harvest Sun-Algae & Ambrosia',
          autoLabel: 'Auto-harvest botanical rations & nectar',
          restockCost: 0,
        };
      case 'd3_aqueous_habitat':
      case 'd3_ring_citadel':
        return {
          supplyType: 'coolant',
          role: 'producer',
          produces: ['coolant', 'food'],
          label: type === 'd3_ring_citadel' ? 'Citadel Thermal Coolant' : 'Pelagic Coolant & Kelp',
          stock: 10,
          maxStock: 16,
          autoAction: true,
          manualLabel: 'Pump Void Coolant',
          autoLabel: 'Auto-route aqueous coolant & algae',
          restockCost: 0,
        };
      case 'd3_star_printer':
      case 'd3_runic_loom':
      case 'd3_mri_suite':
      case 'd3_maid_pavilion':
      case 'd3_biomed_foundry':
        return {
          supplyType: type === 'd3_biomed_foundry' || type === 'd3_mri_suite' ? 'elixirs' : 'serums',
          role: 'producer',
          produces: type === 'd3_biomed_foundry' ? ['elixirs', 'serums'] : type === 'd3_mri_suite' ? ['serums', 'elixirs'] : ['serums'],
          label: type === 'd3_biomed_foundry' ? 'Cryo Xeno-Elixirs' : type === 'd3_runic_loom' ? 'Runic Forest Elixirs' : 'Neural & Star Elixirs',
          stock: 8,
          maxStock: 16,
          autoAction: true,
          manualLabel: type === 'd3_biomed_foundry' ? 'Distill Xeno-Elixirs' : 'Synthesize Neural Elixirs',
          autoLabel: 'Auto-synth cosmic bio-serums & elixirs',
          restockCost: 0,
        };
      case 'd3_hyperverse_bazaar':
        return {
          supplyType: 'hyper_foam',
          role: 'producer',
          produces: ['hyper_foam', 'exotics'],
          label: 'Bottled Hyper-Verses',
          stock: 6,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Foam New Hyper-Verse',
          autoLabel: 'Auto-condense ADHD vector foam',
          restockCost: 0,
        };
      case 'd3_titan_nursery':
        return {
          supplyType: 'titans_tears',
          role: 'producer',
          produces: ['titans_tears', 'elixirs'],
          label: 'Constant Ichor Vials',
          stock: 5,
          maxStock: 12,
          autoAction: true,
          manualLabel: 'Harvest Titan Tears',
          autoLabel: 'Auto-collect spoiled-constant ichor',
          restockCost: 0,
        };
      case 'd3_singularity_core':
      case 'd3_dyson_kythera':
      case 'd3_bci_eeg_lab':
        return {
          supplyType: 'crystals',
          role: 'producer',
          produces: ['crystals'],
          label: 'Singularity Prisms',
          stock: 8,
          maxStock: 16,
          autoAction: true,
          manualLabel: 'Harvest Singularity Gems',
          autoLabel: 'Auto-crystallize cosmic flux',
          restockCost: 0,
        };
      case 'd3_foam_reactor':
      case 'd3_vampiric_antimatter':
      case 'd3_kythera_forge':
        return {
          supplyType: 'parts',
          role: 'producer',
          produces: type === 'd3_kythera_forge' ? ['parts', 'crystals'] : ['parts', 'coolant'],
          label: type === 'd3_kythera_forge' ? 'Clockwork Forge Alloys' : 'Quantum Spares & Coolant',
          stock: 9,
          maxStock: 16,
          autoAction: true,
          manualLabel: 'Forge Spares & Alloys',
          autoLabel: 'Auto-fabricate spares & alloys',
          restockCost: 0,
        };
      case 'd3_dim_market':
      case 'd3_stargate_bazaar':
      case 'd3_esoteric_archive':
      case 'd3_chrono_reef':
        return {
          supplyType: 'exotics',
          role: 'producer',
          produces: ['exotics'],
          label: type === 'd3_chrono_reef' ? 'Pelagic Chrono-Pearls' : 'Bottled Pocket Realities',
          stock: 8,
          maxStock: 16,
          autoAction: true,
          manualLabel: type === 'd3_chrono_reef' ? 'Harvest Chrono-Pearls' : 'Bottle Pocket Realities',
          autoLabel: 'Auto-mint dimensional trade goods',
          restockCost: 0,
        };

      // Tier 3–10 Consumers
      case 'd3_celestial_banquet':
        return {
          supplyType: 'food',
          role: 'consumer',
          label: 'Sun-Algae Feast',
          stock: 10,
          maxStock: 18,
          autoAction: true,
          manualLabel: 'Restock Celestial Feast',
          autoLabel: 'Auto-route sun-algae cuisine',
          restockCost: 1400,
        };
      case 'd3_aqueous_suite':
      case 'd3_theme_park':
        return {
          supplyType: 'snacks',
          role: 'consumer',
          label: 'Ambrosia Confections',
          stock: 10,
          maxStock: 18,
          autoAction: true,
          manualLabel: 'Restock Ambrosia',
          autoLabel: 'Auto-stock guest ambrosia treats',
          restockCost: 1500,
        };
      case 'd3_star_rail':
        return {
          supplyType: 'parts',
          role: 'consumer',
          label: 'Prism Rail Spares',
          stock: 10,
          maxStock: 16,
          autoAction: true,
          manualLabel: 'Restock Quantum Spares',
          autoLabel: 'Auto-maintain multi-train rails',
          restockCost: 1650,
        };
      case 'd3_lobotomy_clinic':
        return {
          supplyType: 'serums',
          role: 'consumer',
          label: 'Synaptic Stabilizers',
          stock: 8,
          maxStock: 14,
          autoAction: true,
          manualLabel: 'Restock Neural Elixirs',
          autoLabel: 'Auto-route serums from MRI/Printers',
          restockCost: 1800,
        };
      case 'd3_portal_gate':
      case 'd3_fate_orrery':
      case 'd3_mirror_labyrinth':
      case 'd3_ophanim_sanctum':
      case 'd3_kardashev_dock':
        return {
          supplyType: 'crystals',
          role: 'consumer',
          label: 'Stargate Focus Gems',
          stock: 10,
          maxStock: 16,
          autoAction: true,
          manualLabel: 'Restock Singularity Gems',
          autoLabel: 'Auto-route crystals from Cores',
          restockCost: 2200,
        };
      case 'd3_universe_exchange':
      case 'd3_paradox_theater':
        return {
          supplyType: 'exotics',
          role: 'consumer',
          label: 'Auctioned Realities',
          stock: 9,
          maxStock: 16,
          autoAction: true,
          manualLabel: 'Restock Pocket Realities',
          autoLabel: 'Auto-stock rare auction goods',
          restockCost: 2600,
        };
      case 'd3_spaceport':
      case 'd3_solar_sail_port':
      case 'd3_foam_quarters':
        return {
          supplyType: 'coolant',
          role: 'consumer',
          label: 'Aqueous Hull Coolant',
          stock: 10,
          maxStock: 16,
          autoAction: true,
          manualLabel: 'Refill Void Coolant',
          autoLabel: 'Auto-route coolant from Basins/Reactors',
          restockCost: 1750,
        };
      default:
        return undefined;
    }
  }

  private createDefaultBioPrinter(type: RoomType): BioPrinterState | undefined {
    if (!this.isBioPrinterRoom(type)) return undefined;
    const variant = BIO_VARIANTS[Math.floor(Math.random() * BIO_VARIANTS.length)];
    const defaultSpecies: SpeciesType =
      this.tier >= 3
        ? type === 'd3_ophanim_sanctum' || type === 'd3_fate_orrery'
          ? 'ophanim'
          : type === 'd3_bci_eeg_lab'
            ? 'geometric_archon'
            : type === 'd3_mri_suite'
              ? 'aqueous'
              : type === 'd3_chrono_reef'
                ? 'chrono_spider'
                : type === 'd3_titan_nursery'
                  ? 'titan_homunculus'
                  : type === 'd3_biomed_foundry'
                    ? 'aqueous'
                    : type === 'd3_runic_loom'
                      ? 'living_river'
                      : 'star_weird'
        : this.tier === 2
          ? type === 'ie_photonic_sim'
            ? 'tall_white'
            : type === 'ie_ouroboros_core'
              ? 'reptilian'
              : 'atlantean'
          : 'grey';
    return {
      phase: 'idle',
      progress: 0,
      targetSpecies: defaultSpecies,
      targetVariant: variant,
      autoPrint: false,
    };
  }

  private createRoom(type: RoomType, floor: number, col: number, level = 1): PlacedRoom {
    const def = ROOM_CATALOG[type];
    const artStyles = ['Baroque', 'Dalí', 'Moroccan', 'Pastel', 'Brass Orrery'];
    return {
      id: nextId('room'),
      type,
      floor,
      col,
      width: def.width,
      height: def.height ?? 1,
      level,
      occupantIds: [],
      totalRevenue: 0,
      totalVisits: 0,
      powered: true,
      rpProgress: 0,
      builtAtDay: this.day,
      specimenSeed: Math.floor(Math.random() * 10000),
      dimensionIdx: this.isDimensionMarketRoom(type) ? Math.floor(Math.random() * DIMENSION_REALMS.length) : undefined,
      artStyle: this.tier >= 8 ? artStyles[Math.floor(Math.random() * artStyles.length)] : undefined,
      trainCount: this.isTransitRoom(type) ? 1 : undefined,
      inventory: this.createDefaultInventory(type),
      bioPrinter: this.createDefaultBioPrinter(type),
    };
  }

  public pushNotification(text: string, kind: 'info' | 'success' | 'warning' = 'info'): void {
    this.notifications.unshift({
      id: nextId('notif'),
      text,
      kind,
      timeLeft: 5.5,
    });
    if (this.notifications.length > 3) {
      this.notifications.length = 3;
    }
  }

  public addFloatingText(text: string, xCol: number, floor: number, color: string): void {
    this.floatingTexts.push({
      id: nextId('ft'),
      text,
      xCol,
      floor,
      color,
      life: 0,
      maxLife: 1.9,
    });
  }

  public estimateSimulatedDailyNet(): number {
    const upkeep = this.getDailyUpkeep();
    const { produced, used } = this.getPowerStats();
    const surplus = Math.max(0, produced - used);
    const energyPerDay = surplus * 14;
    const cmdGrant = this.rooms.filter((r) => (r.type === 'command' || r.type === 'ie_throne_ops') && r.powered).length * 420;
    const estVisitsPerDay = this.rooms.reduce((sum, r) => {
      const def = ROOM_CATALOG[r.type];
      if (!r.powered || def.incomePerVisit <= 0) return sum;
      return sum + def.incomePerVisit * r.level * 1.35;
    }, 0);
    const avgLedger =
      this.ledger.length > 1
        ? this.ledger.slice(-4).reduce((s, l) => s + Math.max(0, l.net), 0) / Math.min(4, this.ledger.length)
        : 0;
    const computed = Math.round(estVisitsPerDay + energyPerDay + cmdGrant - upkeep);
    return Math.max(4000, Math.round(Math.max(computed, avgLedger)));
  }

  public hasSave(): boolean {
    try {
      for (let t = 1; t <= 10; t += 1) {
        if (localStorage.getItem(saveKeyForTier(t as BaseTier))) return true;
      }
      return Boolean(localStorage.getItem('deep_base_save_v3') || localStorage.getItem('deep_base_save_v2'));
    } catch {
      return false;
    }
  }

  public saveToLocal(): boolean {
    try {
      const key = saveKeyForTier(this.tier);
      const payload: SaveData = {
        version: 5,
        tier: this.tier,
        credits: Math.round(this.credits),
        research: Number(this.research.toFixed(1)),
        day: this.day,
        hour: this.hour,
        totalVisits: this.totalVisits,
        dailyIncome: Math.round(this.dailyIncome),
        victoryShown: this.victoryShown,
        rooms: this.rooms.map((r) => ({ ...r, occupantIds: [] })),
        shafts: this.shafts.map((s) => ({
          ...s,
          cars: s.cars.map((c) => ({ ...c, passengerIds: [], state: 'idle', direction: 0, targetFloor: null })),
        })),
        satisfactionHistory: this.satisfactionHistory.slice(-20),
        claimedGoalIds: [...this.claimedGoalIds],
        acceptedBookingCount: this.acceptedBookingCount,
        printedCount: this.printedCount,
        supplyUnitsSold: this.supplyUnitsSold,
        dailySupplyRevenue: Math.round(this.dailySupplyRevenue),
        autoSellSupplies: { ...this.autoSellSupplies },
        policies: { ...this.policies },
        supplies: { ...this.supplies },
        ledger: this.ledger.slice(-14),
      };
      localStorage.setItem(key, JSON.stringify(payload));
      if (this.tier === 1) {
        this.tier1CreditsSnapshot = Math.round(this.credits);
        this.tier1SimulatedDailyNet = this.estimateSimulatedDailyNet();
      }
      this.saveMeta();
      return true;
    } catch {
      return false;
    }
  }

  public loadFromLocal(forceTier?: BaseTier): boolean {
    try {
      this.loadMeta();
      let targetTier: BaseTier = forceTier ?? 1;
      if (!forceTier) {
        const metaRaw = localStorage.getItem(META_KEY);
        if (metaRaw) {
          const meta = JSON.parse(metaRaw) as MetaSaveState;
          const active = (meta.activeTier ?? 1) as BaseTier;
          if (localStorage.getItem(saveKeyForTier(active))) {
            targetTier = active;
          }
        }
      }

      const raw =
        localStorage.getItem(saveKeyForTier(targetTier)) ||
        (targetTier === 1
          ? localStorage.getItem('deep_base_save_v3') || localStorage.getItem('deep_base_save_v2')
          : null);

      if (!raw) return false;
      const data = JSON.parse(raw) as SaveData;
      if (!data || !Array.isArray(data.rooms) || !Array.isArray(data.shafts)) return false;

      this.tier = (data.tier ?? targetTier) as BaseTier;
      if (this.tier > this.highestUnlockedTier) this.highestUnlockedTier = this.tier;
      this.credits = data.credits;
      this.research = data.research;
      this.day = data.day;
      this.hour = data.hour;
      this.totalVisits = data.totalVisits;
      this.dailyIncome = data.dailyIncome || 0;
      this.dailySupplyRevenue = data.dailySupplyRevenue ?? 0;
      this.supplyUnitsSold = data.supplyUnitsSold ?? 0;
      this.autoSellSupplies = data.autoSellSupplies ?? {};
      this.victoryShown = Boolean(data.victoryShown);
      this.rooms = data.rooms
        .filter((r) => Boolean(ROOM_CATALOG[r.type]))
        .map((r) => ({
          ...r,
          height: r.height ?? ROOM_CATALOG[r.type].height ?? 1,
          trainCount: r.trainCount ?? (this.isTransitRoom(r.type) ? 1 : undefined),
          dimensionIdx: r.dimensionIdx ?? (this.isDimensionMarketRoom(r.type) ? Math.floor(Math.random() * DIMENSION_REALMS.length) : undefined),
          inventory: r.inventory ?? this.createDefaultInventory(r.type),
          bioPrinter: r.bioPrinter ?? this.createDefaultBioPrinter(r.type),
        }));
      this.shafts = data.shafts;
      this.satisfactionHistory = data.satisfactionHistory?.length ? data.satisfactionHistory : [88];
      this.claimedGoalIds = data.claimedGoalIds ?? [];
      this.acceptedBookingCount = data.acceptedBookingCount ?? 0;
      this.printedCount = data.printedCount ?? 0;
      this.policies = {
        reactorMode: data.policies?.reactorMode ?? 'balanced',
        tariffMode: data.policies?.tariffMode ?? 'standard',
        shiftMode: data.policies?.shiftMode ?? 'continuous',
        shuttleMode: data.policies?.shuttleMode ?? 'standard',
        autoAcceptBookings: data.policies?.autoAcceptBookings ?? false,
        autoPickHighestBidder: data.policies?.autoPickHighestBidder ?? false,
        autoResolveDispatches: data.policies?.autoResolveDispatches ?? false,
        autoHarvestFarms: data.policies?.autoHarvestFarms ?? true,
      };
      const rawSup = data.supplies as Partial<BaseSupplies> | undefined;
      this.supplies = {
        food: rawSup?.food ?? 18,
        snacks: rawSup?.snacks ?? 14,
        parts: rawSup?.parts ?? 12,
        serums: rawSup?.serums ?? 8,
        crystals: rawSup?.crystals ?? 6,
        exotics: rawSup?.exotics ?? 4,
        coolant: rawSup?.coolant ?? 10,
        elixirs: rawSup?.elixirs ?? 6,
        hyper_foam: rawSup?.hyper_foam ?? 2,
        titans_tears: rawSup?.titans_tears ?? 1,
        pairedCouples: rawSup?.pairedCouples ?? 1,
        pairProgress: rawSup?.pairProgress ?? 0,
      };
      this.rollDailyMarket();
      this.ledger = data.ledger?.length ? data.ledger : this.ledger;
      this.agents = [];
      this.floatingTexts = [];
      this.activeEvent = null;
      this.activeCollision = null;
      this.lastDayProcessed = this.day;
      this.selectedRoomId = null;
      this.selectedShaftId = null;
      this.syncTrainStates(3.5);
      this.initSceneryActors();
      this.recomputePower();
      // Auto-start bio-printers that have autoPrint enabled
      for (const r of this.rooms) {
        if (r.powered && r.bioPrinter?.autoPrint && r.bioPrinter.phase === 'idle') {
          const nextVar = BIO_VARIANTS[(BIO_VARIANTS.indexOf(r.bioPrinter.targetVariant) + 1) % BIO_VARIANTS.length];
          this.startBioPrint(r.id, r.bioPrinter.targetSpecies, nextVar, true);
        }
      }
      this.bookings = [];
      this.generateBooking();
      this.generateBooking();
      if (this.tier >= 3) {
        this.spawnAgent('ophanim', 1, 10, 'd3_dim_market');
        this.spawnAgent('aqueous', 3, 12, 'd3_aqueous_habitat');
        this.spawnAgent('star_weird', 5, 32, 'd3_portal_gate', 'star_weird_morph');
      } else if (this.tier === 2) {
        this.spawnAgent('reptilian', 0, 8, 'ie_throne_ops');
        this.spawnAgent('worker', 2, 10, 'ie_canteen');
        this.spawnAgent('noble', 3, 10, 'ie_orchid_house');
      } else {
        this.spawnAgent('operative', 0, 6, 'command');
        this.spawnAgent('scientist', 2, 5, 'research');
        this.spawnAgent('grey', 4, 6, 'research', 'jelly');
      }
      this.saveMeta();
      this.pushNotification(`${TIER_CONFIGS[this.tier].name} loaded.`, 'success');
      return true;
    } catch {
      return false;
    }
  }

  public descendToNextTier(): boolean {
    if (this.tier >= 10) return false;
    const cfg = TIER_CONFIGS[this.tier];
    const nextTier = (this.tier + 1) as BaseTier;
    const goal = cfg.descentGoal;
    if (goal > 0 && this.credits < goal) {
      soundEngine.playError();
      this.pushNotification(`Need ${goal.toLocaleString()} ${cfg.currencyLabel} to descend to Level ${nextTier}.`, 'warning');
      return false;
    }
    const converted = Math.floor(this.credits / cfg.exchangeDivisor);
    if (this.tier === 1) {
      this.tier1CreditsSnapshot = Math.round(this.credits);
      this.tier1SimulatedDailyNet = this.estimateSimulatedDailyNet();
    }
    this.saveToLocal();
    this.tier2Unlocked = true;
    if (nextTier > this.highestUnlockedTier) this.highestUnlockedTier = nextTier;
    if (nextTier === 2) {
      this.initTier2Base(converted);
    } else {
      this.initCosmicTierBase(nextTier, converted);
    }
    soundEngine.playUpgradeStar();
    return true;
  }

  public descendToTier2(): boolean {
    return this.descendToNextTier();
  }

  public switchBaseTier(targetTier: BaseTier): boolean {
    if (targetTier === this.tier) return false;
    if (targetTier > this.highestUnlockedTier && !(targetTier === 2 && this.tier2Unlocked)) return false;
    this.saveToLocal();
    if (!this.loadFromLocal(targetTier)) {
      if (targetTier === 1) this.initStarterBase();
      else if (targetTier === 2) this.initTier2Base(Math.floor(this.tier1CreditsSnapshot / TIER2_EXCHANGE_DIVISOR));
      else this.initCosmicTierBase(targetTier, 250_000);
    }
    soundEngine.playClick();
    return true;
  }

  public getPolicyMultipliers() {
    const reactorPowerMult =
      this.policies.reactorMode === 'economy' ? 0.85 : this.policies.reactorMode === 'overdrive' ? 1.28 : 1.0;
    const reactorUpkeepMult =
      this.policies.reactorMode === 'economy' ? 0.78 : this.policies.reactorMode === 'overdrive' ? 1.32 : 1.0;
    const tariffIncomeMult =
      this.policies.tariffMode === 'discount' ? 0.8 : this.policies.tariffMode === 'premium' ? 1.34 : 1.0;
    const tariffSatisfactionShift =
      this.policies.tariffMode === 'discount' ? 6 : this.policies.tariffMode === 'premium' ? -6 : 0;
    const shuttleTimerMult =
      this.policies.shuttleMode === 'economy' ? 1.45 : this.policies.shuttleMode === 'express' ? 0.65 : 1.0;
    const shiftUpkeepMult =
      this.policies.shiftMode === 'continuous' ? 1.08 : this.policies.shiftMode === 'night' ? 0.96 : 0.92;
    return {
      reactorPowerMult,
      reactorUpkeepMult,
      tariffIncomeMult,
      tariffSatisfactionShift,
      shuttleTimerMult,
      shiftUpkeepMult,
    };
  }

  public getPowerStats(): { produced: number; used: number } {
    const { reactorPowerMult } = this.getPolicyMultipliers();
    let produced = 0;
    let used = 0;
    for (const r of this.rooms) {
      const def = ROOM_CATALOG[r.type];
      const levelMult = 1 + (r.level - 1) * 0.38;
      if (def.powerDraw < 0) {
        produced += Math.round(-def.powerDraw * levelMult * reactorPowerMult);
      } else {
        used += Math.round(def.powerDraw * (1 + (r.level - 1) * 0.16));
      }
    }
    for (const s of this.shafts) {
      used += s.cars.length * (this.tier === 2 ? 5 : 2);
    }
    return { produced, used };
  }

  public getNeeds(): BaseNeeds {
    let lodgingCap = 0;
    let rationCap = 0;
    let utilityCap = 0;
    let coverCap = this.temporaryCoverBonus;

    for (const r of this.rooms) {
      if (!r.powered) continue;
      const def = ROOM_CATALOG[r.type];
      const levelMult = 1 + (r.level - 1) * 0.4;
      lodgingCap += Math.round(def.lodgingCap * levelMult);
      rationCap += Math.round(def.rationCap * levelMult);
      utilityCap += Math.round(def.utilityCap * levelMult);
      coverCap += Math.round(def.coverCap * levelMult);
    }

    const pop = this.agents.length;
    const activeRooms = this.rooms.filter((r) => r.type !== 'hallway' && r.type !== 'lobby' && r.type !== 'ie_corridor' && r.type !== 'ie_lobby').length;
    return {
      lodgingCap,
      lodgingNeed: Math.max(4, pop),
      rationCap,
      rationNeed: Math.max(4, Math.ceil(pop * 0.9)),
      utilityCap,
      utilityNeed: Math.max(8, activeRooms * (this.tier === 2 ? 6 : 3) + Math.floor(pop * 0.6)),
      coverCap,
      coverNeed: Math.max(10, activeRooms * (this.tier === 2 ? 6 : 3) + this.rooms.filter((r) => r.type === 'reptilian' || r.type === 'embassy' || r.type === 'ie_high_conclave').length * 8),
    };
  }

  public getDailyUpkeep(): number {
    const { reactorUpkeepMult, shiftUpkeepMult } = this.getPolicyMultipliers();
    let total = 0;
    for (const r of this.rooms) {
      const def = ROOM_CATALOG[r.type];
      const mult = def.category === 'power' ? reactorUpkeepMult : 1;
      total += def.upkeepPerDay * r.level * mult;
    }
    if (this.policies.shuttleMode === 'express') total += this.tier === 2 ? 420 : 160;
    return Math.round(total * shiftUpkeepMult);
  }

  public setPolicy<K extends keyof BasePolicies>(key: K, value: BasePolicies[K]): void {
    this.policies[key] = value;
    if (key === 'autoPickHighestBidder' && value === true && this.activeCollision) {
      const sorted = [...this.activeCollision.candidates].sort((a, b) => b.payoutCredits - a.payoutCredits);
      if (sorted[0]) {
        this.resolveCollision(sorted[0].id);
      }
    }
    if (key === 'autoResolveDispatches' && value === true && this.activeEvent) {
      this.autoResolveActiveEvent();
    }
    this.recomputePower();
    soundEngine.playClick();
    this.saveToLocal();
  }

  private recomputePower(): void {
    const { produced } = this.getPowerStats();
    let remaining = produced;
    const priority: RoomType[] = [
      'lobby', 'ie_lobby', 'd3_lobby',
      'ie_chaos_reactor', 'ie_ouroboros_core', 'ie_dark_energy', 'ie_free_energy',
      'd3_dyson_kythera', 'd3_kythera_forge', 'd3_vampiric_antimatter', 'd3_foam_reactor', 'd3_singularity_core',
      'aether', 'zeropoint', 'power',
      'utilities', 'ie_geothermal', 'ie_med_bay',
      'hydrofarm', 'ie_worm_nursery', 'ie_hydro_dome', 'ie_orchid_house',
      'transit', 'ie_rail', 'hangar', 'ie_interceptor_bay', 'd3_spaceport', 'd3_solar_sail_port', 'd3_star_rail', 'd3_kardashev_dock',
      'command', 'ie_throne_ops', 'd3_ophanim_sanctum',
      'training', 'ie_training_arena', 'armory', 'ie_armory_vault', 'memory', 'ie_neuro_salon',
      'research', 'vault', 'ie_armani_lab', 'ie_photonic_sim', 'ie_venom_foundry', 'ie_cryo_vault',
      'quarters', 'ie_bunks', 'ie_penthouse', 'alpine_lodge',
      'mess', 'breakroom', 'ie_canteen', 'ie_banquet',
      'embassy', 'reptilian', 'ie_atlantean_embassy', 'ie_high_conclave',
      'hallway', 'ie_corridor', 'd3_corridor',
    ];
    const sorted = [...this.rooms].sort((a, b) => priority.indexOf(a.type) - priority.indexOf(b.type));
    for (const r of sorted) {
      const def = ROOM_CATALOG[r.type];
      if (def.powerDraw <= 0) {
        r.powered = true;
        continue;
      }
      const draw = Math.round(def.powerDraw * (1 + (r.level - 1) * 0.16));
      if (remaining >= draw) {
        r.powered = true;
        remaining -= draw;
      } else {
        r.powered = false;
      }
    }
  }

  public getGoals(): GoalItem[] {
    const rating = this.computeRating();
    const avgSat =
      this.agents.length > 0
        ? Math.round(this.agents.reduce((s, a) => s + a.happiness, 0) / this.agents.length)
        : 88;

    const make = (
      id: string,
      title: string,
      hint: string,
      cur: number,
      target: number,
      rewardCredits: number,
      rewardRp: number,
      unit = ''
    ): GoalItem => {
      const clamped = Math.min(target, cur);
      return {
        id,
        title,
        hint,
        progressText: `${clamped}/${target}${unit}`,
        progressPct: Math.min(100, Math.round((clamped / Math.max(1, target)) * 100)),
        completed: cur >= target,
        claimed: this.claimedGoalIds.includes(id),
        rewardCredits,
        rewardRp,
      };
    };

    const countOf = (...types: RoomType[]) => this.rooms.filter((r) => types.includes(r.type)).length;
    const repeatMax = (exclude: RoomType[]) => {
      const m = new Map<RoomType, number>();
      for (const r of this.rooms) {
        if (exclude.includes(r.type)) continue;
        m.set(r.type, (m.get(r.type) ?? 0) + 1);
      }
      return Math.max(0, ...Array.from(m.values()));
    };

    if (this.tier >= 3) {
      const cfg = TIER_CONFIGS[this.tier];
      const cur = cfg.currencyLabel;
      const mult = Math.pow(1.6, Math.max(0, this.tier - 3));
      const rew = (n: number) => Math.round(n * mult);
      const nextT = this.tier < 10 ? this.tier + 1 : 10;
      const goalGoal = cfg.descentGoal || TIER3_DESCENT_GOAL_LX;
      const maxRepeat = repeatMax(['d3_lobby', 'd3_corridor']);
      const portalCount = countOf('d3_portal_gate', 'd3_dim_market', 'd3_fate_orrery', 'd3_mirror_labyrinth', 'd3_universe_exchange', 'd3_hyperverse_bazaar', 'd3_stargate_bazaar');
      const medCount = countOf('d3_mri_suite', 'd3_bci_eeg_lab', 'd3_maid_pavilion', 'd3_lobotomy_clinic', 'd3_runic_loom', 'd3_biomed_foundry', 'd3_titan_nursery');
      const powerCount = countOf('d3_singularity_core', 'd3_foam_reactor', 'd3_vampiric_antimatter', 'd3_kythera_forge', 'd3_dyson_kythera');
      const parkCount = countOf('d3_theme_park', 'd3_paradox_theater');
      const portCount = countOf('d3_spaceport', 'd3_solar_sail_port', 'd3_kardashev_dock', 'd3_star_rail');
      const maxHubFleet = Math.max(0, ...this.rooms.filter((r) => this.isTransitRoom(r.type)).map((r) => r.trainCount ?? 1));

      return [
        make('d3_portals_2', '2× Dimension Portals', 'Own 2 Dimension Markets, Stargates, or Universe Exchanges.', portalCount, 2, rew(18000), 16),
        make('d3_portals_3', '3× Dimension Portals (3X Bonus)', 'Scale to 3 active Dimension sales chambers.', portalCount, 3, rew(36000), 28),
        make('d3_multi_train_4', '4-Track Terminal Fleet', 'Add up to 4 trains/vessels to any Prism Rail or Spaceport.', maxHubFleet, 4, rew(42000), 30),
        make('d3_supply_export_60', 'Export 60 Cosmic Supply Units', 'Produce & sell Serums, Crystals, Relics, or Coolant via Ops → Supply.', this.supplyUnitsSold, 60, rew(46000), 32),
        make('d3_repeat_double', 'Duplicate Architect (2× Match)', 'Build 2 copies of the same module type for synergy.', maxRepeat, 2, rew(22000), 18),
        make('d3_repeat_triple', 'Triplicate Architect (3× Match)', 'Build 3 copies of the same module type for a 3X bonus.', maxRepeat, 3, rew(55000), 38),
        make('d3_med_2', 'Neuro-Med Wing (2×)', 'Construct 2 MRI, BCI/EEG, MAID, or Lobotomy bays.', medCount, 2, rew(24000), 20),
        make('d3_med_3', 'Neuro-Med Campus (3×)', 'Operate 3 advanced medical suites simultaneously.', medCount, 3, rew(48000), 36),
        make('d3_power_2', 'Cosmic Power Duo (2×)', 'Run 2 Singularity, Foam, Antimatter, or Dyson-Kythera cores.', powerCount, 2, rew(32000), 26),
        make('d3_power_3', 'Cosmic Power Triad (3×)', 'Run 3 exotic cosmic power generators.', powerCount, 3, rew(68000), 48),
        make('d3_park_1', 'Build Alien Mirage Theme Park', 'Open a 3-story theme park or paradox amphitheater.', parkCount, 1, rew(26000), 18),
        make('d3_park_2', 'Entertainment District (2×)', 'Operate 2 alien theme parks or stages.', parkCount, 2, rew(52000), 32),
        make('d3_spaceport_2', 'Dual Spaceport Network (2×)', 'Operate 2 Spaceports, Prism Rails, or Galaxy Docks.', portCount, 2, rew(28000), 22),
        make('d3_dyson_build', 'Construct Dyson-Kythera Orrery', 'Unlock at 48 RP and place the 4-floor clockwork star core.', countOf('d3_dyson_kythera'), 1, rew(85000), 55),
        make('d3_galaxy_dock', 'Open Galaxy-Class Docking Bay', 'Unlock at 80 RP for 4-floor Kardashev arrivals.', countOf('d3_kardashev_dock'), 1, rew(95000), 60),
        make('d3_print_5', 'Print 5 Cosmic Beings', 'Synthesize 5 Star Weirds, Ophanim, or morphs.', this.printedCount, 5, rew(30000), 25),
        make('d3_print_12', 'Print 12 Cosmic Beings', 'Run continuous automated bio-printers.', this.printedCount, 12, rew(65000), 44),
        make('d3_visits_100', 'Serve 100 Inter-Dimensional Guests', 'Welcome ships and stargate shoppers.', this.totalVisits, 100, rew(40000), 30),
        make('d3_sat_92', '92% Bliss Across Realms', 'Keep MRI, Theme Parks, and Aqueous Villas stocked.', avgSat, 92, rew(35000), 22, '%'),
        make('d3_star_5', `5-Star Level ${this.tier} Citadel`, 'Reach maximum star prestige on this plane.', rating, 5, rew(90000), 45, '★'),
        make('d3_next_tier', this.tier < 10 ? `Descend to Level ${nextT}` : 'Synthesis Horizon Mastery', `Accumulate ${goalGoal.toLocaleString()} ${cur} to unlock the next dimension.`, Math.round(this.credits), goalGoal, rew(120000), 60, ` ${cur}`),
      ];
    }

    if (this.tier === 2) {
      const hasHydroDome = this.rooms.some((r) => r.type === 'ie_hydro_dome');
      const hasMedBay = this.rooms.some((r) => r.type === 'ie_med_bay');
      const hasBanquet = this.rooms.some((r) => r.type === 'ie_banquet');
      const hasAtlantean = this.rooms.some((r) => r.type === 'ie_atlantean_embassy');
      const hasDarkEnergy = this.rooms.some((r) => r.type === 'ie_dark_energy');
      const hasPhotonicSim = this.rooms.some((r) => r.type === 'ie_photonic_sim');
      const hasToxin = this.rooms.some((r) => r.type === 'ie_venom_foundry');
      const hasConclave = this.rooms.some((r) => r.type === 'ie_high_conclave');
      const hasChaos = this.rooms.some((r) => r.type === 'ie_chaos_reactor');
      const maxRepeat = repeatMax(['ie_lobby', 'ie_corridor']);
      const labCount = countOf('ie_armani_lab', 'ie_photonic_sim', 'ie_med_bay', 'ie_venom_foundry', 'ie_cryo_vault');
      const powerCount = countOf('ie_free_energy', 'ie_dark_energy', 'ie_ouroboros_core', 'ie_chaos_reactor');
      const maxHubFleet = Math.max(0, ...this.rooms.filter((r) => this.isTransitRoom(r.type)).map((r) => r.trainCount ?? 1));

      return [
        make('ie_orchid_harvest', 'Cultivate Poison Orchids & Hydro-Dome', 'Expand supply via Worm Nursery, Orchids, or Hydro-Bio Dome.', this.supplies.food >= 20 && (hasHydroDome || this.supplies.snacks >= 16) ? 1 : 0, 1, 3500, 6),
        make('ie_multi_train_3', 'Triple Spine Express (3×)', 'Add 3 trains/interceptors to a Spine Rail Hub or Interceptor Bay.', maxHubFleet, 3, 12500, 14),
        make('ie_supply_export_40', 'Export 40 Inner Earth Supplies', 'Sell Nectar, Telomere Serums, or 5D Shards via Ops → Supply.', this.supplyUnitsSold, 40, 14500, 16),
        make('ie_med_bay_goal', 'Open Regenerative Med-Bay', 'Reach 10 RP and construct the telomere repair Med-Bay.', hasMedBay ? 1 : 0, 1, 6200, 9),
        make('ie_first_banquet', 'Open Gilded Scale Banquet', 'Reach 12 RP and construct the gilded banquet buffet hall.', hasBanquet ? 1 : 0, 1, 5500, 8),
        make('ie_atlantean_gate', 'Open Atlantean Diplomacy Atrium', 'Reach 16 RP for the 2-story Atlantean gateway.', hasAtlantean ? 1 : 0, 1, 10500, 14),
        make('ie_photonic_universe', 'Boot Photonic Universe Sim Lab', 'Reach 24 RP and build the 2-story laser crystal lab.', hasPhotonicSim ? 1 : 0, 1, 12500, 18),
        make('ie_dark_energy', 'Tap Dark Energy Abyssal Well', 'Unlock at 22 RP (+920 MW).', hasDarkEnergy ? 1 : 0, 1, 9000, 12),
        make('ie_toxin_atelier', 'Build Haute Toxin Synthesizer', 'Unlock at 32 RP.', hasToxin ? 1 : 0, 1, 10500, 14),
        make('ie_conclave', 'Convene Sovereign Archon Hall', 'Reach 45 RP.', hasConclave ? 1 : 0, 1, 16000, 18),
        make('ie_chaos_power', 'Ignite Paradox Rift Singularity', 'Reach 55 RP (+2,200 MW).', hasChaos ? 1 : 0, 1, 28000, 30),
        make('ie_repeat_2', 'Duplicate Chamber (2× Match)', 'Build 2 copies of any Inner Earth chamber.', maxRepeat, 2, 11000, 12),
        make('ie_repeat_3', 'Triplicate Chamber (3× Match)', 'Build 3 copies of the same module type for a 3X bonus.', maxRepeat, 3, 27000, 26),
        make('ie_labs_2', '2× Atelier & Med Labs', 'Operate 2 labs or med-bays in Inner Earth.', labCount, 2, 9500, 12),
        make('ie_labs_3', '3× Atelier & Med Labs (3X Bonus)', 'Operate 3 scientific or medical chambers.', labCount, 3, 22000, 24),
        make('ie_power_2', '2× Exotic Power Cores', 'Operate 2 power modules simultaneously.', powerCount, 2, 14000, 14),
        make('ie_power_3', '3× Exotic Power Cores (3X Bonus)', 'Operate 3 exotic power cores.', powerCount, 3, 34000, 28),
        make('ie_print_4', 'Print 4 Exotic Beings', 'Use Inner Earth bio-printers to print 4 residents.', this.printedCount, 4, 12000, 16),
        make('ie_sat_goal', 'Maintain 88% Dominion Satisfaction', 'Balance rations, Med-Bays, and elevators.', avgSat, 88, 7500, 10, '%'),
        make('ie_five_star', 'Achieve 5-Star Inner Earth Citadel', 'Reach maximum prestige.', rating, 5, 35000, 25, '★'),
        make('ie_descent_l3', 'Earn 2,000,000 IE · Unlock Helios Garden (L3)', 'Reach 2M IE to descend to the tropical Laser-Sun Geometric Marketplace.', Math.round(this.credits), TIER2_DESCENT_GOAL_IE, 60000, 40, ' IE'),
      ];
    }

    const powerRoomCount = countOf('power', 'zeropoint', 'aether');
    const upgradedPower = this.rooms.some((r) => (r.type === 'power' || r.type === 'zeropoint' || r.type === 'aether') && r.level >= 2);
    const hasCouncil = countOf('reptilian') > 0;
    const hasArmory = countOf('armory') > 0;
    const hasMemory = countOf('memory') > 0;
    const hasHydrofarm = countOf('hydrofarm') > 0;
    const hasAether = countOf('aether') > 0;
    const breakroomStocked = this.rooms.some((r) => r.type === 'breakroom' && (r.inventory?.stock ?? 0) >= 8);
    const maxRepeatT1 = repeatMax(['lobby', 'hallway']);
    const transitCount = countOf('transit', 'hangar');
    const researchCount = countOf('research', 'vault', 'armory');
    const maxHubFleet = Math.max(0, ...this.rooms.filter((r) => this.isTransitRoom(r.type)).map((r) => r.trainCount ?? 1));

    return [
      make('build_hydrofarm', 'Run Underground Hydro-Farm', 'Harvest Food & Snacks or enable auto-harvest.', hasHydrofarm ? 1 : 0, 1, 900, 3),
      make('stock_breakroom', 'Restock Snack Lounge', 'Select Break Room & restock snacks.', breakroomStocked ? 1 : 0, 1, 750, 2),
      make('supply_sell_25', 'Export 25 Supply Units', 'Sell Crops, Serums, Crystals, or Coolant via Ops → Supply.', this.supplyUnitsSold, 25, 2200, 6),
      make('multi_train_2', '2-Train Express Line', 'Select Transit Hub or Hangar & add a 2nd Train/Craft.', maxHubFleet, 2, 2800, 8),
      make('first_booking', 'Accept First Delegation Booking', 'Accept a booking in Ops → Bookings.', this.acceptedBookingCount, 1, 1200, 3),
      make('build_armory', 'Build Advanced Equipment Lab', 'Unlocked at 6 RP.', hasArmory ? 1 : 0, 1, 1600, 5),
      make('build_memory', 'Open Neuralyzer Bureau', 'Reach 10 RP.', hasMemory ? 1 : 0, 1, 1800, 6),
      make('boost_energy', 'Expand Energy Capacity (2×)', 'Build a 2nd Power Core or upgrade.', upgradedPower ? 2 : powerRoomCount, 2, 1500, 5),
      make('power_3x', 'Triad Power Grid (3×)', 'Build 3 reactors for a 3X energy bonus.', powerRoomCount, 3, 4200, 12),
      make('repeat_2x', 'Duplicate Room (2× Match)', 'Build 2 copies of the same module type.', maxRepeatT1, 2, 1800, 6),
      make('repeat_3x', 'Triplicate Room (3× Match)', 'Build 3 copies of the same module type.', maxRepeatT1, 3, 5200, 14),
      make('transit_2x', 'Dual Transit Network (2×)', 'Build a 2nd Maglev or Interceptor Hangar.', transitCount, 2, 3400, 10),
      make('labs_2x', 'Science Wing (2×)', 'Operate 2 Bio Labs, Equipment Labs, or Vaults.', researchCount, 2, 2400, 8),
      make('labs_3x', 'Science Campus (3×)', 'Operate 3 science facilities simultaneously.', researchCount, 3, 6200, 16),
      make('print_life', 'Bio-Print New Resident', 'Incubate a specimen in Bio Lab.', this.printedCount, 1, 950, 4),
      make('print_5', 'Bio-Print 5 Specimens', 'Grow 5 custom alien specimens.', this.printedCount, 5, 3800, 12),
      make('build_council', 'Build Alien Conference Hall', 'Reach 24 RP.', hasCouncil ? 1 : 0, 1, 3000, 12),
      make('build_aether', 'Construct Free Energy Harvester', 'Reach 65 RP (+260 MW FREE).', hasAether ? 1 : 0, 1, 5200, 18),
      make('reach_million_descent', 'Earn 1,000,000 CR · Descend to Inner Earth', 'Unlock 1:10 descent to Tier 2 Inner Earth.', Math.round(this.credits), TIER1_DESCENT_GOAL_CR, 25000, 20, ' CR'),
    ];
  }

  public claimGoal(goalId: string): boolean {
    const goal = this.getGoals().find((g) => g.id === goalId);
    if (!goal || !goal.completed || goal.claimed) return false;
    this.claimedGoalIds.push(goalId);
    this.credits += goal.rewardCredits;
    this.research += goal.rewardRp;
    this.dailyBookingRevenue += goal.rewardCredits;
    this.dailyIncome += goal.rewardCredits;
    soundEngine.playUpgradeStar();
    const cur = this.getLayoutConfig().currencyLabel;
    this.pushNotification(`Goal claimed: +${goal.rewardCredits.toLocaleString()} ${cur} · +${goal.rewardRp} RP`, 'success');
    this.saveToLocal();
    return true;
  }

  public generateBooking(templateOverride?: (typeof TIER1_BOOKING_TEMPLATES)[number]): void {
    const pendingCount = this.bookings.filter((b) => b.status === 'pending').length;
    if (pendingCount >= 5) return;

    const templates =
      this.tier >= 3
        ? TIER3_BOOKING_TEMPLATES
        : this.tier === 2
          ? TIER2_BOOKING_TEMPLATES
          : TIER1_BOOKING_TEMPLATES;
    const availableTypes = new Set(this.rooms.map((r) => r.type));
    const eligible = templates.filter((t) => availableTypes.has(t.targetType));
    const pool = eligible.length > 0 ? eligible : templates.slice(0, 4);

    // 38% chance to spawn an explicit rival bid against an existing pending booking to showcase Booking Collisions!
    const existingPending = this.bookings.filter((b) => b.status === 'pending');
    let tpl = templateOverride ?? pool[Math.floor(Math.random() * pool.length)];
    if (!templateOverride && existingPending.length > 0 && !this.activeCollision && Math.random() < 0.38) {
      const targetMatch = templates.filter((t) => t.targetType === existingPending[0].targetType);
      if (targetMatch.length > 0) {
        tpl = targetMatch[Math.floor(Math.random() * targetMatch.length)];
      }
    }

    // Add slight competitive bid variance (+/- 25%) so highest-bidder selection matters
    const bidVariance = 0.8 + Math.random() * 0.55;
    const newBooking: BookingRequest = {
      id: nextId('bk'),
      ...tpl,
      payoutCredits: Math.round(tpl.payoutCredits * bidVariance),
      expiresInSec: 95 + Math.floor(Math.random() * 40),
      status: 'pending',
    };
    this.bookings.unshift(newBooking);
    if (this.bookings.length > 8) this.bookings.length = 8;

    // Detect booking collision when 2+ pending bookings compete for the same room type
    const competing = this.bookings.filter(
      (b) => b.status === 'pending' && b.targetType === newBooking.targetType
    );

    if (competing.length >= 2) {
      if (this.policies.autoPickHighestBidder) {
        const sorted = [...competing].sort((a, b) => b.payoutCredits - a.payoutCredits);
        const winner = sorted[0];
        const losers = sorted.slice(1).map((l) => l.id);
        this.bookings = this.bookings.filter((b) => !losers.includes(b.id));
        this.acceptBooking(winner.id);
        this.pushNotification(
          `Auto-picked highest bidder: ${winner.guestName} (+${winner.payoutCredits.toLocaleString()} ${this.getLayoutConfig().currencyLabel})`,
          'success'
        );
        return;
      }

      if (!this.activeCollision && availableTypes.has(newBooking.targetType)) {
        this.activeCollision = {
          id: nextId('col'),
          roomType: newBooking.targetType,
          candidates: competing.slice(0, 3),
        };
        soundEngine.playElevatorDing();
        return;
      }
    }

    if (this.policies.autoAcceptBookings && availableTypes.has(newBooking.targetType) && competing.length < 2) {
      this.acceptBooking(newBooking.id);
    }
  }

  public resolveCollision(winnerBookingId: string): boolean {
    if (!this.activeCollision) return false;
    const loserIds = this.activeCollision.candidates
      .filter((c) => c.id !== winnerBookingId)
      .map((c) => c.id);
    this.activeCollision = null;
    this.bookings = this.bookings.filter((b) => !loserIds.includes(b.id));
    return this.acceptBooking(winnerBookingId);
  }

  public dismissCollision(): void {
    this.activeCollision = null;
    soundEngine.playClick();
  }

  public acceptBooking(bookingId: string): boolean {
    const booking = this.bookings.find((b) => b.id === bookingId && b.status === 'pending');
    if (!booking) return false;
    const targetRoom =
      this.rooms.find((r) => r.type === booking.targetType) ??
      this.rooms.find((r) => r.type !== 'lobby' && r.type !== 'hallway' && r.type !== 'ie_lobby' && r.type !== 'ie_corridor');
    if (!targetRoom) {
      soundEngine.playError();
      this.pushNotification(`Build ${ROOM_CATALOG[booking.targetType].shortName} first.`, 'warning');
      return false;
    }

    booking.status = 'accepted';
    this.acceptedBookingCount += 1;
    const deposit = Math.round(booking.payoutCredits * 0.5);
    const balance = booking.payoutCredits - deposit;
    this.credits += deposit;
    this.dailyBookingRevenue += deposit;
    this.dailyIncome += deposit;
    this.research += booking.payoutRp;
    targetRoom.totalRevenue += booking.payoutCredits;

    for (let i = 0; i < booking.guestsCount; i += 1) {
      this.spawnAgent(booking.species, 0, 6.5 + i * 0.6, targetRoom.type);
    }

    const cur = this.getLayoutConfig().currencyLabel;
    this.addFloatingText(`+${deposit.toLocaleString()} ${cur}`, targetRoom.col + targetRoom.width / 2, targetRoom.floor, '#2DD4BF');
    this.pushNotification(`Accepted: ${booking.guestName} (+${booking.payoutCredits.toLocaleString()} ${cur})`, 'success');
    soundEngine.playCash();

    setTimeout(() => {
      if (this.rooms.some((r) => r.id === targetRoom.id)) {
        this.credits += balance;
        this.dailyBookingRevenue += balance;
        this.dailyIncome += balance;
        booking.status = 'completed';
      }
    }, 3500);

    this.saveToLocal();
    return true;
  }

  public declineBooking(bookingId: string): void {
    this.bookings = this.bookings.filter((b) => b.id !== bookingId);
    soundEngine.playClick();
  }

  public performRoomAction(roomId: string): boolean {
    const room = this.rooms.find((r) => r.id === roomId);
    if (!room || !room.inventory) return false;
    const inv = room.inventory;

    if (inv.role === 'producer' || (inv.produces && inv.produces.length > 0)) {
      const outputs = inv.produces && inv.produces.length > 0 ? inv.produces : [inv.supplyType];
      const baseAmt =
        room.type.startsWith('d3_')
          ? 7
          : room.type === 'ie_hydro_dome'
            ? 10
            : room.type.startsWith('ie_')
              ? 6
              : 4;
      const bonus = (room.level - 1) * 2;
      const gainedSummary: string[] = [];
      outputs.forEach((key, idx) => {
        const amt = Math.max(2, Math.round((baseAmt + bonus) * (idx === 0 ? 1 : 0.65)));
        this.supplies[key] = Math.min(99, (this.supplies[key] ?? 0) + amt);
        gainedSummary.push(`+${amt} ${SUPPLY_CATALOG[key].label}`);
      });
      if (room.type === 'ie_orchid_house' || room.type.startsWith('d3_')) {
        this.research += 2.5;
      }
      inv.stock = Math.max(2, Math.min(inv.maxStock, inv.stock + 3));
      this.addFloatingText(gainedSummary.join(' · '), room.col + room.width * 0.5, room.floor, SUPPLY_CATALOG[outputs[0]].accentHex);
      this.pushNotification(`Produced ${gainedSummary.join(', ')} into Supply Chain.`, 'success');
      soundEngine.playCash();
      this.saveToLocal();
      return true;
    }

    if (inv.stock >= inv.maxStock) {
      soundEngine.playClick();
      this.pushNotification(`${inv.label} is already fully stocked.`, 'info');
      return false;
    }

    const needed = inv.maxStock - inv.stock;
    const available = Math.floor(this.supplies[inv.supplyType] ?? 0);
    if (available > 0) {
      const pull = Math.min(needed, available);
      this.supplies[inv.supplyType] -= pull;
      inv.stock += pull;
      this.addFloatingText(`Restocked +${pull} ${SUPPLY_CATALOG[inv.supplyType].label}`, room.col + room.width * 0.5, room.floor, '#2DD4BF');
      this.pushNotification(`Routed ${pull} ${SUPPLY_CATALOG[inv.supplyType].label} to ${ROOM_CATALOG[room.type].shortName}.`, 'success');
      soundEngine.playClick();
      this.saveToLocal();
      return true;
    }

    if (this.credits < inv.restockCost) {
      soundEngine.playError();
      this.pushNotification(`Need ${inv.restockCost.toLocaleString()} ${this.getLayoutConfig().currencyLabel} or produce ${SUPPLY_CATALOG[inv.supplyType].label} first.`, 'warning');
      return false;
    }
    this.credits -= inv.restockCost;
    inv.stock = inv.maxStock;
    this.addFloatingText(`-${inv.restockCost.toLocaleString()} · Stocked`, room.col + room.width * 0.5, room.floor, '#EAB656');
    this.pushNotification(`Emergency delivery restocked ${ROOM_CATALOG[room.type].shortName}.`, 'success');
    soundEngine.playCash();
    this.saveToLocal();
    return true;
  }

  public toggleRoomAutoAction(roomId: string): void {
    const room = this.rooms.find((r) => r.id === roomId);
    if (!room || !room.inventory) return;
    room.inventory.autoAction = !room.inventory.autoAction;
    if (room.type === 'hydrofarm' || room.type === 'ie_worm_nursery' || room.type === 'ie_hydro_dome') {
      this.policies.autoHarvestFarms = room.inventory.autoAction;
    }
    soundEngine.playClick();
    this.saveToLocal();
  }

  private getBioPrintCost(species: SpeciesType): number {
    if (this.tier >= 3) {
      const mult = Math.pow(1.4, Math.max(0, this.tier - 3));
      const base =
        species === 'ophanim' || species === 'synthesis_being' || species === 'living_star'
          ? 6400
          : species === 'star_weird' || species === 'demon_scribe' || species === 'vampiric_antimatter'
            ? 5200
            : species === 'aqueous' || species === 'geometric_archon' || species === 'chrono_spider'
              ? 4200
              : 3000;
      return Math.round(base * mult);
    }
    if (this.tier === 2) {
      return species === 'atlantean'
        ? 3200
        : species === 'noble'
          ? 2400
          : species === 'tall_white'
            ? 2100
            : species === 'reptilian' || species === 'crystalline'
              ? 1750
              : 1150;
    }
    return species === 'grey' ? 680 : species === 'reptilian' ? 950 : species === 'scientist' ? 420 : 320;
  }

  public startBioPrint(roomId: string, species: SpeciesType = 'grey', variant?: AlienVariant, quiet = false): boolean {
    const lab = this.rooms.find((r) => r.id === roomId && this.isBioPrinterRoom(r.type));
    if (!lab || !lab.bioPrinter) return false;
    if (!lab.powered) {
      if (!quiet) {
        soundEngine.playError();
        this.pushNotification('Power up this Lab before printing.', 'warning');
      }
      return false;
    }
    if (lab.bioPrinter.phase !== 'idle') {
      if (!quiet) {
        soundEngine.playError();
        this.pushNotification('Incubation tank is currently cycling.', 'info');
      }
      return false;
    }
    const cost = this.getBioPrintCost(species);
    if (this.credits < cost) {
      if (!quiet) {
        soundEngine.playError();
        this.pushNotification(`Need ${cost} ${this.getLayoutConfig().currencyLabel}.`, 'warning');
      }
      return false;
    }
    const chosenVariant: AlienVariant =
      variant ?? (species === 'grey' || species === 'reptilian' ? BIO_VARIANTS[Math.floor(Math.random() * BIO_VARIANTS.length)] : 'standard');

    this.credits -= cost;
    lab.bioPrinter.phase = 'incubating';
    lab.bioPrinter.progress = 0;
    lab.bioPrinter.targetSpecies = species;
    lab.bioPrinter.targetVariant = chosenVariant;
    this.bioPrintCooldown = 3;
    this.addFloatingText(`Incubating ${variantLabel(chosenVariant)}`, lab.col + lab.width * 0.5, lab.floor, '#5EEAD4');
    if (!quiet) {
      soundEngine.playBuild();
    }
    this.saveToLocal();
    return true;
  }

  public toggleBioPrinterAuto(roomId: string, preferredSpecies?: SpeciesType, preferredVariant?: AlienVariant): void {
    const lab = this.rooms.find((r) => r.id === roomId && r.bioPrinter);
    if (!lab || !lab.bioPrinter) return;
    lab.bioPrinter.autoPrint = !lab.bioPrinter.autoPrint;
    if (lab.bioPrinter.autoPrint && lab.bioPrinter.phase === 'idle') {
      if (preferredSpecies) lab.bioPrinter.targetSpecies = preferredSpecies;
      if (preferredVariant) lab.bioPrinter.targetVariant = preferredVariant;
      if (lab.powered) {
        this.startBioPrint(lab.id, lab.bioPrinter.targetSpecies, lab.bioPrinter.targetVariant, false);
        return;
      }
    }
    soundEngine.playClick();
    this.saveToLocal();
  }

  public bioPrintAgent(species: SpeciesType, variant?: AlienVariant): boolean {
    const idleLab = this.rooms.find((r) => this.isBioPrinterRoom(r.type) && r.powered && r.bioPrinter?.phase === 'idle');
    if (idleLab) {
      return this.startBioPrint(idleLab.id, species, variant);
    }
    const anyLab = this.rooms.find((r) => this.isBioPrinterRoom(r.type) && r.powered);
    if (!anyLab) {
      soundEngine.playError();
      this.pushNotification('Build a powered Lab to print new residents.', 'warning');
      return false;
    }
    soundEngine.playError();
    this.pushNotification('Lab tank is currently incubating — wait for hatch to open.', 'info');
    return false;
  }

  public requestEmergencyGrant(): boolean {
    if (this.grantCooldown > 0) {
      soundEngine.playError();
      return false;
    }
    const cmdType: RoomType = this.tier === 2 ? 'ie_throne_ops' : 'command';
    const commandCount = this.rooms.filter((r) => r.type === cmdType && r.powered).length;
    const amount = this.tier === 2 ? 4800 + commandCount * 1600 : 1600 + commandCount * 500;
    this.credits += amount;
    this.dailyIncome += amount;
    this.dailyBookingRevenue += amount;
    this.grantCooldown = 45;
    this.pushNotification(`Command Grant wired: +${amount.toLocaleString()} ${this.getLayoutConfig().currencyLabel}`, 'success');
    soundEngine.playCash();
    this.saveToLocal();
    return true;
  }

  private pickBestEventChoice(ev: ActiveEvent): EventChoice | null {
    const affordable = ev.choices.filter(
      (c) => !(c.creditsDelta && c.creditsDelta < 0 && this.credits < -c.creditsDelta)
    );
    if (affordable.length === 0) return null;

    const creditWeight = this.tier === 2 ? 120 : 40;
    const scored = [...affordable].sort((a, b) => {
      const scoreChoice = (c: EventChoice): number =>
        (c.coverBoost ?? 0) * 18 +
        (c.satisfactionDelta ?? 0) * 14 +
        (c.rpDelta ?? 0) * 12 +
        (c.spawnCount ?? 0) * 20 +
        (c.creditsDelta ?? 0) / creditWeight;
      return scoreChoice(b) - scoreChoice(a);
    });
    return scored[0] ?? null;
  }

  private autoResolveActiveEvent(): void {
    if (!this.activeEvent) return;
    const best = this.pickBestEventChoice(this.activeEvent);
    if (best) {
      this.resolveEvent(best.id, true);
    } else {
      const title = this.activeEvent.title;
      this.activeEvent = null;
      this.eventTimer = 34 + Math.random() * 16;
      this.pushNotification(`Auto-dispatch skipped (low funds): ${title}`, 'warning');
    }
  }

  public resolveEvent(choiceId: string, isAuto = false): void {
    if (!this.activeEvent) return;
    const choice: EventChoice | undefined = this.activeEvent.choices.find((c) => c.id === choiceId);
    if (!choice) return;

    if (choice.creditsDelta && choice.creditsDelta < 0 && this.credits < -choice.creditsDelta) {
      soundEngine.playError();
      this.pushNotification(`Need ${(-choice.creditsDelta).toLocaleString()} ${this.getLayoutConfig().currencyLabel}.`, 'warning');
      return;
    }

    if (choice.creditsDelta) {
      this.credits += choice.creditsDelta;
      if (choice.creditsDelta > 0) {
        this.dailyBookingRevenue += choice.creditsDelta;
        this.dailyIncome += choice.creditsDelta;
      }
    }
    if (choice.rpDelta) {
      this.research += choice.rpDelta;
    }
    if (choice.satisfactionDelta) {
      for (const a of this.agents) {
        a.happiness = Math.max(15, Math.min(100, a.happiness + choice.satisfactionDelta));
      }
    }
    if (choice.coverBoost) {
      this.temporaryCoverBonus += choice.coverBoost;
    }
    if (choice.spawnSpecies && choice.spawnCount) {
      for (let i = 0; i < choice.spawnCount; i += 1) {
        this.spawnAgent(choice.spawnSpecies, 0, 6.5 + i * 0.6);
      }
    }

    if (!isAuto) {
      soundEngine.playUpgradeStar();
    }
    this.pushNotification(
      isAuto
        ? `Auto-dispatch (${this.activeEvent.title}): ${choice.label}`
        : `${this.activeEvent.title}: ${choice.label}`,
      'info'
    );
    this.activeEvent = null;
    this.eventTimer = 34 + Math.random() * 16;
    this.saveToLocal();
  }

  public dismissEvent(): void {
    if (!this.activeEvent) return;
    this.pushNotification(`Deferred: ${this.activeEvent.title}`, 'info');
    this.activeEvent = null;
    this.eventTimer = 32;
    soundEngine.playClick();
  }

  public dismissNotification(id: string): void {
    this.notifications = this.notifications.filter((n) => n.id !== id);
  }

  public canPlaceRoom(type: RoomType, floor: number, col: number): { ok: boolean; reason?: string } {
    const def = getThemedRoomDef(type, this.tier);
    const cfg = this.getLayoutConfig();
    const h = def.height ?? 1;
    if (def.tier !== this.tier) {
      return { ok: false, reason: 'Wrong base sector' };
    }
    if (floor < def.minFloor || floor > def.maxFloor || floor + h - 1 > cfg.maxFloor) {
      return { ok: false, reason: `Requires L${cfg.floorLabels[def.minFloor] ?? def.minFloor}–${cfg.floorLabels[def.maxFloor] ?? def.maxFloor}` };
    }
    if (this.research < def.unlockRp) {
      return { ok: false, reason: `Requires ${def.unlockRp} RP` };
    }
    if (col < 0 || col + def.width > cfg.gridCols) {
      return { ok: false, reason: 'Out of excavation bounds' };
    }
    if (this.credits < def.cost) {
      return { ok: false, reason: `Need ${def.cost.toLocaleString()} ${cfg.currencyLabel}` };
    }
    for (const r of this.rooms) {
      const rH = this.getRoomHeight(r);
      const vOverlap = floor < r.floor + rH && floor + h > r.floor;
      const hOverlap = col < r.col + r.width && col + def.width > r.col;
      if (vOverlap && hOverlap) return { ok: false, reason: 'Space occupied' };
    }
    for (const s of this.shafts) {
      const sVOverlap = floor <= s.bottomFloor && floor + h - 1 >= s.topFloor;
      if (sVOverlap && s.col >= col && s.col < col + def.width) {
        return { ok: false, reason: 'Blocked by elevator shaft' };
      }
    }
    return { ok: true };
  }

  public placeRoom(type: RoomType, floor: number, col: number): boolean {
    const check = this.canPlaceRoom(type, floor, col);
    if (!check.ok) {
      soundEngine.playError();
      if (check.reason) this.pushNotification(check.reason, 'warning');
      return false;
    }
    const def = getThemedRoomDef(type, this.tier);
    const cfg = this.getLayoutConfig();
    this.credits -= def.cost;
    const room = this.createRoom(type, floor, col, 1);
    this.rooms.push(room);
    if (this.isTransitRoom(type)) {
      const list = this.ensureRoomTrains(room, 2.5);
      this.trains[room.id] = list[0];
      if (!this.train.hubRoomId) {
        this.train = list[0];
      }
    }
    this.recomputePower();
    this.addFloatingText(`-${def.cost.toLocaleString()} ${cfg.currencyLabel}`, col + def.width / 2, floor, '#EAB656');
    soundEngine.playBuild();
    this.selectedRoomId = room.id;
    this.selectedShaftId = null;
    this.saveToLocal();
    return true;
  }

  public canPlaceElevator(floor: number, col: number): { ok: boolean; reason?: string; cost: number; mode: 'extend' | 'new' } {
    const cfg = this.getLayoutConfig();
    if (floor < 0 || floor > cfg.maxFloor) return { ok: false, reason: 'Out of bounds', cost: 0, mode: 'new' };
    if (col < 0 || col >= cfg.gridCols) return { ok: false, reason: 'Out of bounds', cost: 0, mode: 'new' };

    for (const r of this.rooms) {
      if (this.roomOccupiesCell(r, floor, col)) {
        return { ok: false, reason: 'Clear room first', cost: 0, mode: 'new' };
      }
    }

    const existing = this.shafts.find((s) => s.col === col);
    if (existing) {
      if (floor >= existing.topFloor && floor <= existing.bottomFloor) {
        return { ok: false, reason: 'Shaft already exists here', cost: 0, mode: 'extend' };
      }
      const minF = Math.min(floor, existing.topFloor);
      const maxF = Math.max(floor, existing.bottomFloor);
      for (let f = minF; f <= maxF; f += 1) {
        if (this.rooms.some((r) => this.roomOccupiesCell(r, f, col))) {
          return { ok: false, reason: `Blocked on L${cfg.floorLabels[f] ?? f}`, cost: 0, mode: 'extend' };
        }
      }
      const delta = floor < existing.topFloor ? existing.topFloor - floor : floor - existing.bottomFloor;
      const cost = delta * cfg.elevatorCostPerFloor;
      if (this.credits < cost) return { ok: false, reason: `Need ${cost.toLocaleString()} ${cfg.currencyLabel}`, cost, mode: 'extend' };
      return { ok: true, cost, mode: 'extend' };
    }

    const span = Math.max(2, floor + 1);
    const cost = span * cfg.elevatorCostPerFloor + cfg.elevatorCostPerFloor;
    if (this.credits < cost) {
      return { ok: false, reason: `Need ${cost.toLocaleString()} ${cfg.currencyLabel}`, cost, mode: 'new' };
    }
    return { ok: true, cost, mode: 'new' };
  }

  public placeElevator(floor: number, col: number): boolean {
    const check = this.canPlaceElevator(floor, col);
    if (!check.ok) {
      soundEngine.playError();
      if (check.reason) this.pushNotification(check.reason, 'warning');
      return false;
    }

    const cfg = this.getLayoutConfig();
    const existing = this.shafts.find((s) => s.col === col);
    if (existing) {
      if (floor < existing.topFloor) existing.topFloor = floor;
      if (floor > existing.bottomFloor) existing.bottomFloor = floor;
      this.credits -= check.cost;
      this.addFloatingText(`-${check.cost.toLocaleString()} ${cfg.currencyLabel}`, col + 0.5, floor, '#EAB656');
      soundEngine.playBuild();
      this.selectedShaftId = existing.id;
      this.selectedRoomId = null;
      this.saveToLocal();
      return true;
    }

    const maxStart = Math.max(1, floor);
    for (let f = 0; f <= maxStart; f += 1) {
      if (this.rooms.some((r) => this.roomOccupiesCell(r, f, col))) {
        soundEngine.playError();
        this.pushNotification(`Shaft blocked on level ${cfg.floorLabels[f]}`, 'warning');
        return false;
      }
    }

    this.credits -= check.cost;
    const shaft: ElevatorShaft = {
      id: nextId('shaft'),
      col,
      topFloor: 0,
      bottomFloor: maxStart,
      cars: [this.createCar(0)],
    };
    this.shafts.push(shaft);
    this.recomputePower();
    this.addFloatingText(`-${check.cost.toLocaleString()} ${cfg.currencyLabel}`, col + 0.5, floor, '#EAB656');
    soundEngine.playBuild();
    this.selectedShaftId = shaft.id;
    this.selectedRoomId = null;
    this.saveToLocal();
    return true;
  }

  public addElevatorCar(shaftId: string): boolean {
    const shaft = this.shafts.find((s) => s.id === shaftId);
    if (!shaft) return false;
    const cfg = this.getLayoutConfig();
    if (shaft.cars.length >= MAX_CARS_PER_SHAFT) {
      soundEngine.playError();
      this.pushNotification('Shaft at maximum car capacity.', 'warning');
      return false;
    }
    if (this.credits < cfg.elevatorCarCost) {
      soundEngine.playError();
      this.pushNotification(`Need ${cfg.elevatorCarCost.toLocaleString()} ${cfg.currencyLabel} for extra car.`, 'warning');
      return false;
    }
    this.credits -= cfg.elevatorCarCost;
    const startFloor = Math.round((shaft.topFloor + shaft.bottomFloor) / 2);
    shaft.cars.push(this.createCar(startFloor));
    this.recomputePower();
    this.addFloatingText('+1 Car', shaft.col + 0.5, startFloor, '#38BDF8');
    soundEngine.playBuild();
    this.saveToLocal();
    return true;
  }

  public upgradeRoom(roomId: string): boolean {
    const room = this.rooms.find((r) => r.id === roomId);
    if (!room || this.isLobbyOrHall(room.type)) return false;
    if (room.level >= 3) {
      soundEngine.playError();
      return false;
    }
    const def = getThemedRoomDef(room.type, this.tier);
    const cfg = this.getLayoutConfig();
    const cost = Math.round(def.cost * (room.level === 1 ? 0.65 : 1.1));
    if (this.credits < cost) {
      soundEngine.playError();
      this.pushNotification(`Need ${cost.toLocaleString()} ${cfg.currencyLabel} to upgrade.`, 'warning');
      return false;
    }
    this.credits -= cost;
    room.level += 1;
    this.recomputePower();
    this.addFloatingText(`Tier ${room.level}`, room.col + room.width / 2, room.floor, '#2DD4BF');
    soundEngine.playUpgradeStar();
    this.saveToLocal();
    return true;
  }

  public demolishAt(floor: number, col: number): boolean {
    const roomIdx = this.rooms.findIndex((r) => this.roomOccupiesCell(r, floor, col));
    if (roomIdx >= 0) {
      const room = this.rooms[roomIdx];
      if (room.type === 'lobby' || room.type === 'ie_lobby' || room.type === 'd3_lobby') {
        soundEngine.playError();
        this.pushNotification('Entry Gatehouse cannot be demolished.', 'warning');
        return false;
      }
      const refund = Math.round(ROOM_CATALOG[room.type].cost * 0.45);
      this.credits += refund;
      for (const a of this.agents) {
        if (a.targetRoomId === room.id) {
          a.targetRoomId = null;
          a.state = 'leaving_to_elevator';
        }
      }
      this.rooms.splice(roomIdx, 1);
      if (this.selectedRoomId === room.id) this.selectedRoomId = null;
      delete this.trains[room.id];
      delete this.roomTrains[room.id];
      if (this.train.hubRoomId === room.id) {
        const nextHub = this.rooms.find((r) => this.isTransitRoom(r.type));
        this.train = nextHub
          ? this.ensureRoomTrains(nextHub, 4.0)[0]
          : {
              active: false,
              hubRoomId: null,
              xOffset: -1.8,
              phase: 'away',
              timer: 4.5,
              laneIndex: 0,
              direction: 1,
            };
      }
      this.recomputePower();
      this.addFloatingText(`+${refund.toLocaleString()}`, room.col + room.width / 2, room.floor, '#86EFAC');
      soundEngine.playDemolish();
      this.saveToLocal();
      return true;
    }

    const shaftIdx = this.shafts.findIndex((s) => s.col === col && floor >= s.topFloor && floor <= s.bottomFloor);
    if (shaftIdx >= 0) {
      const shaft = this.shafts[shaftIdx];
      if (this.shafts.length === 1 && shaft.bottomFloor - shaft.topFloor <= 1) {
        soundEngine.playError();
        this.pushNotification('At least one elevator shaft is required.', 'warning');
        return false;
      }
      if (floor === shaft.bottomFloor && shaft.bottomFloor > shaft.topFloor) {
        shaft.bottomFloor -= 1;
        for (const c of shaft.cars) {
          if (c.floorPos > shaft.bottomFloor) c.floorPos = shaft.bottomFloor;
        }
        this.credits += 180;
        soundEngine.playDemolish();
        this.saveToLocal();
        return true;
      } else if (floor === shaft.topFloor && shaft.topFloor < shaft.bottomFloor) {
        shaft.topFloor += 1;
        for (const c of shaft.cars) {
          if (c.floorPos < shaft.topFloor) c.floorPos = shaft.topFloor;
        }
        this.credits += 180;
        soundEngine.playDemolish();
        this.saveToLocal();
        return true;
      } else if (this.shafts.length > 1) {
        this.shafts.splice(shaftIdx, 1);
        this.credits += 350;
        if (this.selectedShaftId === shaft.id) this.selectedShaftId = null;
        soundEngine.playDemolish();
        this.saveToLocal();
        return true;
      }
    }
    return false;
  }

  public selectAt(floor: number, col: number): void {
    const room = this.rooms.find((r) => this.roomOccupiesCell(r, floor, col));
    if (room) {
      this.selectedRoomId = room.id;
      this.selectedShaftId = null;
      soundEngine.playClick();
      return;
    }
    const shaft = this.shafts.find((s) => s.col === col && floor >= s.topFloor && floor <= s.bottomFloor);
    if (shaft) {
      this.selectedShaftId = shaft.id;
      this.selectedRoomId = null;
      soundEngine.playClick();
      return;
    }
    this.selectedRoomId = null;
    this.selectedShaftId = null;
  }

  private getReachableFloorsFrom(floor: number): number[] {
    const set = new Set<number>([floor]);
    for (const s of this.shafts) {
      if (floor >= s.topFloor && floor <= s.bottomFloor) {
        for (let f = s.topFloor; f <= s.bottomFloor; f += 1) {
          set.add(f);
        }
      }
    }
    return Array.from(set);
  }

  private getNeedLabelForRoom(type: RoomType): string {
    switch (type) {
      case 'quarters':
      case 'ie_bunks':
      case 'ie_penthouse': return 'Rest';
      case 'mess':
      case 'ie_canteen':
      case 'ie_banquet': return 'Buffet';
      case 'breakroom': return 'Snacks';
      case 'hydrofarm':
      case 'ie_hydro_dome':
      case 'ie_worm_nursery': return 'Harvest';
      case 'ie_orchid_house': return 'Orchids';
      case 'ie_med_bay': return 'Regen Med';
      case 'ie_photonic_sim': return 'Photon Sim';
      case 'research':
      case 'vault':
      case 'ie_cryo_vault':
      case 'ie_armani_lab':
      case 'ie_venom_foundry': return 'Science';
      case 'command':
      case 'ie_throne_ops': return 'Council';
      case 'training':
      case 'ie_training_arena': return 'Drills';
      case 'armory':
      case 'ie_armory_vault': return 'Gear';
      case 'memory':
      case 'ie_neuro_salon': return 'Neuralyze';
      case 'hangar':
      case 'ie_interceptor_bay': return 'Flight';
      case 'power':
      case 'zeropoint': return 'Reactor';
      case 'aether':
      case 'ie_free_energy': return 'Free Energy';
      case 'ie_dark_energy': return 'Dark Energy';
      case 'ie_chaos_reactor': return 'Paradox Rift';
      case 'utilities':
      case 'ie_geothermal': return 'Thermal';
      case 'embassy':
      case 'alpine_lodge':
      case 'reptilian':
      case 'ie_atlantean_embassy':
      case 'ie_high_conclave': return 'Diplomacy';
      case 'ie_ouroboros_core':
      case 'd3_kythera_forge': return 'Core Forge';
      case 'd3_chrono_reef':
      case 'd3_ring_citadel': return 'Pelagic';
      case 'd3_fate_orrery':
      case 'd3_mirror_labyrinth': return 'Portals';
      case 'd3_runic_loom': return 'Bio-Loom';
      case 'd3_solar_sail_port': return 'Solar Fleet';
      default: return 'Transit';
    }
  }

  private rankDestinationRoomsQ3(
    species: SpeciesType,
    currentFloor: number,
    happiness = 85
  ): { room: PlacedRoom; score: number; reason: string } | null {
    const reachable = this.getReachableFloorsFrom(currentFloor);
    const candidates = this.rooms.filter((r) => {
      if (
        this.isLobbyOrHall(r.type) ||
        r.type === 'transit' ||
        r.type === 'ie_rail' ||
        r.type === 'd3_star_rail'
      ) {
        return false;
      }
      const entryFloor = this.getRoomEntryFloor(r);
      if (!reachable.includes(entryFloor)) return false;
      const cap = ROOM_CATALOG[r.type].capacity + (r.level - 1) * 2;
      return r.occupantIds.length < cap;
    });
    if (candidates.length === 0) return null;

    let best: { room: PlacedRoom; score: number; reason: string } | null = null;
    const moraleUrgency = Math.max(0, (82 - happiness) / 50);

    for (const r of candidates) {
      const def = ROOM_CATALOG[r.type];
      const cap = Math.max(1, def.capacity + (r.level - 1) * 2);
      const entryFloor = this.getRoomEntryFloor(r);

      let score = def.preferredSpecies.includes(species) ? 58 : 26;
      let reason = def.preferredSpecies.includes(species) ? 'Affinity' : 'Duty';

      if (species === 'atlantean' && (r.type === 'ie_atlantean_embassy' || r.type === 'ie_high_conclave' || r.type === 'ie_banquet' || r.type === 'ie_armory_vault' || r.type === 'ie_interceptor_bay')) {
        score += 44;
        reason = r.type === 'ie_atlantean_embassy' ? 'Sea-Gate Pact' : 'Envoy Duty';
      } else if (species === 'tall_white' && (r.type === 'ie_photonic_sim' || r.type === 'ie_med_bay' || r.type === 'ie_armani_lab' || r.type === 'ie_cryo_vault')) {
        score += 42;
        reason = r.type === 'ie_photonic_sim' ? 'Universe Sim' : r.type === 'ie_med_bay' ? 'Telomere Med' : 'Optic Lab';
      } else if (species === 'crystalline' && (r.type === 'ie_photonic_sim' || r.type === 'ie_cryo_vault' || r.type === 'ie_free_energy' || r.type === 'ie_chaos_reactor')) {
        score += 40;
        reason = r.type === 'ie_photonic_sim' ? '5D Lattice' : 'Resonance';
      } else if (species === 'mycelian' && (r.type === 'ie_hydro_dome' || r.type === 'ie_orchid_house' || r.type === 'ie_venom_foundry' || r.type === 'ie_worm_nursery')) {
        score += 40;
        reason = r.type === 'ie_hydro_dome' ? 'Fern Dome' : 'Botanical';
      } else if (species === 'noble' && (r.type === 'ie_banquet' || r.type === 'ie_high_conclave' || r.type === 'ie_orchid_house' || r.type === 'ie_armani_lab' || r.type === 'ie_atlantean_embassy')) {
        score += 38;
        reason = r.type === 'ie_orchid_house' ? 'Venom Flora' : 'Haute Gala';
      } else if (species === 'worker' && (r.type === 'ie_worm_nursery' || r.type === 'ie_canteen' || r.type === 'ie_bunks' || r.type === 'ie_geothermal' || r.type === 'ie_hydro_dome')) {
        score += 34;
        reason = r.type === 'ie_worm_nursery' ? 'Nursery' : 'Caste Shift';
      } else if (species === 'reptilian' && (r.type === 'reptilian' || r.type === 'aether' || r.type === 'ie_throne_ops' || r.type === 'ie_high_conclave' || r.type === 'ie_chaos_reactor' || r.type === 'ie_training_arena')) {
        score += 38;
        reason = r.type === 'ie_chaos_reactor' ? 'Paradox' : r.type === 'aether' ? 'Free Energy' : 'VIP Summit';
      } else if (species === 'grey' && (r.type === 'embassy' || r.type === 'research' || r.type === 'vault' || r.type === 'aether' || r.type === 'ie_hydro_dome' || r.type === 'ie_canteen')) {
        score += 30;
        reason = r.type === 'aether' ? 'Free Energy' : 'Tech Audit';
      } else if (species === 'operative' && (r.type === 'training' || r.type === 'armory' || r.type === 'memory' || r.type === 'ie_training_arena' || r.type === 'ie_armory_vault')) {
        score += 24;
        reason = r.type === 'training' || r.type === 'ie_training_arena' ? 'Tactical' : r.type === 'armory' || r.type === 'ie_armory_vault' ? 'Gear' : 'Cover Ops';
      } else if (species === 'scientist' && (r.type === 'hydrofarm' || r.type === 'research' || r.type === 'aether' || r.type === 'ie_armani_lab' || r.type === 'ie_venom_foundry' || r.type === 'ie_dark_energy' || r.type === 'ie_med_bay' || r.type === 'ie_photonic_sim')) {
        score += 28;
        reason = r.type === 'ie_photonic_sim' ? 'Universe Sim' : r.type === 'ie_med_bay' ? 'Advanced Med' : 'Research';
      }

      if (moraleUrgency > 0.15 && (r.type === 'breakroom' || r.type === 'mess' || r.type === 'quarters' || r.type === 'ie_canteen' || r.type === 'ie_bunks' || r.type === 'ie_banquet' || r.type === 'ie_med_bay')) {
        score += moraleUrgency * 46;
        reason = r.type === 'ie_med_bay' ? 'Healing Pod' : r.type === 'breakroom' ? 'Snacks' : r.type === 'quarters' || r.type === 'ie_bunks' ? 'Rest' : 'Buffet';
      }

      if (r.inventory && r.inventory.role !== 'producer') {
        const stockRatio = r.inventory.stock / Math.max(1, r.inventory.maxStock);
        const stockMult = 0.4 + stockRatio * 1.15;
        score *= stockMult;
        if (stockRatio > 0.65 && reason === 'Duty') reason = 'Supplied';
      }

      score *= r.powered ? 1.15 : 0.35;
      score += (r.level - 1) * 9;

      const floorDist = Math.abs(entryFloor - currentFloor);
      score -= floorDist * 4.2;
      const crowdRatio = r.occupantIds.length / cap;
      score -= crowdRatio * 20;

      score *= 0.92 + Math.random() * 0.16;

      if (!best || score > best.score) {
        best = { room: r, score: Math.max(10, Math.round(score)), reason };
      }
    }

    return best;
  }

  private chooseElevatorForTrip(fromFloor: number, toFloor: number): ElevatorShaft | null {
    const valid = this.shafts.filter(
      (s) => fromFloor >= s.topFloor && fromFloor <= s.bottomFloor && toFloor >= s.topFloor && toFloor <= s.bottomFloor
    );
    if (valid.length === 0) return null;
    return valid.sort((a, b) => {
      const loadA = this.agents.filter((ag) => ag.elevatorId === a.id && ag.state === 'waiting_elevator').length;
      const loadB = this.agents.filter((ag) => ag.elevatorId === b.id && ag.state === 'waiting_elevator').length;
      const nearestCarA = a.cars.length ? Math.min(...a.cars.map((c) => Math.abs(c.floorPos - fromFloor))) : 9;
      const nearestCarB = b.cars.length ? Math.min(...b.cars.map((c) => Math.abs(c.floorPos - fromFloor))) : 9;
      return loadA * 2.2 + nearestCarA - (loadB * 2.2 + nearestCarB);
    })[0];
  }

  public spawnAgent(
    species?: SpeciesType,
    spawnFloor?: number,
    spawnCol?: number,
    preferType?: RoomType,
    bioVariant?: AlienVariant
  ): Agent | null {
    const maxAgents = this.tier >= 3 ? 96 : this.tier === 2 ? 84 : 64;
    if (this.agents.length >= maxAgents) return null;

    let pickedSpecies: SpeciesType = species ?? (this.tier >= 3 ? 'ophanim' : this.tier === 2 ? 'reptilian' : 'operative');
    if (!species) {
      const roll = Math.random();
      if (this.tier >= 3) {
        const l3Pool: SpeciesType[] =
          this.tier >= 10
            ? ['synthesis_being', 'titan_homunculus', 'ophanim', 'demon_scribe', 'living_star', 'living_river', 'star_weird', 'aqueous']
            : this.tier >= 8
              ? ['living_river', 'living_scroll', 'living_star', 'titan_homunculus', 'ophanim', 'star_weird', 'mycelian', 'synthesis_being']
              : this.tier >= 5
                ? ['ophanim', 'titan_homunculus', 'demon_scribe', 'chrono_spider', 'geometric_archon', 'vampiric_antimatter', 'foam_hominoid', 'star_weird']
                : ['ophanim', 'aqueous', 'star_weird', 'geometric_archon', 'foam_hominoid', 'vampiric_antimatter', 'chrono_spider', 'atlantean', 'tall_white'];
        pickedSpecies = l3Pool[Math.floor(roll * l3Pool.length)] ?? 'ophanim';
      } else if (this.tier === 2) {
        const hasAtlantean = this.rooms.some((r) => r.type === 'ie_atlantean_embassy');
        const hasPhotonic = this.rooms.some((r) => r.type === 'ie_photonic_sim' || r.type === 'ie_med_bay');
        if (hasAtlantean && roll > 0.84) pickedSpecies = 'atlantean';
        else if (hasPhotonic && roll > 0.7) pickedSpecies = 'tall_white';
        else if (roll > 0.56) pickedSpecies = 'noble';
        else if (roll > 0.42) pickedSpecies = 'reptilian';
        else if (roll > 0.3) pickedSpecies = 'mycelian';
        else if (roll > 0.2) pickedSpecies = 'crystalline';
        else if (roll > 0.1) pickedSpecies = 'grey';
        else pickedSpecies = 'worker';
      } else {
        const hasTransit = this.rooms.some((r) => r.type === 'transit');
        const hasReptilian = this.rooms.some((r) => r.type === 'reptilian');
        const hasEmbassy = this.rooms.some((r) => r.type === 'embassy');
        const nightBoost = this.policies.shiftMode === 'night' ? 0.14 : 0;
        if (hasReptilian && roll > 0.78 - nightBoost * 0.5) pickedSpecies = 'reptilian';
        else if ((hasEmbassy || hasTransit) && roll > 0.55 - nightBoost) pickedSpecies = 'grey';
        else if (roll > 0.28) pickedSpecies = 'scientist';
        else pickedSpecies = 'operative';
      }
    }

    const lobby = this.rooms.find((r) => r.type === 'lobby' || r.type === 'ie_lobby' || r.type === 'd3_lobby');
    const startFloor = spawnFloor ?? 0;
    const startCol = spawnCol ?? (lobby ? lobby.col + lobby.width - 1.5 : 6);

    const ranked = preferType
      ? (() => {
          const rm = this.rooms.find((r) => r.type === preferType);
          return rm ? { room: rm, score: 92, reason: 'Assigned' } : this.rankDestinationRoomsQ3(pickedSpecies, startFloor, 88);
        })()
      : this.rankDestinationRoomsQ3(pickedSpecies, startFloor, 88);

    if (!ranked) return null;
    const dest = ranked.room;
    const destEntryFloor = this.getRoomEntryFloor(dest);

    const pickedVariant: AlienVariant =
      bioVariant ??
      (this.tier >= 3 && Math.random() < 0.72
        ? BIO_VARIANTS[Math.floor(Math.random() * BIO_VARIANTS.length)]
        : pickedSpecies === 'grey' && Math.random() < 0.6
          ? BIO_VARIANTS[Math.floor(Math.random() * 10)]
          : pickedSpecies === 'crystalline' && Math.random() < 0.65
            ? 'monolith'
            : pickedSpecies === 'mycelian' && Math.random() < 0.65
              ? 'spore_drifter'
              : pickedSpecies === 'reptilian' && Math.random() < 0.22
                ? 'serpent'
                : 'standard');

    const names = FIRST_NAMES[pickedSpecies];
    const roles = ROLE_TITLES[pickedSpecies];
    const { tariffSatisfactionShift } = this.getPolicyMultipliers();
    // Level 3+ expressive size variation (0.75x to 2.8x natural model scale)
    const sizeScale =
      this.tier >= 3
        ? Number((0.75 + Math.pow(Math.random(), 1.35) * 2.05).toFixed(2))
        : 1.0;
    const walkSpeed = this.getSpeciesWalkSpeed(pickedSpecies, pickedVariant, sizeScale);

    const agent: Agent = {
      id: nextId('ag'),
      species: pickedSpecies,
      bioVariant: pickedVariant,
      name: names[Math.floor(Math.random() * names.length)],
      roleTitle: pickedVariant !== 'standard' ? variantLabel(pickedVariant) : roles[Math.floor(Math.random() * roles.length)],
      currentNeed: this.getNeedLabelForRoom(dest.type),
      aiScore: ranked.score,
      aiGoalReason: ranked.reason,
      floor: startFloor,
      xCol: startCol,
      targetCol: dest.col + 1 + Math.random() * Math.max(0.5, dest.width - 2),
      targetRoomId: dest.id,
      targetFloor: destEntryFloor,
      exitFloor: startFloor,
      exitCol: startCol,
      state: 'walking_to_room',
      waitTime: 0,
      roomTimer: 0,
      emergeTimer: 0,
      elevatorId: null,
      carId: null,
      happiness: Math.max(40, Math.min(100, 88 + tariffSatisfactionShift)),
      walkPhase: Math.random() * Math.PI * 2,
      facing: -1,
      visitsRemaining: 1 + (Math.random() < 0.5 ? 1 : 0),
      accentColor: SPECIES_ACCENT[pickedSpecies],
      sizeScale,
      walkSpeed,
    };

    if (agent.floor !== agent.targetFloor) {
      const shaft = this.chooseElevatorForTrip(agent.floor, agent.targetFloor);
      if (!shaft) return null;
      agent.elevatorId = shaft.id;
      agent.state = 'walking_to_elevator';
      agent.targetCol = shaft.col + 0.5 + (Math.random() - 0.5) * 0.4;
    }

    this.agents.push(agent);
    return agent;
  }

  public getSnapshot(): GameSnapshot {
    const cfg = this.getLayoutConfig();
    const { produced, used } = this.getPowerStats();
    const surplus = Math.max(0, produced - used);
    const energySurplusRate = surplus * 14;
    const dailyUpkeep = this.getDailyUpkeep();
    const queuedCount = this.agents.filter((a) => a.state === 'waiting_elevator').length;
    const avgHappiness =
      this.agents.length > 0
        ? Math.round(this.agents.reduce((s, a) => s + a.happiness, 0) / this.agents.length)
        : this.satisfactionHistory[this.satisfactionHistory.length - 1] ?? 88;
    const rating = this.computeRating();
    const goals = this.getGoals();
    const needs = this.getNeeds();
    const speciesCounts: Record<SpeciesType, number> = {
      operative: 0,
      scientist: 0,
      grey: 0,
      reptilian: 0,
      worker: 0,
      noble: 0,
      tall_white: 0,
      atlantean: 0,
      crystalline: 0,
      mycelian: 0,
      ophanim: 0,
      aqueous: 0,
      foam_hominoid: 0,
      vampiric_antimatter: 0,
      star_weird: 0,
      geometric_archon: 0,
      chrono_spider: 0,
      demon_scribe: 0,
      living_river: 0,
      living_scroll: 0,
      living_star: 0,
      synthesis_being: 0,
      titan_homunculus: 0,
    };
    for (const a of this.agents) speciesCounts[a.species] = (speciesCounts[a.species] ?? 0) + 1;

    const upperBaseSimulatedDailyNet =
      this.tier === 1 ? this.estimateSimulatedDailyNet() : this.tier1SimulatedDailyNet;
    const upperBaseRemittancePerDay =
      this.tier >= 2 && upperBaseSimulatedDailyNet > 0
        ? Math.round(upperBaseSimulatedDailyNet / TIER2_EXCHANGE_DIVISOR)
        : 0;
    const nextTier = this.tier < 10 ? ((this.tier + 1) as BaseTier) : null;
    const tierDescentGoal = cfg.descentGoal;
    const canDescendToNext = Boolean(nextTier && tierDescentGoal > 0 && this.credits >= tierDescentGoal);

    return {
      tier: this.tier,
      highestUnlockedTier: this.highestUnlockedTier,
      tier2Unlocked: this.tier2Unlocked || this.highestUnlockedTier >= 2,
      canDescendToTier2: canDescendToNext,
      nextTier,
      tierDescentGoal,
      canDescendToNext,
      tierSavedCredits: { ...this.tierCreditsMap },
      descendOfferDismissed: this.descendOfferDismissed,
      upperBaseCredits: this.tier === 1 ? Math.round(this.credits) : this.tier1CreditsSnapshot,
      upperBaseSimulatedDailyNet,
      upperBaseRemittancePerDay,
      upperBaseTotalRemitted: Math.round(this.tier2TotalRemittedFromT1),
      currencyLabel: cfg.currencyLabel,
      credits: Math.round(this.credits),
      research: Number(this.research.toFixed(1)),
      powerProduced: produced,
      powerUsed: used,
      energySurplusRate,
      population: this.agents.length,
      totalVisits: this.totalVisits,
      satisfaction: avgHappiness,
      rating,
      day: this.day,
      hour: this.hour,
      speed: this.speed,
      dailyIncome: Math.round(this.dailyIncome),
      dailyRoomRevenue: Math.round(this.dailyRoomRevenue),
      dailyBookingRevenue: Math.round(this.dailyBookingRevenue),
      dailyEnergyIncome: Math.round(this.dailyEnergyIncome),
      dailySupplyRevenue: Math.round(this.dailySupplyRevenue),
      dailyUpkeep,
      roomCount: this.rooms.filter((r) => r.type !== 'lobby' && r.type !== 'hallway' && r.type !== 'ie_lobby' && r.type !== 'ie_corridor' && r.type !== 'd3_lobby' && r.type !== 'd3_corridor').length,
      elevatorCount: this.shafts.length,
      totalTrainsFleet: this.rooms
        .filter((r) => this.isTransitRoom(r.type))
        .reduce((sum, r) => sum + (r.trainCount ?? 1), 0),
      queuedCount,
      selectedRoomId: this.selectedRoomId,
      selectedShaftId: this.selectedShaftId,
      victoryShown: this.victoryShown,
      notifications: [...this.notifications],
      needs,
      supplies: { ...this.supplies },
      supplyMarketPrices: {
        food: this.getSupplyUnitPrice('food'),
        snacks: this.getSupplyUnitPrice('snacks'),
        parts: this.getSupplyUnitPrice('parts'),
        serums: this.getSupplyUnitPrice('serums'),
        crystals: this.getSupplyUnitPrice('crystals'),
        exotics: this.getSupplyUnitPrice('exotics'),
        coolant: this.getSupplyUnitPrice('coolant'),
        elixirs: this.getSupplyUnitPrice('elixirs'),
        hyper_foam: this.getSupplyUnitPrice('hyper_foam'),
        titans_tears: this.getSupplyUnitPrice('titans_tears'),
      },
      hotSupply: this.hotSupply,
      autoSellSupplies: { ...this.autoSellSupplies },
      supplyUnitsSold: this.supplyUnitsSold,
      policies: { ...this.policies },
      goals,
      unclaimedGoals: goals.filter((g) => g.completed && !g.claimed).length,
      bookings: [...this.bookings],
      pendingBookings: this.bookings.filter((b) => b.status === 'pending').length,
      activeCollision: this.activeCollision,
      activeEvent: this.activeEvent,
      ledger: [...this.ledger],
      bioLabCount: this.rooms.filter((r) => this.isBioPrinterRoom(r.type) && r.powered).length,
      bioPrintCooldown: Math.max(0, Math.ceil(this.bioPrintCooldown)),
      bioPrintCost: this.tier === 2 ? 1750 : 420,
      agentsSummary: this.agents.map((a) => ({
        id: a.id,
        name: a.name,
        species: a.species,
        bioVariant: a.bioVariant,
        roleTitle: a.roleTitle,
        floor: a.floor,
        state: a.state,
        currentNeed: a.currentNeed,
        aiScore: a.aiScore,
        aiGoalReason: a.aiGoalReason,
        happiness: Math.round(a.happiness),
      })),
      speciesCounts,
    };
  }

  public computeRating(): number {
    const pop = Math.max(this.agents.length, Math.min(40, this.totalVisits));
    const roomCount = this.rooms.filter((r) => r.type !== 'lobby' && r.type !== 'hallway' && r.type !== 'ie_lobby' && r.type !== 'ie_corridor').length;
    let rating = 1;
    for (const t of STAR_THRESHOLDS) {
      if (pop >= t.minPop && roomCount >= t.minRooms && this.research >= t.minResearch) {
        rating = t.star;
      }
    }
    return rating;
  }

  public tick(realDt: number, allowEvents = true): void {
    const dt = Math.min(0.05, realDt);
    for (let i = this.notifications.length - 1; i >= 0; i -= 1) {
      this.notifications[i].timeLeft -= dt;
      if (this.notifications[i].timeLeft <= 0) {
        this.notifications.splice(i, 1);
      }
    }

    if (this.bioPrintCooldown > 0) this.bioPrintCooldown = Math.max(0, this.bioPrintCooldown - dt);
    if (this.grantCooldown > 0) this.grantCooldown = Math.max(0, this.grantCooldown - dt);

    if (this.speed === 0 || this.activeEvent) return;

    const scaledDt = dt * this.speed;
    this.simTime += scaledDt;

    // 1. Clock progression (1 game hour ~= 4.5s at 1x)
    const hoursStep = scaledDt / 4.5;
    this.hour += hoursStep;
    if (this.hour >= 24) {
      this.hour -= 24;
      this.day += 1;
    }

    // 1b. Simulated Upper Base (Tier 1) passive income while playing Tier 2 — zero CPU burden!
    if (this.tier === 2 && this.tier1SimulatedDailyNet > 0) {
      const iePerDay = this.tier1SimulatedDailyNet / TIER2_EXCHANGE_DIVISOR;
      const gain = (iePerDay / 24) * hoursStep;
      this.credits += gain;
      this.dailyIncome += gain;
      this.dailyBookingRevenue += gain;
      this.tier2TotalRemittedFromT1 += gain;
      this.remittanceToastAccum += scaledDt;
      if (this.remittanceToastAccum >= 28) {
        this.remittanceToastAccum = 0;
        const gate = this.rooms.find((r) => r.type === 'ie_lobby');
        if (gate) {
          this.addFloatingText(`+${Math.round(iePerDay * 0.25).toLocaleString()} Base1 (1:10)`, gate.col + gate.width * 0.5, 0, '#EAB656');
        }
      }
    }

    // 1c. Ambient scenery actors patrolling Floor 0 promenade (Tier 2+)
    if (this.tier >= 2 && this.sceneryActors.length > 0) {
      const maxCol = this.getLayoutConfig().gridCols - 2;
      for (const sc of this.sceneryActors) {
        if (sc.pauseTimer > 0) {
          sc.pauseTimer -= scaledDt;
          continue;
        }
        const dx = sc.targetCol - sc.xCol;
        if (Math.abs(dx) < 0.25) {
          sc.pauseTimer = 1.2 + Math.random() * 2.5;
          sc.targetCol = 2 + Math.random() * (maxCol - 2);
        } else {
          sc.facing = dx > 0 ? 1 : -1;
          sc.xCol += sc.facing * sc.speed * scaledDt;
          sc.walkPhase += scaledDt * 7.5;
        }
      }
    }

    // 2. Surplus Energy Grid export income every ~5 sim seconds
    this.energyTickAccum += scaledDt;
    if (this.energyTickAccum >= 5.0) {
      this.energyTickAccum = 0;
      const { produced, used } = this.getPowerStats();
      const surplus = Math.max(0, produced - used);
      if (surplus > 0) {
        const gain = Math.round(surplus * (this.tier === 2 ? 3.8 : 2.5));
        this.credits += gain;
        this.dailyEnergyIncome += gain;
        this.dailyIncome += gain;
        const core = this.rooms.find(
          (r) =>
            r.type === 'ie_chaos_reactor' ||
            r.type === 'ie_dark_energy' ||
            r.type === 'ie_free_energy' ||
            r.type === 'aether' ||
            r.type === 'zeropoint' ||
            r.type === 'power'
        );
        if (core) this.addFloatingText(`+${gain} MW`, core.col + core.width * 0.5, core.floor, '#C084FC');
      }

      for (const r of this.rooms) {
        if (!r.powered || !r.inventory) continue;
        const inv = r.inventory;
        if (inv.role === 'producer' || (inv.produces && inv.produces.length > 0)) {
          inv.stock = Math.min(inv.maxStock, inv.stock + r.level);
          if (inv.autoAction || this.policies.autoHarvestFarms) {
            const outputs = inv.produces && inv.produces.length > 0 ? inv.produces : [inv.supplyType];
            outputs.forEach((key, idx) => {
              const gain = Math.max(1, (idx === 0 ? 2 : 1) + (r.level - 1) + (r.type === 'ie_hydro_dome' ? 1 : 0));
              this.supplies[key] = Math.min(99, (this.supplies[key] ?? 0) + gain);
            });
            inv.stock = Math.max(2, inv.stock - 1);
          }
        } else if (inv.autoAction && inv.stock < Math.ceil(inv.maxStock * 0.65)) {
          const available = Math.floor(this.supplies[inv.supplyType] ?? 0);
          if (available > 0) {
            const pull = Math.min(inv.maxStock - inv.stock, Math.min(4, available));
            this.supplies[inv.supplyType] -= pull;
            inv.stock += pull;
          }
        }
      }

      // Auto-export surplus supply chain products above reserve threshold (24) when toggled on
      for (const k of SUPPLY_KEYS) {
        if (this.autoSellSupplies[k] && (this.supplies[k] ?? 0) > 24) {
          this.sellSupply(k, Math.floor(this.supplies[k] - 20), true);
        }
      }

      const needs = this.getNeeds();
      if (this.supplies.food >= 8 && this.supplies.snacks >= 6 && needs.lodgingCap > this.agents.length) {
        this.supplies.pairProgress += 12;
        if (this.supplies.pairProgress >= 100) {
          this.supplies.pairProgress = 0;
          this.supplies.pairedCouples += 1;
          this.supplies.food = Math.max(0, this.supplies.food - 2);
          this.supplies.snacks = Math.max(0, this.supplies.snacks - 2);
          for (const a of this.agents) {
            a.happiness = Math.min(100, a.happiness + 4);
          }
          const q = this.rooms.find((r) => r.type === 'quarters' || r.type === 'ie_bunks' || r.type === 'ie_penthouse' || r.type === 'd3_foam_quarters');
          if (q) this.addFloatingText('New Pair +Morale', q.col + q.width * 0.5, q.floor, '#F472B6');
          this.spawnAgent(this.tier >= 3 ? 'aqueous' : this.tier === 2 ? 'reptilian' : 'operative', q?.floor ?? 2, q ? q.col + q.width * 0.5 : 6);
        }
      }
    }

    // 2b. Animated Bio-Printer / Atelier Tank Cycle
    for (const r of this.rooms) {
      if (!r.powered || !r.bioPrinter) continue;
      const bp = r.bioPrinter;
      if (bp.phase === 'idle') {
        if (bp.autoPrint && this.bioPrintCooldown <= 0) {
          const nextVar = BIO_VARIANTS[(BIO_VARIANTS.indexOf(bp.targetVariant) + 1) % BIO_VARIANTS.length];
          if (!this.startBioPrint(r.id, bp.targetSpecies, nextVar, true)) {
            this.bioPrintCooldown = 6;
          }
        }
        continue;
      }
      if (bp.phase === 'incubating') {
        bp.progress += scaledDt / 5.2;
        if (bp.progress >= 1) {
          bp.phase = 'draining';
          bp.progress = 0;
        }
      } else if (bp.phase === 'draining') {
        bp.progress += scaledDt / 1.8;
        if (bp.progress >= 1) {
          bp.phase = 'opening';
          bp.progress = 0;
        }
      } else if (bp.phase === 'opening') {
        bp.progress += scaledDt / 1.2;
        if (bp.progress >= 1) {
          bp.phase = 'releasing';
          bp.progress = 0;
          const emerged = this.spawnAgent(bp.targetSpecies, r.floor, r.col + r.width * 0.5, undefined, bp.targetVariant);
          if (emerged) {
            emerged.emergeTimer = 1.6;
            this.printedCount += 1;
            this.research += 2.5;
            bp.lastPrintedName = emerged.name;
            this.addFloatingText(`Emerged: ${emerged.name}`, r.col + r.width * 0.5, r.floor, '#5EEAD4');
            this.pushNotification(`Tank released ${emerged.name} (${variantLabel(bp.targetVariant)}) · +2.5 RP`, 'success');
            soundEngine.playUpgradeStar();
          }
        }
      } else if (bp.phase === 'releasing') {
        bp.progress += scaledDt / 1.4;
        if (bp.progress >= 1) {
          bp.phase = 'idle';
          bp.progress = 0;
          if (bp.autoPrint) {
            const nextVar = BIO_VARIANTS[(BIO_VARIANTS.indexOf(bp.targetVariant) + 1) % BIO_VARIANTS.length];
            this.startBioPrint(r.id, bp.targetSpecies, nextVar, true);
          }
        }
      }
    }

    // 3. End of day settlement & ledger entry
    if (this.day > this.lastDayProcessed) {
      this.lastDayProcessed = this.day;
      const upkeep = this.getDailyUpkeep();
      const cmdType: RoomType = this.tier === 2 ? 'ie_throne_ops' : 'command';
      const commandCount = this.rooms.filter((r) => r.type === cmdType && r.powered).length;
      const grant = commandCount * (this.tier === 2 ? 1400 : 420);
      const netDelta = grant - upkeep;
      this.credits += netDelta;

      const totalRev = this.dailyRoomRevenue + this.dailyBookingRevenue + this.dailyEnergyIncome + this.dailySupplyRevenue + grant;
      this.ledger.push({
        day: this.day - 1,
        roomRevenue: Math.round(this.dailyRoomRevenue),
        bookingRevenue: Math.round(this.dailyBookingRevenue),
        energySurplus: Math.round(this.dailyEnergyIncome),
        supplyRevenue: Math.round(this.dailySupplyRevenue),
        grantIncome: Math.round(grant),
        upkeepExpense: Math.round(upkeep),
        net: Math.round(totalRev - upkeep),
      });
      if (this.ledger.length > 14) this.ledger.shift();
      this.rollDailyMarket();

      const cur = this.getLayoutConfig().currencyLabel;
      this.pushNotification(
        `Day ${this.day} ledger: +${Math.round(totalRev).toLocaleString()} · Hot Market: ${SUPPLY_CATALOG[this.hotSupply].label}!`,
        totalRev >= upkeep ? 'success' : 'warning'
      );
      this.dailyIncome = 0;
      this.dailyRoomRevenue = 0;
      this.dailyBookingRevenue = 0;
      this.dailyEnergyIncome = 0;
      this.dailySupplyRevenue = 0;
      const sat = this.agents.length > 0
        ? Math.round(this.agents.reduce((s, a) => s + a.happiness, 0) / this.agents.length)
        : 88;
      this.satisfactionHistory.push(sat);
      if (this.satisfactionHistory.length > 20) this.satisfactionHistory.shift();
      this.saveToLocal();
    }

    // 4. Booking queue refresh & expiry
    this.bookingTimer -= scaledDt;
    if (this.bookingTimer <= 0) {
      this.bookingTimer = 15;
      this.generateBooking();
    }
    for (let i = this.bookings.length - 1; i >= 0; i -= 1) {
      const b = this.bookings[i];
      if (b.status === 'pending') {
        b.expiresInSec -= scaledDt;
        if (b.expiresInSec <= 0) this.bookings.splice(i, 1);
      }
    }

    // 5. Periodic Satisfaction / Sector Events (only during active play)
    if (allowEvents && !this.activeEvent) {
      this.eventTimer -= scaledDt;
      if (this.eventTimer <= 0 && this.simTime > 12) {
        const pool = this.tier >= 3 ? TIER3_EVENT_POOL : this.tier === 2 ? TIER2_EVENT_POOL : TIER1_EVENT_POOL;
        const tpl = pool[Math.floor(Math.random() * pool.length)];
        this.activeEvent = { id: nextId('ev'), ...tpl };
        if (this.policies.autoResolveDispatches) {
          this.autoResolveActiveEvent();
        } else {
          soundEngine.playElevatorDing();
          this.eventTimer = 38 + Math.random() * 18;
        }
      }
    }

    // 6. Research generation from powered labs
    for (const r of this.rooms) {
      if (!r.powered) continue;
      const def = ROOM_CATALOG[r.type];
      if (def.rpPerCycle <= 0) continue;
      const occupancyBoost = 0.6 + Math.min(1, r.occupantIds.length / Math.max(1, def.capacity)) * 0.9;
      const levelMult = 1 + (r.level - 1) * 0.45;
      const gain = def.rpPerCycle * occupancyBoost * levelMult * (scaledDt / 15);
      this.research += gain;
      r.rpProgress = (r.rpProgress + scaledDt * 0.25) % 1;
    }

    // 7. Ambient spawning
    this.spawnTimer -= scaledDt;
    if (this.spawnTimer <= 0) {
      this.spawnAgent();
      const targetPop = Math.min(this.tier === 2 ? 72 : 56, 12 + this.rooms.length * 2.8);
      const shiftFactor = this.policies.shiftMode === 'continuous' ? 0.85 : 1.05;
      this.spawnTimer = (this.agents.length < targetPop ? 1.9 : 4.8) * shiftFactor;
    }

    // 8. Maglev / Spine Rail Hubs
    this.updateTrain(scaledDt);

    // 9. Elevators
    this.updateElevators(scaledDt);

    // 10. Agents & needs satisfaction
    this.updateAgents(scaledDt);

    // 11. Floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i -= 1) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      if (ft.life >= ft.maxLife) this.floatingTexts.splice(i, 1);
    }

    // 12. Star Rating upgrades
    const currentRating = this.computeRating();
    if (currentRating > this.lastStarRating) {
      this.lastStarRating = currentRating;
      const tier = STAR_THRESHOLDS.find((t) => t.star === currentRating);
      soundEngine.playUpgradeStar();
      this.pushNotification(`Base upgraded to ${currentRating}-Star: ${tier?.label ?? 'Tier Up'}!`, 'success');
      if (currentRating >= 5) {
        this.victoryShown = true;
      }
    }

    // 13. Autosave
    this.autoSaveTimer -= dt;
    if (this.autoSaveTimer <= 0) {
      this.autoSaveTimer = 15;
      this.saveToLocal();
    }
  }

  private updateTrain(dt: number): void {
    const hubs = this.rooms.filter((r) => this.isTransitRoom(r.type));
    if (hubs.length === 0) {
      this.trains = {};
      this.roomTrains = {};
      this.train.active = false;
      this.train.hubRoomId = null;
      this.train.phase = 'away';
      return;
    }

    const hubIds = new Set(hubs.map((h) => h.id));
    for (const id of Object.keys(this.trains)) {
      if (!hubIds.has(id)) {
        delete this.trains[id];
      }
    }
    for (const id of Object.keys(this.roomTrains)) {
      if (!hubIds.has(id)) {
        delete this.roomTrains[id];
      }
    }

    const { shuttleTimerMult, tariffIncomeMult } = this.getPolicyMultipliers();

    hubs.forEach((hub, idx) => {
      const fleet = this.ensureRoomTrains(hub, 3.0 + idx * 3.5);

      for (const ts of fleet) {
        const dir: 1 | -1 = ts.direction ?? 1;
        ts.active = true;
        ts.hubRoomId = hub.id;

        if (ts.phase === 'away') {
          ts.timer -= dt;
          if (ts.timer <= 0) {
            ts.phase = 'approaching';
            ts.xOffset = dir === 1 ? -1.9 : 1.9;
            soundEngine.playMaglevArrive();
          }
        } else if (ts.phase === 'approaching') {
          const dist = Math.abs(ts.xOffset);
          const speed = Math.max(0.35, dist * 1.52);
          ts.xOffset += dir * speed * dt;
          const arrived = dir === 1 ? ts.xOffset >= -0.015 : ts.xOffset <= 0.015;
          if (arrived) {
            ts.xOffset = 0;
            ts.phase = 'stopped';
            ts.timer = 3.8;
            const isHangar =
              hub.type === 'hangar' ||
              hub.type === 'ie_interceptor_bay' ||
              hub.type === 'd3_spaceport' ||
              hub.type === 'd3_solar_sail_port' ||
              hub.type === 'd3_kardashev_dock';
            const waveCount = hub.powered ? 2 + Math.min(3, hub.level) : 1;
            const arrivalFloor = this.getRoomEntryFloor(hub);
            for (let i = 0; i < waveCount; i += 1) {
              const sp: SpeciesType =
                this.tier >= 3
                  ? (['ophanim', 'aqueous', 'star_weird', 'geometric_archon', 'foam_hominoid', 'living_star'][i % 6] as SpeciesType)
                  : this.tier === 2
                    ? hub.type === 'ie_interceptor_bay'
                      ? i === 0
                        ? 'atlantean'
                        : i === 1
                          ? 'tall_white'
                          : i === 2
                            ? 'noble'
                            : 'crystalline'
                      : i === 0
                        ? 'noble'
                        : i === 1
                          ? 'tall_white'
                          : i === 2
                            ? 'grey'
                            : i === 3
                              ? 'worker'
                              : 'reptilian'
                    : isHangar
                      ? i === 0
                        ? 'grey'
                        : i === 1 && this.rooms.some((r) => r.type === 'reptilian')
                          ? 'reptilian'
                          : 'operative'
                      : i === 0
                        ? 'grey'
                        : i === 1 && this.rooms.some((r) => r.type === 'reptilian')
                          ? 'reptilian'
                          : Math.random() < 0.5
                            ? 'scientist'
                            : 'operative';
              this.spawnAgent(sp, arrivalFloor, hub.col + 2 + i * 1.1);
            }
            const basePerGuest =
              this.tier >= 3
                ? (hub.type === 'd3_kardashev_dock' ? 2800 : hub.type === 'd3_solar_sail_port' ? 2200 : 1200) * Math.pow(1.4, Math.max(0, this.tier - 3))
                : this.tier === 2
                  ? hub.type === 'ie_interceptor_bay'
                    ? 420
                    : 280
                  : isHangar
                    ? 145
                    : 95;
            const fare = Math.round(waveCount * basePerGuest * hub.level * tariffIncomeMult);
            this.credits += fare;
            this.dailyRoomRevenue += fare;
            this.dailyIncome += fare;
            hub.totalRevenue += fare;
            hub.totalVisits += waveCount;
            this.totalVisits += waveCount;
            const lineTag = (hub.trainCount ?? 1) > 1 ? `L${(ts.laneIndex ?? 0) + 1} ` : '';
            this.addFloatingText(
              `${lineTag}${isHangar ? 'Ship ' : 'Train '}+${fare.toLocaleString()}`,
              hub.col + hub.width / 2,
              hub.floor,
              isHangar ? '#60A5FA' : '#2DD4BF'
            );
          }
        } else if (ts.phase === 'stopped') {
          ts.timer -= dt;
          if (ts.timer <= 0) {
            ts.phase = 'departing';
            ts.timer = 0;
          }
        } else if (ts.phase === 'departing') {
          ts.timer += dt;
          ts.xOffset += dir * (0.72 + ts.timer * 1.85) * dt;
          if (Math.abs(ts.xOffset) >= 2.0) {
            ts.phase = 'away';
            ts.timer = (9 + Math.random() * 4) * shuttleTimerMult;
          }
        }
      }
      this.trains[hub.id] = fleet[0];
    });

    this.train = this.trains[hubs[0].id];
  }

  private updateElevators(dt: number): void {
    const elevStyle = getElevatorStyle(this.tier);
    const MAX_SPEED = elevStyle.speedFloorsPerSec;
    const ACCEL = elevStyle.accel;

    for (const shaft of this.shafts) {
      const waitingOnShaft = this.agents.filter((a) => a.elevatorId === shaft.id && a.state === 'waiting_elevator');

      for (const car of shaft.cars) {
        const passengers = car.passengerIds
          .map((id) => this.agents.find((a) => a.id === id))
          .filter((a): a is Agent => Boolean(a));
        car.passengerIds = passengers.map((p) => p.id);

        if (car.state === 'opening') {
          car.doorOpen = Math.min(1, car.doorOpen + dt * 4.0);
          if (car.doorOpen >= 1) {
            car.state = 'boarding';
            car.stateTimer = 0.5;
            const currentFloor = Math.round(car.floorPos);
            for (const p of passengers) {
              if (p.targetFloor === currentFloor) {
                p.floor = currentFloor;
                p.xCol = shaft.col + 0.5;
                p.carId = null;
                p.elevatorId = null;
                p.waitTime = 0;
                if (p.targetRoomId) {
                  const room = this.rooms.find((r) => r.id === p.targetRoomId);
                  p.state = 'walking_to_room';
                  p.targetCol = room ? room.col + 1 + Math.random() * Math.max(0.5, room.width - 2) : p.exitCol;
                } else {
                  p.state = 'leaving_to_exit';
                  p.targetCol = p.exitCol;
                }
                car.passengerIds = car.passengerIds.filter((id) => id !== p.id);
              }
            }
            const waitingHere = waitingOnShaft.filter((w) => w.floor === currentFloor && !w.carId);
            for (const w of waitingHere) {
              if (car.passengerIds.length >= car.capacity) break;
              w.state = 'riding_elevator';
              w.carId = car.id;
              car.passengerIds.push(w.id);
            }
          }
          continue;
        }

        if (car.state === 'boarding') {
          car.stateTimer -= dt;
          if (car.stateTimer <= 0) car.state = 'closing';
          continue;
        }

        if (car.state === 'closing') {
          car.doorOpen = Math.max(0, car.doorOpen - dt * 4.0);
          if (car.doorOpen <= 0) {
            car.state = 'idle';
            car.targetFloor = null;
          }
          continue;
        }

        const updatedPassengers = car.passengerIds
          .map((id) => this.agents.find((a) => a.id === id))
          .filter((a): a is Agent => Boolean(a));

        const targetFloors = new Set<number>();
        for (const p of updatedPassengers) targetFloors.add(p.targetFloor);
        if (car.passengerIds.length < car.capacity) {
          for (const w of waitingOnShaft) {
            const otherCarGoing = shaft.cars.some(
              (oc) => oc.id !== car.id && oc.targetFloor === w.floor && oc.state !== 'idle'
            );
            if (!otherCarGoing || waitingOnShaft.length > 3) targetFloors.add(w.floor);
          }
        }

        if (targetFloors.size === 0) {
          // On Base 2 & 3+, idle cars occasionally park at fractional mid-floor mezzanine stops inside tall chambers!
          if (this.tier >= 2 && shaft.bottomFloor - shaft.topFloor >= 2 && Math.abs(car.floorPos - Math.round(car.floorPos)) < 0.02) {
            const halfStop = Math.max(shaft.topFloor + 0.5, Math.min(shaft.bottomFloor - 0.5, Math.floor(car.floorPos) + 0.5));
            if (Math.random() < 0.015) {
              car.targetFloor = halfStop;
              car.state = 'moving';
              continue;
            }
          }
          car.state = 'idle';
          car.velocity = 0;
          car.direction = 0;
          car.targetFloor = null;
          continue;
        }

        let bestFloor = car.targetFloor;
        if (bestFloor === null || !targetFloors.has(bestFloor)) {
          let bestUtility = -Infinity;
          for (const f of targetFloors) {
            const dist = Math.abs(f - car.floorPos);
            const hasOnboard = updatedPassengers.some((p) => p.targetFloor === f);
            const waitingHere = waitingOnShaft.filter((w) => w.floor === f);
            const maxWait = waitingHere.length ? Math.max(...waitingHere.map((w) => w.waitTime)) : 0;
            const isVip = (s: SpeciesType) =>
              s === 'reptilian' || s === 'grey' || s === 'noble' || s === 'atlantean' || s === 'tall_white';
            const hasVip =
              updatedPassengers.some((p) => p.targetFloor === f && isVip(p.species)) ||
              waitingHere.some((w) => isVip(w.species));
            const alignedDir = car.direction === 0 || Math.sign(f - car.floorPos) === car.direction;

            let utility = 100 - dist * 12;
            if (hasOnboard) utility += 32;
            utility += waitingHere.length * 10 + Math.min(40, maxWait * 3.5);
            if (hasVip) utility += 16;
            if (alignedDir) utility += 12;

            if (utility > bestUtility) {
              bestUtility = utility;
              bestFloor = f;
            }
          }
        }
        if (bestFloor === null) continue;
        car.targetFloor = bestFloor;

        const diff = bestFloor - car.floorPos;
        const arrivalEps = Math.max(0.04, Math.min(0.18, MAX_SPEED * dt * 1.1));
        if (Math.abs(diff) < arrivalEps) {
          car.floorPos = bestFloor;
          car.velocity = 0;
          car.direction = 0;
          car.state = 'opening';
          soundEngine.playElevatorDing();
        } else {
          car.state = 'moving';
          car.direction = diff > 0 ? 1 : -1;
          const desiredSpeed = Math.min(MAX_SPEED, Math.max(0.5, Math.abs(diff) * 3.0));
          const dv = desiredSpeed - Math.abs(car.velocity);
          if (dv > 0) {
            car.velocity = car.direction * Math.min(MAX_SPEED, Math.abs(car.velocity) + ACCEL * dt);
          } else {
            car.velocity = car.direction * desiredSpeed;
          }
          car.floorPos += car.velocity * dt;
          car.floorPos = Math.max(shaft.topFloor, Math.min(shaft.bottomFloor, car.floorPos));
        }

        for (const p of updatedPassengers) {
          p.floor = Math.round(car.floorPos);
          p.xCol = shaft.col + 0.5;
        }
      }
    }
  }

  private updateAgents(dt: number): void {
    const WALK_SPEED = this.tier === 1 ? 2.25 : 2.75 + (this.tier - 2) * 0.42;
    const needs = this.getNeeds();
    const needsPenalty =
      (needs.lodgingCap < needs.lodgingNeed ? 1 : 0) +
      (needs.rationCap < needs.rationNeed ? 1 : 0) +
      (needs.utilityCap < needs.utilityNeed ? 1 : 0);
    const { tariffIncomeMult } = this.getPolicyMultipliers();

    for (let i = this.agents.length - 1; i >= 0; i -= 1) {
      const a = this.agents[i];
      if (!a.walkSpeed) {
        a.walkSpeed = this.getSpeciesWalkSpeed(a.species, a.bioVariant, a.sizeScale ?? 1);
      }
      const agentSpeed = WALK_SPEED * a.walkSpeed;
      const animRate = 8.2 * Math.max(0.55, Math.min(1.65, a.walkSpeed));
      if (a.emergeTimer > 0) a.emergeTimer = Math.max(0, a.emergeTimer - dt);

      if (a.state === 'walking_to_elevator') {
        const dx = a.targetCol - a.xCol;
        if (Math.abs(dx) < 0.14) {
          a.xCol = a.targetCol;
          a.state = 'waiting_elevator';
          a.waitTime = 0;
        } else {
          a.facing = dx > 0 ? 1 : -1;
          a.xCol += Math.sign(dx) * agentSpeed * dt;
          a.walkPhase += dt * animRate;
        }
      } else if (a.state === 'waiting_elevator') {
        a.waitTime += dt;
        if (a.waitTime > 8) {
          a.happiness = Math.max(20, a.happiness - dt * 2.5);
        }
      } else if (a.state === 'walking_to_room') {
        const dx = a.targetCol - a.xCol;
        if (Math.abs(dx) < 0.16) {
          a.xCol = a.targetCol;
          const room = this.rooms.find((r) => r.id === a.targetRoomId);
          if (room) {
            if (!room.occupantIds.includes(a.id)) room.occupantIds.push(a.id);
            a.currentNeed = this.getNeedLabelForRoom(room.type);
            a.state = 'in_room';
            a.roomTimer = 4.6 + Math.random() * 4.5;
          } else {
            a.state = 'leaving_to_exit';
            a.targetCol = a.exitCol;
          }
        } else {
          a.facing = dx > 0 ? 1 : -1;
          a.xCol += Math.sign(dx) * agentSpeed * dt;
          a.walkPhase += dt * animRate;
        }
      } else if (a.state === 'in_room') {
        a.roomTimer -= dt;
        if (a.roomTimer <= 0) {
          const room = this.rooms.find((r) => r.id === a.targetRoomId);
          if (room) {
            room.occupantIds = room.occupantIds.filter((id) => id !== a.id);
            const def = getThemedRoomDef(room.type, this.tier);
            const speciesMult =
              a.species === 'synthesis_being' || a.species === 'ophanim' || a.species === 'titan_homunculus'
                ? 2.85
                : a.species === 'star_weird' || a.species === 'living_star' || a.species === 'demon_scribe'
                  ? 2.4
                  : a.species === 'atlantean' || a.species === 'aqueous' || a.species === 'geometric_archon'
                    ? 2.15
                    : a.species === 'noble' || a.species === 'tall_white'
                      ? 1.85
                      : a.species === 'reptilian' || a.species === 'crystalline'
                        ? 1.6
                        : a.species === 'grey' || a.species === 'mycelian'
                          ? 1.35
                          : 1.0;
            const levelMult = 1 + (room.level - 1) * 0.45;
            const powerMult = room.powered ? 1.0 : 0.4;
            let stockMult = 1.0;
            if (room.inventory && room.inventory.role !== 'producer') {
              if (room.inventory.stock > 0) {
                room.inventory.stock -= 1;
                stockMult = 1.3;
                a.happiness = Math.min(100, a.happiness + 5);
              } else {
                stockMult = 0.6;
                a.happiness = Math.max(25, a.happiness - 6);
              }
            }
            const dimRealm = this.isDimensionMarketRoom(room.type)
              ? DIMENSION_REALMS[room.dimensionIdx ?? 0]
              : null;
            const dimMult = dimRealm ? dimRealm.payoutMult : 1.0;
            const tipMult = a.happiness >= 85 ? 1.15 : a.happiness < 60 ? 0.85 : 1.0;
            const earn = Math.round(def.incomePerVisit * speciesMult * levelMult * powerMult * stockMult * tariffIncomeMult * tipMult * dimMult);
            if (earn > 0) {
              this.credits += earn;
              this.dailyRoomRevenue += earn;
              this.dailyIncome += earn;
              room.totalRevenue += earn;
              room.totalVisits += 1;
              this.totalVisits += 1;
              if (dimRealm) {
                room.dimensionIdx = ((room.dimensionIdx ?? 0) + 1 + Math.floor(Math.random() * 2)) % DIMENSION_REALMS.length;
                const nextRealm = DIMENSION_REALMS[room.dimensionIdx];
                this.addFloatingText(`+${earn.toLocaleString()} [${nextRealm.name}]`, room.col + room.width * 0.5, room.floor, nextRealm.secondaryHex);
              } else {
                this.addFloatingText(`+${earn.toLocaleString()}`, room.col + room.width * 0.5, room.floor, '#EAB656');
              }
              if (earn >= 400) soundEngine.playCash();
            }
            if ((room.type === 'ie_med_bay' || room.type === 'd3_mri_suite' || room.type === 'd3_biomed_foundry' || room.type === 'd3_titan_nursery' || room.type === 'd3_theme_park' || room.type === 'd3_paradox_theater' || room.type === 'd3_maid_pavilion') && room.powered) {
              a.happiness = Math.min(100, a.happiness + 20);
            } else if ((room.type === 'ie_photonic_sim' || room.type === 'd3_bci_eeg_lab' || room.type === 'd3_esoteric_archive' || room.type === 'd3_hyperverse_bazaar') && room.powered) {
              this.research += 2.6;
            }
            if (room.powered && needsPenalty === 0) {
              a.happiness = Math.min(100, a.happiness + 8);
            } else {
              a.happiness = Math.max(25, a.happiness - (room.powered ? 3 * needsPenalty : 9));
            }
          }

          a.visitsRemaining -= 1;
          if (a.visitsRemaining > 0) {
            const rankedNext = this.rankDestinationRoomsQ3(a.species, a.floor, a.happiness);
            if (rankedNext) {
              const nextDest = rankedNext.room;
              const nextEntryFloor = this.getRoomEntryFloor(nextDest);
              a.targetRoomId = nextDest.id;
              a.targetFloor = nextEntryFloor;
              a.currentNeed = this.getNeedLabelForRoom(nextDest.type);
              a.aiScore = rankedNext.score;
              a.aiGoalReason = rankedNext.reason;
              if (nextEntryFloor !== a.floor) {
                const shaft = this.chooseElevatorForTrip(a.floor, nextEntryFloor);
                if (shaft) {
                  a.elevatorId = shaft.id;
                  a.state = 'walking_to_elevator';
                  a.targetCol = shaft.col + 0.5 + (Math.random() - 0.5) * 0.35;
                  continue;
                }
              } else {
                a.state = 'walking_to_room';
                a.targetCol = nextDest.col + 1 + Math.random() * Math.max(0.5, nextDest.width - 2);
                continue;
              }
            }
          }

          a.targetRoomId = null;
          a.currentNeed = 'Exit';
          a.targetFloor = a.exitFloor;
          if (a.floor !== a.exitFloor) {
            const shaft = this.chooseElevatorForTrip(a.floor, a.exitFloor);
            if (shaft) {
              a.elevatorId = shaft.id;
              a.state = 'walking_to_elevator';
              a.targetCol = shaft.col + 0.5 + (Math.random() - 0.5) * 0.35;
              continue;
            }
          }
          a.state = 'leaving_to_exit';
          a.targetCol = a.exitCol;
        }
      } else if (a.state === 'leaving_to_elevator') {
        const shaft = this.chooseElevatorForTrip(a.floor, a.exitFloor);
        if (shaft) {
          a.targetFloor = a.exitFloor;
          a.elevatorId = shaft.id;
          a.targetCol = shaft.col + 0.5;
          a.state = 'walking_to_elevator';
        } else {
          a.state = 'despawn';
        }
      } else if (a.state === 'leaving_to_exit') {
        const dx = a.targetCol - a.xCol;
        if (Math.abs(dx) < 0.22) {
          a.state = 'despawn';
        } else {
          a.facing = dx > 0 ? 1 : -1;
          a.xCol += Math.sign(dx) * agentSpeed * dt;
          a.walkPhase += dt * animRate;
        }
      }

      if (a.state === 'despawn') {
        this.agents.splice(i, 1);
      }
    }
  }
}
