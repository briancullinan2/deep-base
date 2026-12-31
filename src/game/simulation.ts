import {
  AccountingDay,
  ActiveEvent,
  Agent,
  AlienVariant,
  BaseNeeds,
  BasePolicies,
  BaseSupplies,
  BioPrinterState,
  BookingRequest,
  ELEVATOR_CAR_COST,
  ELEVATOR_COST_PER_FLOOR,
  ElevatorCar,
  ElevatorShaft,
  EventChoice,
  FLOOR_LABELS,
  FloatingText,
  GRID_COLS,
  GameSnapshot,
  GoalItem,
  MAX_CARS_PER_SHAFT,
  MAX_FLOOR,
  NotificationItem,
  PlacedRoom,
  ROOM_CATALOG,
  RoomInventory,
  RoomType,
  SaveData,
  STAR_THRESHOLDS,
  SpeciesType,
  TrainState,
} from './types';
import { soundEngine } from './audio';

const SAVE_KEY = 'deep_base_save_v3';

const BIO_VARIANTS: AlienVariant[] = ['jelly', 'serpent', 'starburst', 'embryo', 'insectoid'];

function variantLabel(v: AlienVariant): string {
  switch (v) {
    case 'jelly': return 'Aether Jelly';
    case 'serpent': return 'Orbital Serpent';
    case 'starburst': return 'Solaris Star';
    case 'embryo': return 'Psi-Pod Hybrid';
    case 'insectoid': return 'Mantis Drone';
    default: return 'Standard';
  }
}

const FIRST_NAMES: Record<SpeciesType, string[]> = {
  operative: ['Agent K', 'Agent J', 'Agent M', 'Agent O', 'Agent Zed', 'Agent V', 'Agent T', 'Agent W', 'Agent L', 'Agent R'],
  scientist: ['Dr. Chen', 'Dr. Aris', 'Dr. Patel', 'Dr. Lind', 'Dr. Novak', 'Dr. Okafor', 'Dr. Klein', 'Dr. Cho'],
  grey: ['Zet-4', 'Oris', 'Kael-9', 'Vex', 'Lumis', 'Taren', 'Solin', 'Nyx-2'],
  reptilian: ['Lord Vrak', 'Consul Ssar', 'Magister Keth', 'Archon Drak', 'Envoy Thul', 'Dignitary Zar'],
};

const ROLE_TITLES: Record<SpeciesType, string[]> = {
  operative: ['Field Handler', 'Tactical Trainer', 'Neuralyzer Tech', 'Armory Officer', 'Cover Archivist'],
  scientist: ['Xenobiologist', 'Bio-Printer Lead', 'Saucer Engineer', 'Cryo Specialist'],
  grey: ['Signal Envoy', 'Tech Auditor', 'Star Diplomat', 'Stasis Observer'],
  reptilian: ['Council Delegate', 'High Archon', 'Treaty Envoy', 'Elder Magistrate'],
};

const SPECIES_ACCENT: Record<SpeciesType, string> = {
  operative: '#CBD5E1',
  scientist: '#E2E8F0',
  grey: '#94A3B8',
  reptilian: '#86A85A',
};

