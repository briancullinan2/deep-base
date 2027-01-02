export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'VICTORY';

export type BaseTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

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
  | 'mycelian'
  // Tier 3–10 Exotic, Geometric, Aqueous & Cosmic Beings
  | 'ophanim'
  | 'aqueous'
  | 'foam_hominoid'
  | 'vampiric_antimatter'
  | 'star_weird'
  | 'geometric_archon'
  | 'chrono_spider'
  | 'demon_scribe'
  | 'living_river'
  | 'living_scroll'
  | 'living_star'
  | 'synthesis_being'
  | 'titan_homunculus';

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
  | 'alpine_lodge'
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
  | 'ie_chaos_reactor'
  | 'ie_ouroboros_core'
  // Tier 3–10: Tropical Laser-Sun Garden, Geometric Simulation Marketplace, Aqueous Gateway, Neuro-Med & Cosmic Power
  | 'd3_lobby'
  | 'd3_corridor'
  | 'd3_spaceport'
  | 'd3_solar_sail_port'
  | 'd3_portal_gate'
  | 'd3_star_rail'
  | 'd3_kardashev_dock'
  | 'd3_aqueous_habitat'
  | 'd3_ring_citadel'
  | 'd3_chrono_reef'
  | 'd3_aqueous_suite'
  | 'd3_sun_garden_cafe'
  | 'd3_foam_quarters'
  | 'd3_celestial_banquet'
  | 'd3_dim_market'
  | 'd3_fate_orrery'
  | 'd3_mirror_labyrinth'
  | 'd3_universe_exchange'
  | 'd3_stargate_bazaar'
  | 'd3_esoteric_archive'
  | 'd3_mri_suite'
  | 'd3_bci_eeg_lab'
  | 'd3_maid_pavilion'
  | 'd3_lobotomy_clinic'
  | 'd3_star_printer'
  | 'd3_runic_loom'
  | 'd3_ophanim_sanctum'
  | 'd3_theme_park'
  | 'd3_paradox_theater'
  | 'd3_singularity_core'
  | 'd3_foam_reactor'
  | 'd3_vampiric_antimatter'
  | 'd3_kythera_forge'
  | 'd3_dyson_kythera'
  | 'd3_biomed_foundry'
  | 'd3_hyperverse_bazaar'
  | 'd3_titan_nursery';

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
  | 'spore_drifter'
  // Tier 3–10 Sparkling Animated Universal Shapes & Cosmic Morphs
  | 'tesseract'
  | 'icosahedron'
  | 'mobius'
  | 'star_weird_morph'
  | 'ophanim_wheel'
  | 'singularity_orb'
  | 'helix_loom'
  | 'paradox_prism'
  | 'void_crown'
  | 'aurora_seraph'
  | 'hyper_glyph'
  | 'baby_baphomet';

export type SupplyKey =
  | 'food'
  | 'snacks'
  | 'parts'
  | 'serums'
  | 'crystals'
  | 'exotics'
  | 'coolant'
  | 'elixirs'
  | 'hyper_foam'
  | 'titans_tears';

export const SUPPLY_KEYS: SupplyKey[] = [
  'food',
  'snacks',
  'parts',
  'serums',
  'crystals',
  'exotics',
  'coolant',
  'elixirs',
  'hyper_foam',
  'titans_tears',
];

export interface SupplyProductDef {
  key: SupplyKey;
  label: string;
  tier2Label: string;
  tier3Label: string;
  basePrice: number;
  accentHex: string;
  producedByHint: string;
  neededByHint: string;
}

export const SUPPLY_CATALOG: Record<SupplyKey, SupplyProductDef> = {
  food: {
    key: 'food',
    label: 'Rations',
    tier2Label: 'Larvae & Crops',
    tier3Label: 'Sun-Algae',
    basePrice: 28,
    accentHex: '#4ADE80',
    producedByHint: 'Hydro-Farm, Worm Nursery, Hydro Dome, Sun Buffet',
    neededByHint: 'Mess Hall, Canteen, Archon Feast',
  },
  snacks: {
    key: 'snacks',
    label: 'Snacks',
    tier2Label: 'Orchid Nectar',
    tier3Label: 'Ambrosia',
    basePrice: 36,
    accentHex: '#34D399',
    producedByHint: 'Hydro-Farm, Orchid House, Sun Buffet',
    neededByHint: 'Break Room, Quarters, Aqua Villas, Theme Park',
  },
  parts: {
    key: 'parts',
    label: 'Alloy Parts',
    tier2Label: 'Orichalcum Parts',
    tier3Label: 'Quantum Spares',
    basePrice: 48,
    accentHex: '#67E8F9',
    producedByHint: 'Utilities, Geothermal, Foam Engine',
    neededByHint: 'Armory, Training, Hangar, Prism Rail',
  },
  serums: {
    key: 'serums',
    label: 'Bio-Serums',
    tier2Label: 'Telomere Serum',
    tier3Label: 'Neural Elixir',
    basePrice: 68,
    accentHex: '#F472B6',
    producedByHint: 'Bio Lab, Med-Bay, Venom Foundry, Star Printer, MRI',
    neededByHint: 'Neuralyzer, Cryo Vault, Lobotomy Bay, MAID Suite',
  },
  crystals: {
    key: 'crystals',
    label: 'Power Crystals',
    tier2Label: '5D Photon Shard',
    tier3Label: 'Singularity Gem',
    basePrice: 95,
    accentHex: '#60A5FA',
    producedByHint: 'Power Core, Photonic Sim, Singularity, Dyson-Kythera',
    neededByHint: 'Artifact Vault, Neuro Salon, Stargate, BCI/EEG Lab',
  },
  exotics: {
    key: 'exotics',
    label: 'Alien Relics',
    tier2Label: 'Treaty Artifacts',
    tier3Label: 'Pocket Realities',
    basePrice: 135,
    accentHex: '#C084FC',
    producedByHint: 'Alien Hall, Atlantean Gate, Dim Market, Logos Vault',
    neededByHint: 'Embassy, Banquet, Universe Exchange, Paradox Stage',
  },
  coolant: {
    key: 'coolant',
    label: 'Cryo Coolant',
    tier2Label: 'Abyssal Brine',
    tier3Label: 'Void Coolant',
    basePrice: 74,
    accentHex: '#2DD4BF',
    producedByHint: 'Utilities, Aqueous Basin, Foam & Antimatter Cores',
    neededByHint: 'Transit Hubs, Spaceports, Chaos Reactor, Foam Pods',
  },
  elixirs: {
    key: 'elixirs',
    label: 'Xeno-Elixirs',
    tier2Label: 'Limb-Regen Sap',
    tier3Label: 'Chrysalis Gel',
    basePrice: 112,
    accentHex: '#22D3EE',
    producedByHint: 'Cryo-Tank Bio-Suite, MRI Suite, Runic Loom',
    neededByHint: 'Titan Nursery, Lobotomy Bay, MAID Lotus Suite',
  },
  hyper_foam: {
    key: 'hyper_foam',
    label: 'Hyper-Foam',
    tier2Label: 'Quantum Spume',
    tier3Label: 'ADHD Hyper-Verse',
    basePrice: 245,
    accentHex: '#E879F9',
    producedByHint: 'Hyper-Verse Bazaar, Foam Reactor, Universe Exchange',
    neededByHint: 'Titan Nursery, Stargate Bazaar, Paradox Stage',
  },
  titans_tears: {
    key: 'titans_tears',
    label: 'Constant Ichor',
    tier2Label: 'Phase Amber',
    tier3Label: 'Titan Tears',
    basePrice: 310,
    accentHex: '#FACC15',
    producedByHint: 'Titan Nursery, Dyson-Kythera, Ophanim Sanctum',
    neededByHint: 'Hyper-Verse Bazaar, Fate Orrery, Eclipse Theater',
  },
};

export const MAX_TRAINS_PER_STATION = 4;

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
  | 'dominion'
  // Tier 3–10 reclassified categories
  | 'market'
  | 'aqueous'
  | 'neuro_med'
  | 'entertainment'
  | 'cosmic_power'
  | 'spaceport'
  | 'fates'
  | 'esoterism'
  | 'bioware'
  | 'paradox';

export type OpsTab = 'goals' | 'supply' | 'accounting' | 'bookings' | 'schedule' | 'roster' | 'lore' | 'wiki';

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
  themeStyle: string;
  skyFilter: string;
  skyOverlay: string;
  thumbnailPath: string;
  descentGoal: number;
  exchangeDivisor: number;
  accentHex: string;
}

function makeFloorLabels(prefix: string, maxFloor: number, topLabel: string): Record<number, string> {
  const out: Record<number, string> = { 0: topLabel };
  for (let i = 1; i <= maxFloor; i++) out[i] = `${prefix}${i}`;
  return out;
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
    floorLabels: { 0: 'Surface', 1: '01', 2: '02', 3: '03', 4: '04', 5: '05', 6: '06', 7: '07', 8: '08', 9: '09' },
    themeStyle: 'Retro-Classified MIB',
    skyFilter: 'none',
    skyOverlay: 'rgba(14,24,42,0.08)',
    thumbnailPath: '/assets/rooms/command.jpg',
    descentGoal: 1_000_000,
    exchangeDivisor: 10,
    accentHex: '#D4A24E',
  },
  2: {
    tier: 2,
    name: 'Inner Earth · Atlantean & Reptilian Abyss',
    subtitle: 'Hollow Crust Metropolis · 2X Tall Floors · 1:10 Exchange',
    currencyLabel: 'IE',
    gridCols: 44,
    maxFloor: 15,
    tileW: 108,
    floorH: 432,
    floorSlabH: 42,
    elevatorCostPerFloor: 1100,
    elevatorCarCost: 2200,
    floorLabels: makeFloorLabels('S', 15, 'Cavern'),
    themeStyle: 'Tail-Car vs. Armani Archon',
    skyFilter: 'none',
    skyOverlay: 'rgba(16,12,24,0.06)',
    thumbnailPath: '/src/assets/images/inner_earth_cavern_sky_1798771133758.jpg',
    descentGoal: 2_000_000,
    exchangeDivisor: 10,
    accentHex: '#EAB656',
  },
  3: {
    tier: 3,
    name: 'Helios Garden · Geometric Marketplace',
    subtitle: 'Laser-Sun Inner Earth · Ophanim, Aqueous & 10-Dimension Stargates',
    currencyLabel: 'LX',
    gridCols: 55,
    maxFloor: 19,
    tileW: 108,
    floorH: 380,
    floorSlabH: 38,
    elevatorCostPerFloor: 2400,
    elevatorCarCost: 4800,
    floorLabels: makeFloorLabels('G', 19, 'Laser Sun'),
    themeStyle: 'Tropical Geometric Market',
    skyFilter: 'none',
    skyOverlay: 'rgba(20,184,166,0.05)',
    thumbnailPath: '/src/assets/images/l3_tropical_laser_sun_sky_1798804025714.jpg',
    descentGoal: 5_000_000,
    exchangeDivisor: 10,
    accentHex: '#2DD4BF',
  },
  4: {
    tier: 4,
    name: 'Solaris Deep · Aqueous Cosmicism',
    subtitle: 'Pandorum Sentient Oceans · Tide-Locked Sanctuary & Pelagic Cities',
    currencyLabel: 'AQ',
    gridCols: 69,
    maxFloor: 24,
    tileW: 108,
    floorH: 380,
    floorSlabH: 38,
    elevatorCostPerFloor: 4200,
    elevatorCarCost: 8400,
    floorLabels: makeFloorLabels('A', 24, 'Solaris'),
    themeStyle: 'Aqueous Cosmicism',
    skyFilter: 'hue-rotate(18deg) saturate(1.35) brightness(0.84)',
    skyOverlay: 'rgba(6,78,99,0.34)',
    thumbnailPath: '/src/assets/images/l3_spaceport_aqueous_empty_1798804028113.jpg',
    descentGoal: 12_000_000,
    exchangeDivisor: 10,
    accentHex: '#38BDF8',
  },
  5: {
    tier: 5,
    name: 'Seraphim Vault · Kardashev & Fate Market',
    subtitle: 'Ophanim & Demons Trading Religious Fates · Galaxy Docks & Planck Tools',
    currencyLabel: 'SF',
    gridCols: 86,
    maxFloor: 30,
    tileW: 108,
    floorH: 380,
    floorSlabH: 38,
    elevatorCostPerFloor: 7200,
    elevatorCarCost: 14400,
    floorLabels: makeFloorLabels('K', 30, 'Singularity'),
    themeStyle: 'Ophanim & Demon Kardashev',
    skyFilter: 'hue-rotate(-38deg) saturate(1.45) contrast(1.12) brightness(0.76)',
    skyOverlay: 'rgba(120,28,28,0.28)',
    thumbnailPath: '/src/assets/images/l3_dimension_market_empty_1798804027326.jpg',
    descentGoal: 28_000_000,
    exchangeDivisor: 10,
    accentHex: '#F59E0B',
  },
  6: {
    tier: 6,
    name: 'Logos Nexus · Esoterisms & Missing Physics',
    subtitle: 'Intelligent Universes, Time-Hopping Spiders & Wormhole Biowares',
    currencyLabel: 'LG',
    gridCols: 108,
    maxFloor: 38,
    tileW: 108,
    floorH: 380,
    floorSlabH: 38,
    elevatorCostPerFloor: 11000,
    elevatorCarCost: 22000,
    floorLabels: makeFloorLabels('W', 38, 'Logos'),
    themeStyle: 'Esoteric Missing Physics',
    skyFilter: 'hue-rotate(110deg) saturate(1.4) contrast(1.1) brightness(0.8)',
    skyOverlay: 'rgba(88,28,135,0.28)',
    thumbnailPath: '/src/assets/images/ie_photonic_sim_empty_1798774305121.jpg',
    descentGoal: 60_000_000,
    exchangeDivisor: 10,
    accentHex: '#A78BFA',
  },
  7: {
    tier: 7,
    name: 'Loom of Life · Sentient Biosphere',
    subtitle: 'Planting Life Into Matter · Sentient Trees, Smart Walls & HD Reels',
    currencyLabel: 'LM',
    gridCols: 135,
    maxFloor: 48,
    tileW: 108,
    floorH: 380,
    floorSlabH: 38,
    elevatorCostPerFloor: 16000,
    elevatorCarCost: 32000,
    floorLabels: makeFloorLabels('L', 48, 'Canopy'),
    themeStyle: 'Living Loom & Smart Matter',
    skyFilter: 'hue-rotate(-14deg) saturate(1.55) brightness(0.95)',
    skyOverlay: 'rgba(16,185,129,0.22)',
    thumbnailPath: '/src/assets/images/ie_hydro_dome_empty_1798774306052.jpg',
    descentGoal: 120_000_000,
    exchangeDivisor: 10,
    accentHex: '#4ADE80',
  },
  8: {
    tier: 8,
    name: 'Paradox Gallery · Living Art Cosmology',
    subtitle: 'Baroque, Dalí, Moroccan & Pastel Existential Paradoxes · Rivers, Scrolls & Stars',
    currencyLabel: 'PX',
    gridCols: 169,
    maxFloor: 60,
    tileW: 108,
    floorH: 380,
    floorSlabH: 38,
    elevatorCostPerFloor: 22000,
    elevatorCarCost: 44000,
    floorLabels: makeFloorLabels('P', 60, 'Orrery'),
    themeStyle: 'Baroque / Dalí / Moroccan / Pastel',
    skyFilter: 'hue-rotate(142deg) saturate(1.25) brightness(1.02)',
    skyOverlay: 'rgba(244,114,182,0.18)',
    thumbnailPath: '/src/assets/images/l3_theme_park_med_empty_1798804027237.jpg',
    descentGoal: 240_000_000,
    exchangeDivisor: 10,
    accentHex: '#F472B6',
  },
  9: {
    tier: 9,
    name: 'Erebus Inversion · Dark Cosmic Mirror',
    subtitle: 'Inverted Reversal of Every Light Realm · Shadow Archons & Void Paradoxes',
    currencyLabel: 'DK',
    gridCols: 211,
    maxFloor: 75,
    tileW: 108,
    floorH: 380,
    floorSlabH: 38,
    elevatorCostPerFloor: 32000,
    elevatorCarCost: 64000,
    floorLabels: makeFloorLabels('D', 75, 'Eclipse'),
    themeStyle: 'Dark Cosmic Inversion',
    skyFilter: 'invert(0.88) hue-rotate(180deg) saturate(1.3) brightness(0.72)',
    skyOverlay: 'rgba(15,6,28,0.42)',
    thumbnailPath: '/src/assets/images/ie_dark_chaotic_power_empty_1798771135340.jpg',
    descentGoal: 500_000_000,
    exchangeDivisor: 10,
    accentHex: '#F43F5E',
  },
  10: {
    tier: 10,
    name: 'Synthesis Horizon · Twin-Arc Absolute',
    subtitle: 'Union of Dark & Good · Dual-Arc Beings & Infinite Harmonic Architecture',
    currencyLabel: 'SY',
    gridCols: 264,
    maxFloor: 94,
    tileW: 108,
    floorH: 380,
    floorSlabH: 38,
    elevatorCostPerFloor: 48000,
    elevatorCarCost: 96000,
    floorLabels: makeFloorLabels('Ω', 94, 'Horizon'),
    themeStyle: 'Dark + Light Synthesis',
    skyFilter: 'saturate(1.35) contrast(1.08) brightness(0.96)',
    skyOverlay: 'rgba(250,204,21,0.12)',
    thumbnailPath: '/src/assets/images/l3_tropical_laser_sun_sky_1798804025714.jpg',
    descentGoal: 0,
    exchangeDivisor: 10,
    accentHex: '#FDE047',
  },
};

