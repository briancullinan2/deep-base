import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FlaskConical,
  Landmark,
  MapPin,
  Package,
  ReceiptText,
  SlidersHorizontal,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { GameSimulation } from '../game/simulation';
import {
  AlienVariant,
  BasePolicies,
  GameSnapshot,
  LORE_ENTRIES,
  OpsTab,
  ROOM_CATALOG,
  RoomType,
  SUPPLY_CATALOG,
  SUPPLY_KEYS,
  SpeciesType,
  SupplyKey,
  getBuildableOrderForTier,
  getThemedRoomDef,
  getTierConfig,
  getWikiArticle,
} from '../game/types';

interface OpsConsoleProps {
  open: boolean;
  tab: OpsTab;
  onTabChange: (tab: OpsTab) => void;
  onClose: () => void;
  snapshot: GameSnapshot;
  sim: GameSimulation;
  onSync: () => void;
  onFocusFloor: (floor: number) => void;
  focusedWikiRoom?: RoomType | null;
  onClearFocusedWiki?: () => void;
  onRequestDescent?: () => void;
}

const SPECIES_META: Record<SpeciesType, { label: string; color: string }> = {
  operative: { label: 'MIB Agent', color: '#CBD5E1' },
  scientist: { label: 'Scientist', color: '#5EEAD4' },
  grey: { label: 'Grey', color: '#94A3B8' },
  reptilian: { label: 'Reptilian', color: '#EAB656' },
  worker: { label: 'Caste Crew', color: '#94A3B8' },
  noble: { label: 'Archon Noble', color: '#FBBF24' },
  tall_white: { label: 'Tall White', color: '#F8FAFC' },
  atlantean: { label: 'Atlantean', color: '#2DD4BF' },
  crystalline: { label: 'Crystalline', color: '#38BDF8' },
  mycelian: { label: 'Mycelian', color: '#F472B6' },
  ophanim: { label: 'Ophanim', color: '#FDE047' },
  aqueous: { label: 'Aqueous', color: '#38BDF8' },
  foam_hominoid: { label: 'Foam Hominoid', color: '#A5F3FC' },
  vampiric_antimatter: { label: 'Vamp Antimatter', color: '#F43F5E' },
  star_weird: { label: 'Star Weird', color: '#C084FC' },
  geometric_archon: { label: 'Geo Archon', color: '#818CF8' },
  chrono_spider: { label: 'Chrono Spider', color: '#A78BFA' },
  demon_scribe: { label: 'Demon Scribe', color: '#FB7185' },
  living_river: { label: 'Living River', color: '#0EA5E9' },
  living_scroll: { label: 'Living Scroll', color: '#FCD34D' },
  living_star: { label: 'Living Star', color: '#FEF08A' },
  synthesis_being: { label: 'Synthesis', color: '#67E8F9' },
  titan_homunculus: { label: 'Titan Homunculus', color: '#FACC15' },
};

const TIER1_BIO_PRINT_OPTIONS: Array<{ species: SpeciesType; label: string; cost: number; note: string }> = [
  { species: 'operative', label: 'MIB Agent', cost: 320, note: 'Black-suit field & training' },
  { species: 'scientist', label: 'Scientist', cost: 420, note: 'Boosts Lab RP yield' },
  { species: 'grey', label: 'Grey Envoy', cost: 680, note: 'High Embassy & Lab fees' },
  { species: 'reptilian', label: 'Reptilian', cost: 950, note: 'Summit prestige & high CR' },
];

const TIER2_BIO_PRINT_OPTIONS: Array<{ species: SpeciesType; label: string; cost: number; note: string }> = [
  { species: 'worker', label: 'Caste Crew', cost: 1150, note: 'Worm Nursery & Berths' },
  { species: 'grey', label: 'Grey Envoy', cost: 1400, note: 'Optical & Neuro Clinics' },
  { species: 'mycelian', label: 'Mycelian', cost: 1150, note: '2X Hydro Dome & Orchids' },
  { species: 'reptilian', label: 'Reptilian', cost: 1750, note: 'Compact Arena & Dais' },
  { species: 'crystalline', label: 'Crystalline', cost: 1750, note: '5D Photonic Storage' },
  { species: 'tall_white', label: 'Tall White', cost: 2100, note: 'Tall Optical Med & Sim' },
  { species: 'noble', label: 'Archon Noble', cost: 2400, note: 'Banquet, Silk & Conclave' },
  { species: 'atlantean', label: 'Atlantean', cost: 3200, note: 'Giant Sea-Gate Envoy' },
];

const TIER3_BIO_PRINT_OPTIONS: Array<{ species: SpeciesType; label: string; cost: number; note: string }> = [
  { species: 'aqueous', label: 'Aqueous Envoy', cost: 2800, note: 'Sub-sea suites & ports' },
  { species: 'foam_hominoid', label: 'Foam Hominoid', cost: 3400, note: 'Zero-point foam reactors' },
  { species: 'star_weird', label: 'Star Weird', cost: 4600, note: 'High-yield Dimension Market' },
  { species: 'ophanim', label: 'Ophanim Wheel', cost: 5200, note: 'Sanctum & Universe Exchange' },
  { species: 'geometric_archon', label: 'Geo Archon', cost: 4800, note: 'Stargate & MRI/BCI labs' },
  { species: 'vampiric_antimatter', label: 'Vamp Antimatter', cost: 5600, note: 'Antimatter core & MAID' },
  { species: 'chrono_spider', label: 'Chrono Spider', cost: 5900, note: 'Wormhole & Esoteric vault' },
  { species: 'demon_scribe', label: 'Demon Scribe', cost: 6200, note: 'Fate contracts & Archives' },
  { species: 'living_river', label: 'Living River', cost: 6400, note: 'Aqueous & Tree Loom flow' },
  { species: 'living_scroll', label: 'Living Scroll', cost: 6400, note: 'Logos & Paradox Theater' },
  { species: 'living_star', label: 'Living Star', cost: 6800, note: 'Dyson-Kythera resonance' },
  { species: 'synthesis_being', label: 'Synthesis Being', cost: 8500, note: 'Twin-Arc peak payout' },
];

const VARIANT_OPTIONS: Array<{ id: AlienVariant; label: string }> = [
  { id: 'jelly', label: 'Jelly' },
  { id: 'serpent', label: 'Serpent' },
  { id: 'starburst', label: 'Star' },
  { id: 'embryo', label: 'Psi-Pod' },
  { id: 'insectoid', label: 'Mantis' },
  { id: 'nautilus', label: 'Nautilus' },
  { id: 'monolith', label: 'Monolith' },
  { id: 'hydra', label: 'Hydra' },
  { id: 'cyber_orb', label: 'Cyber Orb' },
  { id: 'spore_drifter', label: 'Spore' },
  { id: 'tesseract', label: 'Tesseract' },
  { id: 'icosahedron', label: 'Icosahedron' },
  { id: 'mobius', label: 'Möbius' },
  { id: 'star_weird_morph', label: 'Star Weird' },
  { id: 'ophanim_wheel', label: 'Ophanim' },
  { id: 'singularity_orb', label: 'Singularity' },
  { id: 'helix_loom', label: 'Helix Loom' },
  { id: 'paradox_prism', label: 'Paradox' },
  { id: 'void_crown', label: 'Void Crown' },
  { id: 'aurora_seraph', label: 'Seraph' },
];

