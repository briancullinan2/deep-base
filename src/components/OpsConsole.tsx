import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  Landmark,
  MapPin,
  ReceiptText,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { GameSimulation } from '../game/simulation';
import {
  AlienVariant,
  BasePolicies,
  FLOOR_LABELS,
  GameSnapshot,
  OpsTab,
  ROOM_CATALOG,
  SpeciesType,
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
}

const SPECIES_META: Record<SpeciesType, { label: string; color: string }> = {
  operative: { label: 'MIB Agent', color: '#CBD5E1' },
  scientist: { label: 'Scientist', color: '#5EEAD4' },
  grey: { label: 'Grey', color: '#94A3B8' },
  reptilian: { label: 'Reptilian', color: '#EAB656' },
};

const BIO_PRINT_OPTIONS: Array<{ species: SpeciesType; label: string; cost: number; note: string }> = [
  { species: 'operative', label: 'MIB Agent', cost: 320, note: 'Black-suit field & training' },
  { species: 'scientist', label: 'Scientist', cost: 420, note: 'Boosts Lab RP yield' },
  { species: 'grey', label: 'Grey Envoy', cost: 680, note: 'High Embassy & Lab fees' },
  { species: 'reptilian', label: 'Reptilian', cost: 950, note: 'Summit prestige & high CR' },
];