export function getTierConfig(tier: BaseTier): TierLayoutConfig {
  return TIER_CONFIGS[tier] ?? TIER_CONFIGS[1];
}

export interface ElevatorTierStyle {
  tier: BaseTier;
  name: string;
  propulsionLabel: string;
  description: string;
  speedFloorsPerSec: number;
  accel: number;
  shaftDarkHex: string;
  shaftMidHex: string;
  railHex: string;
  beamHex: string;
  cabTopHex: string;
  cabMidHex: string;
  cabBorderHex: string;
  wikiTitle: string;
  wikiUrl: string;
}

export const ELEVATOR_TIER_STYLES: Record<BaseTier, ElevatorTierStyle> = {
  1: {
    tier: 1,
    name: 'Hydraulic Brass Lift',
    propulsionLabel: '2.8 fl/s · Cable Hoist',
    description: 'Riveted steel traction shaft with counterweight cables and warm brass passenger cages.',
    speedFloorsPerSec: 2.8,
    accel: 6.2,
    shaftDarkHex: '#1B1610',
    shaftMidHex: '#2C2214',
    railHex: '#EAB656',
    beamHex: '#D4A24E',
    cabTopHex: '#D49E44',
    cabMidHex: '#FDE08B',
    cabBorderHex: '#EAB656',
    wikiTitle: 'Traction elevator',
    wikiUrl: 'https://en.wikipedia.org/wiki/Elevator#Traction_elevators',
  },
  2: {
    tier: 2,
    name: 'Obsidian Mag-Rail Spine',
    propulsionLabel: '3.8 fl/s · Linear Induction',
    description: 'Armani-obsidian linear maglev track with energized amber-emerald inductive coils across 2X floors.',
    speedFloorsPerSec: 3.8,
    accel: 8.5,
    shaftDarkHex: '#11131A',
    shaftMidHex: '#1F1B26',
    railHex: '#F59E0B',
    beamHex: '#2DD4BF',
    cabTopHex: '#1E293B',
    cabMidHex: '#EAB656',
    cabBorderHex: '#FBBF24',
    wikiTitle: 'Linear motor',
    wikiUrl: 'https://en.wikipedia.org/wiki/Linear_motor',
  },
  3: {
    tier: 3,
    name: 'Photonic Prism Conduit',
    propulsionLabel: '5.0 fl/s · Laser Lattice',
    description: 'Translucent faceted glass column suspending diamond octahedral pods along synchronized laser beams.',
    speedFloorsPerSec: 5.0,
    accel: 12.0,
    shaftDarkHex: '#0B1D24',
    shaftMidHex: '#13313A',
    railHex: '#2DD4BF',
    beamHex: '#67E8F9',
    cabTopHex: '#0F766E',
    cabMidHex: '#A5F3FC',
    cabBorderHex: '#5EEAD4',
    wikiTitle: 'Optical tweezers',
    wikiUrl: 'https://en.wikipedia.org/wiki/Optical_tweezers',
  },
  4: {
    tier: 4,
    name: 'Solaris Bathysphere Tube',
    propulsionLabel: '6.2 fl/s · Magnetohydrodynamic',
    description: 'Pressurized pelagic water column lined with brass porthole rings propelling spherical deep-sea pods.',
    speedFloorsPerSec: 6.2,
    accel: 15.0,
    shaftDarkHex: '#061B2E',
    shaftMidHex: '#0B3554',
    railHex: '#38BDF8',
    beamHex: '#7DD3FC',
    cabTopHex: '#0369A1',
    cabMidHex: '#BAE6FD',
    cabBorderHex: '#38BDF8',
    wikiTitle: 'Magnetohydrodynamic drive',
    wikiUrl: 'https://en.wikipedia.org/wiki/Magnetohydrodynamic_drive',
  },
  5: {
    tier: 5,
    name: 'Seraphim Planck Chariot',
    propulsionLabel: '7.8 fl/s · Kardashev Thrust',
    description: 'Celestial gilded column ringed with miniature Kardashev halos launching winged Ophanim chariot cabs.',
    speedFloorsPerSec: 7.8,
    accel: 20.0,
    shaftDarkHex: '#210E12',
    shaftMidHex: '#3B181E',
    railHex: '#FBBF24',
    beamHex: '#FB7185',
    cabTopHex: '#B45309',
    cabMidHex: '#FDE68A',
    cabBorderHex: '#F59E0B',
    wikiTitle: 'Kardashev scale',
    wikiUrl: 'https://en.wikipedia.org/wiki/Kardashev_scale',
  },
  6: {
    tier: 6,
    name: 'Logos Photonic Beam (c)',
    propulsionLabel: '0.99c · Relativistic Logos',
    description: 'Coherent speed-of-light photonic wave-guide that contracts riders into luminous relativistic streaks.',
    speedFloorsPerSec: 10.5,
    accel: 32.0,
    shaftDarkHex: '#130D29',
    shaftMidHex: '#23174D',
    railHex: '#A78BFA',
    beamHex: '#E0F2FE',
    cabTopHex: '#6D28D9',
    cabMidHex: '#F0F9FF',
    cabBorderHex: '#C4B5FD',
    wikiTitle: 'Relativistic beaming',
    wikiUrl: 'https://en.wikipedia.org/wiki/Relativistic_beaming',
  },
  7: {
    tier: 7,
    name: 'Loom of Life Vine Conduit',
    propulsionLabel: '11.4 fl/s · Living Synapse',
    description: 'Symbiotic bioluminescent root-and-canopy shaft carrying living seed-pod capsules between floors.',
    speedFloorsPerSec: 11.4,
    accel: 34.0,
    shaftDarkHex: '#0A2116',
    shaftMidHex: '#133D29',
    railHex: '#4ADE80',
    beamHex: '#A3E635',
    cabTopHex: '#15803D',
    cabMidHex: '#DCFCE7',
    cabBorderHex: '#4ADE80',
    wikiTitle: 'Bioluminescence',
    wikiUrl: 'https://en.wikipedia.org/wiki/Bioluminescence',
  },
  8: {
    tier: 8,
    name: 'Baroque Orrery Paradox Lift',
    propulsionLabel: '12.6 fl/s · Clockwork Warp',
    description: 'Ornate Dalí-Baroque spiral shaft with counter-rotating brass celestial rings and pastel mosaic gondolas.',
    speedFloorsPerSec: 12.6,
    accel: 38.0,
    shaftDarkHex: '#25142B',
    shaftMidHex: '#3E2142',
    railHex: '#F472B6',
    beamHex: '#FCD34D',
    cabTopHex: '#BE185D',
    cabMidHex: '#FCE7F3',
    cabBorderHex: '#FBBF24',
    wikiTitle: 'Orrery',
    wikiUrl: 'https://en.wikipedia.org/wiki/Orrery',
  },
  9: {
    tier: 9,
    name: 'Erebus Antimatter Void Tube',
    propulsionLabel: '-0.99c · Dark Inversion',
    description: 'Inverted obsidian singularity well where upward-falling crimson antimatter filaments phase-shift shard cabs.',
    speedFloorsPerSec: 13.8,
    accel: 42.0,
    shaftDarkHex: '#09040C',
    shaftMidHex: '#1D0814',
    railHex: '#F43F5E',
    beamHex: '#FB7185',
    cabTopHex: '#111827',
    cabMidHex: '#9F1239',
    cabBorderHex: '#F43F5E',
    wikiTitle: 'Antimatter',
    wikiUrl: 'https://en.wikipedia.org/wiki/Antimatter',
  },
  10: {
    tier: 10,
    name: 'Twin-Arc Synthesis Hyper-Halo',
    propulsionLabel: '1.0c+ · Dual-Arc Singularity',
    description: 'Intertwined gold light and violet dark twin helices accelerating crystalline halo pods across 95 floors.',
    speedFloorsPerSec: 16.0,
    accel: 50.0,
    shaftDarkHex: '#12101D',
    shaftMidHex: '#231D38',
    railHex: '#FDE047',
    beamHex: '#C084FC',
    cabTopHex: '#7E22CE',
    cabMidHex: '#FEF9C3',
    cabBorderHex: '#FDE047',
    wikiTitle: 'Planck units',
    wikiUrl: 'https://en.wikipedia.org/wiki/Planck_units',
  },
};