function formatActivity(state: string): string {
  switch (state) {
    case 'entering':
      return 'Arriving';
    case 'walking_to_elevator':
      return 'To lift';
    case 'waiting_elevator':
      return 'Waiting lift';
    case 'riding_elevator':
      return 'Riding lift';
    case 'walking_to_room':
      return 'Walking';
    case 'in_room':
      return 'On duty';
    case 'leaving_to_elevator':
      return 'Heading out';
    case 'leaving_to_exit':
      return 'Departing';
    default:
      return state;
  }
}

export function OpsConsole({
  open,
  tab,
  onTabChange,
  onClose,
  snapshot,
  sim,
  onSync,
  onFocusFloor,
  focusedWikiRoom,
  onClearFocusedWiki,
  onRequestDescent,
}: OpsConsoleProps) {
  const [rosterFilter, setRosterFilter] = useState<'all' | SpeciesType>('all');
  const [selectedVariant, setSelectedVariant] = useState<AlienVariant>(snapshot.tier >= 3 ? 'tesseract' : 'jelly');
  const [wikiQuery, setWikiQuery] = useState('');

  useEffect(() => {
    if (snapshot.tier >= 3 && !VARIANT_OPTIONS.some((v) => v.id === selectedVariant)) {
      setSelectedVariant('tesseract');
    }
  }, [snapshot.tier, selectedVariant]);

  if (!open) return null;

  const cur = snapshot.currencyLabel;
  const cfg = getTierConfig(snapshot.tier);
  const floorLabels = cfg.floorLabels;
  const isTier2 = snapshot.tier === 2;
  const isCosmicTier = snapshot.tier >= 3;

  const tabs: Array<{ id: OpsTab; label: string; count?: number; icon: React.ReactNode }> = [
    { id: 'goals', label: 'Goals', count: snapshot.unclaimedGoals || undefined, icon: <ClipboardList className="w-3.5 h-3.5" /> },
    { id: 'supply', label: 'Supply', icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'accounting', label: 'Ledger', icon: <ReceiptText className="w-3.5 h-3.5" /> },
    { id: 'bookings', label: 'Bookings', count: snapshot.pendingBookings || undefined, icon: <CalendarCheck className="w-3.5 h-3.5" /> },
    { id: 'schedule', label: 'Policy', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
    { id: 'roster', label: 'Roster', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'lore', label: 'Lore', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'wiki', label: 'Wiki', icon: <BookMarked className="w-3.5 h-3.5" /> },
  ];

  const needRows = isCosmicTier
    ? [
        { label: 'Aqueous & Foam Lodging', cap: snapshot.needs.lodgingCap, need: snapshot.needs.lodgingNeed, fix: 'Build Aqueous Suites or Foam Berths' },
        { label: 'Garden & Celestial Dining', cap: snapshot.needs.rationCap, need: snapshot.needs.rationNeed, fix: 'Build Sun Garden Cafe or Banquet' },
        { label: 'Portals & Spaceport Ops', cap: snapshot.needs.utilityCap, need: snapshot.needs.utilityNeed, fix: 'Build Space Port or Star Rail' },
        { label: 'Neuro-Med & Veil', cap: snapshot.needs.coverCap, need: snapshot.needs.coverNeed, fix: 'Build MRI Suite, BCI Lab or Sanctum' },
      ]
    : isTier2
      ? [
          { label: 'Berths & Suites', cap: snapshot.needs.lodgingCap, need: snapshot.needs.lodgingNeed, fix: 'Build Iron Berths or Silk Suites' },
          { label: 'Canteen & Orchids', cap: snapshot.needs.rationCap, need: snapshot.needs.rationNeed, fix: 'Build Worm Nursery or Banquet' },
          { label: 'Thermal & Scrubbers', cap: snapshot.needs.utilityCap, need: snapshot.needs.utilityNeed, fix: 'Build Thermal Vent Bay' },
          { label: 'Dominion Veil', cap: snapshot.needs.coverCap, need: snapshot.needs.coverNeed, fix: 'Build Mind-Veil Salon or Dais' },
        ]
      : [
          { label: 'Lodging (Beds)', cap: snapshot.needs.lodgingCap, need: snapshot.needs.lodgingNeed, fix: 'Build Quarters' },
          { label: 'Rations (Dining)', cap: snapshot.needs.rationCap, need: snapshot.needs.rationNeed, fix: 'Build Mess Hall' },
          { label: 'Utilities / O₂', cap: snapshot.needs.utilityCap, need: snapshot.needs.utilityNeed, fix: 'Build Utilities Bay' },
          { label: 'Cover / Security', cap: snapshot.needs.coverCap, need: snapshot.needs.coverNeed, fix: 'Build Command Center' },
        ];

  const surplusMw = Math.max(0, snapshot.powerProduced - snapshot.powerUsed);
  const cmdType: RoomType = isCosmicTier ? 'd3_ophanim_sanctum' : isTier2 ? 'ie_throne_ops' : 'command';
  const cmdCount = sim.rooms.filter((r) => r.type === cmdType && r.powered).length;
  const projectedGrant = cmdCount * (isCosmicTier ? 3200 : isTier2 ? 1200 : 420);
  const projectedGross =
    snapshot.dailyRoomRevenue +
    snapshot.dailyBookingRevenue +
    snapshot.dailyEnergyIncome +
    snapshot.dailySupplyRevenue +
    projectedGrant;
  const projectedNet = projectedGross - snapshot.dailyUpkeep;
  const grantAmount = isCosmicTier ? 12000 + cmdCount * 4000 : isTier2 ? 4800 + cmdCount * 1600 : 1600 + cmdCount * 500;
  const grantCooldownSec = Math.max(0, Math.ceil(sim.grantCooldown));

  const ledgerDays = snapshot.ledger.slice(-8);
  const maxAbsNet = Math.max(500, ...ledgerDays.map((d) => Math.abs(d.net)));

  const roomRevenueRows = [...sim.rooms]
    .filter((r) => !['lobby', 'hallway', 'ie_lobby', 'ie_corridor', 'd3_lobby', 'd3_corridor'].includes(r.type))
    .sort((a, b) => b.totalRevenue - a.totalRevenue);

  const pendingBookings = snapshot.bookings.filter((b) => b.status === 'pending');
  const activeBookings = snapshot.bookings.filter((b) => b.status !== 'pending');

  const tierSpeciesOrder: SpeciesType[] = isCosmicTier
    ? [
        'aqueous',
        'foam_hominoid',
        'star_weird',
        'ophanim',
        'geometric_archon',
        'vampiric_antimatter',
        'chrono_spider',
        'demon_scribe',
        'living_river',
        'living_scroll',
        'living_star',
        'synthesis_being',
      ]
    : isTier2
      ? ['worker', 'grey', 'reptilian', 'tall_white', 'atlantean', 'noble', 'crystalline', 'mycelian']
      : ['operative', 'scientist', 'grey', 'reptilian'];

  const effectiveFilter =
    rosterFilter === 'all' || tierSpeciesOrder.includes(rosterFilter) ? rosterFilter : 'all';

  const filteredAgents =
    effectiveFilter === 'all'
      ? snapshot.agentsSummary
      : snapshot.agentsSummary.filter((a) => a.species === effectiveFilter);

  const bioOptions = isCosmicTier
    ? TIER3_BIO_PRINT_OPTIONS
    : isTier2
      ? TIER2_BIO_PRINT_OPTIONS
      : TIER1_BIO_PRINT_OPTIONS;

  const wikiRoomList = getBuildableOrderForTier(snapshot.tier);
  const filteredWikiRooms = wikiRoomList.filter((rt) => {
    if (!wikiQuery.trim()) return true;
    const q = wikiQuery.toLowerCase();
    const def = getThemedRoomDef(rt, snapshot.tier);
    const art = getWikiArticle(rt);
    return (
      def.name.toLowerCase().includes(q) ||
      art.title.toLowerCase().includes(q) ||
      art.field.toLowerCase().includes(q) ||
      art.theorySummary.toLowerCase().includes(q)
    );
  });

  const setPolicy = <K extends keyof BasePolicies>(key: K, value: BasePolicies[K]) => {
    sim.setPolicy(key, value);
    onSync();
  };

  return (
    <aside
      className="fixed top-13 bottom-0 right-0 z-30 w-full max-w-[420px] bg-[#101216]/96 backdrop-blur-md border-l border-[#D4A24E]/35 shadow-2xl flex flex-col text-[#EFE7D5] safe-pb safe-pr"
      aria-label="Facility Management Console"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#D4A24E]/22 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-wide text-[#EAB656] truncate" style={{ fontFamily: 'var(--font-display)' }}>
            {cfg.name} Console
          </h2>
          <p className="text-[11px] text-[#9C9486]">
            Tier {snapshot.tier} · Day {snapshot.day} · {snapshot.population} beings · {snapshot.satisfaction}% sat
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded text-[#9C9486] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          aria-label="Close management panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tab Bar */}
      <nav className="grid grid-cols-8 border-b border-[#D4A24E]/22 bg-[#0C0E12]">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`py-2 px-0.5 text-[9.5px] font-medium flex flex-col items-center justify-center gap-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-[#EAB656] text-[#F5CC70] bg-[#161920]'
                  : 'border-transparent text-[#9C9486] hover:text-[#E5DAC5]'
              }`}
            >
              <span className="flex items-center gap-0.5">
                {item.icon}
                {item.count ? (
                  <span className="font-mono text-[8.5px] tabular-nums text-[#2DD4BF]">{item.count}</span>
                ) : null}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {tab === 'goals' && (
          <>
            {snapshot.nextTier && snapshot.tierDescentGoal > 0 && (
              <section className="p-3 rounded bg-[#111C22] border border-[#2DD4BF]/35 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#5EEAD4]">
                    Next Stratum: Tier {snapshot.nextTier} ({getTierConfig(snapshot.nextTier).name})
                  </span>
                  <span className="font-mono tabular-nums text-[10px] text-[#EAB656]">
                    {Math.min(100, Math.round((snapshot.credits / snapshot.tierDescentGoal) * 100))}%
                  </span>
                </div>
                <div className="h-1.5 bg-[#0A1014] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2DD4BF] transition-all"
                    style={{ width: `${Math.min(100, (snapshot.credits / snapshot.tierDescentGoal) * 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#9C9486] font-mono tabular-nums">
                  <span>
                    {snapshot.credits.toLocaleString()} / {snapshot.tierDescentGoal.toLocaleString()} {cur}
                  </span>
                  {snapshot.canDescendToNext && onRequestDescent && (
                    <button
                      onClick={onRequestDescent}
                      className="px-2 py-0.5 rounded bg-[#2DD4BF] text-[#042F2E] font-sans font-semibold cursor-pointer hover:bg-[#5EEAD4]"
                    >
                      Descend Now
                    </button>
                  )}
                </div>
              </section>
            )}

            <section className="space-y-1.5 pb-4 border-b border-[#D4A24E]/18">
              <h3 className="text-xs font-semibold text-[#EAB656]">
                {isCosmicTier ? cfg.subtitle : isTier2 ? 'Inner Earth Economy & Power' : 'How to Make Credits & Energy'}
              </h3>
              <ul className="space-y-1 text-[11px] text-[#BFB5A3] leading-relaxed">
                {isCosmicTier ? (
                  <>
                    <li>1. Dimension Markets & Stargates cycle 10 animated realms for surging visitor payouts.</li>
                    <li>2. Duplicate rooms trigger 2× and 3× repeat-match directives for rapid {cur} milestones.</li>
                    <li>3. Power advances from Singularities & Foam Hominoids to Vampiric Antimatter & Dyson-Kythera.</li>
                  </>
                ) : isTier2 ? (
                  <>
                    <li>1. Base 1 passively remits simulated net income at a 10:1 {cur} exchange rate.</li>
                    <li>2. Progress power from Free Energy to Dark Energy to the Paradox Rift Singularity.</li>
                    <li>3. Print all 8 exotic beings across Bio-Printers and expand 2X–4X megachambers.</li>
                  </>
                ) : (
                  <>
                    <li>1. Visitors and accepted Bookings pay Credits (CR) when rooms are powered.</li>
                    <li>2. Reach 1,000,000 CR to unlock the 1:10 Inner Earth Reptilian Descent.</li>
                    <li>3. Bio Labs generate Research Points (RP) and print new alien residents.</li>
                  </>
                )}
              </ul>
            </section>

            <section className="space-y-2.5 pb-4 border-b border-[#D4A24E]/18">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#EFE7D5]">Bunker Supply & Needs</h3>
                <span className="text-[10px] text-[#9C9486] font-mono tabular-nums">
                  {surplusMw > 0 ? `+${surplusMw} MW surplus` : `${snapshot.powerUsed}/${snapshot.powerProduced} MW`}
                </span>
              </div>
              <div className="space-y-2.5">
                {needRows.map((row) => {
                  const ratio = row.need > 0 ? Math.min(100, Math.round((row.cap / row.need) * 100)) : 100;
                  const deficit = row.cap < row.need;
                  return (
                    <div key={row.label} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#D8CEBC]">{row.label}</span>
                        <span className={`font-mono tabular-nums ${deficit ? 'text-[#F87171]' : 'text-[#2DD4BF]'}`}>
                          {row.cap}/{row.need} {deficit ? '· Low' : '· OK'}
                        </span>
                      </div>
                      <div className="h-1.5 bg-[#1B1F27] rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${deficit ? 'bg-[#EF4444]' : 'bg-[#2DD4BF]'}`}
                          style={{ width: `${Math.max(4, ratio)}%` }}
                        />
                      </div>
                      {deficit && (
                        <div className="text-[10px] text-[#FCA5A5]">Shortage affects satisfaction — {row.fix}.</div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="pt-3 border-t border-[#D4A24E]/15 space-y-2">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#BFB5A3] font-medium">Supply Chain Stockpiles</span>
                  <button
                    onClick={() => onTabChange('supply')}
                    className="text-[#2DD4BF] hover:text-[#5EEAD4] font-semibold cursor-pointer"
                  >
                    Sell &amp; Route →
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center font-mono tabular-nums">
                  {SUPPLY_KEYS.map((key) => {
                    const meta = SUPPLY_CATALOG[key];
                    const name = isCosmicTier ? meta.tier3Label : isTier2 ? meta.tier2Label : meta.label;
                    return (
                      <div key={key} className="p-1.5 rounded bg-[#14171D] border border-white/5">
                        <div className="text-[9.5px] font-sans text-[#9C9486] truncate">{name}</div>
                        <div className="text-xs font-semibold" style={{ color: meta.accentHex }}>
                          {Math.floor(snapshot.supplies[key] ?? 0)}
                        </div>
                      </div>
                    );
                  })}
                  <div className="p-1.5 rounded bg-[#14171D] border border-white/5">
                    <div className="text-[9.5px] font-sans text-[#9C9486]">Pairs</div>
                    <div className="text-xs font-semibold text-[#F472B6]">{snapshot.supplies.pairedCouples}</div>
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-[#9C9486]">
                  <span>Crew Pairing & Morale Cycle</span>
                  <span className="font-mono tabular-nums text-[#F472B6]">{snapshot.supplies.pairProgress}%</span>
                </div>
                <div className="h-1 bg-[#1B1F27] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#F472B6] transition-all"
                    style={{ width: `${Math.min(100, snapshot.supplies.pairProgress)}%` }}
                  />
                </div>
              </div>
            </section>

            <section className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[#EFE7D5]">Directives</h3>
              <div className="divide-y divide-[#D4A24E]/15 border-t border-b border-[#D4A24E]/15">
                {snapshot.goals.map((goal) => (
                  <div key={goal.id} className="py-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-[#EFE7D5]">
                          {goal.claimed && <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />}
                          <span className={goal.claimed ? 'line-through text-[#8C8476]' : ''}>{goal.title}</span>
                        </div>
                        <p className="text-[11px] text-[#9C9486] leading-snug mt-0.5">{goal.hint}</p>
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-[#EAB656] shrink-0">
                        {goal.progressText}
                      </span>
                    </div>

                    <div className="h-1.5 bg-[#1B1F27] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${goal.completed ? 'bg-[#EAB656]' : 'bg-[#60A5FA]'}`}
                        style={{ width: `${goal.progressPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="font-mono tabular-nums text-[#9C9486]">
                        Reward: +{goal.rewardCredits.toLocaleString()} {cur} · +{goal.rewardRp} RP
                      </span>
                      {goal.completed && !goal.claimed ? (
                        <button
                          onClick={() => {
                            sim.claimGoal(goal.id);
                            onSync();
                          }}
                          className="px-2.5 py-1 rounded text-[11px] font-semibold bg-[#D4A24E] text-[#111317] hover:bg-[#EAB656] cursor-pointer"
                        >
                          Claim
                        </button>
                      ) : goal.claimed ? (
                        <span className="text-[#2DD4BF]">Claimed</span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'supply' && (() => {
          const surplusPayout = SUPPLY_KEYS.reduce((sum, key) => {
            const excess = Math.max(0, Math.floor((snapshot.supplies[key] ?? 0) - 12));
            return sum + excess * (snapshot.supplyMarketPrices[key] ?? 0);
          }, 0);
          const hotMeta = SUPPLY_CATALOG[snapshot.hotSupply];
          const hotLabel = isCosmicTier ? hotMeta.tier3Label : isTier2 ? hotMeta.tier2Label : hotMeta.label;
          return (
            <div className="space-y-4">
              <section className="p-3 rounded bg-[#131922] border border-[#2DD4BF]/35 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5EEAD4]">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Day {snapshot.day} Supply Exchange</span>
                  </div>
                  <span className="text-[10px] font-mono text-[#EAB656]">
                    Today: +{snapshot.dailySupplyRevenue.toLocaleString()} {cur}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] bg-[#0D1117] px-2.5 py-1.5 rounded border border-white/5">
                  <span className="text-[#BFB5A3]">
                    Hot Demand: <strong style={{ color: hotMeta.accentHex }}>{hotLabel}</strong>
                  </span>
                  <span className="font-mono text-[#FBBF24]">
                    {(snapshot.supplyMarketPrices[snapshot.hotSupply] ?? 0).toLocaleString()} {cur}/unit (+45%)
                  </span>
                </div>
                <button
                  onClick={() => {
                    sim.sellAllSurplus(12);
                    onSync();
                  }}
                  className="w-full py-2 px-3 rounded text-xs font-semibold bg-[#2DD4BF] text-[#042F2E] hover:bg-[#5EEAD4] transition-colors cursor-pointer flex items-center justify-between"
                >
                  <span>Sell All Surplus (Keep 12 Reserve)</span>
                  <span className="font-mono tabular-nums">+{surplusPayout.toLocaleString()} {cur}</span>
                </button>
                <p className="text-[10px] text-[#9C9486] leading-snug">
                  Producers automatically feed other constructables for a +30% stocked payout &amp; +happiness bonus, or sell excess directly into the market.
                </p>
              </section>

              <section className="space-y-2.5">
                {SUPPLY_KEYS.map((key: SupplyKey) => {
                  const meta = SUPPLY_CATALOG[key];
                  const label = isCosmicTier ? meta.tier3Label : isTier2 ? meta.tier2Label : meta.label;
                  const stock = Math.floor(snapshot.supplies[key] ?? 0);
                  const unitPrice = snapshot.supplyMarketPrices[key] ?? meta.basePrice;
                  const isHot = snapshot.hotSupply === key;
                  const autoSell = Boolean(snapshot.autoSellSupplies[key]);
                  const producerCount = sim.rooms.filter(
                    (r) => r.inventory?.role === 'producer' && (r.inventory.produces?.includes(key) || r.inventory.supplyType === key)
                  ).length;
                  const consumerCount = sim.rooms.filter(
                    (r) => r.inventory?.role === 'consumer' && r.inventory.supplyType === key
                  ).length;
                  const batchQty = Math.min(5, stock);
                  return (
                    <div
                      key={key}
                      className={`p-2.5 rounded bg-[#14171D] border space-y-2 ${
                        isHot ? 'border-[#EAB656]/55' : 'border-[#D4A24E]/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: meta.accentHex }} />
                            <span className="text-xs font-semibold text-[#EFE7D5] truncate">{label}</span>
                            {isHot && (
                              <span className="px-1.5 py-0.5 rounded bg-[#EAB656]/20 text-[#FBBF24] text-[9px] font-mono">
                                HOT +45%
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-[#9C9486] mt-0.5">
                            Producers: <strong className="text-[#2DD4BF]">{producerCount}</strong> · Fulfills: <strong className="text-[#EAB656]">{consumerCount} rooms</strong>
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums shrink-0">
                          <div className="text-xs font-semibold text-[#EFE7D5]">{stock}/99</div>
                          <div className="text-[10px] text-[#EAB656]">{unitPrice.toLocaleString()} {cur}/ea</div>
                        </div>
                      </div>

                      <div className="h-1.5 bg-[#0C0E12] rounded-full overflow-hidden">
                        <div
                          className="h-full transition-all"
                          style={{ width: `${Math.min(100, Math.round((stock / 99) * 100))}%`, backgroundColor: meta.accentHex }}
                        />
                      </div>

                      <div className="text-[10px] text-[#9C9486] leading-snug">
                        <span className="text-[#BFB5A3]">Source:</span> {meta.producedByHint} · <span className="text-[#BFB5A3]">Needs:</span> {meta.neededByHint}
                      </div>

                      <div className="flex items-center gap-1.5 pt-0.5">
                        <button
                          onClick={() => {
                            sim.sellSupply(key, 5);
                            onSync();
                          }}
                          disabled={stock <= 0}
                          className={`px-2 py-1 rounded text-[10px] font-semibold font-mono cursor-pointer transition-colors ${
                            stock > 0
                              ? 'bg-[#1F2937] border border-[#D4A24E]/35 text-[#F5CC70] hover:bg-[#D4A24E]/20'
                              : 'bg-[#191C22] text-[#5F584E] cursor-not-allowed'
                          }`}
                        >
                          Sell {batchQty || 5} (+{(batchQty * unitPrice).toLocaleString()})
                        </button>
                        <button
                          onClick={() => {
                            sim.sellSupply(key, stock);
                            onSync();
                          }}
                          disabled={stock <= 0}
                          className={`px-2 py-1 rounded text-[10px] font-semibold font-mono cursor-pointer transition-colors ${
                            stock > 0
                              ? 'bg-[#0F2422] border border-[#2DD4BF]/35 text-[#5EEAD4] hover:bg-[#2DD4BF]/20'
                              : 'bg-[#191C22] text-[#5F584E] cursor-not-allowed'
                          }`}
                        >
                          Sell All
                        </button>
                        <label className="ml-auto flex items-center gap-1 text-[10px] text-[#BFB5A3] cursor-pointer whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={autoSell}
                            onChange={() => {
                              sim.toggleAutoSellSupply(key);
                              onSync();
                            }}
                            className="accent-[#2DD4BF] cursor-pointer"
                          />
                          <span>Auto &gt;24</span>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </section>
            </div>
          );
        })()}

        {tab === 'accounting' && (
          <>
            {snapshot.tier >= 2 && (
              <section className="p-3 rounded bg-[#141922] border border-[#2DD4BF]/30 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#5EEAD4]">Upper Base Passive Remittance (1:10)</span>
                  <span className="font-mono tabular-nums text-[#EAB656]">
                    +{snapshot.upperBaseRemittancePerDay.toLocaleString()} {cur}/day
                  </span>
                </div>
                <p className="text-[11px] text-[#9C9486] leading-snug">
                  Simulated upper strata ({snapshot.upperBaseSimulatedDailyNet.toLocaleString()}/day) remit passively with zero CPU overhead. Total remitted: <span className="font-mono text-[#EFE7D5]">{snapshot.upperBaseTotalRemitted.toLocaleString()} {cur}</span>.
                </p>
              </section>
            )}

            <section className="space-y-2 pb-4 border-b border-[#D4A24E]/18">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#EFE7D5]">Day {snapshot.day} Cashflow</h3>
                <span className="text-[11px] font-mono tabular-nums text-[#9C9486]">
                  Balance: {snapshot.credits.toLocaleString()} {cur}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-y-1.5 text-xs font-mono tabular-nums pt-1">
                <span className="font-sans text-[#BFB5A3]">Room &amp; Visit Revenue</span>
                <span className="text-right text-[#EFE7D5]">+{snapshot.dailyRoomRevenue.toLocaleString()} {cur}</span>
                <span className="font-sans text-[#BFB5A3]">Supply Chain Sales</span>
                <span className="text-right text-[#4ADE80]">+{snapshot.dailySupplyRevenue.toLocaleString()} {cur}</span>
                <span className="font-sans text-[#BFB5A3]">Bookings &amp; Grants</span>
                <span className="text-right text-[#2DD4BF]">+{snapshot.dailyBookingRevenue.toLocaleString()} {cur}</span>
                <span className="font-sans text-[#BFB5A3]">Energy Surplus Export</span>
                <span className="text-right text-[#60A5FA]">+{snapshot.dailyEnergyIncome.toLocaleString()} {cur}</span>
                <span className="font-sans text-[#BFB5A3]">Command Stipend (End Day)</span>
                <span className="text-right text-[#EAB656]">+{projectedGrant.toLocaleString()} {cur}</span>
                <span className="font-sans text-[#BFB5A3]">Daily Operating Upkeep</span>
                <span className="text-right text-[#F87171]">-{snapshot.dailyUpkeep.toLocaleString()} {cur}</span>
                <span className="font-sans font-semibold text-[#EFE7D5] pt-1.5 border-t border-[#D4A24E]/15">
                  Projected Net
                </span>
                <span
                  className={`text-right font-semibold pt-1.5 border-t border-[#D4A24E]/15 ${
                    projectedNet >= 0 ? 'text-[#2DD4BF]' : 'text-[#F87171]'
                  }`}
                >
                  {projectedNet >= 0 ? '+' : ''}
                  {projectedNet.toLocaleString()} {cur}
                </span>
              </div>

              <button
                onClick={() => {
                  sim.requestEmergencyGrant();
                  onSync();
                }}
                disabled={grantCooldownSec > 0}
                className={`mt-3 w-full py-2 px-3 rounded text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                  grantCooldownSec > 0
                    ? 'bg-[#191C22] text-[#7A7265] cursor-not-allowed'
                    : 'bg-[#1F2937] border border-[#D4A24E]/40 text-[#EAB656] hover:bg-[#D4A24E]/15 cursor-pointer'
                }`}
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>
                  {grantCooldownSec > 0
                    ? `Emergency Grant ready in ${grantCooldownSec}s`
                    : `Request Command Grant (+${grantAmount.toLocaleString()} ${cur})`}
                </span>
              </button>
            </section>

            <section className="space-y-2 pb-4 border-b border-[#D4A24E]/18">
              <h3 className="text-xs font-semibold text-[#EFE7D5]">Daily Net History</h3>
              <svg viewBox="0 0 320 96" className="w-full h-24 overflow-visible" role="img" aria-label="Daily net income chart">
                <line x1="0" y1="54" x2="320" y2="54" stroke="rgba(212,162,78,0.28)" strokeWidth="1" />
                {ledgerDays.map((entry, idx) => {
                  const slotW = 320 / Math.max(1, ledgerDays.length);
                  const barW = Math.min(24, slotW - 10);
                  const x = idx * slotW + (slotW - barW) * 0.5;
                  const h = Math.max(4, Math.round((Math.abs(entry.net) / maxAbsNet) * 38));
                  const y = entry.net >= 0 ? 54 - h : 54;
                  return (
                    <g key={entry.day}>
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={h}
                        rx="2"
                        fill={entry.net >= 0 ? '#2DD4BF' : '#EF4444'}
                        opacity="0.88"
                      />
                      <text
                        x={x + barW * 0.5}
                        y="86"
                        textAnchor="middle"
                        fontSize="10"
                        fill="#9C9486"
                        fontFamily="ui-monospace, monospace"
                      >
                        D{entry.day}
                      </text>
                      <text
                        x={x + barW * 0.5}
                        y={entry.net >= 0 ? y - 4 : y + h + 11}
                        textAnchor="middle"
                        fontSize="8.5"
                        fill="#E5DAC5"
                        fontFamily="ui-monospace, monospace"
                      >
                        {entry.net >= 0 ? `+${entry.net}` : entry.net}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-semibold text-[#EFE7D5]">Revenue by Chamber</h3>
              <div className="divide-y divide-[#D4A24E]/12 border-t border-b border-[#D4A24E]/12 text-[11px]">
                {roomRevenueRows.map((r) => {
                  const def = getThemedRoomDef(r.type, snapshot.tier);
                  return (
                    <div key={r.id} className="py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[#EFE7D5] truncate">{def.shortName}</div>
                        <div className="text-[10px] text-[#8E8678] font-mono tabular-nums">
                          L{floorLabels[r.floor] ?? r.floor} · Lv {r.level} · {r.totalVisits} visits
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-[#EAB656] shrink-0">
                        {r.totalRevenue.toLocaleString()} {cur}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {tab === 'bookings' && (
          <>
            {snapshot.activeCollision && (
              <section className="p-3 rounded bg-[#271C10] border border-[#EAB656]/55 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#FDE68A]">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[#EAB656]" />
                  <span>Booking Collision: {ROOM_CATALOG[snapshot.activeCollision.roomType].shortName}</span>
                </div>
                <p className="text-[11px] text-[#D8CEBC]">
                  Multiple bids are competing for the same chamber. Pick a winner below or close this console to use the popup.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const best = [...snapshot.activeCollision!.candidates].sort((a, b) => b.payoutCredits - a.payoutCredits)[0];
                      if (best) sim.resolveCollision(best.id);
                      onSync();
                    }}
                    className="flex-1 py-1.5 px-2.5 rounded text-[11px] font-semibold bg-[#D4A24E] text-[#111317] hover:bg-[#EAB656] cursor-pointer"
                  >
                    Pick Highest Bidder
                  </button>
                  <button
                    onClick={() => {
                      sim.dismissCollision();
                      onSync();
                    }}
                    className="px-2.5 py-1.5 rounded text-[11px] border border-[#D4A24E]/30 text-[#BFB5A3] hover:text-white cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </section>
            )}

            <section className="space-y-2.5 pb-4 border-b border-[#D4A24E]/18">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#EFE7D5]">Incoming Delegation Requests</h3>
                <button
                  onClick={() => {
                    sim.generateBooking();
                    onSync();
                  }}
                  className="text-[11px] text-[#EAB656] hover:underline cursor-pointer"
                >
                  Check Desk
                </button>
              </div>
              <label className="flex items-start gap-2 p-2.5 rounded bg-[#151820] border border-[#D4A24E]/22 cursor-pointer text-[11px] text-[#D8CEBC]">
                <input
                  type="checkbox"
                  checked={snapshot.policies.autoAcceptBookings}
                  onChange={(e) => setPolicy('autoAcceptBookings', e.target.checked)}
                  className="mt-0.5 accent-[#2DD4BF] cursor-pointer"
                />
                <span>Automatically accept all new bookings if room availability exists</span>
              </label>
              <label className="flex items-start gap-2 p-2.5 rounded bg-[#151820] border border-[#EAB656]/30 cursor-pointer text-[11px] text-[#D8CEBC]">
                <input
                  type="checkbox"
                  checked={snapshot.policies.autoPickHighestBidder}
                  onChange={(e) => setPolicy('autoPickHighestBidder', e.target.checked)}
                  className="mt-0.5 accent-[#EAB656] cursor-pointer"
                />
                <span>Automatically pick the highest bidder on booking collisions</span>
              </label>
              {pendingBookings.length === 0 ? (
                <p className="text-xs text-[#9C9486]">No pending reservation requests right now.</p>
              ) : (
                <div className="space-y-2.5">
                  {pendingBookings.map((b) => {
                    const roomDef = ROOM_CATALOG[b.targetType];
                    return (
                      <div key={b.id} className="p-3 rounded bg-[#161920] border border-[#D4A24E]/22 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-semibold text-[#EFE7D5]">{b.guestName}</div>
                            <div className="text-[11px] text-[#9C9486]">
                              {SPECIES_META[b.species].label} · {b.guestsCount} guests · {b.stayLabel}
                            </div>
                          </div>
                          <span className="text-[10px] font-mono tabular-nums text-[#9C9486] shrink-0">
                            {Math.max(0, Math.ceil(b.expiresInSec))}s
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#BFB5A3]">Needs: {roomDef.shortName}</span>
                          <span className="font-mono tabular-nums text-[#2DD4BF]">
                            +{b.payoutCredits.toLocaleString()} {cur} · +{b.payoutRp} RP
                          </span>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={() => {
                              sim.acceptBooking(b.id);
                              onSync();
                            }}
                            className="flex-1 py-1.5 rounded text-xs font-semibold bg-[#D4A24E] text-[#111317] hover:bg-[#EAB656] cursor-pointer"
                          >
                            Accept Booking
                          </button>
                          <button
                            onClick={() => {
                              sim.declineBooking(b.id);
                              onSync();
                            }}
                            className="px-3 py-1.5 rounded text-xs border border-[#D4A24E]/28 text-[#BFB5A3] hover:text-white cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-semibold text-[#EFE7D5]">Confirmed & Completed</h3>
              {activeBookings.length === 0 ? (
                <p className="text-xs text-[#9C9486]">Accept an incoming request to start logging group stays.</p>
              ) : (
                <div className="divide-y divide-[#D4A24E]/12 border-t border-b border-[#D4A24E]/12 text-[11px]">
                  {activeBookings.map((b) => (
                    <div key={b.id} className="py-2 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[#EFE7D5]">{b.guestName}</div>
                        <div className="text-[10px] text-[#8E8678]">
                          {ROOM_CATALOG[b.targetType].shortName} · {b.guestsCount} guests
                        </div>
                      </div>
                      <span
                        className={`font-mono tabular-nums text-[10px] ${
                          b.status === 'completed' ? 'text-[#2DD4BF]' : 'text-[#EAB656]'
                        }`}
                      >
                        {b.status === 'completed' ? 'Paid' : 'In Progress'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {tab === 'schedule' && (
          <div className="space-y-5">
            <PolicyGroup
              title="Reactor Output Schedule"
              value={snapshot.policies.reactorMode}
              options={[
                { id: 'economy', label: 'Economy' },
                { id: 'balanced', label: 'Balanced' },
                { id: 'overdrive', label: 'Overdrive' },
              ]}
              note="Economy saves 22% power upkeep (-15% MW). Overdrive adds +28% MW output for surplus credits (+32% upkeep)."
              onSelect={(v) => setPolicy('reactorMode', v)}
            />

            <PolicyGroup
              title="Chamber Tariff Rates"
              value={snapshot.policies.tariffMode}
              options={[
                { id: 'discount', label: 'Discount' },
                { id: 'standard', label: 'Standard' },
                { id: 'premium', label: 'Premium' },
              ]}
              note="Discount boosts satisfaction (+6%) at -20% fees. Premium increases room revenue by +34% (-6% satisfaction)."
              onSelect={(v) => setPolicy('tariffMode', v)}
            />

            <PolicyGroup
              title="Crew Shift Roster"
              value={snapshot.policies.shiftMode}
              options={[
                { id: 'day', label: 'Day' },
                { id: 'night', label: 'Night' },
                { id: 'continuous', label: '24h Ops' },
              ]}
              note="Day cuts operating upkeep by 8%. Night draws more high-house envoys. 24h Ops keeps full staffing (+8% upkeep)."
              onSelect={(v) => setPolicy('shiftMode', v)}
            />

            <PolicyGroup
              title={isTier2 ? 'Spine Rail Dispatch Cadence' : 'Maglev & Shuttle Cadence'}
              value={snapshot.policies.shuttleMode}
              options={[
                { id: 'economy', label: 'Economy' },
                { id: 'standard', label: 'Standard' },
                { id: 'express', label: 'Express' },
              ]}
              note={`Express speeds up rail waves by 35% for faster room turnover (+${isTier2 ? '420 IE' : '160 CR'}/day dispatch fee).`}
              onSelect={(v) => setPolicy('shuttleMode', v)}
            />

            <div className="pt-2 border-t border-[#D4A24E]/18 space-y-2">
              <div className="text-[11px] font-semibold text-[#EFE7D5]">Security & Dispatch Automation</div>
              <label className="flex items-start gap-2 p-2.5 rounded bg-[#151820] border border-[#EAB656]/28 cursor-pointer text-[11px] text-[#D8CEBC]">
                <input
                  type="checkbox"
                  checked={snapshot.policies.autoResolveDispatches}
                  onChange={(e) => setPolicy('autoResolveDispatches', e.target.checked)}
                  className="mt-0.5 accent-[#EAB656] cursor-pointer"
                />
                <span>Automatically select the best affordable response on incoming security & sector dispatches</span>
              </label>
            </div>
          </div>
        )}

        {tab === 'roster' && (
          <>
            <section className="space-y-2 pb-4 border-b border-[#D4A24E]/18">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-[#BFB5A3]">
                {tierSpeciesOrder.map((sp, i) => (
                  <React.Fragment key={sp}>
                    {i > 0 && <span>·</span>}
                    <span style={{ color: SPECIES_META[sp].color }}>
                      {SPECIES_META[sp].label} {snapshot.speciesCounts[sp]}
                    </span>
                  </React.Fragment>
                ))}
              </div>

              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#EFE7D5] flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    {isCosmicTier ? 'Star Printer: Print Being' : isTier2 ? 'Atelier Tank: Print Resident' : 'Bio Lab: Print New Life'}
                  </span>
                  <span className="text-[10px] font-mono tabular-nums text-[#9C9486]">
                    {snapshot.bioLabCount === 0
                      ? isCosmicTier
                        ? 'Needs Printer/Sanctum'
                        : isTier2
                          ? 'Needs Atelier/Med Bay'
                          : 'Needs Bio Lab'
                      : snapshot.bioPrintCooldown > 0
                        ? `Cooling ${snapshot.bioPrintCooldown}s`
                        : 'Ready'}
                  </span>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                  <span className="text-[10px] text-[#9C9486] shrink-0 mr-1">Morph:</span>
                  {VARIANT_OPTIONS.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v.id)}
                      className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer whitespace-nowrap ${
                        selectedVariant === v.id
                          ? 'bg-[#2DD4BF]/20 border-[#2DD4BF] text-[#CCFBF1]'
                          : 'bg-[#14171D] border-transparent text-[#9C9486] hover:text-white'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {bioOptions.map((opt) => {
                    const disabled =
                      snapshot.bioLabCount === 0 ||
                      snapshot.bioPrintCooldown > 0 ||
                      snapshot.credits < opt.cost;
                    return (
                      <button
                        key={opt.species}
                        onClick={() => {
                          const isHumanoid = opt.species === 'operative' || opt.species === 'scientist' || opt.species === 'worker';
                          sim.bioPrintAgent(opt.species, isHumanoid ? 'standard' : selectedVariant);
                          onSync();
                        }}
                        disabled={disabled}
                        className={`p-2 rounded text-left border transition-colors ${
                          disabled
                            ? 'bg-[#14171D] border-transparent text-[#6E675C] cursor-not-allowed'
                            : 'bg-[#171C23] border-[#2DD4BF]/35 text-[#EFE7D5] hover:border-[#2DD4BF] cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-medium">
                          <span>{opt.label}</span>
                          <span className="font-mono tabular-nums text-[#EAB656]">{opt.cost.toLocaleString()}</span>
                        </div>
                        <div className="text-[10px] text-[#9C9486] mt-0.5">{opt.note}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="space-y-2.5">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {(['all', ...tierSpeciesOrder] as const).map((sp) => (
                  <button
                    key={sp}
                    onClick={() => setRosterFilter(sp)}
                    className={`px-2 py-1 rounded text-[11px] whitespace-nowrap cursor-pointer border transition-colors ${
                      effectiveFilter === sp
                        ? 'bg-[#D4A24E]/20 border-[#D4A24E] text-[#F5CC70]'
                        : 'bg-[#161920] border-transparent text-[#9C9486] hover:text-white'
                    }`}
                  >
                    {sp === 'all' ? 'All' : SPECIES_META[sp].label}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-[#D4A24E]/12 border-t border-b border-[#D4A24E]/12">
                {filteredAgents.length === 0 ? (
                  <p className="py-4 text-xs text-[#9C9486] text-center">No personnel matching this filter.</p>
                ) : (
                  filteredAgents.map((agent) => (
                    <div key={agent.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="font-medium text-[#EFE7D5] truncate">{agent.name}</span>
                          <span className="text-[10px]" style={{ color: SPECIES_META[agent.species].color }}>
                            {SPECIES_META[agent.species].label}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#9C9486] truncate">
                          {agent.roleTitle} · L{floorLabels[agent.floor] ?? agent.floor} · {agent.currentNeed} · {formatActivity(agent.state)}
                        </div>
                        <div className="text-[10px] font-mono tabular-nums text-[#60A5FA]/90 truncate">
                          Q3 {agent.aiScore} · {agent.aiGoalReason}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[11px] font-mono tabular-nums ${
                            agent.happiness < 60 ? 'text-[#F87171]' : agent.happiness < 80 ? 'text-[#FBBF24]' : 'text-[#2DD4BF]'
                          }`}
                        >
                          {agent.happiness}%
                        </span>
                        <button
                          onClick={() => onFocusFloor(agent.floor)}
                          className="p-1 rounded bg-[#181C24] border border-[#D4A24E]/25 text-[#D8CEBC] hover:text-[#EAB656] cursor-pointer"
                          title={`Center view on Level ${floorLabels[agent.floor] ?? agent.floor}`}
                        >
                          <MapPin className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        {tab === 'lore' && (
          <div className="space-y-3">
            <div className="pb-2 border-b border-[#D4A24E]/18">
              <h3 className="text-xs font-semibold text-[#EAB656]">
                {isCosmicTier ? `${cfg.name} Archives` : isTier2 ? 'Inner Earth Diplomatic & Optical Archives' : 'Surface & Mantle Chronicles'}
              </h3>
              <p className="text-[11px] text-[#9C9486] mt-0.5">
                Classified dossiers spanning Surface Outposts, Inner Earth Castes, and Dimensions 3 through 10.
              </p>
            </div>
            <div className="space-y-3">
              {LORE_ENTRIES.filter((entry) => entry.tier <= snapshot.tier).map((entry) => {
                const roomBuilt = entry.unlockRoom ? sim.rooms.some((r) => r.type === entry.unlockRoom) : false;
                const roomName = entry.unlockRoom ? getThemedRoomDef(entry.unlockRoom, snapshot.tier).shortName : null;
                return (
                  <article
                    key={entry.id}
                    className="p-3 rounded bg-[#14171D] border border-[#D4A24E]/22 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-[#2DD4BF] font-mono">
                          {entry.subtitle}
                        </div>
                        <h4 className="text-xs font-semibold text-[#EFE7D5] mt-0.5">{entry.title}</h4>
                      </div>
                      {roomName && (
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                            roomBuilt
                              ? 'bg-[#2DD4BF]/15 text-[#5EEAD4] border border-[#2DD4BF]/40'
                              : 'bg-[#1D212B] text-[#9C9486]'
                          }`}
                        >
                          {roomBuilt ? `${roomName} Active` : `Build ${roomName}`}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#CFC4B0] leading-relaxed">{entry.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'wiki' && (
          <div className="space-y-3">
            <div className="pb-2 border-b border-[#D4A24E]/18 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-[#EAB656] flex items-center gap-1.5">
                  <BookMarked className="w-3.5 h-3.5" />
                  Theoretical Encyclopedia
                </h3>
                {focusedWikiRoom && onClearFocusedWiki && (
                  <button
                    onClick={onClearFocusedWiki}
                    className="text-[10px] text-[#2DD4BF] hover:underline cursor-pointer"
                  >
                    Show all ({wikiRoomList.length})
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[#9C9486]">
                Real-world physics, engineering, and philosophy behind every Tier {snapshot.tier} structure, with links to Wikipedia.
              </p>
              {!focusedWikiRoom && (
                <input
                  type="search"
                  value={wikiQuery}
                  onChange={(e) => setWikiQuery(e.target.value)}
                  placeholder="Filter devices or theories..."
                  className="w-full px-2.5 py-1.5 rounded bg-[#0C0E12] border border-[#D4A24E]/28 text-xs text-[#EFE7D5] placeholder:text-[#6E675C] focus:outline-none focus:border-[#EAB656]"
                />
              )}
            </div>

            {focusedWikiRoom && (() => {
              const def = getThemedRoomDef(focusedWikiRoom, snapshot.tier);
              const art = getWikiArticle(focusedWikiRoom);
              return (
                <article className="p-3.5 rounded bg-[#F5F2EA] text-[#1D2024] border border-[#D4A24E]/45 space-y-2.5 shadow-inner">
                  <div className="border-b border-[#CFC9BA] pb-2">
                    <div className="text-[10px] uppercase tracking-wider font-mono text-[#525866]">
                      {art.field} · Tier {snapshot.tier} Archive
                    </div>
                    <h4 className="text-base font-serif font-bold text-[#111317] mt-0.5 leading-tight">
                      {art.title}
                    </h4>
                    <div className="text-[11px] text-[#4B5563] mt-0.5">
                      Device: <span className="font-semibold text-[#111317]">{def.name}</span>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#262A30]">{art.theorySummary}</p>
                  <div className="p-2.5 rounded bg-[#E9E4D8] border-l-2 border-[#B45309] text-[11px] leading-relaxed text-[#37302A]">
                    <span className="font-semibold text-[#92400E]">Field Extrapolation: </span>
                    {art.alienTwist}
                  </div>
                  <a
                    href={art.wikiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <span>Read “{art.wikiTitle}” on Wikipedia</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </article>
              );
            })()}

            {!focusedWikiRoom && (
              <div className="space-y-2.5">
                {filteredWikiRooms.map((rt) => {
                  const def = getThemedRoomDef(rt, snapshot.tier);
                  const art = getWikiArticle(rt);
                  return (
                    <article
                      key={rt}
                      className="p-3 rounded bg-[#F5F2EA] text-[#1D2024] border border-[#D4A24E]/35 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2 border-b border-[#D5CEBF] pb-1.5">
                        <div className="min-w-0">
                          <div className="text-[9px] uppercase tracking-wider font-mono text-[#5B6270]">
                            {art.field}
                          </div>
                          <h4 className="text-xs font-serif font-bold text-[#111317] leading-snug">
                            {art.title}
                          </h4>
                        </div>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#E4DEC9] text-[#453924] shrink-0">
                          {def.shortName}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#2A2E35]">{art.theorySummary}</p>
                      <p className="text-[10px] leading-snug text-[#6B4F1D] italic">{art.alienTwist}</p>
                      <a
                        href={art.wikiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:underline pt-0.5"
                      >
                        <span>Wikipedia: {art.wikiTitle}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </article>
                  );
                })}
                {filteredWikiRooms.length === 0 && (
                  <p className="py-4 text-xs text-[#9C9486] text-center">No matching theory articles.</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

function PolicyGroup<T extends string>({
  title,
  value,
  options,
  note,
  onSelect,
}: {
  title: string;
  value: T;
  options: Array<{ id: T; label: string }>;
  note: string;
  onSelect: (value: T) => void;
}) {
  return (
    <section className="space-y-2 pb-4 border-b border-[#D4A24E]/15 last:border-b-0">
      <h3 className="text-xs font-semibold text-[#EFE7D5]">{title}</h3>
      <div className="grid grid-cols-3 gap-1 bg-[#0C0E12] border border-[#D4A24E]/20 rounded p-1">
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => onSelect(opt.id)}
              className={`py-1.5 px-2 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                active ? 'bg-[#D4A24E] text-[#111317] font-semibold' : 'text-[#BFB5A3] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-[#9C9486] leading-snug">{note}</p>
    </section>
  );
}