const VARIANT_OPTIONS: Array<{ id: AlienVariant; label: string }> = [
  { id: 'jelly', label: 'Jelly' },
  { id: 'serpent', label: 'Serpent' },
  { id: 'starburst', label: 'Star' },
  { id: 'embryo', label: 'Psi-Pod' },
  { id: 'insectoid', label: 'Mantis' },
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
}: OpsConsoleProps) {
  const [rosterFilter, setRosterFilter] = useState<'all' | SpeciesType>('all');
  const [selectedVariant, setSelectedVariant] = useState<AlienVariant>('jelly');

  if (!open) return null;

  const tabs: Array<{ id: OpsTab; label: string; count?: number; icon: React.ReactNode }> = [
    { id: 'goals', label: 'Goals', count: snapshot.unclaimedGoals || undefined, icon: <ClipboardList className="w-3.5 h-3.5" /> },
    { id: 'accounting', label: 'Ledger', icon: <ReceiptText className="w-3.5 h-3.5" /> },
    { id: 'bookings', label: 'Bookings', count: snapshot.pendingBookings || undefined, icon: <CalendarCheck className="w-3.5 h-3.5" /> },
    { id: 'schedule', label: 'Schedule', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
    { id: 'roster', label: 'Roster', icon: <Users className="w-3.5 h-3.5" /> },
  ];

  const needRows = [
    {
      label: 'Lodging (Beds)',
      cap: snapshot.needs.lodgingCap,
      need: snapshot.needs.lodgingNeed,
      fix: 'Build Quarters',
    },
    {
      label: 'Rations (Dining)',
      cap: snapshot.needs.rationCap,
      need: snapshot.needs.rationNeed,
      fix: 'Build Mess Hall',
    },
    {
      label: 'Utilities / O₂',
      cap: snapshot.needs.utilityCap,
      need: snapshot.needs.utilityNeed,
      fix: 'Build Utilities Bay',
    },
    {
      label: 'Cover / Security',
      cap: snapshot.needs.coverCap,
      need: snapshot.needs.coverNeed,
      fix: 'Build Command Center',
    },
  ];

  const surplusMw = Math.max(0, snapshot.powerProduced - snapshot.powerUsed);
  const projectedGrant = sim.rooms.filter((r) => r.type === 'command' && r.powered).length * 420;
  const projectedGross =
    snapshot.dailyRoomRevenue +
    snapshot.dailyBookingRevenue +
    snapshot.dailyEnergyIncome +
    projectedGrant;
  const projectedNet = projectedGross - snapshot.dailyUpkeep;
  const grantAmount = 1600 + sim.rooms.filter((r) => r.type === 'command' && r.powered).length * 500;
  const grantCooldownSec = Math.max(0, Math.ceil(sim.grantCooldown));

  const ledgerDays = snapshot.ledger.slice(-8);
  const maxAbsNet = Math.max(500, ...ledgerDays.map((d) => Math.abs(d.net)));

  const roomRevenueRows = [...sim.rooms]
    .filter((r) => r.type !== 'lobby' && r.type !== 'hallway')
    .sort((a, b) => b.totalRevenue - a.totalRevenue);

  const pendingBookings = snapshot.bookings.filter((b) => b.status === 'pending');
  const activeBookings = snapshot.bookings.filter((b) => b.status !== 'pending');

  const filteredAgents =
    rosterFilter === 'all'
      ? snapshot.agentsSummary
      : snapshot.agentsSummary.filter((a) => a.species === rosterFilter);

  const setPolicy = <K extends keyof BasePolicies>(key: K, value: BasePolicies[K]) => {
    sim.setPolicy(key, value);
    onSync();
  };

  return (
    <aside
      className="fixed top-13 bottom-0 right-0 z-30 w-full max-w-[390px] bg-[#101216]/96 backdrop-blur-md border-l border-[#D4A24E]/35 shadow-2xl flex flex-col text-[#EFE7D5] safe-pb safe-pr"
      aria-label="Facility Management Console"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#D4A24E]/22 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-[#EAB656]" style={{ fontFamily: 'var(--font-display)' }}>
            Facility Management
          </h2>
          <p className="text-[11px] text-[#9C9486]">
            Day {snapshot.day} · {snapshot.population} on site · {snapshot.satisfaction}% satisfaction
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
      <nav className="grid grid-cols-5 border-b border-[#D4A24E]/22 bg-[#0C0E12]">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`py-2.5 px-1 text-[11px] font-medium flex flex-col items-center justify-center gap-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-[#EAB656] text-[#F5CC70] bg-[#161920]'
                  : 'border-transparent text-[#9C9486] hover:text-[#E5DAC5]'
              }`}
            >
              <span className="flex items-center gap-1">
                {item.icon}
                {item.count ? (
                  <span className="font-mono text-[10px] tabular-nums text-[#2DD4BF]">{item.count}</span>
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
            <section className="space-y-1.5 pb-4 border-b border-[#D4A24E]/18">
              <h3 className="text-xs font-semibold text-[#EAB656]">How to Make Credits & Energy</h3>
              <ul className="space-y-1 text-[11px] text-[#BFB5A3] leading-relaxed">
                <li>1. Visitors and accepted Bookings pay Credits (CR) when rooms are powered.</li>
                <li>2. Build Power Cores for surplus MW — extra power exports CR every 5 seconds.</li>
                <li>3. Bio Labs generate Research Points (RP) and print new alien residents.</li>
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
              <div className="pt-3 border-t border-[#D4A24E]/15 grid grid-cols-4 gap-2 text-center font-mono tabular-nums">
                <div className="p-1.5 rounded bg-[#14171D]">
                  <div className="text-[10px] font-sans text-[#9C9486]">Food</div>
                  <div className="text-xs font-semibold text-[#4ADE80]">{snapshot.supplies.food}</div>
                </div>
                <div className="p-1.5 rounded bg-[#14171D]">
                  <div className="text-[10px] font-sans text-[#9C9486]">Snacks</div>
                  <div className="text-xs font-semibold text-[#34D399]">{snapshot.supplies.snacks}</div>
                </div>
                <div className="p-1.5 rounded bg-[#14171D]">
                  <div className="text-[10px] font-sans text-[#9C9486]">Parts</div>
                  <div className="text-xs font-semibold text-[#67E8F9]">{snapshot.supplies.parts}</div>
                </div>
                <div className="p-1.5 rounded bg-[#14171D]">
                  <div className="text-[10px] font-sans text-[#9C9486]">Pairs</div>
                  <div className="text-xs font-semibold text-[#F472B6]">{snapshot.supplies.pairedCouples}</div>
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
                        Reward: +{goal.rewardCredits.toLocaleString()} CR · +{goal.rewardRp} RP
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

        {tab === 'accounting' && (
          <>
            <section className="space-y-2 pb-4 border-b border-[#D4A24E]/18">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#EFE7D5]">Day {snapshot.day} Cashflow</h3>
                <span className="text-[11px] font-mono tabular-nums text-[#9C9486]">
                  Balance: {snapshot.credits.toLocaleString()} CR
                </span>
              </div>
              <div className="grid grid-cols-2 gap-y-1.5 text-xs font-mono tabular-nums pt-1">
                <span className="font-sans text-[#BFB5A3]">Room & Visit Revenue</span>
                <span className="text-right text-[#EFE7D5]">+{snapshot.dailyRoomRevenue.toLocaleString()} CR</span>
                <span className="font-sans text-[#BFB5A3]">Bookings & Grants</span>
                <span className="text-right text-[#2DD4BF]">+{snapshot.dailyBookingRevenue.toLocaleString()} CR</span>
                <span className="font-sans text-[#BFB5A3]">Energy Surplus Export</span>
                <span className="text-right text-[#60A5FA]">+{snapshot.dailyEnergyIncome.toLocaleString()} CR</span>
                <span className="font-sans text-[#BFB5A3]">Command Stipend (End Day)</span>
                <span className="text-right text-[#EAB656]">+{projectedGrant.toLocaleString()} CR</span>
                <span className="font-sans text-[#BFB5A3]">Daily Operating Upkeep</span>
                <span className="text-right text-[#F87171]">-{snapshot.dailyUpkeep.toLocaleString()} CR</span>
                <span className="font-sans font-semibold text-[#EFE7D5] pt-1.5 border-t border-[#D4A24E]/15">
                  Projected Net
                </span>
                <span
                  className={`text-right font-semibold pt-1.5 border-t border-[#D4A24E]/15 ${
                    projectedNet >= 0 ? 'text-[#2DD4BF]' : 'text-[#F87171]'
                  }`}
                >
                  {projectedNet >= 0 ? '+' : ''}
                  {projectedNet.toLocaleString()} CR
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
                    : `Request Command Grant (+${grantAmount.toLocaleString()} CR)`}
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
                  const def = ROOM_CATALOG[r.type];
                  return (
                    <div key={r.id} className="py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[#EFE7D5] truncate">{def.shortName}</div>
                        <div className="text-[10px] text-[#8E8678] font-mono tabular-nums">
                          L{FLOOR_LABELS[r.floor]} · Tier {r.level} · {r.totalVisits} visits
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-[#EAB656] shrink-0">
                        {r.totalRevenue.toLocaleString()} CR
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
                            +{b.payoutCredits.toLocaleString()} CR · +{b.payoutRp} RP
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
              note="Discount boosts alien satisfaction (+6%) at -20% fees. Premium increases room revenue by +34% (-6% satisfaction)."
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
              note="Day cuts operating upkeep by 8%. Night draws more alien envoys. 24h Ops keeps full staffing (+8% upkeep)."
              onSelect={(v) => setPolicy('shiftMode', v)}
            />

            <PolicyGroup
              title="Maglev & Shuttle Cadence"
              value={snapshot.policies.shuttleMode}
              options={[
                { id: 'economy', label: 'Economy' },
                { id: 'standard', label: 'Standard' },
                { id: 'express', label: 'Express' },
              ]}
              note="Express speeds up visitor waves by 35% for faster room turnover (+160 CR/day dispatch fee)."
              onSelect={(v) => setPolicy('shuttleMode', v)}
            />
          </div>
        )}

        {tab === 'roster' && (
          <>
            <section className="space-y-2 pb-4 border-b border-[#D4A24E]/18">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-[#BFB5A3]">
                <span>MIB Agents {snapshot.speciesCounts.operative}</span>
                <span>·</span>
                <span className="text-[#5EEAD4]">Scientists {snapshot.speciesCounts.scientist}</span>
                <span>·</span>
                <span className="text-[#CBD5E1]">Greys {snapshot.speciesCounts.grey}</span>
                <span>·</span>
                <span className="text-[#EAB656]">Reptilians {snapshot.speciesCounts.reptilian}</span>
              </div>

              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#EFE7D5] flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    Bio Lab: Print New Life
                  </span>
                  <span className="text-[10px] font-mono tabular-nums text-[#9C9486]">
                    {snapshot.bioLabCount === 0
                      ? 'Needs Bio Lab'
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
                  {BIO_PRINT_OPTIONS.map((opt) => {
                    const disabled =
                      snapshot.bioLabCount === 0 ||
                      snapshot.bioPrintCooldown > 0 ||
                      snapshot.credits < opt.cost;
                    return (
                      <button
                        key={opt.species}
                        onClick={() => {
                          sim.bioPrintAgent(
                            opt.species,
                            opt.species === 'grey' || opt.species === 'reptilian' ? selectedVariant : 'standard'
                          );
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
                          <span className="font-mono tabular-nums text-[#EAB656]">{opt.cost}</span>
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
                {(['all', 'operative', 'scientist', 'grey', 'reptilian'] as const).map((sp) => (
                  <button
                    key={sp}
                    onClick={() => setRosterFilter(sp)}
                    className={`px-2 py-1 rounded text-[11px] whitespace-nowrap cursor-pointer border transition-colors ${
                      rosterFilter === sp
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
                          {agent.roleTitle} · L{FLOOR_LABELS[agent.floor]} · {agent.currentNeed} · {formatActivity(agent.state)}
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
                          title={`Center view on Level ${FLOOR_LABELS[agent.floor]}`}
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