export function getElevatorStyle(tier: BaseTier): ElevatorTierStyle {
  return ELEVATOR_TIER_STYLES[tier] ?? ELEVATOR_TIER_STYLES[1];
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
export const TIER2_DESCENT_GOAL_IE = 2_000_000;
export const TIER3_DESCENT_GOAL_LX = 5_000_000;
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

export const TIER3_ART = {
  tropicalLaserSunSky: '/src/assets/images/l3_tropical_laser_sun_sky_1798804025714.jpg',
  shipOphanim: '/src/assets/images/ship_ophanim_cruiser_1798804026795.jpg',
  shipAqueous: '/src/assets/images/ship_aqueous_leviathan_1798804028276.jpg',
  dimensionMarket: '/src/assets/images/l3_dimension_market_empty_1798804027326.jpg',
  spaceportAqueous: '/src/assets/images/l3_spaceport_aqueous_empty_1798804028113.jpg',
  themeParkMed: '/src/assets/images/l3_theme_park_med_empty_1798804027237.jpg',
};

export const SEED_ART = {
  seaSpiderAbyss: '/assets/aistudio/1000004969-0c5e337a899e5007_17b84efa.jpg',
  cosmicMandala: '/assets/aistudio/455-a2c6a88f787f3155_553fb3a8.jpg',
  submergedCitadel: '/assets/aistudio/I-8iGEnmJWV0VjbDs5GOz204U6hpPXqXx-a4ba2b36d1dfc04f_71460b19.jpg',
  alpineLodge: '/assets/aistudio/QVQUA9dT6QP16SgMGXj8bYyOySw5Qvwax-1b4be2dac6362411_b9113186.jpg',
  ouroborosCyber: '/assets/aistudio/B7JV6z836xuUo3YhDhbidERoaNEA7vSk1-d9a9816ad7c7dd7e_1cd988b5.jpg',
  mirrorLabyrinth: '/assets/aistudio/O3t2lVeH4icllyeov3FLdAzKJpXOjkM3J-e178c9f47840a178_e506612f.jpg',
  runicGrove: '/assets/aistudio/watermarked_img_28792913117314277-d690a36f2d7dca49_e0e72e04.png',
  solarSailShip: '/assets/aistudio/watermarked_img_86435561274792427-92375ed2d0a60a23_70a64326.png',
  clockworkForge: '/assets/aistudio/watermarked_img_15464799333759102-28536b2dd7189e7f_a53c5a14.jpg',
};

export const EXTRA_ART = {
  parkMallOfCosmos: '/src/assets/images/theme_park_mall_of_cosmos_1798879624436.jpg',
  parkAbyssalSolaris: '/src/assets/images/theme_park_abyssal_solaris_1798879625966.jpg',
  parkBaroqueSurreal: '/src/assets/images/theme_park_baroque_surreal_1798879626497.jpg',
  parkEclipseVoid: '/src/assets/images/theme_park_eclipse_void_1798879626568.jpg',
  hyperverseBazaar: '/src/assets/images/hyperverse_bazaar_empty_1798879627692.jpg',
  biomedCryoTankSuite: '/src/assets/images/biomed_cryo_tank_suite_1798879626263.jpg',
};

export interface ThemeParkStyle {
  imagePath: string;
  parkName: string;
  shortName: string;
  plateLabel: string;
  accentHex: string;
  trackHex: string;
  carHex: string;
  wheelHex: string;
  marqueeHex: string;
  rideMode: 'mall_coaster' | 'abyssal_dome' | 'baroque_carousel' | 'eclipse_drop' | 'pastel_mirage' | 'synthesis_sky';
}

export function getThemeParkStyle(tier: BaseTier, isTheater = false): ThemeParkStyle {
  if (isTheater && tier <= 7 && tier !== 4) {
    return {
      imagePath: tier === 5 || tier === 6 ? EXTRA_ART.parkBaroqueSurreal : EXTRA_ART.parkMallOfCosmos,
      parkName: tier === 6 ? 'Logos Paradox Amphitheater' : 'Dalí & Baroque Paradox Amphitheater',
      shortName: 'Paradox Stage',
      plateLabel: 'PARADOX STAGE',
      accentHex: '#FB923C',
      trackHex: '#F59E0B',
      carHex: '#38BDF8',
      wheelHex: '#FDE047',
      marqueeHex: '#F472B6',
      rideMode: 'baroque_carousel',
    };
  }
  switch (tier) {
    case 3:
      return {
        imagePath: EXTRA_ART.parkMallOfCosmos,
        parkName: 'Space Mall of the Cosmos',
        shortName: 'Space Mall',
        plateLabel: 'SPACE MALL PARK',
        accentHex: '#F472B6',
        trackHex: '#38BDF8',
        carHex: '#FDE047',
        wheelHex: '#F472B6',
        marqueeHex: '#22D3EE',
        rideMode: 'mall_coaster',
      };
    case 4:
      return {
        imagePath: EXTRA_ART.parkAbyssalSolaris,
        parkName: 'Solaris Abyssal Ocean Dome',
        shortName: 'Abyssal Park',
        plateLabel: 'SOLARIS DOME',
        accentHex: '#2DD4BF',
        trackHex: '#5EEAD4',
        carHex: '#F472B6',
        wheelHex: '#38BDF8',
        marqueeHex: '#A5F3FC',
        rideMode: 'abyssal_dome',
      };
    case 5:
      return {
        imagePath: EXTRA_ART.parkBaroqueSurreal,
        parkName: 'Kardashev Gilded Orrery Carnival',
        shortName: 'Orrery Park',
        plateLabel: 'GILDED CARNIVAL',
        accentHex: '#FBBF24',
        trackHex: '#FDE047',
        carHex: '#FB7185',
        wheelHex: '#F59E0B',
        marqueeHex: '#FEF08A',
        rideMode: 'baroque_carousel',
      };
    case 6:
      return {
        imagePath: EXTRA_ART.parkMallOfCosmos,
        parkName: 'Hyper-Vector Coaster Mall',
        shortName: 'Vector Mall',
        plateLabel: 'VECTOR MALL',
        accentHex: '#A78BFA',
        trackHex: '#818CF8',
        carHex: '#34D399',
        wheelHex: '#C084FC',
        marqueeHex: '#38BDF8',
        rideMode: 'mall_coaster',
      };
    case 7:
      return {
        imagePath: TIER3_ART.themeParkMed,
        parkName: 'Canopy Mirage Amusement Park',
        shortName: 'Canopy Park',
        plateLabel: 'CANOPY PARK',
        accentHex: '#4ADE80',
        trackHex: '#86EFAC',
        carHex: '#FBBF24',
        wheelHex: '#2DD4BF',
        marqueeHex: '#F472B6',
        rideMode: 'pastel_mirage',
      };
    case 8:
      return {
        imagePath: EXTRA_ART.parkBaroqueSurreal,
        parkName: 'Dalí & Moroccan Paradox Carnival',
        shortName: 'Paradox Park',
        plateLabel: 'PARADOX CARNIVAL',
        accentHex: '#F472B6',
        trackHex: '#FBBF24',
        carHex: '#2DD4BF',
        wheelHex: '#F472B6',
        marqueeHex: '#FDE047',
        rideMode: 'baroque_carousel',
      };
    case 9:
      return {
        imagePath: EXTRA_ART.parkEclipseVoid,
        parkName: 'Erebus Eclipse Void Coaster',
        shortName: 'Eclipse Park',
        plateLabel: 'ECLIPSE COASTER',
        accentHex: '#F43F5E',
        trackHex: '#FB7185',
        carHex: '#FDE047',
        wheelHex: '#E11D48',
        marqueeHex: '#C084FC',
        rideMode: 'eclipse_drop',
      };
    default:
      return {
        imagePath: EXTRA_ART.parkEclipseVoid,
        parkName: 'Twin-Arc Celestial Mall & Coaster',
        shortName: 'Twin-Arc Park',
        plateLabel: 'TWIN-ARC PARK',
        accentHex: '#FDE047',
        trackHex: '#38BDF8',
        carHex: '#FDE047',
        wheelHex: '#E879F9',
        marqueeHex: '#FFFFFF',
        rideMode: 'synthesis_sky',
      };
  }
}

export interface DimensionRealm {
  id: number;
  name: string;
  subtitle: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  geometry: 'tesseract' | 'rings' | 'hex' | 'spiral' | 'prism' | 'orb' | 'waves' | 'grid' | 'star' | 'lotus';
  payoutMult: number;
}

export const DIMENSION_REALMS: DimensionRealm[] = [
  { id: 0, name: 'Prismatica-IX', subtitle: 'Refracted Glass Lattice', primaryHex: '#0F172A', secondaryHex: '#22D3EE', accentHex: '#F472B6', geometry: 'prism', payoutMult: 1.0 },
  { id: 1, name: 'Ophanim Choir', subtitle: 'Concentric Brass Skies', primaryHex: '#1C140A', secondaryHex: '#FBBF24', accentHex: '#FEF08A', geometry: 'rings', payoutMult: 1.15 },
  { id: 2, name: 'Pelagic Solaris', subtitle: 'Bioluminescent Ocean Mind', primaryHex: '#042F2E', secondaryHex: '#2DD4BF', accentHex: '#38BDF8', geometry: 'waves', payoutMult: 1.1 },
  { id: 3, name: 'Tesseract Bazaar', subtitle: '4D Folding Hypercube', primaryHex: '#1E1B4B', secondaryHex: '#818CF8', accentHex: '#C084FC', geometry: 'tesseract', payoutMult: 1.25 },
  { id: 4, name: 'Emerald Chronos', subtitle: 'Reverse-Entropy Helix', primaryHex: '#052E16', secondaryHex: '#4ADE80', accentHex: '#A3E635', geometry: 'spiral', payoutMult: 1.2 },
  { id: 5, name: 'Crimson Paradox', subtitle: 'Acausal Mirror Horizon', primaryHex: '#3B0714', secondaryHex: '#F43F5E', accentHex: '#FB923C', geometry: 'star', payoutMult: 1.35 },
  { id: 6, name: 'Moroccan Astral', subtitle: 'Infinite Tile Symmetry', primaryHex: '#1E293B', secondaryHex: '#14B8A6', accentHex: '#F59E0B', geometry: 'hex', payoutMult: 1.18 },
  { id: 7, name: 'Pastel Dreamfold', subtitle: 'Soft Quantum Cotton', primaryHex: '#312E4F', secondaryHex: '#F9A8D4', accentHex: '#93C5FD', geometry: 'lotus', payoutMult: 1.22 },
  { id: 8, name: 'Singularity Core', subtitle: 'Event-Horizon Accretion', primaryHex: '#090710', secondaryHex: '#A855F7', accentHex: '#FDE047', geometry: 'orb', payoutMult: 1.4 },
  { id: 9, name: 'Planck Matrix', subtitle: 'Sub-Quantum Wireframe', primaryHex: '#0C1A24', secondaryHex: '#38BDF8', accentHex: '#34D399', geometry: 'grid', payoutMult: 1.3 },
];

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
  alpine_lodge: {
    type: 'alpine_lodge',
    tier: 1,
    name: 'Alpine Cover Sanctuary',
    shortName: 'Alpine Lodge',
    plateLabel: 'ALPINE LODGE',
    category: 'diplomacy',
    width: 6,
    cost: 2900,
    upkeepPerDay: 65,
    powerDraw: 10,
    incomePerVisit: 310,
    rpPerCycle: 1.4,
    lodgingCap: 10,
    rationCap: 12,
    utilityCap: 8,
    coverCap: 34,
    capacity: 12,
    unlockRp: 12,
    minFloor: 0,
    maxFloor: 2,
    preferredSpecies: ['operative', 'noble', 'tall_white'],
    description: 'Secluded pine-valley switchback chalet masking subterranean heat plumes while lodging VIP guests.',
    outputSummary: '+Cover +Lodging · Food Supply',
    accentHex: '#34D399',
    imagePath: SEED_ART.alpineLodge,
    placedPlatePath: SEED_ART.alpineLodge,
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
  ie_ouroboros_core: {
    type: 'ie_ouroboros_core',
    tier: 2,
    name: 'Ouroboros Cyber-Core',
    shortName: 'Ouroboros',
    plateLabel: 'OUROBOROS',
    category: 'power',
    width: 12,
    height: 2,
    cost: 19500,
    upkeepPerDay: 420,
    powerDraw: -1450,
    incomePerVisit: 1280,
    rpPerCycle: 14.5,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 46,
    coverCap: 22,
    capacity: 10,
    unlockRp: 38,
    minFloor: 3,
    maxFloor: 14,
    preferredSpecies: ['reptilian', 'crystalline', 'tall_white'],
    description: 'Two-story holographic serpent matrix looping recursive fusion fields with a built-in cyber-bio printer.',
    outputSummary: '+1,450 MW · Bio-Print + Exotics',
    accentHex: '#FB923C',
    imagePath: SEED_ART.ouroborosCyber,
    placedPlatePath: SEED_ART.ouroborosCyber,
  },

  // ================= TIER 3–10: HELIOS GARDEN, GEOMETRIC MARKETPLACE, AQUEOUS & COSMIC POWER =================
  d3_lobby: {
    type: 'd3_lobby',
    tier: 3,
    name: 'Helios Garden Gatehouse',
    shortName: 'Helios Gate',
    plateLabel: 'HELIOS GATE',
    category: 'spaceport',
    width: 12,
    height: 1,
    cost: 0,
    upkeepPerDay: 0,
    powerDraw: 14,
    incomePerVisit: 0,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 36,
    coverCap: 40,
    capacity: 20,
    unlockRp: 0,
    minFloor: 0,
    maxFloor: 0,
    preferredSpecies: ['ophanim', 'aqueous', 'geometric_archon', 'star_weird'],
    description: 'Open-air tropical colonnade under the overhead laser sun connecting Space Ports to multi-floor mezzanine lifts.',
    outputSummary: 'Gatehouse · Laser Sun',
    accentHex: '#2DD4BF',
    imagePath: TIER3_ART.tropicalLaserSunSky,
    placedPlatePath: TIER3_ART.spaceportAqueous,
  },
  d3_corridor: {
    type: 'd3_corridor',
    tier: 3,
    name: 'Prismatic Sky-Bridge',
    shortName: 'Sky-Bridge',
    plateLabel: '',
    category: 'spaceport',
    width: 4,
    height: 1,
    cost: 900,
    upkeepPerDay: 45,
    powerDraw: 3,
    incomePerVisit: 0,
    rpPerCycle: 0,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 0,
    coverCap: 0,
    capacity: 0,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 24,
    preferredSpecies: [],
    description: 'Translucent crystalline transit gallery spanning 2-to-4 floor thick cosmic chambers.',
    outputSummary: '4w Link Bridge',
    accentHex: '#2DD4BF',
  },
  d3_spaceport: {
    type: 'd3_spaceport',
    tier: 3,
    name: 'Aqueous & Ophanim Spaceport',
    shortName: 'Spaceport',
    plateLabel: 'SPACEPORT',
    category: 'spaceport',
    width: 16,
    height: 2,
    cost: 28000,
    upkeepPerDay: 920,
    powerDraw: 48,
    incomePerVisit: 3800,
    rpPerCycle: 14,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 24,
    coverCap: 60,
    capacity: 22,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 22,
    preferredSpecies: ['ophanim', 'aqueous', 'star_weird', 'geometric_archon'],
    description: 'Sunlit canal spaceport welcoming flying Ophanim ring-cruisers and bioluminescent Aqueous manta vessels.',
    outputSummary: 'Ship Waves · +++++LX',
    accentHex: '#38BDF8',
    imagePath: TIER3_ART.spaceportAqueous,
    placedPlatePath: TIER3_ART.spaceportAqueous,
  },
  d3_portal_gate: {
    type: 'd3_portal_gate',
    tier: 3,
    name: '10-Dimension Stargate Arch',
    shortName: 'Stargate',
    plateLabel: 'STARGATE',
    category: 'market',
    width: 14,
    height: 3,
    cost: 38000,
    upkeepPerDay: 1150,
    powerDraw: 64,
    incomePerVisit: 5400,
    rpPerCycle: 22,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 20,
    coverCap: 55,
    capacity: 20,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 21,
    preferredSpecies: ['star_weird', 'ophanim', 'chrono_spider', 'geometric_archon'],
    description: 'Active marketplace stargate cycling through 10 animated alien dimensions as beings pay tolls to cross.',
    outputSummary: '3-Floor · 10 Dimensions · Tolls',
    accentHex: '#C084FC',
    imagePath: TIER3_ART.dimensionMarket,
    placedPlatePath: TIER3_ART.dimensionMarket,
  },
  d3_star_rail: {
    type: 'd3_star_rail',
    tier: 3,
    name: 'Garden Prism Rail Hub',
    shortName: 'Prism Rail',
    plateLabel: 'PRISM RAIL',
    category: 'spaceport',
    width: 16,
    height: 2,
    cost: 24000,
    upkeepPerDay: 780,
    powerDraw: 42,
    incomePerVisit: 2950,
    rpPerCycle: 6,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 20,
    coverCap: 24,
    capacity: 20,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 22,
    preferredSpecies: ['aqueous', 'foam_hominoid', 'atlantean', 'tall_white'],
    description: 'Elevated monorail through the sunlit subterranean garden ferrying high-value dimension shoppers.',
    outputSummary: '2-Floor · Shopper Waves',
    accentHex: '#22D3EE',
    imagePath: TIER1_EMPTY_ART.transitEmpty,
    placedPlatePath: TIER1_EMPTY_ART.transitEmpty,
  },
  d3_kardashev_dock: {
    type: 'd3_kardashev_dock',
    tier: 3,
    name: 'Galaxy-Class Docking Bay',
    shortName: 'Galaxy Dock',
    plateLabel: 'GALAXY DOCK',
    category: 'spaceport',
    width: 20,
    height: 4,
    cost: 125000,
    upkeepPerDay: 3100,
    powerDraw: 140,
    incomePerVisit: 14500,
    rpPerCycle: 48,
    lodgingCap: 12,
    rationCap: 0,
    utilityCap: 60,
    coverCap: 120,
    capacity: 30,
    unlockRp: 80,
    minFloor: 2,
    maxFloor: 20,
    preferredSpecies: ['ophanim', 'demon_scribe', 'synthesis_being', 'star_weird'],
    description: 'Four-story hyper-dock compressed from solar-system and galaxy-scale architecture with Kardashev I–V slips.',
    outputSummary: '4-Floor · Massive Ship Revenue',
    accentHex: '#FBBF24',
    imagePath: TIER3_ART.spaceportAqueous,
    placedPlatePath: TIER3_ART.spaceportAqueous,
  },
  d3_aqueous_habitat: {
    type: 'd3_aqueous_habitat',
    tier: 3,
    name: 'Aqueous Gateway Basin',
    shortName: 'Aqueous Gate',
    plateLabel: 'AQUEOUS GATE',
    category: 'aqueous',
    width: 14,
    height: 2,
    cost: 22000,
    upkeepPerDay: 640,
    powerDraw: 36,
    incomePerVisit: 3100,
    rpPerCycle: 10,
    lodgingCap: 18,
    rationCap: 24,
    utilityCap: 34,
    coverCap: 20,
    capacity: 18,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 22,
    preferredSpecies: ['aqueous', 'atlantean', 'living_river'],
    description: 'Turquoise pressurized ocean dome hosting aquatic civilizations, tidal suites, and pelagic diplomatic pools.',
    outputSummary: '2-Floor · +18 Aqua Beds · ++LX',
    accentHex: '#06B6D4',
    imagePath: TIER2_ART.atlanteanAtrium,
    placedPlatePath: TIER2_ART.atlanteanAtrium,
  },
  d3_aqueous_suite: {
    type: 'd3_aqueous_suite',
    tier: 3,
    name: 'Pelagic Glass Villas',
    shortName: 'Aqua Villas',
    plateLabel: 'AQUA VILLAS',
    category: 'aqueous',
    width: 12,
    height: 2,
    cost: 19500,
    upkeepPerDay: 520,
    powerDraw: 28,
    incomePerVisit: 3600,
    rpPerCycle: 4,
    lodgingCap: 36,
    rationCap: 0,
    utilityCap: 16,
    coverCap: 18,
    capacity: 16,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 22,
    preferredSpecies: ['aqueous', 'living_river', 'noble', 'atlantean'],
    description: 'High-reward underwater hospitality villas with bioluminescent reefs and pressure-tuned bedding.',
    outputSummary: '+36 Beds · High Hospitality',
    accentHex: '#38BDF8',
    imagePath: TIER3_ART.spaceportAqueous,
    placedPlatePath: TIER3_ART.spaceportAqueous,
  },
  d3_sun_garden_cafe: {
    type: 'd3_sun_garden_cafe',
    tier: 3,
    name: 'Solar-Sun Orchid Buffet',
    shortName: 'Sun Buffet',
    plateLabel: 'SUN BUFFET',
    category: 'aqueous',
    width: 12,
    height: 1,
    cost: 14500,
    upkeepPerDay: 410,
    powerDraw: 22,
    incomePerVisit: 2450,
    rpPerCycle: 3.5,
    lodgingCap: 0,
    rationCap: 54,
    utilityCap: 12,
    coverCap: 14,
    capacity: 18,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 24,
    preferredSpecies: ['aqueous', 'ophanim', 'foam_hominoid', 'star_weird'],
    description: 'Lush sunlit botanical terrace serving exotic nectar, ambrosia snacks, and luminous algae buffets.',
    outputSummary: '+54 Rations · Luxury Hospitality',
    accentHex: '#4ADE80',
    imagePath: TIER2_ART.hydroDome,
    placedPlatePath: TIER2_ART.hydroDome,
  },
  d3_foam_quarters: {
    type: 'd3_foam_quarters',
    tier: 3,
    name: 'Quantum Foam Living Pods',
    shortName: 'Foam Pods',
    plateLabel: 'FOAM PODS',
    category: 'aqueous',
    width: 10,
    height: 1,
    cost: 12800,
    upkeepPerDay: 340,
    powerDraw: 18,
    incomePerVisit: 2200,
    rpPerCycle: 2.0,
    lodgingCap: 42,
    rationCap: 0,
    utilityCap: 10,
    coverCap: 10,
    capacity: 16,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 24,
    preferredSpecies: ['foam_hominoid', 'grey', 'worker', 'chrono_spider'],
    description: 'Multi-scale living quarters stretching from 0.75x compact nooks to 3x vaulted ceilings for varied beings.',
    outputSummary: '+42 Beds · Scaled Sizes',
    accentHex: '#67E8F9',
    imagePath: '/assets/rooms/quarters.jpg',
    placedPlatePath: '/assets/rooms/quarters.jpg',
  },
  d3_celestial_banquet: {
    type: 'd3_celestial_banquet',
    tier: 3,
    name: 'Ophanim & Archon Grand Hall',
    shortName: 'Archon Feast',
    plateLabel: 'ARCHON FEAST',
    category: 'aqueous',
    width: 16,
    height: 2,
    cost: 34000,
    upkeepPerDay: 890,
    powerDraw: 44,
    incomePerVisit: 5800,
    rpPerCycle: 11,
    lodgingCap: 10,
    rationCap: 48,
    utilityCap: 0,
    coverCap: 42,
    capacity: 22,
    unlockRp: 14,
    minFloor: 1,
    maxFloor: 22,
    preferredSpecies: ['ophanim', 'geometric_archon', 'noble', 'synthesis_being'],
    description: 'Baroque-gold celestial banquet hall where colossal star-guests and ring-seraphs dine for extraordinary fees.',
    outputSummary: '2-Floor · +++++Hospitality LX',
    accentHex: '#FBBF24',
    imagePath: TIER2_ART.banquetHall,
    placedPlatePath: TIER2_ART.banquetHall,
  },
  d3_dim_market: {
    type: 'd3_dim_market',
    tier: 3,
    name: 'Geometric Dimension Market',
    shortName: 'Dim Market',
    plateLabel: 'DIM MARKET',
    category: 'market',
    width: 16,
    height: 2,
    cost: 32000,
    upkeepPerDay: 980,
    powerDraw: 52,
    incomePerVisit: 6200,
    rpPerCycle: 20,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 14,
    coverCap: 48,
    capacity: 22,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 22,
    preferredSpecies: ['geometric_archon', 'star_weird', 'ophanim', 'vampiric_antimatter'],
    description: 'Floating bazaar vending pocket dimensions and custom physics laws—switches animated backdrops across 10 realities.',
    outputSummary: '10 Realms · Sales +++++LX',
    accentHex: '#A855F7',
    imagePath: TIER3_ART.dimensionMarket,
    placedPlatePath: TIER3_ART.dimensionMarket,
  },
  d3_universe_exchange: {
    type: 'd3_universe_exchange',
    tier: 3,
    name: 'Whole-Universe Auction House',
    shortName: 'Uni Exchange',
    plateLabel: 'UNI EXCHANGE',
    category: 'market',
    width: 18,
    height: 3,
    cost: 68000,
    upkeepPerDay: 1850,
    powerDraw: 88,
    incomePerVisit: 11800,
    rpPerCycle: 36,
    lodgingCap: 6,
    rationCap: 0,
    utilityCap: 20,
    coverCap: 70,
    capacity: 24,
    unlockRp: 24,
    minFloor: 1,
    maxFloor: 21,
    preferredSpecies: ['ophanim', 'demon_scribe', 'star_weird', 'living_star'],
    description: 'Three-story cosmic trading floor auctioning bottled universes, religious fates, and custom cosmological constants.',
    outputSummary: '3-Floor · 10 Realms · ++++++LX',
    accentHex: '#F472B6',
    imagePath: TIER3_ART.dimensionMarket,
    placedPlatePath: TIER3_ART.dimensionMarket,
  },
  d3_stargate_bazaar: {
    type: 'd3_stargate_bazaar',
    tier: 3,
    name: 'Wormhole & Portal Emporium',
    shortName: 'Portal Shop',
    plateLabel: 'PORTAL SHOP',
    category: 'market',
    width: 12,
    height: 2,
    cost: 29000,
    upkeepPerDay: 820,
    powerDraw: 46,
    incomePerVisit: 5100,
    rpPerCycle: 16,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 16,
    coverCap: 34,
    capacity: 18,
    unlockRp: 10,
    minFloor: 1,
    maxFloor: 22,
    preferredSpecies: ['chrono_spider', 'geometric_archon', 'aqueous', 'living_scroll'],
    description: 'Retail gallery selling calibrated wormholes, backyard stargates, and folded-time expressways.',
    outputSummary: '2-Floor · Portal Sales · ++RP',
    accentHex: '#818CF8',
    imagePath: TIER2_ART.photonicSim,
    placedPlatePath: TIER2_ART.photonicSim,
  },
  d3_esoteric_archive: {
    type: 'd3_esoteric_archive',
    tier: 3,
    name: 'Logos & Missing Physics Vault',
    shortName: 'Logos Vault',
    plateLabel: 'LOGOS VAULT',
    category: 'market',
    width: 14,
    height: 2,
    cost: 44000,
    upkeepPerDay: 1120,
    powerDraw: 58,
    incomePerVisit: 6900,
    rpPerCycle: 32,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 22,
    coverCap: 50,
    capacity: 16,
    unlockRp: 32,
    minFloor: 2,
    maxFloor: 22,
    preferredSpecies: ['living_scroll', 'demon_scribe', 'ophanim', 'tall_white'],
    description: 'Scroll-cathedral preserving missing physical laws, esoteric grammars, and living mathematical manuscripts.',
    outputSummary: '2-Floor · +++++RP · Logos LX',
    accentHex: '#F59E0B',
    imagePath: TIER2_ART.armaniLab,
    placedPlatePath: TIER2_ART.armaniLab,
  },
  d3_mri_suite: {
    type: 'd3_mri_suite',
    tier: 3,
    name: 'Hyper-Tesla MRI Sanctuary',
    shortName: 'MRI Suite',
    plateLabel: 'MRI SUITE',
    category: 'neuro_med',
    width: 12,
    height: 1,
    cost: 21500,
    upkeepPerDay: 620,
    powerDraw: 40,
    incomePerVisit: 4100,
    rpPerCycle: 14,
    lodgingCap: 6,
    rationCap: 0,
    utilityCap: 24,
    coverCap: 28,
    capacity: 14,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 24,
    preferredSpecies: ['aqueous', 'foam_hominoid', 'tall_white', 'operative'],
    description: 'Superconducting toroidal MRI rings mapping quantum soul-spin and multidimensional tissue anomalies.',
    outputSummary: 'Hospitality + Med · ++RP',
    accentHex: '#34D399',
    imagePath: TIER2_ART.medBay,
    placedPlatePath: TIER2_ART.medBay,
  },
  d3_bci_eeg_lab: {
    type: 'd3_bci_eeg_lab',
    tier: 3,
    name: 'BCI & EEG Synaptic Studio',
    shortName: 'BCI / EEG',
    plateLabel: 'BCI & EEG LAB',
    category: 'neuro_med',
    width: 12,
    height: 2,
    cost: 26500,
    upkeepPerDay: 740,
    powerDraw: 44,
    incomePerVisit: 4800,
    rpPerCycle: 20,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 18,
    coverCap: 40,
    capacity: 14,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 22,
    preferredSpecies: ['geometric_archon', 'star_weird', 'tall_white', 'scientist'],
    description: 'Brain-Computer Interface & high-density EEG helmets translating alien geometry directly into neural waveforms.',
    outputSummary: '2-Floor · BCI Print · +++RP',
    accentHex: '#22D3EE',
    imagePath: TIER2_ART.photonicSim,
    placedPlatePath: TIER2_ART.photonicSim,
  },
  d3_maid_pavilion: {
    type: 'd3_maid_pavilion',
    tier: 3,
    name: 'MAID Serenity Pavilion',
    shortName: 'MAID Suite',
    plateLabel: 'MAID PAVILION',
    category: 'neuro_med',
    width: 10,
    height: 1,
    cost: 19000,
    upkeepPerDay: 520,
    powerDraw: 26,
    incomePerVisit: 4400,
    rpPerCycle: 9,
    lodgingCap: 12,
    rationCap: 0,
    utilityCap: 28,
    coverCap: 34,
    capacity: 10,
    unlockRp: 12,
    minFloor: 1,
    maxFloor: 24,
    preferredSpecies: ['vampiric_antimatter', 'foam_hominoid', 'noble', 'living_star'],
    description: 'Dignified quiet-light sanctuary offering voluntary consciousness transition, palliative calm & soul archiving.',
    outputSummary: 'Serenity · High Hospitality',
    accentHex: '#E2E8F0',
    imagePath: TIER3_ART.themeParkMed,
    placedPlatePath: TIER3_ART.themeParkMed,
  },
  d3_lobotomy_clinic: {
    type: 'd3_lobotomy_clinic',
    tier: 3,
    name: 'Retro-Neural Lobotomy Annex',
    shortName: 'Lobotomy Bay',
    plateLabel: 'LOBOTOMY BAY',
    category: 'neuro_med',
    width: 10,
    height: 1,
    cost: 22500,
    upkeepPerDay: 680,
    powerDraw: 32,
    incomePerVisit: 4650,
    rpPerCycle: 16,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 14,
    coverCap: 68,
    capacity: 10,
    unlockRp: 18,
    minFloor: 1,
    maxFloor: 24,
    preferredSpecies: ['vampiric_antimatter', 'demon_scribe', 'operative', 'grey'],
    description: 'Laser-precision prefrontal pruning suite erasing forbidden paradox memories before surface re-entry.',
    outputSummary: '+68 Cover · +++++LX',
    accentHex: '#F43F5E',
    imagePath: TIER1_EMPTY_ART.memoryEmpty,
    placedPlatePath: TIER1_EMPTY_ART.memoryEmpty,
  },
  d3_star_printer: {
    type: 'd3_star_printer',
    tier: 3,
    name: 'Star-Weird Bio-Printer Array',
    shortName: 'Star Printer',
    plateLabel: 'STAR PRINTER',
    category: 'neuro_med',
    width: 14,
    height: 2,
    cost: 36000,
    upkeepPerDay: 960,
    powerDraw: 56,
    incomePerVisit: 5500,
    rpPerCycle: 28,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 18,
    coverCap: 24,
    capacity: 16,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 22,
    preferredSpecies: ['star_weird', 'ophanim', 'chrono_spider', 'aqueous', 'living_star'],
    description: 'Multi-chamber cosmic bio-printer synthesizing Star Weirds, Ophanim wheels, Tesseracts, and any Tier 1–10 species.',
    outputSummary: '2-Floor · Prints ALL Beings',
    accentHex: '#38BDF8',
    imagePath: TIER2_ART.medBay,
    placedPlatePath: TIER2_ART.medBay,
  },
  d3_ophanim_sanctum: {
    type: 'd3_ophanim_sanctum',
    tier: 3,
    name: 'Ophanim Geometry Forge',
    shortName: 'Ophanim Forge',
    plateLabel: 'OPHANIM FORGE',
    category: 'neuro_med',
    width: 14,
    height: 3,
    cost: 52000,
    upkeepPerDay: 1280,
    powerDraw: 70,
    incomePerVisit: 7600,
    rpPerCycle: 38,
    lodgingCap: 8,
    rationCap: 0,
    utilityCap: 24,
    coverCap: 46,
    capacity: 18,
    unlockRp: 36,
    minFloor: 2,
    maxFloor: 21,
    preferredSpecies: ['ophanim', 'geometric_archon', 'synthesis_being', 'demon_scribe'],
    description: 'Three-story sacred-geometry foundry printing winged eye-rings, animated paradox prisms & living stars.',
    outputSummary: '3-Floor · Prints Cosmic Morphs',
    accentHex: '#FBBF24',
    imagePath: TIER3_ART.dimensionMarket,
    placedPlatePath: TIER3_ART.dimensionMarket,
  },
  d3_theme_park: {
    type: 'd3_theme_park',
    tier: 3,
    name: 'Alien Mirage Theme Park',
    shortName: 'Theme Park',
    plateLabel: 'THEME PARK',
    category: 'entertainment',
    width: 18,
    height: 3,
    cost: 48000,
    upkeepPerDay: 1250,
    powerDraw: 64,
    incomePerVisit: 8400,
    rpPerCycle: 18,
    lodgingCap: 12,
    rationCap: 32,
    utilityCap: 20,
    coverCap: 30,
    capacity: 28,
    unlockRp: 0,
    minFloor: 1,
    maxFloor: 21,
    preferredSpecies: ['star_weird', 'aqueous', 'ophanim', 'living_river', 'foam_hominoid'],
    description: 'Pastel-coral baroque alien amusement park with anti-gravity carousels, nebula Ferris rings & joy surges.',
    outputSummary: '3-Floor · +++Happiness · +++++LX',
    accentHex: '#F472B6',
    imagePath: EXTRA_ART.parkMallOfCosmos,
    placedPlatePath: EXTRA_ART.parkMallOfCosmos,
  },
  d3_paradox_theater: {
    type: 'd3_paradox_theater',
    tier: 3,
    name: 'Dalí & Baroque Paradox Amphitheater',
    shortName: 'Paradox Stage',
    plateLabel: 'PARADOX STAGE',
    category: 'entertainment',
    width: 16,
    height: 2,
    cost: 39000,
    upkeepPerDay: 1020,
    powerDraw: 48,
    incomePerVisit: 7200,
    rpPerCycle: 24,
    lodgingCap: 0,
    rationCap: 16,
    utilityCap: 14,
    coverCap: 42,
    capacity: 24,
    unlockRp: 16,
    minFloor: 1,
    maxFloor: 22,
    preferredSpecies: ['living_scroll', 'living_star', 'ophanim', 'synthesis_being'],
    description: 'Surreal rotating orrery stage performing impossible plays for visiting gods, fungi, rivers, and shoppers.',
    outputSummary: '2-Floor · ++++Entertainment LX',
    accentHex: '#FB923C',
    imagePath: EXTRA_ART.parkBaroqueSurreal,
    placedPlatePath: EXTRA_ART.parkBaroqueSurreal,
  },
  d3_singularity_core: {
    type: 'd3_singularity_core',
    tier: 3,
    name: 'Penrose Singularity Tap',
    shortName: 'Singularity',
    plateLabel: 'SINGULARITY',
    category: 'cosmic_power',
    width: 14,
    height: 2,
    cost: 34000,
    upkeepPerDay: 420,
    powerDraw: -1600,
    incomePerVisit: 3600,
    rpPerCycle: 18,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 54,
    coverCap: 24,
    capacity: 10,
    unlockRp: 0,
    minFloor: 2,
    maxFloor: 22,
    preferredSpecies: ['ophanim', 'geometric_archon', 'scientist'],
    description: 'Rotating Kerr black-hole dynamo harvesting frame-dragging energy via the Penrose process.',
    outputSummary: '+1,600 MW · Export LX',
    accentHex: '#818CF8',
    imagePath: TIER2_ART.darkChaoticPower,
    placedPlatePath: TIER2_ART.darkChaoticPower,
  },
  d3_foam_reactor: {
    type: 'd3_foam_reactor',
    tier: 3,
    name: 'Foam-Hominoid Lattice Engine',
    shortName: 'Foam Engine',
    plateLabel: 'FOAM ENGINE',
    category: 'cosmic_power',
    width: 14,
    height: 2,
    cost: 49000,
    upkeepPerDay: 640,
    powerDraw: -3200,
    incomePerVisit: 5400,
    rpPerCycle: 28,
    lodgingCap: 8,
    rationCap: 0,
    utilityCap: 68,
    coverCap: 30,
    capacity: 12,
    unlockRp: 14,
    minFloor: 3,
    maxFloor: 22,
    preferredSpecies: ['foam_hominoid', 'star_weird', 'aqueous'],
    description: 'Quantum-foam bubbles embedded inside symbiotic hominoid husks discharging 3,200 MW of living vacuum power.',
    outputSummary: '+3,200 MW · ++++RP',
    accentHex: '#2DD4BF',
    imagePath: TIER2_ART.photonicSim,
    placedPlatePath: TIER2_ART.photonicSim,
  },
  d3_vampiric_antimatter: {
    type: 'd3_vampiric_antimatter',
    tier: 3,
    name: 'Vampiric Antimatter Siphon',
    shortName: 'Antimatter',
    plateLabel: 'ANTIMATTER',
    category: 'cosmic_power',
    width: 16,
    height: 3,
    cost: 76000,
    upkeepPerDay: 1120,
    powerDraw: -6400,
    incomePerVisit: 8900,
    rpPerCycle: 42,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 90,
    coverCap: 40,
    capacity: 12,
    unlockRp: 28,
    minFloor: 4,
    maxFloor: 21,
    preferredSpecies: ['vampiric_antimatter', 'demon_scribe', 'chrono_spider'],
    description: 'Crimson magnetic bottle siphoning entropy from nearby void pockets to yield 6,400 MW of annihilatory flux.',
    outputSummary: '+6,400 MW · Vampiric Flux',
    accentHex: '#F43F5E',
    imagePath: TIER2_ART.darkChaoticPower,
    placedPlatePath: TIER2_ART.darkChaoticPower,
  },
  d3_dyson_kythera: {
    type: 'd3_dyson_kythera',
    tier: 3,
    name: 'Dyson-Kythera Orrery Generator',
    shortName: 'Dyson-Kythera',
    plateLabel: 'DYSON-KYTHERA',
    category: 'cosmic_power',
    width: 20,
    height: 4,
    cost: 145000,
    upkeepPerDay: 1850,
    powerDraw: -15000,
    incomePerVisit: 16500,
    rpPerCycle: 68,
    lodgingCap: 10,
    rationCap: 0,
    utilityCap: 160,
    coverCap: 80,
    capacity: 18,
    unlockRp: 48,
    minFloor: 5,
    maxFloor: 20,
    preferredSpecies: ['ophanim', 'living_star', 'synthesis_being', 'geometric_archon'],
    description: 'Four-story Antikythera-inspired brass Dyson clockwork enclosing a miniature star for 15,000 MW + supreme RP.',
    outputSummary: '+15,000 MW · 4-Floor Legend',
    accentHex: '#FDE047',
    imagePath: TIER2_ART.darkChaoticPower,
    placedPlatePath: TIER2_ART.darkChaoticPower,
  },
  d3_chrono_reef: {
    type: 'd3_chrono_reef',
    tier: 3,
    name: 'Chrono-Spider Pelagic Reef',
    shortName: 'Chrono Reef',
    plateLabel: 'CHRONO REEF',
    category: 'aqueous',
    width: 14,
    height: 2,
    cost: 34000,
    upkeepPerDay: 520,
    powerDraw: 85,
    incomePerVisit: 5400,
    rpPerCycle: 24,
    lodgingCap: 16,
    rationCap: 28,
    utilityCap: 22,
    coverCap: 24,
    capacity: 18,
    unlockRp: 10,
    minFloor: 1,
    maxFloor: 17,
    preferredSpecies: ['chrono_spider', 'aqueous', 'living_river'],
    description: 'Two-story bioluminescent ocean sanctuary where crystal sea-spiders & winged fish weave exotic pearls.',
    outputSummary: '2-Floor · Exotics + Bio-Print',
    accentHex: '#38BDF8',
    imagePath: SEED_ART.seaSpiderAbyss,
    placedPlatePath: SEED_ART.seaSpiderAbyss,
  },
  d3_ring_citadel: {
    type: 'd3_ring_citadel',
    tier: 3,
    name: 'Submerged Ring Citadel',
    shortName: 'Ring Citadel',
    plateLabel: 'RING CITADEL',
    category: 'aqueous',
    width: 18,
    height: 3,
    cost: 68000,
    upkeepPerDay: 890,
    powerDraw: 110,
    incomePerVisit: 8800,
    rpPerCycle: 30,
    lodgingCap: 46,
    rationCap: 34,
    utilityCap: 44,
    coverCap: 50,
    capacity: 32,
    unlockRp: 22,
    minFloor: 2,
    maxFloor: 16,
    preferredSpecies: ['aqueous', 'foam_hominoid', 'atlantean'],
    description: 'Three-story concentric underwater arcology bathed in pelagic sunbeams, lodging huge marine delegations.',
    outputSummary: '3-Floor · Massive Lodging + Coolant',
    accentHex: '#0EA5E9',
    imagePath: SEED_ART.submergedCitadel,
    placedPlatePath: SEED_ART.submergedCitadel,
  },
  d3_fate_orrery: {
    type: 'd3_fate_orrery',
    tier: 3,
    name: 'Cosmic Fate Orrery',
    shortName: 'Fate Orrery',
    plateLabel: 'FATE ORRERY',
    category: 'market',
    width: 14,
    height: 3,
    cost: 58000,
    upkeepPerDay: 780,
    powerDraw: 130,
    incomePerVisit: 9200,
    rpPerCycle: 36,
    lodgingCap: 6,
    rationCap: 0,
    utilityCap: 30,
    coverCap: 45,
    capacity: 24,
    unlockRp: 18,
    minFloor: 1,
    maxFloor: 16,
    preferredSpecies: ['ophanim', 'living_star', 'geometric_archon'],
    description: 'Three-story celestial sigil mandala spinning miniature ice worlds, crystal spheres, and micro-singularities for auction.',
    outputSummary: '3-Floor Portal · High Revenue + Print',
    accentHex: '#FBBF24',
    imagePath: SEED_ART.cosmicMandala,
    placedPlatePath: SEED_ART.cosmicMandala,
  },
  d3_mirror_labyrinth: {
    type: 'd3_mirror_labyrinth',
    tier: 3,
    name: 'Multiverse Mirror Labyrinth',
    shortName: 'Mirror Maze',
    plateLabel: 'MIRROR MAZE',
    category: 'market',
    width: 14,
    height: 3,
    cost: 64000,
    upkeepPerDay: 840,
    powerDraw: 140,
    incomePerVisit: 9800,
    rpPerCycle: 38,
    lodgingCap: 8,
    rationCap: 0,
    utilityCap: 28,
    coverCap: 42,
    capacity: 26,
    unlockRp: 26,
    minFloor: 1,
    maxFloor: 16,
    preferredSpecies: ['geometric_archon', 'star_weird', 'synthesis_being'],
    description: 'Three-story promenade of floating holographic mirror-frames linking parallel cityscapes with sparkly portal phasing.',
    outputSummary: '3-Floor Portal · ++++RP + Market',
    accentHex: '#22D3EE',
    imagePath: SEED_ART.mirrorLabyrinth,
    placedPlatePath: SEED_ART.mirrorLabyrinth,
  },
  d3_runic_loom: {
    type: 'd3_runic_loom',
    tier: 3,
    name: 'Runic Canopy Bio-Loom',
    shortName: 'Runic Loom',
    plateLabel: 'RUNIC LOOM',
    category: 'neuro_med',
    width: 12,
    height: 2,
    cost: 42000,
    upkeepPerDay: 560,
    powerDraw: 75,
    incomePerVisit: 5900,
    rpPerCycle: 28,
    lodgingCap: 14,
    rationCap: 24,
    utilityCap: 32,
    coverCap: 28,
    capacity: 18,
    unlockRp: 14,
    minFloor: 1,
    maxFloor: 17,
    preferredSpecies: ['living_river', 'living_scroll', 'foam_hominoid', 'synthesis_being'],
    description: 'Two-story moss-and-rune woodland oracle weaving living cellular serums and printing forest-born sentient beings.',
    outputSummary: '2-Floor · Serums + Bio-Print',
    accentHex: '#4ADE80',
    imagePath: SEED_ART.runicGrove,
    placedPlatePath: SEED_ART.runicGrove,
  },
  d3_solar_sail_port: {
    type: 'd3_solar_sail_port',
    tier: 3,
    name: 'Solar-Sail Kardashev Port',
    shortName: 'Solar Sail',
    plateLabel: 'SOLAR SAIL',
    category: 'spaceport',
    width: 18,
    height: 3,
    cost: 84000,
    upkeepPerDay: 1650,
    powerDraw: 115,
    incomePerVisit: 11200,
    rpPerCycle: 40,
    lodgingCap: 10,
    rationCap: 0,
    utilityCap: 42,
    coverCap: 85,
    capacity: 28,
    unlockRp: 34,
    minFloor: 0,
    maxFloor: 15,
    preferredSpecies: ['star_weird', 'living_star', 'ophanim', 'aqueous'],
    description: 'Three-story orbital slipway launching iridescent prism-sail cruisers past miniature suns; supports up to 4 fleet vessels.',
    outputSummary: '3-Floor Fleet · Up to 4 Vessels',
    accentHex: '#A78BFA',
    imagePath: SEED_ART.solarSailShip,
    placedPlatePath: SEED_ART.solarSailShip,
  },
  d3_kythera_forge: {
    type: 'd3_kythera_forge',
    tier: 3,
    name: 'Crimson Kythera Gear-Forge',
    shortName: 'Gear Forge',
    plateLabel: 'GEAR FORGE',
    category: 'cosmic_power',
    width: 16,
    height: 3,
    cost: 92000,
    upkeepPerDay: 1240,
    powerDraw: -8800,
    incomePerVisit: 10400,
    rpPerCycle: 46,
    lodgingCap: 0,
    rationCap: 0,
    utilityCap: 110,
    coverCap: 55,
    capacity: 16,
    unlockRp: 32,
    minFloor: 2,
    maxFloor: 16,
    preferredSpecies: ['demon_scribe', 'vampiric_antimatter', 'geometric_archon'],
    description: 'Three-story colossal magma-clockwork foundry forging exotic alloys while outputting 8,800 MW of singularity power.',
    outputSummary: '+8,800 MW · Parts + Crystals',
    accentHex: '#FB923C',
    imagePath: SEED_ART.clockworkForge,
    placedPlatePath: SEED_ART.clockworkForge,
  },
  d3_biomed_foundry: {
    type: 'd3_biomed_foundry',
    tier: 3,
    name: 'Cryo-Tank Bio-Med Foundry',
    shortName: 'Bio-Med Tanks',
    plateLabel: 'BIOMED TANKS',
    category: 'neuro_med',
    width: 14,
    height: 2,
    cost: 42000,
    upkeepPerDay: 980,
    powerDraw: 58,
    incomePerVisit: 6900,
    rpPerCycle: 28,
    lodgingCap: 6,
    rationCap: 0,
    utilityCap: 85,
    coverCap: 25,
    capacity: 18,
    unlockRp: 10,
    minFloor: 1,
    maxFloor: 20,
    preferredSpecies: ['aqueous', 'foam_hominoid', 'mycelian', 'tall_white', 'titan_homunculus'],
    description: 'Curved brass-capped stasis biotanks with live DNA readouts, robotic laser arms, limb-regen serums, and bio-printer bays.',
    outputSummary: '2-Floor · Xeno-Elixirs · Prints Morphs',
    accentHex: '#22D3EE',
    imagePath: EXTRA_ART.biomedCryoTankSuite,
    placedPlatePath: EXTRA_ART.biomedCryoTankSuite,
  },
  d3_hyperverse_bazaar: {
    type: 'd3_hyperverse_bazaar',
    tier: 3,
    name: 'Hyper-Verse ADHD Bazaar',
    shortName: 'Hyper-Verse',
    plateLabel: 'HYPER-VERSE',
    category: 'market',
    width: 16,
    height: 3,
    cost: 78000,
    upkeepPerDay: 1420,
    powerDraw: 92,
    incomePerVisit: 13800,
    rpPerCycle: 52,
    lodgingCap: 0,
    rationCap: 10,
    utilityCap: 35,
    coverCap: 40,
    capacity: 24,
    unlockRp: 18,
    minFloor: 2,
    maxFloor: 18,
    preferredSpecies: ['titan_homunculus', 'star_weird', 'geometric_archon', 'synthesis_being'],
    description: 'A multiverse with ADHD—constantly flipping universal vectors, spawning foaming pocket realities, and retailing bottled Hyper-Verses.',
    outputSummary: '3-Floor · Sells Hyper-Verses · +++++LX',
    accentHex: '#E879F9',
    imagePath: EXTRA_ART.hyperverseBazaar,
    placedPlatePath: EXTRA_ART.hyperverseBazaar,
  },
  d3_titan_nursery: {
    type: 'd3_titan_nursery',
    tier: 3,
    name: 'Titan Homunculus Nursery',
    shortName: 'Titan Nursery',
    plateLabel: 'TITAN NURSERY',
    category: 'neuro_med',
    width: 14,
    height: 2,
    cost: 64000,
    upkeepPerDay: 1180,
    powerDraw: 76,
    incomePerVisit: 11400,
    rpPerCycle: 44,
    lodgingCap: 18,
    rationCap: 18,
    utilityCap: 45,
    coverCap: 20,
    capacity: 18,
    unlockRp: 16,
    minFloor: 2,
    maxFloor: 20,
    preferredSpecies: ['titan_homunculus', 'demon_scribe', 'ophanim', 'foam_hominoid'],
    description: 'Reinforced nursery catering to "spoiled constant" Greek Titans—foaming baby-beast homunculi and baby Baphomet sprites.',
    outputSummary: '2-Floor · Constant Ichor · Prints Titans',
    accentHex: '#FACC15',
    imagePath: EXTRA_ART.biomedCryoTankSuite,
    placedPlatePath: EXTRA_ART.biomedCryoTankSuite,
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
  'alpine_lodge',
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
  'ie_ouroboros_core',
  'ie_chaos_reactor',
];

export const TIER3_BUILDABLE_ORDER: RoomType[] = [
  'd3_corridor',
  'd3_spaceport',
  'd3_solar_sail_port',
  'd3_star_rail',
  'd3_kardashev_dock',
  'd3_dim_market',
  'd3_fate_orrery',
  'd3_mirror_labyrinth',
  'd3_portal_gate',
  'd3_universe_exchange',
  'd3_hyperverse_bazaar',
  'd3_stargate_bazaar',
  'd3_esoteric_archive',
  'd3_aqueous_habitat',
  'd3_chrono_reef',
  'd3_ring_citadel',
  'd3_aqueous_suite',
  'd3_sun_garden_cafe',
  'd3_foam_quarters',
  'd3_celestial_banquet',
  'd3_biomed_foundry',
  'd3_titan_nursery',
  'd3_mri_suite',
  'd3_bci_eeg_lab',
  'd3_maid_pavilion',
  'd3_lobotomy_clinic',
  'd3_runic_loom',
  'd3_star_printer',
  'd3_ophanim_sanctum',
  'd3_theme_park',
  'd3_paradox_theater',
  'd3_singularity_core',
  'd3_foam_reactor',
  'd3_vampiric_antimatter',
  'd3_kythera_forge',
  'd3_dyson_kythera',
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

export const TIER3_CATEGORIES: Array<{ id: RoomCategory; label: string; accent: string }> = [
  { id: 'market', label: 'Dimension & Fate Market', accent: '#C084FC' },
  { id: 'aqueous', label: 'Aqueous & Hospitality', accent: '#38BDF8' },
  { id: 'neuro_med', label: 'MRI, BCI, Print & Med', accent: '#34D399' },
  { id: 'entertainment', label: 'Theme Parks & Stage', accent: '#F472B6' },
  { id: 'spaceport', label: 'Spaceports & Docks', accent: '#22D3EE' },
  { id: 'cosmic_power', label: 'Singularity & Dyson Power', accent: '#FDE047' },
];

export function getCategoriesForTier(tier: BaseTier): Array<{ id: RoomCategory; label: string; accent: string }> {
  if (tier === 1) return TIER1_CATEGORIES;
  if (tier === 2) return TIER2_CATEGORIES;
  if (tier === 4) {
    return [
      { id: 'aqueous', label: 'Solaris Ocean Domes', accent: '#38BDF8' },
      { id: 'market', label: 'Tidal Trade Portals', accent: '#2DD4BF' },
      { id: 'neuro_med', label: 'Pandorum Med & Print', accent: '#67E8F9' },
      { id: 'entertainment', label: 'Abyssal Mirage Parks', accent: '#818CF8' },
      { id: 'spaceport', label: 'Sub-Sea Spaceports', accent: '#0EA5E9' },
      { id: 'cosmic_power', label: 'Abyssal Singularities', accent: '#A855F7' },
    ];
  }
  if (tier === 5) {
    return [
      { id: 'market', label: 'Religious Fate Markets', accent: '#FBBF24' },
      { id: 'spaceport', label: 'Kardashev Galaxy Docks', accent: '#F59E0B' },
      { id: 'neuro_med', label: 'Ophanim & Demon Forges', accent: '#F43F5E' },
      { id: 'aqueous', label: 'Planck Sanctuaries', accent: '#2DD4BF' },
      { id: 'entertainment', label: 'Choirs & Judgement', accent: '#FB923C' },
      { id: 'cosmic_power', label: 'Dyson-Kythera & Void', accent: '#FDE047' },
    ];
  }
  if (tier === 6) {
    return [
      { id: 'market', label: 'Esoterisms & Logos', accent: '#A78BFA' },
      { id: 'neuro_med', label: 'Biowares & Templates', accent: '#34D399' },
      { id: 'spaceport', label: 'Spider Wormhole Gates', accent: '#818CF8' },
      { id: 'aqueous', label: 'Missing Physics Halls', accent: '#38BDF8' },
      { id: 'entertainment', label: 'Intelligent Universes', accent: '#F472B6' },
      { id: 'cosmic_power', label: 'Zero-Law Generators', accent: '#FDE047' },
    ];
  }
  if (tier === 7) {
    return [
      { id: 'aqueous', label: 'Sentient Trees & Looms', accent: '#4ADE80' },
      { id: 'neuro_med', label: 'Living Matter Printers', accent: '#2DD4BF' },
      { id: 'market', label: 'Bio-System Exchanges', accent: '#A3E635' },
      { id: 'entertainment', label: 'HD Reel Sanctuaries', accent: '#38BDF8' },
      { id: 'spaceport', label: 'Canopy Vine Ports', accent: '#22C55E' },
      { id: 'cosmic_power', label: 'Photosynthetic Dyson', accent: '#FDE047' },
    ];
  }
  if (tier === 8) {
    return [
      { id: 'entertainment', label: 'Baroque & Dalí Stages', accent: '#F472B6' },
      { id: 'market', label: 'Moroccan Paradox Bazaars', accent: '#F59E0B' },
      { id: 'aqueous', label: 'Pastel River & Scroll Halls', accent: '#93C5FD' },
      { id: 'neuro_med', label: 'Angel & Orrery Labs', accent: '#FDE047' },
      { id: 'spaceport', label: 'Celestial Star Ports', accent: '#C084FC' },
      { id: 'cosmic_power', label: 'Paradox Clockwork', accent: '#FB923C' },
    ];
  }
  if (tier === 9) {
    return [
      { id: 'market', label: 'Inverted Void Markets', accent: '#F43F5E' },
      { id: 'cosmic_power', label: 'Anti-Creation Engines', accent: '#E11D48' },
      { id: 'neuro_med', label: 'Shadow Surgery & Print', accent: '#9F1239' },
      { id: 'aqueous', label: 'Obsidian Abyss Suites', accent: '#818CF8' },
      { id: 'entertainment', label: 'Eclipse Theater', accent: '#A855F7' },
      { id: 'spaceport', label: 'Rift Interceptor Ports', accent: '#64748B' },
    ];
  }
  if (tier === 10) {
    return [
      { id: 'market', label: 'Twin-Arc Fate Exchange', accent: '#FDE047' },
      { id: 'cosmic_power', label: 'Harmonic Absolute Power', accent: '#38BDF8' },
      { id: 'neuro_med', label: 'Synthesis Bio-Forges', accent: '#34D399' },
      { id: 'aqueous', label: 'Light & Dark Sanctuaries', accent: '#C084FC' },
      { id: 'entertainment', label: 'Dual-Horizon Parks', accent: '#F472B6' },
      { id: 'spaceport', label: 'Omega Convergence Docks', accent: '#FBBF24' },
    ];
  }
  return TIER3_CATEGORIES;
}

export function getBuildableOrderForTier(tier: BaseTier): RoomType[] {
  if (tier === 1) return TIER1_BUILDABLE_ORDER;
  if (tier === 2) return TIER2_BUILDABLE_ORDER;
  return TIER3_BUILDABLE_ORDER;
}

const ART_STYLES_T8 = ['Baroque Gold', 'Dalí Surreal', 'Moroccan Mosaic', 'Pastel Cloud', 'Brass Orrery'];

const TIER_NAME_PREFIX: Record<BaseTier, string> = {
  1: '',
  2: '',
  3: '',
  4: 'Solaris ',
  5: 'Kardashev ',
  6: 'Logos ',
  7: 'Living ',
  8: 'Paradox ',
  9: 'Erebus ',
  10: 'Twin-Arc ',
};

export function getThemedRoomDef(type: RoomType, tier: BaseTier): RoomDefinition {
  const base = ROOM_CATALOG[type];
  if (tier < 3 || !type.startsWith('d3_')) return base;
  const cfg = TIER_CONFIGS[tier];
  const h = base.height ?? 1;
  const dynamicMaxFloor = Math.max(base.minFloor, cfg.maxFloor - (h - 1));
  if (tier === 3) {
    return {
      ...base,
      maxFloor: dynamicMaxFloor,
    };
  }
  const scaleIdx = Math.max(0, tier - 3);
  const costMult = Math.pow(1.65, scaleIdx);
  const payMult = Math.pow(1.85, scaleIdx);
  const rpMult = Math.pow(1.45, scaleIdx);
  const prefix = TIER_NAME_PREFIX[tier] ?? '';
  let name = base.name;
  let shortName = base.shortName;
  let plateLabel = base.plateLabel;
  let accentHex = base.accentHex;
  let imagePath = base.imagePath;
  let placedPlatePath = base.placedPlatePath;
  if (type === 'd3_theme_park' || type === 'd3_paradox_theater') {
    const style = getThemeParkStyle(tier, type === 'd3_paradox_theater');
    name = style.parkName;
    shortName = style.shortName;
    plateLabel = style.plateLabel;
    accentHex = style.accentHex;
    imagePath = style.imagePath;
    placedPlatePath = style.imagePath;
  } else if (tier === 4 && type === 'd3_dim_market') { name = 'Solaris Ocean Exchange'; shortName = 'Ocean Market'; plateLabel = 'OCEAN MARKET'; }
  else if (tier === 5 && type === 'd3_universe_exchange') { name = 'Religious Fate Singularity'; shortName = 'Fate Market'; plateLabel = 'FATE MARKET'; }
  else if (tier === 5 && type === 'd3_dyson_kythera') { name = 'Kardashev V Planck Engine'; shortName = 'K-V Planck'; plateLabel = 'K-V PLANCK'; }
  else if (tier === 6 && type === 'd3_portal_gate') { name = 'Time-Spider Wormhole Gate'; shortName = 'Wormhole Gate'; plateLabel = 'WORMHOLE'; }
  else if (tier === 6 && type === 'd3_esoteric_archive') { name = 'Missing Physics & Bioware Vault'; shortName = 'Esoterism'; plateLabel = 'ESOTERISM'; }
  else if (tier === 7 && type === 'd3_sun_garden_cafe') { name = 'Sentient Tree Canopy Loom'; shortName = 'Tree Loom'; plateLabel = 'TREE LOOM'; }
  else if (tier === 7 && type === 'd3_star_printer') { name = 'Smart-Matter Life Loom'; shortName = 'Life Loom'; plateLabel = 'LIFE LOOM'; }
  else if (tier === 8) {
    const hash = type.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
    const st = ART_STYLES_T8[hash % ART_STYLES_T8.length];
    name = `${st} ${base.shortName}`;
    shortName = `${base.shortName}`;
    accentHex = ['#FBBF24', '#F472B6', '#14B8A6', '#93C5FD', '#FB923C'][hash % 5];
  } else if (tier === 9) {
    name = `Dark ${base.name}`;
    shortName = `Void ${base.shortName}`;
    plateLabel = plateLabel ? `VOID ${plateLabel}` : '';
    accentHex = '#F43F5E';
  } else if (tier === 10) {
    name = `Synthesis ${base.shortName}`;
    shortName = `Sync ${base.shortName}`;
    accentHex = '#FDE047';
  } else if (prefix && !name.startsWith(prefix)) {
    name = `${prefix}${base.shortName}`;
  }
  return {
    ...base,
    tier,
    name,
    shortName,
    plateLabel,
    accentHex,
    imagePath,
    placedPlatePath,
    maxFloor: dynamicMaxFloor,
    cost: Math.round((base.cost * costMult) / 100) * 100,
    upkeepPerDay: Math.round((base.upkeepPerDay * costMult * 0.85) / 10) * 10,
    incomePerVisit: Math.round((base.incomePerVisit * payMult) / 10) * 10,
    rpPerCycle: +(base.rpPerCycle * rpMult).toFixed(1),
  };
}

export interface WikiArticle {
  roomType: RoomType;
  title: string;
  field: string;
  theorySummary: string;
  alienTwist: string;
  wikiTitle: string;
  wikiUrl: string;
}

const WIKI_DEFAULT: WikiArticle = {
  roomType: 'lobby',
  title: 'Subterranean Megastructure Architecture',
  field: 'Civil & Geotech Engineering',
  theorySummary: 'Deep underground complexes utilize vaulted rock-bolt compression arches and pressurized elevator cores to isolate delicate scientific apparatuses from surface radiation and seismic interference.',
  alienTwist: 'Deep Base extends this principle across ten nested dimensional strata connected by mezzanine lift shafts.',
  wikiTitle: 'Underground city',
  wikiUrl: 'https://en.wikipedia.org/wiki/Underground_city',
};

export const WIKI_ARTICLES: Partial<Record<RoomType, WikiArticle>> = {
  lobby: WIKI_DEFAULT,
  hallway: {
    roomType: 'hallway', title: 'Excavated Access Tunnels', field: 'Structural Engineering',
    theorySummary: 'Horizontal galleries distribute loads around cylindrical shafts using reinforced shotcrete and stress-relieving keystones.',
    alienTwist: 'Maintains acoustic isolation between sensitive diplomatic enclaves and high-energy reactors.',
    wikiTitle: 'Tunnel', wikiUrl: 'https://en.wikipedia.org/wiki/Tunnel',
  },
  command: {
    roomType: 'command', title: 'C4ISR Command Center Theory', field: 'Systems Engineering',
    theorySummary: 'Centralized operations rooms aggregate multi-spectrum telemetry onto shared situational displays to compress decision latency.',
    alienTwist: 'Monitors both planetary orbital tracks and off-world treaty compliance in real time.',
    wikiTitle: 'Command center', wikiUrl: 'https://en.wikipedia.org/wiki/Command_center',
  },
  quarters: {
    roomType: 'quarters', title: 'Closed-Loop Habitation Modules', field: 'Space Architecture',
    theorySummary: 'Compact sleeping berths optimize acoustic dampening, circadian lighting, and volumetric efficiency for rotating crews.',
    alienTwist: 'Pressure-regulated pods adapt seamlessly to variable atmospheric blends.',
    wikiTitle: 'Space habitat', wikiUrl: 'https://en.wikipedia.org/wiki/Space_habitat',
  },
  mess: {
    roomType: 'mess', title: 'Communal Nutrition & Logistics', field: 'Food Systems',
    theorySummary: 'Bulk cafeteria supply chains convert dense stored calories into balanced hot rations with minimal spoilage.',
    alienTwist: 'Dual buffet lanes accommodate carbon-based operatives alongside exotic mineral-sipping delegates.',
    wikiTitle: 'Cafeteria', wikiUrl: 'https://en.wikipedia.org/wiki/Cafeteria',
  },
  breakroom: {
    roomType: 'breakroom', title: 'Crew Morale & Circadian Recovery', field: 'Environmental Psychology',
    theorySummary: 'Restorative third-space lounges lower cortisol levels and sustain focus across long subterranean duty cycles.',
    alienTwist: 'High-caffeine espresso blends prove surprisingly popular among diplomatic Greys.',
    wikiTitle: 'Break room', wikiUrl: 'https://en.wikipedia.org/wiki/Break_room',
  },
  hydrofarm: {
    roomType: 'hydrofarm', title: 'Controlled-Environment Hydroponics', field: 'Agricultural Science',
    theorySummary: 'Hydroponics grows plants in mineral nutrient solutions without soil, increasing yield per square meter by up to 10x with closed water loops.',
    alienTwist: 'Full-spectrum LED spires sustain subterranean food security indefinitely.',
    wikiTitle: 'Hydroponics', wikiUrl: 'https://en.wikipedia.org/wiki/Hydroponics',
  },
  utilities: {
    roomType: 'utilities', title: 'Environmental Control & Life Support', field: 'Chemical Engineering',
    theorySummary: 'ECLSS scrubbers remove CO₂, reclaim potable water through vapor compression distillation, and balance cabin pressure.',
    alienTwist: 'Modular scrubbing banks dynamically tune oxygen-argon ratios per floor.',
    wikiTitle: 'Life support system', wikiUrl: 'https://en.wikipedia.org/wiki/Life_support_system',
  },
  research: {
    roomType: 'research', title: 'Bioprinting & Tissue Engineering', field: 'Biotechnology',
    theorySummary: '3D bioprinting deposits living cell-laden bio-inks layer by layer inside temperature-controlled sterile incubators.',
    alienTwist: 'Our containment cylinders accelerate full-organism morphogenesis into active residents.',
    wikiTitle: '3D bioprinting', wikiUrl: 'https://en.wikipedia.org/wiki/3D_bioprinting',
  },
  transit: {
    roomType: 'transit', title: 'Magnetic Levitation Rail', field: 'Electromagnetism',
    theorySummary: 'Maglev trains eliminate rolling friction via superconducting magnets, enabling silent high-speed transit through evacuated tunnels.',
    alienTwist: 'Ferrys VIP envoys seamlessly between hidden tectonic stations.',
    wikiTitle: 'Maglev', wikiUrl: 'https://en.wikipedia.org/wiki/Maglev',
  },
  power: {
    roomType: 'power', title: 'Magnetic Confinement Fusion', field: 'Plasma Physics',
    theorySummary: 'Tokamak reactors confine deuterium-tritium plasma above 100 million K inside toroidal magnetic fields to release clean binding energy.',
    alienTwist: 'Stabilized with harmonic coils yielding continuous surplus megawatts.',
    wikiTitle: 'Fusion power', wikiUrl: 'https://en.wikipedia.org/wiki/Fusion_power',
  },
  training: {
    roomType: 'training', title: 'Holographic Tactical Simulation', field: 'Applied Optics',
    theorySummary: 'Volumetric projection ranges allow risk-free muscle-memory drills and dynamic threat scoring.',
    alienTwist: 'Simulates non-Euclidean cover patterns encountered in alien diplomacy.',
    wikiTitle: 'Holography', wikiUrl: 'https://en.wikipedia.org/wiki/Holography',
  },
  armory: {
    roomType: 'armory', title: 'Reverse-Engineered Propulsion Labs', field: 'Aerospace Physics',
    theorySummary: 'Experimental testing bays evaluate high-voltage electrohydrodynamics, metamaterials, and exotic alloys under shielded instrumentation.',
    alienTwist: 'Houses suspended craft prototypes with zero visible exhaust.',
    wikiTitle: 'Black project', wikiUrl: 'https://en.wikipedia.org/wiki/Black_project',
  },
  memory: {
    roomType: 'memory', title: 'Optogenetic Memory Modulation', field: 'Neuroscience',
    theorySummary: 'Memory reconsolidation research demonstrates that recalled neural traces can be temporarily modified through targeted chemical or optical pulses.',
    alienTwist: 'The optical flash chamber condenses hours of debriefing into one discreet wink.',
    wikiTitle: 'Memory erasure', wikiUrl: 'https://en.wikipedia.org/wiki/Memory_erasure',
  },
  hangar: {
    roomType: 'hangar', title: 'Low-Observable Craft Hangars', field: 'Stealth Aerospace',
    theorySummary: 'Radar-absorbing faceted hulls and internal launch chutes conceal flight profiles from optical and microwave detection.',
    alienTwist: 'Launches orbital interceptors carrying visiting dignitaries straight through mountain apertures.',
    wikiTitle: 'Stealth aircraft', wikiUrl: 'https://en.wikipedia.org/wiki/Stealth_aircraft',
  },
  embassy: {
    roomType: 'embassy', title: 'Extraterrestrial Diplomacy Protocols', field: 'Exopolitics & Semiotics',
    theorySummary: 'Cross-cultural negotiation relies on neutral acoustic geometry, shared mathematical primes, and unambiguous gesture protocols.',
    alienTwist: 'Grey delegations favor low-glare slate tables and harmonic silence.',
    wikiTitle: 'Communication with extraterrestrial intelligence', wikiUrl: 'https://en.wikipedia.org/wiki/Communication_with_extraterrestrial_intelligence',
  },
  reptilian: {
    roomType: 'reptilian', title: 'Ancient Hollow Earth Myths', field: 'Folklore & Speleology',
    theorySummary: 'Historical legends from Tibetan Agartha to modern speculative geology imagined vast illuminated cavities beneath the crust.',
    alienTwist: 'Serves as the gilded council hall mediating surface and subterranean houses.',
    wikiTitle: 'Hollow Earth', wikiUrl: 'https://en.wikipedia.org/wiki/Hollow_Earth',
  },
  vault: {
    roomType: 'vault', title: 'Cryopreservation & Vitrification', field: 'Cryobiology',
    theorySummary: 'Rapid cooling with cryoprotectants prevents ice-crystal damage, suspending cellular metabolism for long-term storage.',
    alienTwist: 'Multiplex stasis pods generate steady xenobiology research streams.',
    wikiTitle: 'Cryonics', wikiUrl: 'https://en.wikipedia.org/wiki/Cryonics',
  },
  zeropoint: {
    roomType: 'zeropoint', title: 'Zero-Point Energy & Casimir Effect', field: 'Quantum Field Theory',
    theorySummary: 'Even a perfect vacuum retains ground-state quantum fluctuations, experimentally measurable as the tiny attractive Casimir force between parallel plates.',
    alienTwist: 'Resonant cavities rectify ambient fluctuations into usable grid megawatts.',
    wikiTitle: 'Zero-point energy', wikiUrl: 'https://en.wikipedia.org/wiki/Zero-point_energy',
  },
  aether: {
    roomType: 'aether', title: 'Ambient Vacuum Energy Harvesting', field: 'Theoretical Physics',
    theorySummary: 'Inspired by Nikola Tesla’s resonant wireless coils, toroidal fields explore low-loss electromagnetic coupling to ambient cavities.',
    alienTwist: 'Provides near-zero-upkeep base-level power for deep expansion.',
    wikiTitle: 'Tesla coil', wikiUrl: 'https://en.wikipedia.org/wiki/Tesla_coil',
  },
  ie_atlantean_embassy: {
    roomType: 'ie_atlantean_embassy', title: 'Orichalcum & Atlantean Mythology', field: 'Classical History',
    theorySummary: 'First described in Plato’s Critias, Atlantis featured concentric canals and gleaming metallic alloy called orichalcum.',
    alienTwist: 'Our flooded 2-story atrium links Inner Earth to towering abyssal diplomats.',
    wikiTitle: 'Atlantis', wikiUrl: 'https://en.wikipedia.org/wiki/Atlantis',
  },
  ie_photonic_sim: {
    roomType: 'ie_photonic_sim', title: '5D Optical Crystal Data Storage', field: 'Quantum Optics',
    theorySummary: 'Femtosecond lasers etch birefringent nanostructures inside fused quartz, storing hundreds of terabytes for billions of years.',
    alienTwist: 'Stacked diamond monoliths execute live simulated pocket universes in pure light.',
    wikiTitle: '5D optical data storage', wikiUrl: 'https://en.wikipedia.org/wiki/5D_optical_data_storage',
  },
  ie_med_bay: {
    roomType: 'ie_med_bay', title: 'Regenerative Medicine & Telomeres', field: 'Biomedical Science',
    theorySummary: 'Cellular senescence correlates with telomere shortening; stem-cell and photobiomodulation therapies investigate tissue renewal.',
    alienTwist: 'Automated autodoc rings restore fatigue and boost happiness across species.',
    wikiTitle: 'Regenerative medicine', wikiUrl: 'https://en.wikipedia.org/wiki/Regenerative_medicine',
  },
  ie_dark_energy: {
    roomType: 'ie_dark_energy', title: 'Dark Energy & Cosmological Constant', field: 'Astrophysics',
    theorySummary: 'Observations of distant supernovae reveal an unknown negative-pressure energy accelerating the expansion of the universe (~68% of cosmic density).',
    alienTwist: 'Wells tap localized vacuum pressure differentials for 920 MW.',
    wikiTitle: 'Dark energy', wikiUrl: 'https://en.wikipedia.org/wiki/Dark_energy',
  },
  ie_chaos_reactor: {
    roomType: 'ie_chaos_reactor', title: 'Vacuum Instability & Paradox Rifts', field: 'Theoretical Cosmology',
    theorySummary: 'Chaos theory studies extreme sensitivity to initial conditions while false-vacuum models examine metastable energy states.',
    alienTwist: 'Controlled micro-rifts convert entropic instability into immense power.',
    wikiTitle: 'Chaos theory', wikiUrl: 'https://en.wikipedia.org/wiki/Chaos_theory',
  },
  d3_spaceport: {
    roomType: 'd3_spaceport', title: 'Orbital & Aquatic Spaceport Design', field: 'Aerospace Architecture',
    theorySummary: 'Modern spaceports integrate launch exclusion zones, cryogenic fueling, and multi-modal passenger terminals for high-cadence craft.',
    alienTwist: 'Dual-medium canals allow flying Ophanim cruisers and Aqueous manta craft to dock side by side.',
    wikiTitle: 'Spaceport', wikiUrl: 'https://en.wikipedia.org/wiki/Spaceport',
  },
  d3_portal_gate: {
    roomType: 'd3_portal_gate', title: 'Traversable Wormholes & Stargates', field: 'General Relativity',
    theorySummary: 'Solutions to Einstein’s field equations permit Einstein-Rosen bridges connecting distant spacetime manifolds when stabilized by exotic negative energy.',
    alienTwist: 'Each crossing cycles the market chamber across ten animated pocket dimensions.',
    wikiTitle: 'Wormhole', wikiUrl: 'https://en.wikipedia.org/wiki/Wormhole',
  },
  d3_dim_market: {
    roomType: 'd3_dim_market', title: 'Higher-Dimensional Geometry', field: 'Differential Geometry',
    theorySummary: 'Hyper-dimensional spaces generalize Euclidean geometry into 4D tesseracts and Calabi-Yau manifolds used in string theory.',
    alienTwist: 'Merchants package entire geometric simulations as retail real estate.',
    wikiTitle: 'Calabi–Yau manifold', wikiUrl: 'https://en.wikipedia.org/wiki/Calabi%E2%80%93Yau_manifold',
  },
  d3_universe_exchange: {
    roomType: 'd3_universe_exchange', title: 'Multiverse & Bubble Cosmologies', field: 'Cosmology',
    theorySummary: 'Eternal inflation theory proposes that quantum fluctuations continuously nucleate distinct pocket universes with unique physical constants.',
    alienTwist: 'Auctions entire sealed universes to the highest cosmic bidder.',
    wikiTitle: 'Multiverse', wikiUrl: 'https://en.wikipedia.org/wiki/Multiverse',
  },
  d3_mri_suite: {
    roomType: 'd3_mri_suite', title: 'Magnetic Resonance Imaging (MRI)', field: 'Medical Physics',
    theorySummary: 'MRI aligns hydrogen nuclear spins in a powerful superconducting magnetic field and measures radio-frequency relaxation to image soft tissue without ionizing radiation.',
    alienTwist: 'Tuned coils map non-local neural coherence in Star Weirds and Aqueous envoys.',
    wikiTitle: 'Magnetic resonance imaging', wikiUrl: 'https://en.wikipedia.org/wiki/Magnetic_resonance_imaging',
  },
  d3_bci_eeg_lab: {
    roomType: 'd3_bci_eeg_lab', title: 'Brain–Computer Interface & EEG', field: 'Neuroengineering',
    theorySummary: 'Electroencephalography (EEG) records voltage fluctuations from ionic current within brain neurons; BCIs decode those signals to drive external machines.',
    alienTwist: 'Streams geometric simulation worlds directly into visitor perception.',
    wikiTitle: 'Brain–computer interface', wikiUrl: 'https://en.wikipedia.org/wiki/Brain%E2%80%93computer_interface',
  },
  d3_maid_pavilion: {
    roomType: 'd3_maid_pavilion', title: 'Medical Aid in Dying & Palliative Ethics', field: 'Bioethics',
    theorySummary: 'Palliative care and legal medical-aid-in-dying frameworks focus on dignity, autonomy, informed consent, and pain relief at end of life.',
    alienTwist: 'Offers serene consciousness transition rooms alongside optional archival continuity.',
    wikiTitle: 'Euthanasia', wikiUrl: 'https://en.wikipedia.org/wiki/Euthanasia',
  },
  d3_lobotomy_clinic: {
    roomType: 'd3_lobotomy_clinic', title: 'History of Psychosurgery & Lobotomy', field: 'History of Medicine',
    theorySummary: 'Mid-20th-century prefrontal lobotomy severed frontal lobe connections and was later abandoned in favor of modern pharmacology and targeted neurostimulation.',
    alienTwist: 'Re-imagined as laser-guided selective pruning of classified paradox memories.',
    wikiTitle: 'Lobotomy', wikiUrl: 'https://en.wikipedia.org/wiki/Lobotomy',
  },
  d3_star_printer: {
    roomType: 'd3_star_printer', title: 'Synthetic Biology & Abiogenesis', field: 'Molecular Biology',
    theorySummary: 'Synthetic biology constructs novel biological parts, artificial cells, and engineered genomes using programmable biochemical assembly lines.',
    alienTwist: 'Synthesizes exotic Star Weirds, Ophanim wheels, and every lower-tier being from one modular chamber.',
    wikiTitle: 'Synthetic biology', wikiUrl: 'https://en.wikipedia.org/wiki/Synthetic_biology',
  },
  d3_ophanim_sanctum: {
    roomType: 'd3_ophanim_sanctum', title: 'Ophanim & Sacred Geometry', field: 'Comparative Mythology',
    theorySummary: 'Described in the Book of Ezekiel as interlocking golden wheels lined with eyes, Ophanim have long symbolized celestial order and higher-dimensional vision.',
    alienTwist: 'Engineered as living 4D gyroscopic beings guiding deep-tier diplomacy.',
    wikiTitle: 'Ophanim', wikiUrl: 'https://en.wikipedia.org/wiki/Ophanim',
  },
  d3_singularity_core: {
    roomType: 'd3_singularity_core', title: 'Penrose Process & Black Hole Energy', field: 'Relativistic Astrophysics',
    theorySummary: 'Roger Penrose demonstrated that energy can be extracted from a rotating Kerr black hole’s ergosphere through frame-dragging momentum exchange.',
    alienTwist: 'Supplies clean 1,600 MW continuous tap from a stabilized micro-singularity.',
    wikiTitle: 'Penrose process', wikiUrl: 'https://en.wikipedia.org/wiki/Penrose_process',
  },
  d3_foam_reactor: {
    roomType: 'd3_foam_reactor', title: 'Quantum Foam & Planck Scale', field: 'Quantum Gravity',
    theorySummary: 'Coined by John Wheeler, quantum foam describes the turbulent, bubbling spacetime fluctuations predicted at the Planck length (1.6×10⁻³⁵ m).',
    alienTwist: 'Symbiotic foam-embedded hominoids stabilize micro-bubbles for safe energy release.',
    wikiTitle: 'Quantum foam', wikiUrl: 'https://en.wikipedia.org/wiki/Quantum_foam',
  },
  d3_vampiric_antimatter: {
    roomType: 'd3_vampiric_antimatter', title: 'Matter–Antimatter Annihilation', field: 'Particle Physics',
    theorySummary: 'When a particle meets its antiparticle, 100% of their rest mass converts to photons according to E = mc², offering the highest known energy density.',
    alienTwist: 'Magnetic siphon bottles draw stray void pairs with dramatic crimson glow.',
    wikiTitle: 'Antimatter', wikiUrl: 'https://en.wikipedia.org/wiki/Antimatter',
  },
  d3_dyson_kythera: {
    roomType: 'd3_dyson_kythera', title: 'Dyson Spheres & Antikythera Clockwork', field: 'Megastructure Engineering',
    theorySummary: 'Combining Freeman Dyson’s stellar energy shell with the ancient Greek Antikythera gear computer yields a celestial-scale mechanical energy calculator.',
    alienTwist: 'Generates 15,000 MW while computing planetary alignments across ten dimensions.',
    wikiTitle: 'Dyson sphere', wikiUrl: 'https://en.wikipedia.org/wiki/Dyson_sphere',
  },
  d3_kardashev_dock: {
    roomType: 'd3_kardashev_dock', title: 'The Kardashev Scale (Types I–V)', field: 'Astrobiology & Futurology',
    theorySummary: 'Nikolai Kardashev ranked civilizations by power consumption: planetary (I), stellar (II), galactic (III), extended to universal and multiverse scales.',
    alienTwist: 'Compressed docking slips accommodate vessels from every Kardashev rank simultaneously.',
    wikiTitle: 'Kardashev scale', wikiUrl: 'https://en.wikipedia.org/wiki/Kardashev_scale',
  },
  d3_theme_park: {
    roomType: 'd3_theme_park', title: 'Kinetic Amusement Architecture', field: 'Mechanical Design',
    theorySummary: 'Theme parks combine centripetal force rides, sightline storytelling, and biophilic landscaping to evoke awe and sustained delight.',
    alienTwist: 'Pastel baroque carousels let giant and diminutive species ride zero-g rings together.',
    wikiTitle: 'Amusement park', wikiUrl: 'https://en.wikipedia.org/wiki/Amusement_park',
  },
  alpine_lodge: {
    roomType: 'alpine_lodge', title: 'Infrared Camouflage & Cover Ops', field: 'Thermal Stealth Architecture',
    theorySummary: 'Subterranean bases disguise exhaust and access tunnels beneath ordinary mountain lodges, forests, and winding switchback roads.',
    alienTwist: 'Doubles as a warm pine-valley guest sanctuary housing visiting off-world dignitaries.',
    wikiTitle: 'Underground base', wikiUrl: 'https://en.wikipedia.org/wiki/Underground_base',
  },
  ie_ouroboros_core: {
    roomType: 'ie_ouroboros_core', title: 'Ouroboros Cybernetics & Self-Reference', field: 'Systems Theory & Fusion',
    theorySummary: 'The ancient Ouroboros symbol—a serpent devouring its tail—represents closed-loop feedback systems central to Wiener’s cybernetics and magnetic confinement.',
    alienTwist: 'Recursive plasma coils both power Inner Earth sectors and print cybernetic Reptilian hosts.',
    wikiTitle: 'Ouroboros', wikiUrl: 'https://en.wikipedia.org/wiki/Ouroboros',
  },
  d3_chrono_reef: {
    roomType: 'd3_chrono_reef', title: 'Abyssal Bioluminescence & Deep-Sea Ecology', field: 'Marine Biology',
    theorySummary: 'Deep pelagic organisms generate cold light via luciferin-luciferase reactions to navigate, hunt, and signal across dark ocean zones.',
    alienTwist: 'Crystalline chrono-spiders stride atop moonlit cosmic surf while harvesting exotic pearls.',
    wikiTitle: 'Bioluminescence', wikiUrl: 'https://en.wikipedia.org/wiki/Bioluminescence',
  },
  d3_ring_citadel: {
    roomType: 'd3_ring_citadel', title: 'Submerged Arcology & Concentric Urbanism', field: 'Marine Architecture',
    theorySummary: 'Concentric ringed cities inspired by Plato’s Atlantis balance hydrostatic pressure domes, radial transit, and tiered ocean habitats.',
    alienTwist: 'Hosts multi-story pelagic suites cooled by deep thermal currents.',
    wikiTitle: 'Arcology', wikiUrl: 'https://en.wikipedia.org/wiki/Arcology',
  },
  d3_fate_orrery: {
    roomType: 'd3_fate_orrery', title: 'Celestial Mechanics & Armillary Orreries', field: 'Astronomical Instrumentation',
    theorySummary: 'Orreries and armillary spheres model planetary orbits and celestial coordinates through nested rotating rings and calibrated gears.',
    alienTwist: 'Projects live pocket galaxies, ice worlds, and Dyson spheres on an inter-dimensional trading floor.',
    wikiTitle: 'Orrery', wikiUrl: 'https://en.wikipedia.org/wiki/Orrery',
  },
  d3_mirror_labyrinth: {
    roomType: 'd3_mirror_labyrinth', title: 'Holographic Principle & Parallel Mirrors', field: 'Quantum Gravity',
    theorySummary: 'The holographic principle posits that all information inside a volume of space can be encoded on a lower-dimensional boundary screen.',
    alienTwist: 'Suspended holographic portals let travelers step directly across mirrored parallel metropolises.',
    wikiTitle: 'Holographic principle', wikiUrl: 'https://en.wikipedia.org/wiki/Holographic_principle',
  },
  d3_runic_loom: {
    roomType: 'd3_runic_loom', title: 'Biophotonics & Living Cellular Matrices', field: 'Synthetic Ecology',
    theorySummary: 'Biophotonic signaling studies ultra-weak coherent light emitted by living cells and forest ecosystems during metabolic regulation.',
    alienTwist: 'Runic forest spires channel luminescent orbs to weave serums and animate living matter.',
    wikiTitle: 'Biophoton', wikiUrl: 'https://en.wikipedia.org/wiki/Biophoton',
  },
  d3_solar_sail_port: {
    roomType: 'd3_solar_sail_port', title: 'Photon Propulsion & Solar Sails', field: 'Spacecraft Propulsion',
    theorySummary: 'Solar sails harness radiation pressure from starlight photons bouncing off ultra-thin reflective membranes for propellantless acceleration.',
    alienTwist: 'Iridescent prism-sail cruisers launch past miniature stars toward neighboring singularities.',
    wikiTitle: 'Solar sail', wikiUrl: 'https://en.wikipedia.org/wiki/Solar_sail',
  },
  d3_kythera_forge: {
    roomType: 'd3_kythera_forge', title: 'Plasma Metallurgy & Megastructure Forges', field: 'High-Energy Engineering',
    theorySummary: 'High-temperature magnetohydrodynamic plasma containment enables synthesis of dense metamaterials and exotic crystal lattices.',
    alienTwist: 'Giant magma-lit clockwork gears hammer singularity cores into exotic spacecraft alloys.',
    wikiTitle: 'Magnetohydrodynamics', wikiUrl: 'https://en.wikipedia.org/wiki/Magnetohydrodynamics',
  },
  d3_biomed_foundry: {
    roomType: 'd3_biomed_foundry', title: 'Bioreactors & Regenerative Cryonics', field: 'Biomedical Engineering',
    theorySummary: 'Curved sterile bioreactors regulate fluid shear, oxygen tension, and optical sensors to grow tissues and preserve complex organisms.',
    alienTwist: 'Dual brass-capped stasis tanks monitor DNA helices and robotic laser scalpels while dispensing xeno-elixirs.',
    wikiTitle: 'Bioreactor', wikiUrl: 'https://en.wikipedia.org/wiki/Bioreactor',
  },
  d3_hyperverse_bazaar: {
    roomType: 'd3_hyperverse_bazaar', title: 'Multiverse Foam & Chaotic Vector Fields', field: 'Speculative Cosmology',
    theorySummary: 'In eternal inflation and quantum foam models, bubbling pocket universes nucleate continuously with divergent physical constants.',
    alienTwist: 'A hyper-verse behaves like a multiverse with ADHD—constantly flipping vector axes and foaming new realities for sale.',
    wikiTitle: 'Multiverse', wikiUrl: 'https://en.wikipedia.org/wiki/Multiverse',
  },
  d3_titan_nursery: {
    roomType: 'd3_titan_nursery', title: 'Homunculus Alchemy & Mythic Constants', field: 'History of Science & Myth',
    theorySummary: 'Classical mythology framed fundamental cosmic forces as unruly Titans, while alchemical treatises imagined miniature living homunculi.',
    alienTwist: 'Spoiled-constant Titans phase-shift through Greek glyphs and horned baby-beast silhouettes while sipping Constant Ichor.',
    wikiTitle: 'Homunculus', wikiUrl: 'https://en.wikipedia.org/wiki/Homunculus',
  },
};

export function getWikiArticle(roomType: RoomType): WikiArticle {
  const exact = WIKI_ARTICLES[roomType];
  if (exact) return exact;
  if (roomType.startsWith('ie_')) {
    const def = ROOM_CATALOG[roomType];
    return {
      roomType,
      title: `${def.name} — Technical Dossier`,
      field: 'Subterranean Megastructure',
      theorySummary: def.description,
      alienTwist: 'Constructed at 2X vertical scale in the Inner Earth metropolis connecting Atlantean, Tall White, and Reptilian technologies.',
      wikiTitle: 'Hollow Earth',
      wikiUrl: 'https://en.wikipedia.org/wiki/Hollow_Earth',
    };
  }
  if (roomType.startsWith('d3_')) {
    const def = ROOM_CATALOG[roomType];
    return {
      roomType,
      title: `${def.name} — Theoretical Entry`,
      field: 'Cosmic Simulation & Speculative Physics',
      theorySummary: def.description,
      alienTwist: 'Adapted across Levels 3–10 from tropical laser-sun gardens through Solaris oceans, Baroque paradox galleries, and Twin-Arc synthesis.',
      wikiTitle: 'Simulation hypothesis',
      wikiUrl: 'https://en.wikipedia.org/wiki/Simulation_hypothesis',
    };
  }
  return WIKI_DEFAULT;
}

export interface LoreEntry {
  id: string;
  tier: BaseTier;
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
    id: 'lore_helios_laser_sun',
    tier: 3,
    title: 'The Artificial Laser Sun & Tropical Hollow Earth',
    subtitle: 'Level 3 · Helios Garden',
    body: 'Below the obsidian caverns lies a lush tropical biosphere illuminated by orbital-mirror lasers focusing a miniature sun overhead. Ophanim wheels, Aqueous travelers, and Star Weirds bargain over ten shifting pocket dimensions inside sunlit glass markets.',
    unlockRoom: 'd3_portal_gate',
  },
  {
    id: 'lore_solaris_t4',
    tier: 4,
    title: 'Solaris Deep & Aqueous Cosmicism',
    subtitle: 'Level 4 · Sentient Ocean',
    body: 'A planetary ocean whispers memories back to visiting crews. Pandorum-style deep-pressure habitats shelter Aquatic civilizations trading tidal physics.',
  },
  {
    id: 'lore_kardashev_t5',
    tier: 5,
    title: 'Ophanim, Demons & Religious Fate Markets',
    subtitle: 'Level 5 · Kardashev I–V & Planck Scale',
    body: 'Interlocking seraphic rings and demonic archivists broker destinies inside micro-singularities beside solar-system and galaxy-sized docking slips.',
  },
  {
    id: 'lore_logos_t6',
    tier: 6,
    title: 'Esoterisms, Logos & Time-Hopping Spiders',
    subtitle: 'Level 6 · Missing Physics',
    body: 'Lost physical laws, intelligent universes, and silk-spinning chrono spiders bridge wormholes stitched with living biowares.',
  },
  {
    id: 'lore_looms_t7',
    tier: 7,
    title: 'Looms of Life & Sentient Matter',
    subtitle: 'Level 7 · Biosphere Weaving',
    body: 'Every wall wakes up: sentient trees weave biological looms directly into architecture while HD specimen reels cycle endlessly.',
  },
  {
    id: 'lore_paradox_t8',
    tier: 8,
    title: 'Baroque, Dalí, Moroccan & Pastel Paradoxes',
    subtitle: 'Level 8 · Living Art Cosmology',
    body: 'Constructibles wear distinct artistic eras—Baroque brass, melting Dalí horizons, Moroccan star-tilework, and pastel clouds—inhabited by living rivers, scrolls, stars, and fungi.',
  },
  {
    id: 'lore_erebus_t9',
    tier: 9,
    title: 'Erebus Inversion: The Dark Mirror',
    subtitle: 'Level 9 · Reversal',
    body: 'Every blessing forged across Levels 1–8 flips into its stark shadow counterpart—testing equilibrium across the dark cosmic abyss.',
  },
  {
    id: 'lore_synthesis_t10',
    tier: 10,
    title: 'Twin-Arc Synthesis Horizon',
    subtitle: 'Level 10 · Finale',
    body: 'Dark and luminous arcs merge into one balanced cosmology populated by dual-arc beings spanning every era before.',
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
  role?: 'producer' | 'consumer';
  produces?: SupplyKey[];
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
  dimensionIdx?: number; // 0..9 active random dimension for portal/market chambers
  artStyle?: string; // Baroque / Dalí / Moroccan / Pastel tag in Tier 8+
  trainCount?: number; // 1..4 active trains/vessels stationed in this transit/hangar hub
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
  sizeScale?: number; // L3+: 0.75x to 2.8x natural model scale variation
  walkSpeed?: number; // Individualized walking pace multiplier per species & agent
}

export interface SceneryActor {
  id: string;
  xCol: number;
  targetCol: number;
  speed: number;
  facing: -1 | 1;
  walkPhase: number;
  species:
    | 'reptilian'
    | 'noble'
    | 'tall_white'
    | 'atlantean'
    | 'ophanim'
    | 'aqueous'
    | 'star_weird'
    | 'living_river'
    | 'living_scroll'
    | 'living_star'
    | 'synthesis_being'
    | 'titan_homunculus';
  pauseTimer: number;
}

export interface TrainState {
  active: boolean;
  hubRoomId: string | null;
  xOffset: number;
  phase: 'approaching' | 'stopped' | 'departing' | 'away';
  timer: number;
  laneIndex?: number;
  direction?: 1 | -1;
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
  supplyRevenue?: number;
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
  serums: number;
  crystals: number;
  exotics: number;
  coolant: number;
  elixirs: number;
  hyper_foam: number;
  titans_tears: number;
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
  highestUnlockedTier: BaseTier;
  tier2Unlocked: boolean;
  canDescendToTier2: boolean;
  nextTier: BaseTier | null;
  tierDescentGoal: number;
  canDescendToNext: boolean;
  descendOfferDismissed: boolean;
  upperBaseCredits: number;
  upperBaseSimulatedDailyNet: number;
  upperBaseRemittancePerDay: number;
  upperBaseTotalRemitted: number;
  tierSavedCredits: Partial<Record<BaseTier, number>>;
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
  dailySupplyRevenue: number;
  dailyUpkeep: number;
  roomCount: number;
  elevatorCount: number;
  totalTrainsFleet: number;
  queuedCount: number;
  selectedRoomId: string | null;
  selectedShaftId: string | null;
  victoryShown: boolean;
  notifications: NotificationItem[];
  needs: BaseNeeds;
  supplies: BaseSupplies;
  supplyMarketPrices: Record<SupplyKey, number>;
  hotSupply: SupplyKey;
  autoSellSupplies: Partial<Record<SupplyKey, boolean>>;
  supplyUnitsSold: number;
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
  supplyUnitsSold?: number;
  dailySupplyRevenue?: number;
  autoSellSupplies?: Partial<Record<SupplyKey, boolean>>;
  policies?: BasePolicies;
  supplies?: BaseSupplies;
  ledger?: AccountingDay[];
}

export interface MetaSaveState {
  activeTier: BaseTier;
  highestUnlockedTier?: BaseTier;
  tier2Unlocked: boolean;
  tier1Credits: number;
  tier1SimulatedDailyNet: number;
  tier2TotalRemittedFromT1: number;
  tierCreditsMap?: Partial<Record<BaseTier, number>>;
  tierSimulatedNetMap?: Partial<Record<BaseTier, number>>;
}

export const STAR_THRESHOLDS = [
  { star: 1, minPop: 0, minRooms: 0, minResearch: 0, label: 'Outpost' },
  { star: 2, minPop: 10, minRooms: 6, minResearch: 10, label: 'Secret Base' },
  { star: 3, minPop: 18, minRooms: 9, minResearch: 25, label: 'Black Site' },
  { star: 4, minPop: 28, minRooms: 12, minResearch: 45, label: 'Deep Spire' },
  { star: 5, minPop: 38, minRooms: 15, minResearch: 70, label: 'Citadel' },
];