const EVENT_POOL: Array<Omit<ActiveEvent, 'id'>> = [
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
    description: 'The main fusion reactor is running 18% above rated thermal output. You can sell excess power to a surface relay or vent safely.',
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
    title: 'Bio-Printer Specimen Anomaly',
    category: 'bio',
    description: 'Containment Tank 4 produced an unusually coherent bio-embryo ahead of schedule. Labs request direction.',
    choices: [
      {
        id: 'print_crew',
        label: 'Complete Incubation',
        effectText: '-260 CR · +2 Alien Scientists · +6 RP',
        creditsDelta: -260,
        rpDelta: 6,
        spawnSpecies: 'grey',
        spawnCount: 2,
      },
      {
        id: 'harvest',
        label: 'Catalog & Archive Sample',
        effectText: '+540 CR · +4 RP',
        creditsDelta: 540,
        rpDelta: 4,
      },
    ],
  },
  {
    title: 'Grey Ambassador Inspection',
    category: 'diplomacy',
    description: 'An orbital Grey delegation wants to tour your Bio Lab and inspect atmosphere quality before renewing their tech lease.',
    choices: [
      {
        id: 'full_tour',
        label: 'Grant Full Clearance',
        effectText: '+680 CR · +7 RP · +8% Satisfaction',
        creditsDelta: 680,
        rpDelta: 7,
        satisfactionDelta: 8,
      },
      {
        id: 'limited_tour',
        label: 'Restrict to Lobby Floor',
        effectText: '+240 CR · +2 RP',
        creditsDelta: 240,
        rpDelta: 2,
      },
    ],
  },
  {
    title: 'Surface Radar Ping',
    category: 'security',
    description: 'An unauthorized reconnaissance plane swept past the mountain ridge. Command recommends scrambling the beacon.',
    choices: [
      {
        id: 'scramble',
        label: 'Deploy Active Jamming',
        effectText: '-320 CR · +8% Satisfaction · Cover Safe',
        creditsDelta: -320,
        satisfactionDelta: 8,
        coverBoost: 10,
      },
      {
        id: 'blackout',
        label: 'Temporary Silence Drill',
        effectText: '+120 CR · -6% Satisfaction',
        creditsDelta: 120,
        satisfactionDelta: -6,
      },
    ],
  },
  {
    title: 'Maglev Charter Request',
    category: 'diplomacy',
    description: 'A deep-tunnel research consortium requests an unscheduled express arrival carrying high-spending specialists.',
    choices: [
      {
        id: 'approve_charter',
        label: 'Approve Express Slot',
        effectText: '+750 CR · +3 Visitors',
        creditsDelta: 750,
        spawnSpecies: 'scientist',
        spawnCount: 3,
      },
      {
        id: 'charge_surcharge',
        label: 'Charge Rush Surcharge',
        effectText: '+1,050 CR · -4% Satisfaction',
        creditsDelta: 1050,
        satisfactionDelta: -4,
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
    description: 'The Advanced Equipment Lab finished tuning a palm-sized plasma sidearm with extreme recoil. Scientists request live range clearance.',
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
  {
    title: 'Black-Suit Recruitment Drive',
    category: 'diplomacy',
    description: 'Three elite surface agents passed the blank-page exam and requested immediate induction at the Training Lab.',
    choices: [
      {
        id: 'induct_agents',
        label: 'Suit Up Recruits',
        effectText: '-300 CR · +3 MIB Agents · +5 RP',
        creditsDelta: -300,
        rpDelta: 5,
        spawnSpecies: 'operative',
        spawnCount: 3,
      },
      {
        id: 'defer_class',
        label: 'Defer to Next Quarter',
        effectText: '+350 CR · +4 Cover',
        creditsDelta: 350,
        coverBoost: 4,
      },
    ],
  },
];

const BOOKING_TEMPLATES: Array<{
  guestName: string;
  species: SpeciesType;
  targetType: RoomType;
  guestsCount: number;
  stayLabel: string;
  payoutCredits: number;
  payoutRp: number;
}> = [
  { guestName: 'Black-Suit Recruit Class', species: 'operative', targetType: 'training', guestsCount: 3, stayLabel: 'Tactical Drill', payoutCredits: 1080, payoutRp: 4 },
  { guestName: 'Midnight Snack Delegation', species: 'grey', targetType: 'breakroom', guestsCount: 2, stayLabel: 'Lounge Visit', payoutCredits: 920, payoutRp: 3 },
  { guestName: 'Botanical Harvest Inspection', species: 'scientist', targetType: 'hydrofarm', guestsCount: 2, stayLabel: 'Farm Tour', payoutCredits: 1040, payoutRp: 5 },
  { guestName: 'Armory Field Inspection', species: 'operative', targetType: 'armory', guestsCount: 2, stayLabel: 'Tech Audit', payoutCredits: 1380, payoutRp: 6 },
  { guestName: 'Neuralyzer Cover Debrief', species: 'grey', targetType: 'memory', guestsCount: 2, stayLabel: 'Memory Wipe', payoutCredits: 1290, payoutRp: 5 },
  { guestName: 'Orbital Interceptor Crew', species: 'operative', targetType: 'hangar', guestsCount: 3, stayLabel: 'Refit Bay', payoutCredits: 2200, payoutRp: 9 },
  { guestName: 'Aether Resonance Audit', species: 'reptilian', targetType: 'aether', guestsCount: 3, stayLabel: 'Free Energy', payoutCredits: 3200, payoutRp: 14 },
  { guestName: 'Nordic Telemetry Team', species: 'operative', targetType: 'command', guestsCount: 3, stayLabel: '1-Day Ops', payoutCredits: 950, payoutRp: 2 },
  { guestName: 'Vega Bio-Research Cohort', species: 'scientist', targetType: 'research', guestsCount: 2, stayLabel: '2-Day Lab', payoutCredits: 1180, payoutRp: 6 },
  { guestName: 'Zeta Envoy Delegation', species: 'grey', targetType: 'research', guestsCount: 2, stayLabel: '1-Day Audit', payoutCredits: 1320, payoutRp: 7 },
  { guestName: 'Surface Contractor Crew', species: 'operative', targetType: 'quarters', guestsCount: 4, stayLabel: 'Overnight', payoutCredits: 780, payoutRp: 1 },
  { guestName: 'Sub-Crust Culinary Tour', species: 'scientist', targetType: 'mess', guestsCount: 3, stayLabel: 'Dinner Block', payoutCredits: 860, payoutRp: 2 },
  { guestName: 'Grey Treaty Mission', species: 'grey', targetType: 'embassy', guestsCount: 3, stayLabel: 'Summit', payoutCredits: 1750, payoutRp: 9 },
  { guestName: 'High Archon Conclave', species: 'reptilian', targetType: 'reptilian', guestsCount: 3, stayLabel: 'VIP Council', payoutCredits: 2450, payoutRp: 10 },
  { guestName: 'Cryo Preservation Grant', species: 'grey', targetType: 'vault', guestsCount: 2, stayLabel: 'Stasis Block', payoutCredits: 2150, payoutRp: 12 },
];

let uidCounter = 1;
function nextId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}`;
}

export class GameSimulation {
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
  public victoryShown = false;

  public rooms: PlacedRoom[] = [];
  public shafts: ElevatorShaft[] = [];
  public agents: Agent[] = [];
  public floatingTexts: FloatingText[] = [];
  public notifications: NotificationItem[] = [];
  public satisfactionHistory: number[] = [86, 88, 90];

  public claimedGoalIds: string[] = [];
  public acceptedBookingCount = 0;
  public printedCount = 0;
  public bioPrintCooldown = 0;
  public grantCooldown = 0;
  public temporaryCoverBonus = 0;

  public policies: BasePolicies = {
    reactorMode: 'balanced',
    tariffMode: 'standard',
    shiftMode: 'continuous',
    shuttleMode: 'standard',
    autoAcceptBookings: false,
    autoHarvestFarms: true,
  };

  public supplies: BaseSupplies = {
    food: 18,
    snacks: 14,
    parts: 12,
    pairedCouples: 1,
    pairProgress: 0,
  };

  public bookings: BookingRequest[] = [];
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
  };
  public trains: Record<string, TrainState> = {};

  public getTrainState(roomId: string): TrainState | null {
    return this.trains[roomId] ?? (this.train.hubRoomId === roomId ? this.train : null);
  }

  private ensureTrainState(roomId: string, initialTimer: number): TrainState {
    if (!this.trains[roomId]) {
      this.trains[roomId] = {
        active: true,
        hubRoomId: roomId,
        xOffset: -1.9,
        phase: 'away',
        timer: initialTimer,
      };
    }
    return this.trains[roomId];
  }

  public simTime = 0;
  private spawnTimer = 1.2;
  private eventTimer = 22;
  private bookingTimer = 8;
  private energyTickAccum = 0;
  private lastDayProcessed = 1;
  private lastStarRating = 1;
  private autoSaveTimer = 15;

  constructor() {
    this.initStarterBase();
  }

  public initStarterBase(): void {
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
    this.victoryShown = false;
    this.lastDayProcessed = 1;
    this.lastStarRating = 1;
    this.selectedRoomId = null;
    this.selectedShaftId = null;
    this.floatingTexts = [];
    this.notifications = [];
    this.agents = [];
    this.satisfactionHistory = [88, 90, 91];
    this.claimedGoalIds = [];
    this.acceptedBookingCount = 0;
    this.printedCount = 0;
    this.bioPrintCooldown = 0;
    this.grantCooldown = 0;
    this.temporaryCoverBonus = 0;
    this.activeEvent = null;
    this.eventTimer = 20;
    this.bookingTimer = 10;
    this.energyTickAccum = 0;

    this.policies = {
      reactorMode: 'balanced',
      tariffMode: 'standard',
      shiftMode: 'continuous',
      shuttleMode: 'standard',
      autoAcceptBookings: false,
      autoHarvestFarms: true,
    };

    this.supplies = {
      food: 18,
      snacks: 14,
      parts: 12,
      pairedCouples: 1,
      pairProgress: 0,
    };

    // Starter accounting baseline so ledger chart has instant context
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

    // Primary left-hand brass elevator shaft matching the cross-section illustration
    this.shafts = [
      {
        id: nextId('shaft'),
        col: 3,
        topFloor: 0,
        bottomFloor: 5,
        cars: [this.createCar(1), this.createCar(4)],
      },
    ];

    // Recognizable layout matching the poster levels 01–05 + Utilities, Training Lab, Break Room & Hydro-Farm!
    this.rooms = [
      this.createRoom('lobby', 0, 4, 1),
      this.createRoom('command', 1, 4, 1),
      this.createRoom('training', 1, 12, 1),
      this.createRoom('quarters', 2, 4, 1),
      this.createRoom('mess', 2, 8, 1),
      this.createRoom('breakroom', 2, 12, 1),
      this.createRoom('utilities', 2, 16, 1),
      this.createRoom('research', 3, 4, 1),
      this.createRoom('hydrofarm', 3, 10, 1),
      this.createRoom('quarters', 3, 16, 1),
      this.createRoom('transit', 4, 4, 1),
      this.createRoom('power', 5, 4, 1),
    ];

    this.trains = {};
    this.rooms
      .filter((r) => r.type === 'transit')
      .forEach((hub, idx) => {
        this.trains[hub.id] = {
          active: true,
          hubRoomId: hub.id,
          xOffset: -1.8,
          phase: 'away',
          timer: 4.5 + idx * 4,
        };
      });
    const firstHub = this.rooms.find((r) => r.type === 'transit');
    this.train = firstHub
      ? this.trains[firstHub.id]
      : {
          active: false,
          hubRoomId: null,
          xOffset: -1.8,
          phase: 'away',
          timer: 4.5,
        };

    // Populate initial incoming bookings immediately
    this.bookings = [];
    this.generateBooking(BOOKING_TEMPLATES[0]);
    this.generateBooking(BOOKING_TEMPLATES[1]);
    this.generateBooking(BOOKING_TEMPLATES[2]);

    // Seed an active lively initial population showcasing 3D aliens & MIB agents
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
    this.pushNotification('Deep Base online. Click any room for Inventory & Automation toggles!', 'info');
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
      capacity: 6,
      doorOpen: 0,
    };
  }

  private createDefaultInventory(type: RoomType): RoomInventory | undefined {
    switch (type) {
      case 'mess':
        return {
          supplyType: 'food',
          label: 'Food Supply',
          stock: 8,
          maxStock: 12,
          autoAction: false,
          manualLabel: 'Restock Food Supply',
          autoLabel: 'Auto-restock food when supply comes in',
          restockCost: 85,
        };
      case 'breakroom':
        return {
          supplyType: 'snacks',
          label: 'Snacks & Espresso',
          stock: 6,
          maxStock: 10,
          autoAction: false,
          manualLabel: 'Restock Snacks',
          autoLabel: 'Auto-restock snacks when supply comes in',
          restockCost: 70,
        };
      case 'hydrofarm':
        return {
          supplyType: 'food',
          label: 'Ripe Crops',
          stock: 4,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Harvest Food & Snacks',
          autoLabel: 'Auto-harvest & route to Mess/Lounge',
          restockCost: 0,
        };
      case 'armory':
        return {
          supplyType: 'parts',
          label: 'Gadget Parts',
          stock: 5,
          maxStock: 8,
          autoAction: false,
          manualLabel: 'Restock Parts',
          autoLabel: 'Auto-restock gear parts from supply',
          restockCost: 110,
        };
      case 'training':
        return {
          supplyType: 'parts',
          label: 'Ammo & Targets',
          stock: 6,
          maxStock: 10,
          autoAction: false,
          manualLabel: 'Restock Training Kits',
          autoLabel: 'Auto-restock kits from supply',
          restockCost: 90,
        };
      case 'utilities':
        return {
          supplyType: 'parts',
          label: 'Filter Cells',
          stock: 6,
          maxStock: 10,
          autoAction: true,
          manualLabel: 'Fabricate Parts',
          autoLabel: 'Auto-fabricate supply parts',
          restockCost: 0,
        };
      case 'quarters':
        return {
          supplyType: 'snacks',
          label: 'Welcome Packs',
          stock: 6,
          maxStock: 10,
          autoAction: false,
          manualLabel: 'Restock Linen & Snacks',
          autoLabel: 'Auto-stock guest suites for pairing',
          restockCost: 60,
        };
      default:
        return undefined;
    }
  }

  private createDefaultBioPrinter(type: RoomType): BioPrinterState | undefined {
    if (type !== 'research' && type !== 'vault') return undefined;
    const variant = BIO_VARIANTS[Math.floor(Math.random() * BIO_VARIANTS.length)];
    return {
      phase: 'idle',
      progress: 0,
      targetSpecies: 'grey',
      targetVariant: variant,
      autoPrint: false,
    };
  }

  private createRoom(type: RoomType, floor: number, col: number, level = 1): PlacedRoom {
    const def = ROOM_CATALOG[type];
    return {
      id: nextId('room'),
      type,
      floor,
      col,
      width: def.width,
      level,
      occupantIds: [],
      totalRevenue: 0,
      totalVisits: 0,
      powered: true,
      rpProgress: 0,
      builtAtDay: this.day,
      specimenSeed: Math.floor(Math.random() * 10000),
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

  public hasSave(): boolean {
    try {
      return Boolean(
        localStorage.getItem(SAVE_KEY) ||
        localStorage.getItem('deep_base_save_v2') ||
        localStorage.getItem('deep_base_save_v1')
      );
    } catch {
      return false;
    }
  }

  public saveToLocal(): boolean {
    try {
      const payload: SaveData = {
        version: 3,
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
        policies: { ...this.policies },
        supplies: { ...this.supplies },
        ledger: this.ledger.slice(-14),
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  public loadFromLocal(): boolean {
    try {
      const raw =
        localStorage.getItem(SAVE_KEY) ||
        localStorage.getItem('deep_base_save_v2') ||
        localStorage.getItem('deep_base_save_v1');
      if (!raw) return false;
      const data = JSON.parse(raw) as SaveData;
      if (!data || !Array.isArray(data.rooms) || !Array.isArray(data.shafts)) return false;
      this.credits = data.credits;
      this.research = data.research;
      this.day = data.day;
      this.hour = data.hour;
      this.totalVisits = data.totalVisits;
      this.dailyIncome = data.dailyIncome || 0;
      this.victoryShown = Boolean(data.victoryShown);
      this.rooms = data.rooms
        .filter((r) => Boolean(ROOM_CATALOG[r.type]))
        .map((r) => ({
          ...r,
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
        autoHarvestFarms: data.policies?.autoHarvestFarms ?? true,
      };
      this.supplies = data.supplies ?? {
        food: 18,
        snacks: 14,
        parts: 12,
        pairedCouples: 1,
        pairProgress: 0,
      };
      this.ledger = data.ledger?.length ? data.ledger : this.ledger;
      this.agents = [];
      this.floatingTexts = [];
      this.activeEvent = null;
      this.lastDayProcessed = this.day;
      this.selectedRoomId = null;
      this.selectedShaftId = null;
      this.trains = {};
      this.rooms
        .filter((r) => r.type === 'transit')
        .forEach((hub, idx) => {
          this.ensureTrainState(hub.id, 3.5 + idx * 3.5);
        });
      const firstHub = this.rooms.find((r) => r.type === 'transit');
      this.train = firstHub
        ? this.trains[firstHub.id]
        : {
            active: false,
            hubRoomId: null,
            xOffset: -1.8,
            phase: 'away',
            timer: 4.5,
          };
      this.recomputePower();
      this.bookings = [];
      this.generateBooking();
      this.generateBooking();
      this.spawnAgent('operative', 0, 6, 'command');
      this.spawnAgent('scientist', 2, 5, 'research');
      this.spawnAgent('grey', 4, 6, 'research', 'jelly');
      this.pushNotification('Saved base loaded.', 'success');
      return true;
    } catch {
      return false;
    }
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
      used += s.cars.length * 2;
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
    const activeRooms = this.rooms.filter((r) => r.type !== 'hallway' && r.type !== 'lobby').length;
    return {
      lodgingCap,
      lodgingNeed: Math.max(4, pop),
      rationCap,
      rationNeed: Math.max(4, Math.ceil(pop * 0.9)),
      utilityCap,
      utilityNeed: Math.max(8, activeRooms * 3 + Math.floor(pop * 0.6)),
      coverCap,
      coverNeed: Math.max(10, activeRooms * 3 + this.rooms.filter((r) => r.type === 'reptilian' || r.type === 'embassy').length * 6),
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
    if (this.policies.shuttleMode === 'express') total += 160;
    return Math.round(total * shiftUpkeepMult);
  }

  public setPolicy<K extends keyof BasePolicies>(key: K, value: BasePolicies[K]): void {
    this.policies[key] = value;
    this.recomputePower();
    soundEngine.playClick();
    this.saveToLocal();
  }

  private recomputePower(): void {
    const { produced } = this.getPowerStats();
    let remaining = produced;
    const priority: RoomType[] = [
      'lobby',
      'aether',
      'zeropoint',
      'power',
      'utilities',
      'hydrofarm',
      'transit',
      'command',
      'training',
      'armory',
      'memory',
      'research',
      'vault',
      'quarters',
      'mess',
      'breakroom',
      'hangar',
      'embassy',
      'reptilian',
      'hallway',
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
    const powerRoomCount = this.rooms.filter((r) => r.type === 'power' || r.type === 'zeropoint' || r.type === 'aether').length;
    const upgradedPower = this.rooms.some((r) => (r.type === 'power' || r.type === 'zeropoint' || r.type === 'aether') && r.level >= 2);
    const hasCouncil = this.rooms.some((r) => r.type === 'reptilian');
    const avgSat =
      this.agents.length > 0
        ? Math.round(this.agents.reduce((s, a) => s + a.happiness, 0) / this.agents.length)
        : 88;
    const rating = this.computeRating();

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

    const hasArmory = this.rooms.some((r) => r.type === 'armory');
    const hasMemory = this.rooms.some((r) => r.type === 'memory');
    const hasHydrofarm = this.rooms.some((r) => r.type === 'hydrofarm');
    const hasAether = this.rooms.some((r) => r.type === 'aether');
    const breakroomStocked = this.rooms.some((r) => r.type === 'breakroom' && (r.inventory?.stock ?? 0) >= 8);
    return [
      make(
        'build_hydrofarm',
        'Run Underground Hydro-Farm',
        'Tap your Hydro-Farm to harvest fresh Food & Snacks, or enable auto-harvest so Mess & Break Room stay stocked.',
        hasHydrofarm ? 1 : 0,
        1,
        900,
        3
      ),
      make(
        'stock_breakroom',
        'Restock Snack Lounge',
        'Select your Break Room & Snacks chamber and restock snacks (or enable auto-restock when supply arrives).',
        breakroomStocked ? 1 : 0,
        1,
        750,
        2
      ),
      make(
        'first_booking',
        'Accept First Delegation Booking',
        'Open Manage → Bookings and accept an incoming group reservation for guaranteed credits.',
        this.acceptedBookingCount,
        1,
        1200,
        3
      ),
      make(
        'build_armory',
        'Build Advanced Equipment Lab',
        'Unlocked at 6 RP. Place the weapon wall & saucer workbench to earn tech credits and RP.',
        hasArmory ? 1 : 0,
        1,
        1600,
        5
      ),
      make(
        'build_memory',
        'Open Neuralyzer Bureau',
        'Reach 10 RP and build the Neuralyzer Bureau to keep Cover high and run witness debriefs.',
        hasMemory ? 1 : 0,
        1,
        1800,
        6
      ),
      make(
        'boost_energy',
        'Expand Energy Capacity',
        'Build a 2nd Power Core or upgrade your existing Power Core to Tier 2 to earn surplus grid credits.',
        upgradedPower ? 2 : powerRoomCount,
        2,
        1500,
        5
      ),
      make(
        'print_life',
        'Bio-Print New Resident',
        'Open Manage → Roster and grow a new MIB Agent, Scientist, or Grey in your Bio Lab.',
        this.printedCount,
        1,
        950,
        4
      ),
      make(
        'alien_satisfaction',
        'Hit 85% Base Satisfaction',
        'Balance Lodging, Rations, Utilities, and elevator wait times so aliens tip bonus credits.',
        avgSat,
        85,
        1400,
        5,
        '%'
      ),
      make(
        'build_council',
        'Build Alien Conference Hall',
        'Reach 24 RP in Bio Labs, then build the gilded Reptilian Chambers on Level 04+.',
        hasCouncil ? 1 : 0,
        1,
        3000,
        12
      ),
      make(
        'build_aether',
        'Construct Free Energy Harvester',
        'Reach 65 RP and build the toroidal Free Energy Harvester on Level 06–09 below Zero-Point for +260 MW free power.',
        hasAether ? 1 : 0,
        1,
        5200,
        18
      ),
      make(
        'reach_3star',
        'Reach 3-Star Black Site',
        'Grow rooms, population, and Research Points to unlock Black Site clearance.',
        rating,
        3,
        4500,
        15,
        '★'
      ),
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
    this.pushNotification(`Goal claimed: +${goal.rewardCredits.toLocaleString()} CR · +${goal.rewardRp} RP`, 'success');
    this.saveToLocal();
    return true;
  }

  public generateBooking(templateOverride?: (typeof BOOKING_TEMPLATES)[number]): void {
    const pendingCount = this.bookings.filter((b) => b.status === 'pending').length;
    if (pendingCount >= 4) return;
    const availableTypes = new Set(this.rooms.map((r) => r.type));
    const eligible = BOOKING_TEMPLATES.filter((t) => availableTypes.has(t.targetType));
    const pool = eligible.length > 0 ? eligible : BOOKING_TEMPLATES.slice(0, 4);
    const tpl = templateOverride ?? pool[Math.floor(Math.random() * pool.length)];

    const newBooking: BookingRequest = {
      id: nextId('bk'),
      ...tpl,
      expiresInSec: 95 + Math.floor(Math.random() * 40),
      status: 'pending',
    };
    this.bookings.unshift(newBooking);
    if (this.bookings.length > 6) this.bookings.length = 6;

    // Auto-accept when policy checkbox is enabled and target room exists
    if (this.policies.autoAcceptBookings && availableTypes.has(newBooking.targetType)) {
      this.acceptBooking(newBooking.id);
    }
  }

  public acceptBooking(bookingId: string): boolean {
    const booking = this.bookings.find((b) => b.id === bookingId && b.status === 'pending');
    if (!booking) return false;
    const targetRoom = this.rooms.find((r) => r.type === booking.targetType) ?? this.rooms.find((r) => r.type !== 'lobby' && r.type !== 'hallway');
    if (!targetRoom) {
      soundEngine.playError();
      this.pushNotification(`Build ${ROOM_CATALOG[booking.targetType].shortName} first.`, 'warning');
      return false;
    }

    booking.status = 'accepted';
    this.acceptedBookingCount += 1;
    // Pay 50% deposit upfront, 50% completion bonus quickly
    const deposit = Math.round(booking.payoutCredits * 0.5);
    const balance = booking.payoutCredits - deposit;
    this.credits += deposit;
    this.dailyBookingRevenue += deposit;
    this.dailyIncome += deposit;
    this.research += booking.payoutRp;
    targetRoom.totalRevenue += booking.payoutCredits;

    for (let i = 0; i < booking.guestsCount; i += 1) {
      this.spawnAgent(booking.species, 0, 5.5 + i * 0.6, targetRoom.type);
    }

    this.addFloatingText(`+${deposit.toLocaleString()} CR`, targetRoom.col + targetRoom.width / 2, targetRoom.floor, '#2DD4BF');
    this.pushNotification(`Accepted: ${booking.guestName} (+${booking.payoutCredits.toLocaleString()} CR total)`, 'success');
    soundEngine.playCash();

    // Schedule balance payment shortly after arrival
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

    if (room.type === 'hydrofarm') {
      const foodGain = 4 + Math.max(0, Math.floor(inv.stock * 0.5)) + (room.level - 1) * 2;
      const snackGain = 3 + (room.level - 1) * 2;
      this.supplies.food = Math.min(99, this.supplies.food + foodGain);
      this.supplies.snacks = Math.min(99, this.supplies.snacks + snackGain);
      inv.stock = Math.max(1, Math.min(inv.maxStock, inv.stock + 2));
      this.addFloatingText(`+${foodGain} Food · +${snackGain} Snacks`, room.col + room.width * 0.5, room.floor, '#4ADE80');
      this.pushNotification(`Harvested +${foodGain} Food & +${snackGain} Snacks into Base Supply.`, 'success');
      soundEngine.playCash();
      this.saveToLocal();
      return true;
    }

    if (room.type === 'utilities') {
      const partsGain = 4 + (room.level - 1) * 2;
      this.supplies.parts = Math.min(99, this.supplies.parts + partsGain);
      inv.stock = inv.maxStock;
      this.addFloatingText(`+${partsGain} Parts`, room.col + room.width * 0.5, room.floor, '#67E8F9');
      this.pushNotification(`Fabricated +${partsGain} Maintenance Parts into Base Supply.`, 'success');
      soundEngine.playBuild();
      this.saveToLocal();
      return true;
    }

    if (inv.stock >= inv.maxStock) {
      soundEngine.playClick();
      this.pushNotification(`${inv.label} is already fully stocked.`, 'info');
      return false;
    }

    const needed = inv.maxStock - inv.stock;
    const available = this.supplies[inv.supplyType];
    if (available > 0) {
      const pull = Math.min(needed, available);
      this.supplies[inv.supplyType] -= pull;
      inv.stock += pull;
      this.addFloatingText(`Restocked +${pull}`, room.col + room.width * 0.5, room.floor, '#2DD4BF');
      this.pushNotification(`Moved ${pull} ${inv.supplyType} from supply to ${ROOM_CATALOG[room.type].shortName}.`, 'success');
      soundEngine.playClick();
      this.saveToLocal();
      return true;
    }

    // Fallback: order emergency delivery for credits
    if (this.credits < inv.restockCost) {
      soundEngine.playError();
      this.pushNotification(`Need ${inv.restockCost} CR or harvest ${inv.supplyType} first.`, 'warning');
      return false;
    }
    this.credits -= inv.restockCost;
    inv.stock = inv.maxStock;
    this.addFloatingText(`-${inv.restockCost} CR · Stocked`, room.col + room.width * 0.5, room.floor, '#EAB656');
    this.pushNotification(`Emergency delivery restocked ${ROOM_CATALOG[room.type].shortName}.`, 'success');
    soundEngine.playCash();
    this.saveToLocal();
    return true;
  }

  public toggleRoomAutoAction(roomId: string): void {
    const room = this.rooms.find((r) => r.id === roomId);
    if (!room || !room.inventory) return;
    room.inventory.autoAction = !room.inventory.autoAction;
    if (room.type === 'hydrofarm') {
      this.policies.autoHarvestFarms = room.inventory.autoAction;
    }
    soundEngine.playClick();
    this.saveToLocal();
  }

  public startBioPrint(roomId: string, species: SpeciesType = 'grey', variant?: AlienVariant): boolean {
    const lab = this.rooms.find((r) => r.id === roomId && (r.type === 'research' || r.type === 'vault'));
    if (!lab || !lab.bioPrinter) return false;
    if (!lab.powered) {
      soundEngine.playError();
      this.pushNotification('Power up this Bio Lab before printing.', 'warning');
      return false;
    }
    if (lab.bioPrinter.phase !== 'idle') {
      soundEngine.playError();
      this.pushNotification('Bio-Printer tank is currently cycling.', 'info');
      return false;
    }
    const cost = species === 'grey' ? 680 : species === 'reptilian' ? 950 : species === 'scientist' ? 420 : 320;
    if (this.credits < cost) {
      soundEngine.playError();
      this.pushNotification(`Need ${cost} CR to bio-print ${species}.`, 'warning');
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
    this.pushNotification(`Tank incubating ${species === 'operative' ? 'MIB Agent' : variantLabel(chosenVariant)}...`, 'info');
    soundEngine.playBuild();
    this.saveToLocal();
    return true;
  }

  public toggleBioPrinterAuto(roomId: string): void {
    const lab = this.rooms.find((r) => r.id === roomId && r.bioPrinter);
    if (!lab || !lab.bioPrinter) return;
    lab.bioPrinter.autoPrint = !lab.bioPrinter.autoPrint;
    soundEngine.playClick();
    this.saveToLocal();
  }

  public bioPrintAgent(species: SpeciesType, variant?: AlienVariant): boolean {
    const idleLab = this.rooms.find(
      (r) => (r.type === 'research' || r.type === 'vault') && r.powered && r.bioPrinter?.phase === 'idle'
    );
    if (idleLab) {
      return this.startBioPrint(idleLab.id, species, variant);
    }
    const anyLab = this.rooms.find((r) => (r.type === 'research' || r.type === 'vault') && r.powered);
    if (!anyLab) {
      soundEngine.playError();
      this.pushNotification('Build a powered Bio Lab to print new life.', 'warning');
      return false;
    }
    soundEngine.playError();
    this.pushNotification('Bio-Printer tank is currently incubating — wait for hatch to open.', 'info');
    return false;
  }

  public requestEmergencyGrant(): boolean {
    if (this.grantCooldown > 0) {
      soundEngine.playError();
      return false;
    }
    const commandCount = this.rooms.filter((r) => r.type === 'command' && r.powered).length;
    const amount = 1600 + commandCount * 500;
    this.credits += amount;
    this.dailyIncome += amount;
    this.dailyBookingRevenue += amount;
    this.grantCooldown = 45;
    this.pushNotification(`Command Grant wired: +${amount.toLocaleString()} CR`, 'success');
    soundEngine.playCash();
    this.saveToLocal();
    return true;
  }

  public resolveEvent(choiceId: string): void {
    if (!this.activeEvent) return;
    const choice: EventChoice | undefined = this.activeEvent.choices.find((c) => c.id === choiceId);
    if (!choice) return;

    if (choice.creditsDelta && choice.creditsDelta < 0 && this.credits < -choice.creditsDelta) {
      soundEngine.playError();
      this.pushNotification(`Need ${(-choice.creditsDelta).toLocaleString()} CR for that option.`, 'warning');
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
        this.spawnAgent(choice.spawnSpecies, 0, 5.5 + i * 0.6);
      }
    }

    soundEngine.playUpgradeStar();
    this.pushNotification(`${this.activeEvent.title}: ${choice.label}`, 'info');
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
    const def = ROOM_CATALOG[type];
    if (floor < def.minFloor || floor > def.maxFloor) {
      return { ok: false, reason: `Requires level ${FLOOR_LABELS[def.minFloor]}–${FLOOR_LABELS[def.maxFloor]}` };
    }
    if (this.research < def.unlockRp) {
      return { ok: false, reason: `Requires ${def.unlockRp} RP` };
    }
    if (col < 0 || col + def.width > GRID_COLS) {
      return { ok: false, reason: 'Out of excavation bounds' };
    }
    if (this.credits < def.cost) {
      return { ok: false, reason: `Need ${def.cost.toLocaleString()} CR` };
    }
    for (const r of this.rooms) {
      if (r.floor !== floor) continue;
      const overlap = col < r.col + r.width && col + def.width > r.col;
      if (overlap) return { ok: false, reason: 'Space occupied' };
    }
    for (const s of this.shafts) {
      if (floor >= s.topFloor && floor <= s.bottomFloor) {
        if (s.col >= col && s.col < col + def.width) {
          return { ok: false, reason: 'Blocked by elevator shaft' };
        }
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
    const def = ROOM_CATALOG[type];
    this.credits -= def.cost;
    const room = this.createRoom(type, floor, col, 1);
    this.rooms.push(room);
    if (type === 'transit') {
      const ts = this.ensureTrainState(room.id, 2.5);
      if (!this.train.hubRoomId) {
        this.train = ts;
      }
    }
    this.recomputePower();
    this.addFloatingText(`-${def.cost.toLocaleString()} CR`, col + def.width / 2, floor, '#EAB656');
    soundEngine.playBuild();
    this.selectedRoomId = room.id;
    this.selectedShaftId = null;
    this.saveToLocal();
    return true;
  }

  public canPlaceElevator(floor: number, col: number): { ok: boolean; reason?: string; cost: number; mode: 'extend' | 'new' } {
    if (floor < 0 || floor > MAX_FLOOR) return { ok: false, reason: 'Out of bounds', cost: 0, mode: 'new' };
    if (col < 0 || col >= GRID_COLS) return { ok: false, reason: 'Out of bounds', cost: 0, mode: 'new' };

    for (const r of this.rooms) {
      if (r.floor === floor && col >= r.col && col < r.col + r.width) {
        return { ok: false, reason: 'Clear room first', cost: 0, mode: 'new' };
      }
    }

    const existing = this.shafts.find((s) => s.col === col);
    if (existing) {
      if (floor >= existing.topFloor && floor <= existing.bottomFloor) {
        return { ok: false, reason: 'Shaft already exists here', cost: 0, mode: 'extend' };
      }
      const delta = floor < existing.topFloor ? existing.topFloor - floor : floor - existing.bottomFloor;
      const cost = delta * ELEVATOR_COST_PER_FLOOR;
      if (this.credits < cost) return { ok: false, reason: `Need ${cost.toLocaleString()} CR`, cost, mode: 'extend' };
      return { ok: true, cost, mode: 'extend' };
    }

    const span = Math.max(2, floor + 1);
    const cost = span * ELEVATOR_COST_PER_FLOOR + 450;
    if (this.credits < cost) {
      return { ok: false, reason: `Need ${cost.toLocaleString()} CR`, cost, mode: 'new' };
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

    const existing = this.shafts.find((s) => s.col === col);
    if (existing) {
      if (floor < existing.topFloor) existing.topFloor = floor;
      if (floor > existing.bottomFloor) existing.bottomFloor = floor;
      this.credits -= check.cost;
      this.addFloatingText(`-${check.cost.toLocaleString()} CR`, col + 0.5, floor, '#EAB656');
      soundEngine.playBuild();
      this.selectedShaftId = existing.id;
      this.selectedRoomId = null;
      this.saveToLocal();
      return true;
    }

    const maxStart = Math.max(1, floor);
    for (let f = 0; f <= maxStart; f += 1) {
      if (this.rooms.some((r) => r.floor === f && col >= r.col && col < r.col + r.width)) {
        soundEngine.playError();
        this.pushNotification(`Shaft blocked on level ${FLOOR_LABELS[f]}`, 'warning');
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
    this.addFloatingText(`-${check.cost.toLocaleString()} CR`, col + 0.5, floor, '#EAB656');
    soundEngine.playBuild();
    this.selectedShaftId = shaft.id;
    this.selectedRoomId = null;
    this.saveToLocal();
    return true;
  }

  public addElevatorCar(shaftId: string): boolean {
    const shaft = this.shafts.find((s) => s.id === shaftId);
    if (!shaft) return false;
    if (shaft.cars.length >= MAX_CARS_PER_SHAFT) {
      soundEngine.playError();
      this.pushNotification('Shaft at maximum car capacity.', 'warning');
      return false;
    }
    if (this.credits < ELEVATOR_CAR_COST) {
      soundEngine.playError();
      this.pushNotification(`Need ${ELEVATOR_CAR_COST.toLocaleString()} CR for extra car.`, 'warning');
      return false;
    }
    this.credits -= ELEVATOR_CAR_COST;
    const startFloor = Math.round((shaft.topFloor + shaft.bottomFloor) / 2);
    shaft.cars.push(this.createCar(startFloor));
    this.recomputePower();
    this.addFloatingText(`+1 Car`, shaft.col + 0.5, startFloor, '#38BDF8');
    soundEngine.playBuild();
    this.saveToLocal();
    return true;
  }

  public upgradeRoom(roomId: string): boolean {
    const room = this.rooms.find((r) => r.id === roomId);
    if (!room || room.type === 'lobby' || room.type === 'hallway') return false;
    if (room.level >= 3) {
      soundEngine.playError();
      return false;
    }
    const def = ROOM_CATALOG[room.type];
    const cost = Math.round(def.cost * (room.level === 1 ? 0.65 : 1.1));
    if (this.credits < cost) {
      soundEngine.playError();
      this.pushNotification(`Need ${cost.toLocaleString()} CR to upgrade.`, 'warning');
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
    const roomIdx = this.rooms.findIndex((r) => r.floor === floor && col >= r.col && col < r.col + r.width);
    if (roomIdx >= 0) {
      const room = this.rooms[roomIdx];
      if (room.type === 'lobby') {
        soundEngine.playError();
        this.pushNotification('Surface Outpost cannot be demolished.', 'warning');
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
      if (this.train.hubRoomId === room.id) {
        const nextHub = this.rooms.find((r) => r.type === 'transit');
        this.train = nextHub
          ? this.ensureTrainState(nextHub.id, 4.0)
          : {
              active: false,
              hubRoomId: null,
              xOffset: -1.8,
              phase: 'away',
              timer: 4.5,
            };
      }
      this.recomputePower();
      this.addFloatingText(`+${refund.toLocaleString()} CR`, room.col + room.width / 2, room.floor, '#86EFAC');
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
    const room = this.rooms.find((r) => r.floor === floor && col >= r.col && col < r.col + r.width);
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
      case 'quarters': return 'Rest';
      case 'mess': return 'Rations';
      case 'breakroom': return 'Snacks';
      case 'hydrofarm': return 'Harvest';
      case 'research':
      case 'vault': return 'Bio-Lab';
      case 'command': return 'Briefing';
      case 'training': return 'Drills';
      case 'armory': return 'Gear';
      case 'memory': return 'Debrief';
      case 'hangar': return 'Flight';
      case 'power':
      case 'zeropoint': return 'Reactor';
      case 'aether': return 'Free Energy';
      case 'utilities': return 'Utilities';
      case 'embassy':
      case 'reptilian': return 'Summit';
      default: return 'Transit';
    }
  }

  /**
   * Q3-style fuzzy utility ranking: multiplies weighted desirability across
   * species affinity, need urgency, room inventory fullness, power state,
   * vertical distance cost, crowding penalty, and subtle stochastic tie-break.
   */
  private rankDestinationRoomsQ3(
    species: SpeciesType,
    currentFloor: number,
    happiness = 85
  ): { room: PlacedRoom; score: number; reason: string } | null {
    const reachable = this.getReachableFloorsFrom(currentFloor);
    const candidates = this.rooms.filter((r) => {
      if (r.type === 'lobby' || r.type === 'hallway' || r.type === 'transit') return false;
      if (!reachable.includes(r.floor)) return false;
      const cap = ROOM_CATALOG[r.type].capacity + (r.level - 1) * 2;
      return r.occupantIds.length < cap;
    });
    if (candidates.length === 0) return null;

    let best: { room: PlacedRoom; score: number; reason: string } | null = null;
    const moraleUrgency = Math.max(0, (82 - happiness) / 50); // 0..1+

    for (const r of candidates) {
      const def = ROOM_CATALOG[r.type];
      const cap = Math.max(1, def.capacity + (r.level - 1) * 2);

      // Base species affinity (Q3 weapon/item weight style)
      let score = def.preferredSpecies.includes(species) ? 58 : 26;
      let reason = def.preferredSpecies.includes(species) ? 'Affinity' : 'Duty';

      if (species === 'reptilian' && (r.type === 'reptilian' || r.type === 'aether')) {
        score += 38;
        reason = r.type === 'aether' ? 'Free Energy' : 'VIP Summit';
      } else if (species === 'grey' && (r.type === 'embassy' || r.type === 'research' || r.type === 'vault' || r.type === 'aether')) {
        score += 30;
        reason = r.type === 'aether' ? 'Free Energy' : 'Tech Audit';
      } else if (species === 'operative' && (r.type === 'training' || r.type === 'armory' || r.type === 'memory')) {
        score += 24;
        reason = r.type === 'training' ? 'Tactical' : r.type === 'armory' ? 'Gear' : 'Cover Ops';
      } else if (species === 'scientist' && (r.type === 'hydrofarm' || r.type === 'research' || r.type === 'aether')) {
        score += 26;
        reason = r.type === 'hydrofarm' ? 'Botany' : 'Research';
      }

      // Need urgency boosts Snacks, Rations & Quarters when morale drops
      if (moraleUrgency > 0.15 && (r.type === 'breakroom' || r.type === 'mess' || r.type === 'quarters')) {
        score += moraleUrgency * 42;
        reason = r.type === 'breakroom' ? 'Snacks' : r.type === 'mess' ? 'Hunger' : 'Rest';
      }

      // Inventory stock desirability multiplier (well-stocked attracts, empty repels!)
      if (r.inventory && r.type !== 'hydrofarm' && r.type !== 'utilities') {
        const stockRatio = r.inventory.stock / Math.max(1, r.inventory.maxStock);
        const stockMult = 0.35 + stockRatio * 1.1; // 0.35x .. 1.45x
        score *= stockMult;
        if (stockRatio > 0.7 && reason === 'Duty') reason = 'Stocked';
      }

      // Power & tier multiplier
      score *= r.powered ? 1.15 : 0.35;
      score += (r.level - 1) * 9;

      // Distance & crowding penalty
      const floorDist = Math.abs(r.floor - currentFloor);
      score -= floorDist * 4.5;
      const crowdRatio = r.occupantIds.length / cap;
      score -= crowdRatio * 20;

      // Subtle Q3 jitter so crowds disperse naturally rather than stampeding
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
    // Q3 utility scoring for elevator shaft choice: queue wait + closest car distance + trip span
    return valid.sort((a, b) => {
      const loadA = this.agents.filter((ag) => ag.elevatorId === a.id && ag.state === 'waiting_elevator').length;
      const loadB = this.agents.filter((ag) => ag.elevatorId === b.id && ag.state === 'waiting_elevator').length;
      const nearestCarA = a.cars.length ? Math.min(...a.cars.map((c) => Math.abs(c.floorPos - fromFloor))) : 9;
      const nearestCarB = b.cars.length ? Math.min(...b.cars.map((c) => Math.abs(c.floorPos - fromFloor))) : 9;
      const scoreA = loadA * 2.2 + nearestCarA;
      const scoreB = loadB * 2.2 + nearestCarB;
      return scoreA - scoreB;
    })[0];
  }

  public spawnAgent(
    species?: SpeciesType,
    spawnFloor?: number,
    spawnCol?: number,
    preferType?: RoomType,
    bioVariant?: AlienVariant
  ): Agent | null {
    if (this.agents.length >= 64) return null;

    const hasTransit = this.rooms.some((r) => r.type === 'transit');
    const hasReptilian = this.rooms.some((r) => r.type === 'reptilian');
    const hasEmbassy = this.rooms.some((r) => r.type === 'embassy');
    const nightBoost = this.policies.shiftMode === 'night' ? 0.14 : 0;

    let pickedSpecies: SpeciesType = species ?? 'operative';
    if (!species) {
      const roll = Math.random();
      if (hasReptilian && roll > 0.78 - nightBoost * 0.5) pickedSpecies = 'reptilian';
      else if ((hasEmbassy || hasTransit) && roll > 0.55 - nightBoost) pickedSpecies = 'grey';
      else if (roll > 0.28) pickedSpecies = 'scientist';
      else pickedSpecies = 'operative';
    }

    const lobby = this.rooms.find((r) => r.type === 'lobby');
    const startFloor = spawnFloor ?? 0;
    const startCol = spawnCol ?? (lobby ? lobby.col + lobby.width - 1.2 : 6);

    const ranked = preferType
      ? (() => {
          const rm = this.rooms.find((r) => r.type === preferType);
          return rm ? { room: rm, score: 92, reason: 'Assigned' } : this.rankDestinationRoomsQ3(pickedSpecies, startFloor, 88);
        })()
      : this.rankDestinationRoomsQ3(pickedSpecies, startFloor, 88);

    if (!ranked) return null;
    const dest = ranked.room;

    // Assign alien morphotype matching the Bio Lab tanks for greys/reptilians (or explicit print)
    const pickedVariant: AlienVariant =
      bioVariant ??
      (pickedSpecies === 'grey' && Math.random() < 0.65
        ? BIO_VARIANTS[Math.floor(Math.random() * BIO_VARIANTS.length)]
        : pickedSpecies === 'reptilian' && Math.random() < 0.35
          ? 'serpent'
          : 'standard');

    const names = FIRST_NAMES[pickedSpecies];
    const roles = ROLE_TITLES[pickedSpecies];
    const { tariffSatisfactionShift } = this.getPolicyMultipliers();

    const agent: Agent = {
      id: nextId('ag'),
      species: pickedSpecies,
      bioVariant: pickedVariant,
      name: pickedVariant !== 'standard' ? `${names[Math.floor(Math.random() * names.length)]}` : names[Math.floor(Math.random() * names.length)],
      roleTitle: pickedVariant !== 'standard' ? variantLabel(pickedVariant) : roles[Math.floor(Math.random() * roles.length)],
      currentNeed: this.getNeedLabelForRoom(dest.type),
      aiScore: ranked.score,
      aiGoalReason: ranked.reason,
      floor: startFloor,
      xCol: startCol,
      targetCol: dest.col + 1 + Math.random() * Math.max(0.5, dest.width - 2),
      targetRoomId: dest.id,
      targetFloor: dest.floor,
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
    const { produced, used } = this.getPowerStats();
    const surplus = Math.max(0, produced - used);
    const energySurplusRate = surplus * 14; // CR per game day-equivalent displayed cleanly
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
    };
    for (const a of this.agents) speciesCounts[a.species] += 1;

    return {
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
      dailyUpkeep,
      roomCount: this.rooms.filter((r) => r.type !== 'lobby' && r.type !== 'hallway').length,
      elevatorCount: this.shafts.length,
      queuedCount,
      selectedRoomId: this.selectedRoomId,
      selectedShaftId: this.selectedShaftId,
      victoryShown: this.victoryShown,
      notifications: [...this.notifications],
      needs,
      supplies: { ...this.supplies },
      policies: { ...this.policies },
      goals,
      unclaimedGoals: goals.filter((g) => g.completed && !g.claimed).length,
      bookings: [...this.bookings],
      pendingBookings: this.bookings.filter((b) => b.status === 'pending').length,
      activeEvent: this.activeEvent,
      ledger: [...this.ledger],
      bioLabCount: this.rooms.filter((r) => (r.type === 'research' || r.type === 'vault') && r.powered).length,
      bioPrintCooldown: Math.max(0, Math.ceil(this.bioPrintCooldown)),
      bioPrintCost: 420,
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
    const roomCount = this.rooms.filter((r) => r.type !== 'lobby' && r.type !== 'hallway').length;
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
    this.hour += scaledDt / 4.5;
    if (this.hour >= 24) {
      this.hour -= 24;
      this.day += 1;
    }

    // 2. Surplus Energy Grid export income every ~5 sim seconds
    this.energyTickAccum += scaledDt;
    if (this.energyTickAccum >= 5.0) {
      this.energyTickAccum = 0;
      const { produced, used } = this.getPowerStats();
      const surplus = Math.max(0, produced - used);
      if (surplus > 0) {
        const gain = Math.round(surplus * 2.5);
        this.credits += gain;
        this.dailyEnergyIncome += gain;
        this.dailyIncome += gain;
        const core = this.rooms.find((r) => r.type === 'aether' || r.type === 'zeropoint' || r.type === 'power');
        if (core) this.addFloatingText(`+${gain} MW CR`, core.col + core.width * 0.5, core.floor, '#C084FC');
      }

      // Supply farming, fabrication, auto-restock & crew pairing step every 5s
      for (const r of this.rooms) {
        if (!r.powered || !r.inventory) continue;
        if (r.type === 'hydrofarm') {
          const grown = r.level;
          r.inventory.stock = Math.min(r.inventory.maxStock, r.inventory.stock + grown);
          if (r.inventory.autoAction || this.policies.autoHarvestFarms) {
            const foodAdd = 2 + (r.level - 1);
            const snackAdd = 1 + (r.level - 1);
            this.supplies.food = Math.min(99, this.supplies.food + foodAdd);
            this.supplies.snacks = Math.min(99, this.supplies.snacks + snackAdd);
            r.inventory.stock = Math.max(2, r.inventory.stock - 1);
          }
        } else if (r.type === 'utilities') {
          if (r.inventory.autoAction && this.supplies.parts < 99) {
            this.supplies.parts = Math.min(99, this.supplies.parts + r.level);
          }
        } else if (r.inventory.autoAction && r.inventory.stock < Math.ceil(r.inventory.maxStock * 0.55)) {
          const available = this.supplies[r.inventory.supplyType];
          if (available > 0) {
            const pull = Math.min(r.inventory.maxStock - r.inventory.stock, Math.min(4, available));
            this.supplies[r.inventory.supplyType] -= pull;
            r.inventory.stock += pull;
          }
        }
      }

      // Crew pairing / marriage morale supply progression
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
          const q = this.rooms.find((r) => r.type === 'quarters');
          if (q) this.addFloatingText('New Crew Pair +Morale', q.col + q.width * 0.5, q.floor, '#F472B6');
          this.spawnAgent('operative', q?.floor ?? 2, q ? q.col + q.width * 0.5 : 6);
        }
      }
    }

    // 2b. Animated Bio-Printer tank cycle (incubating -> draining -> opening -> releasing)
    for (const r of this.rooms) {
      if (!r.powered || !r.bioPrinter) continue;
      const bp = r.bioPrinter;
      if (bp.phase === 'idle') continue;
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
          const emerged = this.spawnAgent(
            bp.targetSpecies,
            r.floor,
            r.col + r.width * 0.5,
            undefined,
            bp.targetVariant
          );
          if (emerged) {
            emerged.emergeTimer = 1.6;
            this.printedCount += 1;
            this.research += 2.5;
            bp.lastPrintedName = emerged.name;
            this.addFloatingText(`Emerged: ${emerged.name}`, r.col + r.width * 0.5, r.floor, '#5EEAD4');
            this.pushNotification(`Bio-Printer released ${emerged.name} (${variantLabel(bp.targetVariant)}) · +2.5 RP`, 'success');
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
            this.startBioPrint(r.id, bp.targetSpecies, nextVar);
          }
        }
      }
    }

    // 3. End of day settlement & ledger entry
    if (this.day > this.lastDayProcessed) {
      this.lastDayProcessed = this.day;
      const upkeep = this.getDailyUpkeep();
      const commandCount = this.rooms.filter((r) => r.type === 'command' && r.powered).length;
      const grant = commandCount * 420;
      const netDelta = grant - upkeep;
      this.credits += netDelta;

      const totalRev = this.dailyRoomRevenue + this.dailyBookingRevenue + this.dailyEnergyIncome + grant;
      this.ledger.push({
        day: this.day - 1,
        roomRevenue: Math.round(this.dailyRoomRevenue),
        bookingRevenue: Math.round(this.dailyBookingRevenue),
        energySurplus: Math.round(this.dailyEnergyIncome),
        grantIncome: Math.round(grant),
        upkeepExpense: Math.round(upkeep),
        net: Math.round(totalRev - upkeep),
      });
      if (this.ledger.length > 14) this.ledger.shift();

      this.pushNotification(
        `Day ${this.day} ledger: Income +${Math.round(totalRev).toLocaleString()} · Upkeep -${upkeep.toLocaleString()} CR`,
        totalRev >= upkeep ? 'success' : 'warning'
      );
      this.dailyIncome = 0;
      this.dailyRoomRevenue = 0;
      this.dailyBookingRevenue = 0;
      this.dailyEnergyIncome = 0;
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
      this.bookingTimer = 18;
      this.generateBooking();
    }
    for (let i = this.bookings.length - 1; i >= 0; i -= 1) {
      const b = this.bookings[i];
      if (b.status === 'pending') {
        b.expiresInSec -= scaledDt;
        if (b.expiresInSec <= 0) this.bookings.splice(i, 1);
      }
    }

    // 5. Periodic Alien Satisfaction / Bunker Events (only during active play)
    if (allowEvents) {
      this.eventTimer -= scaledDt;
      if (this.eventTimer <= 0 && this.simTime > 12) {
        const tpl = EVENT_POOL[Math.floor(Math.random() * EVENT_POOL.length)];
        this.activeEvent = { id: nextId('ev'), ...tpl };
        soundEngine.playElevatorDing();
        this.eventTimer = 38 + Math.random() * 18;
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

    // 7. Ambient spawning scaled by shift & tariff
    this.spawnTimer -= scaledDt;
    if (this.spawnTimer <= 0) {
      this.spawnAgent();
      const targetPop = Math.min(48, 9 + this.rooms.length * 2.5);
      const shiftFactor = this.policies.shiftMode === 'continuous' ? 0.85 : 1.05;
      this.spawnTimer = (this.agents.length < targetPop ? 2.1 : 5.2) * shiftFactor;
    }

    // 8. Maglev Transit Hub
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
    const hubs = this.rooms.filter((r) => r.type === 'transit');
    if (hubs.length === 0) {
      this.trains = {};
      this.train.active = false;
      this.train.hubRoomId = null;
      this.train.phase = 'away';
      return;
    }

    // Prune deleted station states
    const hubIds = new Set(hubs.map((h) => h.id));
    for (const id of Object.keys(this.trains)) {
      if (!hubIds.has(id)) {
        delete this.trains[id];
      }
    }

    const { shuttleTimerMult, tariffIncomeMult } = this.getPolicyMultipliers();

    hubs.forEach((hub, idx) => {
      const ts = this.ensureTrainState(hub.id, 3.0 + idx * 3.5);
      ts.active = true;
      ts.hubRoomId = hub.id;

      if (ts.phase === 'away') {
        ts.timer -= dt;
        if (ts.timer <= 0) {
          ts.phase = 'approaching';
          ts.xOffset = -1.9;
          soundEngine.playMaglevArrive();
        }
      } else if (ts.phase === 'approaching') {
        const dist = 0 - ts.xOffset;
        const speed = Math.max(0.32, Math.abs(dist) * 1.48);
        ts.xOffset += speed * dt;
        if (ts.xOffset >= -0.01) {
          ts.xOffset = 0;
          ts.phase = 'stopped';
          ts.timer = 4.0;
          const waveCount = hub.powered ? 3 + Math.min(2, hub.level) : 1;
          for (let i = 0; i < waveCount; i += 1) {
            const sp: SpeciesType =
              i === 0
                ? 'grey'
                : i === 1 && this.rooms.some((r) => r.type === 'reptilian')
                  ? 'reptilian'
                  : Math.random() < 0.5
                    ? 'scientist'
                    : 'operative';
            this.spawnAgent(sp, hub.floor, hub.col + 2 + i * 0.9);
          }
          const fare = Math.round(waveCount * 85 * hub.level * tariffIncomeMult);
          this.credits += fare;
          this.dailyRoomRevenue += fare;
          this.dailyIncome += fare;
          hub.totalRevenue += fare;
          this.addFloatingText(`+${fare} CR`, hub.col + hub.width / 2, hub.floor, '#2DD4BF');
        }
      } else if (ts.phase === 'stopped') {
        ts.timer -= dt;
        if (ts.timer <= 0) {
          ts.phase = 'departing';
          ts.timer = 0;
        }
      } else if (ts.phase === 'departing') {
        ts.timer += dt;
        ts.xOffset += (0.65 + ts.timer * 1.8) * dt;
        if (ts.xOffset >= 2.0) {
          ts.phase = 'away';
          ts.timer = (13 + Math.random() * 4) * shuttleTimerMult;
        }
      }
    });

    // Keep legacy primary reference synced to first hub
    this.train = this.trains[hubs[0].id];
  }

  private updateElevators(dt: number): void {
    const MAX_SPEED = 2.8;
    const ACCEL = 5.6;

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
          car.state = 'idle';
          car.velocity = 0;
          car.direction = 0;
          car.targetFloor = null;
          continue;
        }

        // Q3 utility scoring for elevator car dispatch: distance, patience/wait time, VIP priority, onboard urgency
        let bestFloor = car.targetFloor;
        if (bestFloor === null || !targetFloors.has(bestFloor)) {
          let bestUtility = -Infinity;
          for (const f of targetFloors) {
            const dist = Math.abs(f - car.floorPos);
            const hasOnboard = updatedPassengers.some((p) => p.targetFloor === f);
            const waitingHere = waitingOnShaft.filter((w) => w.floor === f);
            const maxWait = waitingHere.length ? Math.max(...waitingHere.map((w) => w.waitTime)) : 0;
            const hasVip =
              updatedPassengers.some((p) => p.targetFloor === f && (p.species === 'reptilian' || p.species === 'grey')) ||
              waitingHere.some((w) => w.species === 'reptilian' || w.species === 'grey');
            const alignedDir = car.direction === 0 || Math.sign(f - car.floorPos) === car.direction;

            let utility = 100 - dist * 14;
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
        if (Math.abs(diff) < 0.04) {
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
    const WALK_SPEED = 2.25;
    const needs = this.getNeeds();
    const needsPenalty =
      (needs.lodgingCap < needs.lodgingNeed ? 1 : 0) +
      (needs.rationCap < needs.rationNeed ? 1 : 0) +
      (needs.utilityCap < needs.utilityNeed ? 1 : 0);
    const { tariffIncomeMult } = this.getPolicyMultipliers();

    for (let i = this.agents.length - 1; i >= 0; i -= 1) {
      const a = this.agents[i];
      if (a.emergeTimer > 0) a.emergeTimer = Math.max(0, a.emergeTimer - dt);

      if (a.state === 'walking_to_elevator') {
        const dx = a.targetCol - a.xCol;
        if (Math.abs(dx) < 0.14) {
          a.xCol = a.targetCol;
          a.state = 'waiting_elevator';
          a.waitTime = 0;
        } else {
          a.facing = dx > 0 ? 1 : -1;
          a.xCol += Math.sign(dx) * WALK_SPEED * dt;
          a.walkPhase += dt * 10;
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
            a.roomTimer = 4.2 + Math.random() * 4.5;
          } else {
            a.state = 'leaving_to_exit';
            a.targetCol = a.exitCol;
          }
        } else {
          a.facing = dx > 0 ? 1 : -1;
          a.xCol += Math.sign(dx) * WALK_SPEED * dt;
          a.walkPhase += dt * 10;
        }
      } else if (a.state === 'in_room') {
        a.roomTimer -= dt;
        if (a.roomTimer <= 0) {
          const room = this.rooms.find((r) => r.id === a.targetRoomId);
          if (room) {
            room.occupantIds = room.occupantIds.filter((id) => id !== a.id);
            const def = ROOM_CATALOG[room.type];
            const speciesMult = a.species === 'reptilian' ? 1.6 : a.species === 'grey' ? 1.35 : 1.0;
            const levelMult = 1 + (room.level - 1) * 0.45;
            const powerMult = room.powered ? 1.0 : 0.4;
            let stockMult = 1.0;
            if (room.inventory && room.type !== 'hydrofarm' && room.type !== 'utilities') {
              if (room.inventory.stock > 0) {
                room.inventory.stock -= 1;
                stockMult = 1.25;
                a.happiness = Math.min(100, a.happiness + 4);
              } else {
                stockMult = 0.6;
                a.happiness = Math.max(25, a.happiness - 6);
              }
            }
            const tipMult = a.happiness >= 85 ? 1.15 : a.happiness < 60 ? 0.85 : 1.0;
            const earn = Math.round(def.incomePerVisit * speciesMult * levelMult * powerMult * stockMult * tariffIncomeMult * tipMult);
            if (earn > 0) {
              this.credits += earn;
              this.dailyRoomRevenue += earn;
              this.dailyIncome += earn;
              room.totalRevenue += earn;
              room.totalVisits += 1;
              this.totalVisits += 1;
              this.addFloatingText(`+${earn}`, room.col + room.width * 0.5, room.floor, '#EAB656');
              if (earn >= 280) soundEngine.playCash();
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
              a.targetRoomId = nextDest.id;
              a.targetFloor = nextDest.floor;
              a.currentNeed = this.getNeedLabelForRoom(nextDest.type);
              a.aiScore = rankedNext.score;
              a.aiGoalReason = rankedNext.reason;
              if (nextDest.floor !== a.floor) {
                const shaft = this.chooseElevatorForTrip(a.floor, nextDest.floor);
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
          a.xCol += Math.sign(dx) * WALK_SPEED * dt;
          a.walkPhase += dt * 10;
        }
      }

      if (a.state === 'despawn') {
        this.agents.splice(i, 1);
      }
    }
  }
}
