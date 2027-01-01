import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpDown,
  Atom,
  BedDouble,
  Bug,
  Building2,
  CalendarCheck,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Coffee,
  Cpu,
  Crosshair,
  Crown,
  Droplets,
  EyeOff,
  FastForward,
  Flame,
  FlaskConical,
  Flower2,
  Globe2,
  Hammer,
  HeartPulse,
  Image as ImageIcon,
  Layers,
  Lock,
  Monitor,
  MoreHorizontal,
  MousePointer2,
  Orbit,
  Pause,
  Plane,
  Play,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sprout,
  Star,
  TrainFront,
  Trash2,
  Users,
  Utensils,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GameSimulation } from './game/simulation';
import { BaseRenderer, CameraState, HoverCell, WORLD_SURFACE_Y, getWorldDimensions } from './game/renderer';
import {
  AlienVariant,
  BaseTier,
  GamePhase,
  GameSnapshot,
  MAX_CARS_PER_SHAFT,
  OpsTab,
  ROOM_CATALOG,
  RoomCategory,
  RoomType,
  STAR_THRESHOLDS,
  SpeciesType,
  TIER1_BUILDABLE_ORDER,
  TIER1_CATEGORIES,
  TIER1_DESCENT_GOAL_CR,
  TIER2_BUILDABLE_ORDER,
  TIER2_CATEGORIES,
  TIER2_EXCHANGE_DIVISOR,
  ToolType,
  getTierConfig,
} from './game/types';
import { soundEngine } from './game/audio';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { OpsConsole } from './components/OpsConsole';

const REFERENCE_IMAGE_URL = '/assets/aistudio/HZc1cENXMAAceey_22017f7a.jpg';

function getCategoryIcon(category: RoomCategory) {
  switch (category) {
    case 'crew':
      return <Users className="w-3.5 h-3.5" />;
    case 'infra':
      return <Layers className="w-3.5 h-3.5" />;
    case 'science':
      return <FlaskConical className="w-3.5 h-3.5" />;
    case 'diplomacy':
    case 'dominion':
      return <Crown className="w-3.5 h-3.5" />;
    case 'power':
      return <Zap className="w-3.5 h-3.5" />;
    case 'lower':
      return <Bug className="w-3.5 h-3.5" />;
    case 'flora':
      return <Flower2 className="w-3.5 h-3.5" />;
  }
}

function getRoomIcon(type: RoomType) {
  switch (type) {
    case 'hallway':
    case 'ie_corridor':
      return <Layers className="w-4 h-4" />;
    case 'command':
    case 'ie_throne_ops':
      return <Globe2 className="w-4 h-4" />;
    case 'quarters':
    case 'ie_bunks':
    case 'ie_penthouse':
      return <BedDouble className="w-4 h-4" />;
    case 'mess':
    case 'ie_canteen':
    case 'ie_banquet':
      return <Utensils className="w-4 h-4" />;
    case 'breakroom':
      return <Coffee className="w-4 h-4" />;
    case 'hydrofarm':
    case 'ie_hydro_dome':
      return <Sprout className="w-4 h-4" />;
    case 'ie_worm_nursery':
      return <Bug className="w-4 h-4" />;
    case 'ie_orchid_house':
      return <Flower2 className="w-4 h-4" />;
    case 'utilities':
    case 'ie_geothermal':
      return <Wrench className="w-4 h-4" />;
    case 'research':
    case 'ie_armani_lab':
    case 'ie_venom_foundry':
      return <FlaskConical className="w-4 h-4" />;
    case 'ie_med_bay':
      return <HeartPulse className="w-4 h-4" />;
    case 'ie_photonic_sim':
      return <Cpu className="w-4 h-4" />;
    case 'transit':
    case 'ie_rail':
      return <TrainFront className="w-4 h-4" />;
    case 'power':
    case 'zeropoint':
      return <Zap className="w-4 h-4" />;
    case 'aether':
    case 'ie_free_energy':
      return <Orbit className="w-4 h-4" />;
    case 'ie_dark_energy':
      return <Atom className="w-4 h-4" />;
    case 'ie_chaos_reactor':
      return <Flame className="w-4 h-4" />;
    case 'training':
    case 'ie_training_arena':
      return <Crosshair className="w-4 h-4" />;
    case 'armory':
    case 'ie_armory_vault':
      return <ShieldCheck className="w-4 h-4" />;
    case 'memory':
    case 'ie_neuro_salon':
      return <EyeOff className="w-4 h-4" />;
    case 'hangar':
    case 'ie_interceptor_bay':
      return <Plane className="w-4 h-4" />;
    case 'embassy':
      return <Building2 className="w-4 h-4" />;
    case 'ie_atlantean_embassy':
      return <Droplets className="w-4 h-4" />;
    case 'reptilian':
    case 'ie_high_conclave':
      return <Crown className="w-4 h-4" />;
    case 'vault':
    case 'ie_cryo_vault':
      return <Sparkles className="w-4 h-4" />;
    default:
      return <Building2 className="w-4 h-4" />;
  }
}

function formatHour(hour: number): string {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<GameSimulation | null>(null);
  const rendererRef = useRef<BaseRenderer | null>(null);
  const camRef = useRef<CameraState>({ x: 180, y: -40, zoom: 0.44 });
  const hoverRef = useRef<HoverCell | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; camX: number; camY: number; moved: boolean }>({
    active: false,
    startX: 0,
    startY: 0,
    camX: 0,
    camY: 0,
    moved: false,
  });

  if (!simRef.current) simRef.current = new GameSimulation();
  if (!rendererRef.current) rendererRef.current = new BaseRenderer();

  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [hasSave, setHasSave] = useState<boolean>(() => simRef.current?.hasSave() ?? false);
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [muted, setMuted] = useState<boolean>(false);
  const [showRefModal, setShowRefModal] = useState<boolean>(false);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [manualDescentModalOpen, setManualDescentModalOpen] = useState<boolean>(false);
  const [layoutMode, setLayoutMode] = useState<'auto' | 'mobile' | 'desktop'>(() => {
    try {
      const saved = localStorage.getItem('deep_base_layout_mode');
      if (saved === 'mobile' || saved === 'desktop' || saved === 'auto') return saved;
    } catch {
      // ignore
    }
    return 'auto';
  });
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const isMobileUI = layoutMode === 'mobile' || (layoutMode === 'auto' && viewportWidth < 768);

  const [paletteOpen, setPaletteOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [directiveOpen, setDirectiveOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [moreMenuOpen, setMoreMenuOpen] = useState<boolean>(false);
  const [opsOpen, setOpsOpen] = useState<boolean>(false);
  const [opsTab, setOpsTab] = useState<OpsTab>('goals');
  const [openBuildCategory, setOpenBuildCategory] = useState<RoomCategory | null>('crew');
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => simRef.current!.getSnapshot());
  const [hoveredTool, setHoveredTool] = useState<ToolType | null>(null);
  const [printVariant, setPrintVariant] = useState<AlienVariant>('jelly');
  const [printSpeciesState, setPrintSpeciesState] = useState<SpeciesType>('atlantean');
  const pinchRef = useRef<{ active: boolean; startDist: number; startZoom: number; midX: number; midY: number; camX: number; camY: number }>({
    active: false,
    startDist: 0,
    startZoom: 1,
    midX: 0,
    midY: 0,
    camX: 0,
    camY: 0,
  });

  const activeToolRef = useRef<ToolType>(activeTool);
  useEffect(() => {
    activeToolRef.current = activeTool;
  }, [activeTool]);

  const phaseRef = useRef<GamePhase>(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const isMobileUIRef = useRef<boolean>(isMobileUI);
  useEffect(() => {
    isMobileUIRef.current = isMobileUI;
  }, [isMobileUI]);

  useEffect(() => {
    setOpenBuildCategory(snapshot.tier === 2 ? 'lower' : 'crew');
    setActiveTool('select');
  }, [snapshot.tier]);

  const toggleMobileMode = () => {
    const next = isMobileUI ? 'desktop' : 'mobile';
    setLayoutMode(next);
    try {
      localStorage.setItem('deep_base_layout_mode', next);
    } catch {
      // ignore
    }
    if (next === 'mobile') {
      setPaletteOpen(false);
      setDirectiveOpen(false);
    } else {
      setPaletteOpen(true);
      setDirectiveOpen(true);
    }
    setMoreMenuOpen(false);
    soundEngine.playClick();
    setTimeout(() => fitCamera(next === 'mobile'), 20);
  };

  const clampCamera = (cam: CameraState) => {
    const tier = simRef.current?.tier ?? 1;
    const { width, height } = getWorldDimensions(tier);
    const maxW = width * cam.zoom;
    const maxH = height * cam.zoom;
    cam.x = Math.max(-maxW + 220, Math.min(window.innerWidth - 160, cam.x));
    cam.y = Math.max(-maxH + 180, Math.min(280, cam.y));
  };

  const fitCamera = (forceMobile?: boolean) => {
    const canvas = canvasRef.current;
    const sim = simRef.current;
    if (!canvas || !sim) return;
    const rect = canvas.getBoundingClientRect();
    const viewW = rect.width || window.innerWidth;
    const viewH = rect.height || window.innerHeight;
    const mobile = forceMobile ?? isMobileUIRef.current;
    const { width } = getWorldDimensions(sim.tier);
    const sideOffset = mobile ? 24 : 280;
    const targetZoom = Math.max(
      sim.tier === 2 ? 0.11 : 0.24,
      Math.min(0.54, (viewW - sideOffset) / (width * (sim.tier === 2 ? 0.68 : 0.72)))
    );
    camRef.current = {
      zoom: targetZoom,
      x: Math.round((viewW - width * 0.52 * targetZoom) * 0.5 + (!mobile && paletteOpen ? 64 : 0)),
      y: Math.round(viewH * (mobile ? 0.1 : 0.08) - (WORLD_SURFACE_Y - 140) * targetZoom),
    };
  };

  const focusFloor = (floor: number) => {
    const sim = simRef.current!;
    const cfg = sim.getLayoutConfig();
    const viewH = canvasRef.current?.clientHeight || window.innerHeight;
    const targetY = WORLD_SURFACE_Y + floor * cfg.floorH + cfg.floorH * 0.5;
    camRef.current.y = Math.round(viewH * 0.5 - targetY * camRef.current.zoom);
    clampCamera(camRef.current);
  };

  const openOps = (tab: OpsTab) => {
    setOpsTab(tab);
    setOpsOpen(true);
    soundEngine.playClick();
  };

  useEffect(() => {
    fitCamera();
    const onResize = () => {
      setViewportWidth(window.innerWidth);
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudAccum = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const sim = simRef.current!;
      const renderer = rendererRef.current!;
      const canvas = canvasRef.current;

      sim.tick(dt, phaseRef.current === 'PLAYING');

      if (canvas) {
        const ctx = canvas.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewW = canvas.clientWidth;
        const viewH = canvas.clientHeight;
        if (canvas.width !== Math.floor(viewW * dpr) || canvas.height !== Math.floor(viewH * dpr)) {
          canvas.width = Math.floor(viewW * dpr);
          canvas.height = Math.floor(viewH * dpr);
        }
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          renderer.render(ctx, viewW, viewH, sim, camRef.current, activeToolRef.current, hoverRef.current);
        }
      }

      hudAccum += dt;
      if (hudAccum >= 0.14) {
        hudAccum = 0;
        const snap = sim.getSnapshot();
        setSnapshot(snap);
        if (snap.victoryShown && phaseRef.current === 'PLAYING' && sim.computeRating() >= 5) {
          const ackKey = `deep_base_victory_acked_t${sim.tier}`;
          if (!localStorage.getItem(ackKey)) {
            setPhase('VICTORY');
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'PLAYING') return;
      const sim = simRef.current!;
      if (e.key === ' ') {
        e.preventDefault();
        sim.speed = sim.speed === 0 ? 1 : 0;
        soundEngine.playClick();
      } else if (e.key === 'Escape') {
        setActiveTool('select');
        setShowRefModal(false);
        setShowResetConfirm(false);
        setManualDescentModalOpen(false);
        setOpsOpen(false);
        setMoreMenuOpen(false);
        if (sim.activeCollision) {
          sim.dismissCollision();
          setSnapshot(sim.getSnapshot());
        }
        if (sim.activeEvent) {
          sim.dismissEvent();
          setSnapshot(sim.getSnapshot());
        }
      } else if (e.key === '1') {
        sim.speed = 1;
      } else if (e.key === '2') {
        sim.speed = 2;
      } else if (e.key === '3') {
        sim.speed = 4;
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        camRef.current.x += 65;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        camRef.current.x -= 65;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        camRef.current.y += 65;
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        camRef.current.y -= 65;
      } else if (e.key === '+' || e.key === '=') {
        adjustZoom(0.12);
      } else if (e.key === '-' || e.key === '_') {
        adjustZoom(-0.12);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const adjustZoom = (delta: number) => {
    const cam = camRef.current;
    const oldZoom = cam.zoom;
    const minZoom = simRef.current?.tier === 2 ? 0.1 : 0.2;
    const newZoom = Math.max(minZoom, Math.min(1.15, Number((oldZoom + delta * 0.6).toFixed(2))));
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.5;
    cam.x = cx - ((cx - cam.x) / oldZoom) * newZoom;
    cam.y = cy - ((cy - cam.y) / oldZoom) * newZoom;
    cam.zoom = newZoom;
    clampCamera(cam);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'PLAYING') return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      camX: camRef.current.x,
      camY: camRef.current.y,
      moved: false,
    };
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const renderer = rendererRef.current!;
    const sim = simRef.current!;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { wx, wy } = renderer.screenToWorld(sx, sy, camRef.current);
    hoverRef.current = renderer.worldToCell(wx, wy, sim.tier);

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 8) {
        dragRef.current.moved = true;
      }
      if (dragRef.current.moved) {
        camRef.current.x = dragRef.current.camX + dx;
        camRef.current.y = dragRef.current.camY + dy;
        clampCamera(camRef.current);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const moved = dragRef.current.moved;
    dragRef.current.active = false;
    try {
      (e.target as HTMLCanvasElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (moved || phase !== 'PLAYING') return;
    if (e.button === 2) {
      setActiveTool('select');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const sim = simRef.current!;
    const rect = canvas.getBoundingClientRect();
    const { wx, wy } = rendererRef.current!.screenToWorld(e.clientX - rect.left, e.clientY - rect.top, camRef.current);
    const cell = rendererRef.current!.worldToCell(wx, wy, sim.tier);
    if (!cell) return;

    if (activeTool === 'select') {
      sim.selectAt(cell.floor, cell.col);
    } else if (activeTool === 'demolish') {
      sim.demolishAt(cell.floor, cell.col);
    } else if (activeTool === 'elevator') {
      sim.placeElevator(cell.floor, cell.col);
    } else {
      sim.placeRoom(activeTool as RoomType, cell.floor, cell.col);
    }
    setSnapshot(sim.getSnapshot());
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (phase !== 'PLAYING') return;
    const delta = e.deltaY < 0 ? 0.06 : -0.06;
    const cam = camRef.current;
    const oldZoom = cam.zoom;
    const minZoom = simRef.current?.tier === 2 ? 0.1 : 0.2;
    const newZoom = Math.max(minZoom, Math.min(1.15, Number((oldZoom + delta).toFixed(2))));
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    cam.x = mx - ((mx - cam.x) / oldZoom) * newZoom;
    cam.y = my - ((my - cam.y) / oldZoom) * newZoom;
    cam.zoom = newZoom;
    clampCamera(cam);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (phase !== 'PLAYING') return;
    if (e.touches.length === 2) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const midX = (t0.clientX + t1.clientX) * 0.5;
      const midY = (t0.clientY + t1.clientY) * 0.5;
      dragRef.current.active = false;
      pinchRef.current = {
        active: true,
        startDist: Math.max(10, dist),
        startZoom: camRef.current.zoom,
        midX,
        midY,
        camX: camRef.current.x,
        camY: camRef.current.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!pinchRef.current.active || e.touches.length !== 2) return;
    const t0 = e.touches[0];
    const t1 = e.touches[1];
    const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
    const midX = (t0.clientX + t1.clientX) * 0.5;
    const midY = (t0.clientY + t1.clientY) * 0.5;
    const scale = dist / pinchRef.current.startDist;
    const minZoom = simRef.current?.tier === 2 ? 0.1 : 0.2;
    const newZoom = Math.max(minZoom, Math.min(1.25, pinchRef.current.startZoom * scale));
    const cam = camRef.current;
    const worldMidX = (pinchRef.current.midX - pinchRef.current.camX) / pinchRef.current.startZoom;
    const worldMidY = (pinchRef.current.midY - pinchRef.current.camY) / pinchRef.current.startZoom;
    cam.zoom = newZoom;
    cam.x = midX - worldMidX * newZoom;
    cam.y = midY - worldMidY * newZoom;
    clampCamera(cam);
  };

  const handleTouchEnd = () => {
    if (pinchRef.current.active) {
      pinchRef.current.active = false;
    }
  };

  const sim = simRef.current!;
  const cfg = getTierConfig(snapshot.tier);
  const cur = snapshot.currencyLabel;
  const activeCategories = snapshot.tier === 2 ? TIER2_CATEGORIES : TIER1_CATEGORIES;
  const activeBuildableOrder = snapshot.tier === 2 ? TIER2_BUILDABLE_ORDER : TIER1_BUILDABLE_ORDER;

  const selectedRoom = snapshot.selectedRoomId ? sim.rooms.find((r) => r.id === snapshot.selectedRoomId) ?? null : null;
  const selectedShaft = snapshot.selectedShaftId ? sim.shafts.find((s) => s.id === snapshot.selectedShaftId) ?? null : null;
  const starInfo = STAR_THRESHOLDS.find((t) => t.star === snapshot.rating) ?? STAR_THRESHOLDS[0];
  const powerDeficit = snapshot.powerUsed > snapshot.powerProduced;
  const opsAlertCount = snapshot.unclaimedGoals + snapshot.pendingBookings;
  const nextGoal = snapshot.goals.find((g) => !g.claimed) ?? snapshot.goals[0];
  const hasShortage =
    snapshot.needs.lodgingCap < snapshot.needs.lodgingNeed ||
    snapshot.needs.rationCap < snapshot.needs.rationNeed ||
    snapshot.needs.utilityCap < snapshot.needs.utilityNeed ||
    snapshot.needs.coverCap < snapshot.needs.coverNeed;

  const startNewBase = () => {
    localStorage.removeItem('deep_base_victory_acked_t1');
    localStorage.removeItem('deep_base_victory_acked_t2');
    sim.initStarterBase();
    fitCamera();
    setActiveTool('select');
    setPhase('PLAYING');
    setShowResetConfirm(false);
    setHasSave(true);
    setSnapshot(sim.getSnapshot());
    soundEngine.playBuild();
  };

  const resetCurrentTier = () => {
    if (sim.tier === 2) {
      localStorage.removeItem('deep_base_victory_acked_t2');
      sim.initTier2Base(Math.max(100_000, Math.floor(snapshot.upperBaseCredits / TIER2_EXCHANGE_DIVISOR)));
      fitCamera();
      setActiveTool('select');
      setShowResetConfirm(false);
      setSnapshot(sim.getSnapshot());
      soundEngine.playBuild();
    } else {
      startNewBase();
    }
  };

  const continueSavedBase = () => {
    if (sim.loadFromLocal()) {
      fitCamera();
      setActiveTool('select');
      setPhase('PLAYING');
      setSnapshot(sim.getSnapshot());
      soundEngine.playClick();
    } else {
      startNewBase();
    }
  };

  const handleManualSave = () => {
    if (sim.saveToLocal()) {
      setHasSave(true);
      sim.pushNotification('Base progress saved locally.', 'success');
      soundEngine.playClick();
      setSnapshot(sim.getSnapshot());
    }
  };

  const handleSwitchTier = (targetTier: BaseTier) => {
    if (sim.switchBaseTier(targetTier)) {
      setActiveTool('select');
      setMoreMenuOpen(false);
      setSnapshot(sim.getSnapshot());
      setTimeout(() => fitCamera(), 20);
    }
  };

  const handleDescend = () => {
    if (sim.descendToTier2()) {
      setManualDescentModalOpen(false);
      setActiveTool('select');
      setSnapshot(sim.getSnapshot());
      setTimeout(() => fitCamera(), 20);
    }
  };

  const showDescentOffer =
    manualDescentModalOpen ||
    (snapshot.canDescendToTier2 && !snapshot.descendOfferDismissed && !snapshot.tier2Unlocked);

  const inspectedToolDef =
    hoveredTool && hoveredTool !== 'select' && hoveredTool !== 'demolish' && hoveredTool !== 'elevator'
      ? ROOM_CATALOG[hoveredTool]
      : activeTool !== 'select' && activeTool !== 'demolish' && activeTool !== 'elevator'
        ? ROOM_CATALOG[activeTool]
        : null;

  const convertedCredits = Math.floor(snapshot.credits / TIER2_EXCHANGE_DIVISOR);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0B0D11] text-[#EFE7D5]">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onContextMenu={(e) => e.preventDefault()}
        className={`w-full h-full block touch-none ${activeTool === 'select' ? 'cursor-grab active:cursor-grabbing' : activeTool === 'demolish' ? 'cursor-crosshair' : 'cursor-pointer'}`}
      />

      {phase === 'PLAYING' && (
        <>
          {/* Compact Top HUD Bar */}
          <header className="fixed top-0 left-0 right-0 z-20 min-h-13 safe-pt px-2.5 sm:px-4 bg-[#101216]/95 backdrop-blur-sm border-b border-[#D4A24E]/28 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  setPaletteOpen((p) => !p);
                  setMoreMenuOpen(false);
                  soundEngine.playClick();
                }}
                className={`${isMobileUI ? 'px-2 py-1.5 rounded border border-[#D4A24E]/35 bg-[#191C22] text-xs' : 'text-base tracking-wider'} font-semibold text-[#EAB656] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#F5CC70] transition-colors flex items-center gap-1.5`}
                style={isMobileUI ? undefined : { fontFamily: 'var(--font-display)' }}
                title="Toggle build rail"
              >
                {isMobileUI ? (
                  <>
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Build</span>
                  </>
                ) : (
                  <span>{snapshot.tier === 2 ? 'Inner Earth' : 'Deep Base'}</span>
                )}
              </button>

              {snapshot.tier2Unlocked && (
                <div className="flex items-center bg-[#191C22] border border-[#D4A24E]/25 rounded p-0.5 text-[10px] font-mono">
                  <button
                    onClick={() => handleSwitchTier(1)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${
                      snapshot.tier === 1 ? 'bg-[#D4A24E] text-[#111317] font-bold' : 'text-[#9C9486] hover:text-white'
                    }`}
                    title="Base 1: Surface Sector"
                  >
                    B1
                  </button>
                  <button
                    onClick={() => handleSwitchTier(2)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${
                      snapshot.tier === 2 ? 'bg-[#2DD4BF] text-[#042F2E] font-bold' : 'text-[#9C9486] hover:text-white'
                    }`}
                    title="Base 2: Inner Earth Reptilian Dominion"
                  >
                    B2
                  </button>
                </div>
              )}

              {!snapshot.tier2Unlocked && snapshot.canDescendToTier2 && (
                <button
                  onClick={() => {
                    sim.descendOfferDismissed = false;
                    setManualDescentModalOpen(true);
                    soundEngine.playClick();
                  }}
                  className="px-2 py-1 rounded bg-[#2DD4BF]/20 border border-[#2DD4BF] text-[11px] font-semibold text-[#5EEAD4] hover:bg-[#2DD4BF]/30 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <ArrowDownCircle className="w-3.5 h-3.5" />
                  <span>Descend (1:10)</span>
                </button>
              )}

              {!isMobileUI && (
                <span className="hidden lg:inline text-xs text-[#9C9486] whitespace-nowrap shrink-0">
                  Day {snapshot.day} · <span className="font-mono tabular-nums text-[#E5DAC5]">{formatHour(snapshot.hour)}</span>
                </span>
              )}
            </div>

            <div className={`flex items-center ${isMobileUI ? 'gap-2.5 text-[11px]' : 'gap-4 sm:gap-5 text-xs'} overflow-x-auto no-scrollbar`}>
              <div className="flex items-center gap-1 whitespace-nowrap shrink-0" title="Treasury">
                <span className="text-[#9C9486]">{cur}</span>
                <span className="font-mono font-semibold tabular-nums text-[#EAB656]">
                  {snapshot.credits.toLocaleString()}
                </span>
              </div>

              <span className="text-[#D4A24E]/25" aria-hidden="true">|</span>

              <div className="flex items-center gap-1 whitespace-nowrap shrink-0" title="Power used / generated">
                <span className="text-[#9C9486]">MW</span>
                <span className={`font-mono font-semibold tabular-nums ${powerDeficit ? 'text-[#F87171]' : 'text-[#60A5FA]'}`}>
                  {snapshot.powerUsed}/{snapshot.powerProduced}
                </span>
              </div>

              <span className="text-[#D4A24E]/25" aria-hidden="true">|</span>

              <div className="flex items-center gap-1 whitespace-nowrap shrink-0" title="Research points">
                <span className="text-[#9C9486]">RP</span>
                <span className="font-mono font-semibold tabular-nums text-[#2DD4BF]">
                  {snapshot.research.toFixed(1)}
                </span>
              </div>

              {!isMobileUI && (
                <>
                  <span className="hidden sm:inline text-[#D4A24E]/25" aria-hidden="true">|</span>

                  <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap shrink-0" title="Active personnel">
                    <span className="text-[#9C9486]">Pop</span>
                    <span className="font-mono font-semibold tabular-nums text-[#EFE7D5]">
                      {snapshot.population}
                    </span>
                  </div>

                  <span className="hidden md:inline text-[#D4A24E]/25" aria-hidden="true">|</span>

                  <div className="hidden md:flex items-center gap-1 whitespace-nowrap shrink-0" title={starInfo.label}>
                    <Star className="w-3.5 h-3.5 text-[#EAB656] fill-[#EAB656]" />
                    <span className="font-mono font-semibold tabular-nums text-[#EFE7D5]">{snapshot.rating}</span>
                  </div>

                  <span className="hidden lg:inline text-[#D4A24E]/25" aria-hidden="true">|</span>

                  <div className="hidden lg:flex items-center gap-1 whitespace-nowrap shrink-0" title="Satisfaction">
                    <span className="text-[#9C9486]">Sat</span>
                    <span className={`font-mono font-semibold tabular-nums ${snapshot.satisfaction < 65 ? 'text-[#F87171]' : 'text-[#2DD4BF]'}`}>
                      {snapshot.satisfaction}%
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => {
                  setMoreMenuOpen(false);
                  if (opsOpen) {
                    setOpsOpen(false);
                    soundEngine.playClick();
                  } else {
                    if (isMobileUI) setPaletteOpen(false);
                    openOps(snapshot.pendingBookings > 0 ? 'bookings' : 'goals');
                  }
                }}
                className={`px-2 py-1.5 rounded border text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  opsOpen
                    ? 'bg-[#D4A24E] border-[#D4A24E] text-[#111317] font-semibold'
                    : 'bg-[#191C22] border-[#D4A24E]/35 text-[#EAB656] hover:bg-[#D4A24E]/15'
                }`}
                title="Open Facility Management"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                {!isMobileUI && <span>Manage</span>}
                {opsAlertCount > 0 && !opsOpen && (
                  <span className="font-mono text-[10px] tabular-nums text-[#2DD4BF]">{isMobileUI ? opsAlertCount : `(${opsAlertCount})`}</span>
                )}
              </button>

              {!isMobileUI ? (
                <>
                  <div className="flex items-center bg-[#191C22] border border-[#D4A24E]/22 rounded-md p-0.5">
                    {([0, 1, 2, 4] as const).map((spd) => {
                      const active = snapshot.speed === spd;
                      return (
                        <button
                          key={spd}
                          onClick={() => {
                            sim.speed = spd;
                            soundEngine.playClick();
                            setSnapshot(sim.getSnapshot());
                          }}
                          className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums transition-colors cursor-pointer flex items-center gap-1 ${
                            active ? 'bg-[#D4A24E] text-[#111317] font-semibold' : 'text-[#BFB5A3] hover:text-white'
                          }`}
                          title={spd === 0 ? 'Pause (Space)' : `Speed ${spd}x`}
                        >
                          {spd === 0 ? <Pause className="w-3 h-3" /> : spd === 1 ? <Play className="w-3 h-3" /> : spd === 4 ? <FastForward className="w-3 h-3" /> : null}
                          {spd === 0 ? '' : `${spd}x`}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={toggleMobileMode}
                    className="p-1.5 rounded border border-[#D4A24E]/22 bg-[#191C22] text-[#D7CCB8] hover:text-[#EAB656] transition-colors cursor-pointer"
                    title="Switch to Mobile layout"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setShowRefModal(true)}
                    className="p-1.5 rounded border border-[#D4A24E]/22 bg-[#191C22] text-[#D7CCB8] hover:text-[#EAB656] transition-colors cursor-pointer"
                    title="View blueprint reference"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                  </button>
                  <PWAInstallButton compact />
                  <button
                    onClick={() => setMuted(soundEngine.toggleMute())}
                    className="p-1.5 rounded border border-[#D4A24E]/22 bg-[#191C22] text-[#D7CCB8] hover:text-[#EAB656] transition-colors cursor-pointer"
                    title={muted ? 'Unmute audio' : 'Mute audio'}
                  >
                    {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={handleManualSave}
                    className="p-1.5 rounded border border-[#D4A24E]/22 bg-[#191C22] text-[#D7CCB8] hover:text-[#EAB656] transition-colors cursor-pointer"
                    title="Save base"
                  >
                    <Save className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    className="p-1.5 rounded border border-[#D4A24E]/22 bg-[#191C22] text-[#D7CCB8] hover:text-[#F87171] transition-colors cursor-pointer"
                    title="Reset base"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      sim.speed = sim.speed === 0 ? 1 : sim.speed === 1 ? 2 : 0;
                      soundEngine.playClick();
                      setSnapshot(sim.getSnapshot());
                    }}
                    className="px-2 py-1.5 rounded border border-[#D4A24E]/28 bg-[#191C22] text-[11px] font-mono tabular-nums text-[#EFE7D5] flex items-center gap-1 cursor-pointer"
                    title="Cycle simulation speed"
                  >
                    {snapshot.speed === 0 ? <Pause className="w-3.5 h-3.5 text-[#F87171]" /> : <Play className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                    <span>{snapshot.speed === 0 ? '||' : `${snapshot.speed}x`}</span>
                  </button>

                  <button
                    onClick={() => {
                      setMoreMenuOpen((o) => !o);
                      soundEngine.playClick();
                    }}
                    className={`p-1.5 rounded border transition-colors cursor-pointer ${
                      moreMenuOpen
                        ? 'bg-[#D4A24E] border-[#D4A24E] text-[#111317]'
                        : 'bg-[#191C22] border-[#D4A24E]/28 text-[#D7CCB8]'
                    }`}
                    title="More controls"
                    aria-label="More controls"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </header>

          {/* Mobile Overflow Menu Dropdown */}
          {isMobileUI && moreMenuOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setMoreMenuOpen(false)} />
              <div className="fixed top-14 right-2.5 z-30 w-52 bg-[#12151B]/98 backdrop-blur-md border border-[#D4A24E]/38 rounded-lg shadow-2xl p-2 space-y-1 text-xs">
                <div className="px-2.5 py-1.5 text-[11px] text-[#9C9486] border-b border-[#D4A24E]/15 flex items-center justify-between font-mono tabular-nums">
                  <span>Day {snapshot.day}</span>
                  <span>Pop {snapshot.population} · {snapshot.satisfaction}%</span>
                </div>
                <button
                  onClick={() => {
                    setDirectiveOpen((v) => !v);
                    setMoreMenuOpen(false);
                    soundEngine.playClick();
                  }}
                  className="w-full px-2.5 py-2 rounded text-left hover:bg-white/5 flex items-center gap-2 text-[#EFE7D5] cursor-pointer"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-[#EAB656]" />
                  <span>{directiveOpen ? 'Hide Goal Card' : 'Show Goal Card'}</span>
                </button>
                <button
                  onClick={toggleMobileMode}
                  className="w-full px-2.5 py-2 rounded text-left hover:bg-white/5 flex items-center gap-2 text-[#EFE7D5] cursor-pointer"
                >
                  <Monitor className="w-3.5 h-3.5 text-[#60A5FA]" />
                  <span>Switch to Desktop UI</span>
                </button>
                <button
                  onClick={() => {
                    setShowRefModal(true);
                    setMoreMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-2 rounded text-left hover:bg-white/5 flex items-center gap-2 text-[#EFE7D5] cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#D7CCB8]" />
                  <span>Blueprint Reference</span>
                </button>
                <button
                  onClick={() => {
                    setMuted(soundEngine.toggleMute());
                    setMoreMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-2 rounded text-left hover:bg-white/5 flex items-center gap-2 text-[#EFE7D5] cursor-pointer"
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5 text-[#F87171]" /> : <Volume2 className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                  <span>{muted ? 'Unmute Audio' : 'Mute Audio'}</span>
                </button>
                <button
                  onClick={() => {
                    handleManualSave();
                    setMoreMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-2 rounded text-left hover:bg-white/5 flex items-center gap-2 text-[#EFE7D5] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-[#EAB656]" />
                  <span>Save Base</span>
                </button>
                <button
                  onClick={() => {
                    setShowResetConfirm(true);
                    setMoreMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-2 rounded text-left hover:bg-white/5 flex items-center gap-2 text-[#FCA5A5] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Base</span>
                </button>
                <div className="pt-1 border-t border-[#D4A24E]/15">
                  <PWAInstallButton />
                </div>
              </div>
            </>
          )}

          {/* Left Build Palette Rail */}
          {paletteOpen && (
            <aside
              className={`fixed top-13 bottom-0 left-0 z-20 ${
                isMobileUI ? 'w-[82vw] max-w-[290px] shadow-2xl' : 'w-60'
              } bg-[#101216]/96 backdrop-blur-md border-r border-[#D4A24E]/28 flex flex-col safe-pb safe-pl`}
            >
              <div className="px-3 py-2 border-b border-[#D4A24E]/18 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#EAB656] uppercase tracking-wider">
                  {snapshot.tier === 2 ? 'Inner Earth · 2X Scale' : 'Build & Excavate'}
                </span>
                <button
                  onClick={() => {
                    setPaletteOpen(false);
                    soundEngine.playClick();
                  }}
                  className="p-1 rounded text-[#9C9486] hover:text-white hover:bg-white/5 cursor-pointer"
                  aria-label="Close build drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-2.5 border-b border-[#D4A24E]/18 grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => {
                    setActiveTool('select');
                    soundEngine.playClick();
                  }}
                  className={`flex flex-col items-center justify-center gap-1 py-2 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                    activeTool === 'select'
                      ? 'bg-[#D4A24E]/20 border-[#D4A24E] text-[#F5CC70]'
                      : 'bg-[#171A20] border-transparent text-[#C7BFAE] hover:border-[#D4A24E]/35'
                  }`}
                >
                  <MousePointer2 className="w-4 h-4" />
                  <span>Inspect</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTool('elevator');
                    if (isMobileUI) setPaletteOpen(false);
                    soundEngine.playClick();
                  }}
                  className={`flex flex-col items-center justify-center gap-1 py-2 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                    activeTool === 'elevator'
                      ? 'bg-[#D4A24E]/20 border-[#D4A24E] text-[#F5CC70]'
                      : 'bg-[#171A20] border-transparent text-[#C7BFAE] hover:border-[#D4A24E]/35'
                  }`}
                  title={`Build or extend shaft (${cfg.elevatorCostPerFloor} ${cur}/floor)`}
                >
                  <ArrowUpDown className="w-4 h-4" />
                  <span>Elevator</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTool('demolish');
                    if (isMobileUI) setPaletteOpen(false);
                    soundEngine.playClick();
                  }}
                  className={`flex flex-col items-center justify-center gap-1 py-2 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                    activeTool === 'demolish'
                      ? 'bg-[#7F1D1D]/45 border-[#EF4444] text-[#FECACA]'
                      : 'bg-[#171A20] border-transparent text-[#C7BFAE] hover:border-[#EF4444]/45'
                  }`}
                >
                  <Hammer className="w-4 h-4" />
                  <span>Clear</span>
                </button>
              </div>

              {/* Scrollable Accordion Room Catalog */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                <div className="px-2 pt-1 pb-1 text-[11px] font-medium text-[#9C9486]">
                  {snapshot.tier === 2 ? 'Inner Earth Chambers' : 'Excavate & Build'}
                </div>
                {activeCategories.map((cat) => {
                  const items = activeBuildableOrder.filter((type) => ROOM_CATALOG[type].category === cat.id);
                  if (items.length === 0) return null;
                  const isOpen = openBuildCategory === cat.id;
                  const containsActive = items.includes(activeTool as RoomType);
                  return (
                    <div
                      key={cat.id}
                      className={`rounded border transition-colors ${
                        isOpen
                          ? 'border-[#D4A24E]/35 bg-[#12151B]/90'
                          : containsActive
                            ? 'border-[#D4A24E]/45 bg-[#151820]'
                            : 'border-[#D4A24E]/15 bg-[#13161C]/70'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setOpenBuildCategory((prev) => (prev === cat.id ? null : cat.id));
                          soundEngine.playClick();
                        }}
                        aria-expanded={isOpen}
                        className="w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="shrink-0 w-5 h-5 rounded flex items-center justify-center bg-[#0C0E12]"
                            style={{ color: cat.accent }}
                          >
                            {getCategoryIcon(cat.id)}
                          </span>
                          <span className="text-xs font-semibold text-[#EFE7D5] truncate">
                            {cat.label}
                          </span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          {containsActive && !isOpen && (
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: cat.accent }}
                              aria-label="Selected room inside"
                            />
                          )}
                          <span className="text-[10px] font-mono tabular-nums text-[#8E8678]">
                            {items.length}
                          </span>
                          {isOpen ? (
                            <ChevronDown className="w-3.5 h-3.5 text-[#EAB656]" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 text-[#8E8678]" />
                          )}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="px-1.5 pb-1.5 pt-0.5 space-y-1 border-t border-[#D4A24E]/12">
                          {items.map((type) => {
                            const def = ROOM_CATALOG[type];
                            const locked = snapshot.research < def.unlockRp;
                            const canAfford = snapshot.credits >= def.cost;
                            const active = activeTool === type;
                            return (
                              <button
                                key={type}
                                onMouseEnter={() => setHoveredTool(type)}
                                onMouseLeave={() => setHoveredTool(null)}
                                onClick={() => {
                                  if (locked) {
                                    soundEngine.playError();
                                    sim.pushNotification(`Unlock ${def.name} at ${def.unlockRp} RP`, 'warning');
                                    setSnapshot(sim.getSnapshot());
                                    return;
                                  }
                                  setActiveTool(type);
                                  if (isMobileUI) setPaletteOpen(false);
                                  soundEngine.playClick();
                                }}
                                className={`w-full text-left px-2 py-1.5 rounded border transition-colors cursor-pointer flex items-center gap-2 ${
                                  active
                                    ? 'bg-[#D4A24E]/18 border-[#D4A24E] text-[#F5E8CE]'
                                    : locked
                                      ? 'bg-[#14161B]/60 border-transparent text-[#767065]'
                                      : 'bg-[#16191F] border-transparent text-[#D8CEBC] hover:border-[#D4A24E]/35'
                                }`}
                              >
                                <span
                                  className="shrink-0 w-7 h-7 rounded flex items-center justify-center bg-[#0F1116]"
                                  style={{ color: locked ? '#5C574E' : def.accentHex }}
                                >
                                  {locked ? <Lock className="w-3.5 h-3.5" /> : getRoomIcon(type)}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-xs font-medium truncate">{def.shortName}</span>
                                    <span
                                      className={`text-[10px] font-mono tabular-nums shrink-0 ${
                                        locked ? 'text-[#2DD4BF]/70' : canAfford ? 'text-[#EAB656]' : 'text-[#F87171]'
                                      }`}
                                    >
                                      {locked ? `${def.unlockRp} RP` : def.cost.toLocaleString()}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-[#8E8678] flex items-center gap-1.5 font-mono tabular-nums">
                                    <span>{def.width}w{def.height && def.height > 1 ? `×${def.height}h` : ''}</span>
                                    <span>·</span>
                                    <span>L{def.minFloor}–{def.maxFloor}</span>
                                    <span>·</span>
                                    <span className={def.powerDraw < 0 ? 'text-[#60A5FA]' : ''}>
                                      {def.powerDraw < 0 ? `+${-def.powerDraw}MW` : `-${def.powerDraw}MW`}
                                    </span>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Static Placement Art Preview & Description */}
              <div className="p-3 border-t border-[#D4A24E]/18 bg-[#0C0E12] min-h-[104px]">
                {inspectedToolDef ? (
                  <div className="space-y-1.5">
                    {inspectedToolDef.imagePath && (
                      <div className="w-full h-16 rounded overflow-hidden border border-[#D4A24E]/28 bg-[#080A0D]">
                        <img
                          src={inspectedToolDef.imagePath}
                          alt={inspectedToolDef.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#EFE7D5] truncate">{inspectedToolDef.name}</span>
                      <span className="text-[10px] font-mono tabular-nums text-[#2DD4BF] shrink-0">
                        {inspectedToolDef.outputSummary.split('·')[0].trim()}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#9E9687] leading-snug">
                      {inspectedToolDef.description}
                    </p>
                  </div>
                ) : activeTool === 'elevator' ? (
                  <>
                    <div className="text-xs font-semibold text-[#EFE7D5]">Vertical Lift Shaft</div>
                    <p className="text-[11px] text-[#9E9687] leading-snug mt-1">
                      Click any column to build or extend a vertical lift ({cfg.elevatorCostPerFloor.toLocaleString()} {cur}/level).
                    </p>
                  </>
                ) : activeTool === 'demolish' ? (
                  <>
                    <div className="text-xs font-semibold text-[#FECACA]">Clear & Refund</div>
                    <p className="text-[11px] text-[#9E9687] leading-snug mt-1">
                      Click any room or shaft end to demolish and recover 45% of its cost.
                    </p>
                  </>
                ) : (
                  <p className="text-[11px] text-[#8C8476] leading-snug">
                    Drag to pan · Scroll to zoom · Placed rooms animate live with empty interiors and actors inside.
                  </p>
                )}
              </div>
            </aside>
          )}

          {/* Compact Next-Goal & Quick Action Strip */}
          {!opsOpen && !selectedRoom && !selectedShaft && nextGoal && directiveOpen && (
            <aside className="fixed top-16 right-3 sm:right-4 z-10 w-60 sm:w-64 bg-[#101216]/94 backdrop-blur-sm border border-[#D4A24E]/35 rounded-md p-3 shadow-xl space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-[#EAB656]">
                  {nextGoal.completed && !nextGoal.claimed ? 'Goal Ready' : 'Current Directive'}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums text-[#9C9486]">{nextGoal.progressText}</span>
                  <button
                    onClick={() => {
                      setDirectiveOpen(false);
                      soundEngine.playClick();
                    }}
                    className="p-0.5 -mr-1 text-[#9C9486] hover:text-white cursor-pointer"
                    aria-label="Hide goal card"
                    title="Dismiss goal card"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div>
                <button
                  onClick={() => openOps('goals')}
                  className="text-left w-full text-xs font-medium text-[#EFE7D5] hover:text-[#F5CC70] transition-colors cursor-pointer"
                >
                  {nextGoal.title}
                </button>
                <div className="mt-1.5 h-1.5 bg-[#1B1F27] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${nextGoal.completed ? 'bg-[#EAB656]' : 'bg-[#60A5FA]'}`}
                    style={{ width: `${nextGoal.progressPct}%` }}
                  />
                </div>
              </div>
              {snapshot.tier === 2 && snapshot.upperBaseRemittancePerDay > 0 && (
                <div className="text-[10px] font-mono tabular-nums text-[#5EEAD4] flex items-center justify-between pt-1 border-t border-[#D4A24E]/15">
                  <span>Base 1 Income (1:10)</span>
                  <span>+{snapshot.upperBaseRemittancePerDay.toLocaleString()} IE/d</span>
                </div>
              )}
              {hasShortage && (
                <button
                  onClick={() => openOps('goals')}
                  className="w-full text-left text-[11px] text-[#FCA5A5] flex items-center gap-1.5 hover:underline cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Supply shortage — inspect Needs</span>
                </button>
              )}
              {snapshot.pendingBookings > 0 && (
                <label className="flex items-start gap-2 pt-1.5 border-t border-[#D4A24E]/15 text-[10px] text-[#BFB5A3] cursor-pointer leading-snug">
                  <input
                    type="checkbox"
                    checked={snapshot.policies.autoAcceptBookings}
                    onChange={(e) => {
                      sim.setPolicy('autoAcceptBookings', e.target.checked);
                      setSnapshot(sim.getSnapshot());
                    }}
                    className="mt-0.5 accent-[#2DD4BF] cursor-pointer"
                  />
                  <span>Auto-accept new bookings if room available</span>
                </label>
              )}
              <div className="flex items-center gap-1.5 pt-1 border-t border-[#D4A24E]/15">
                <button
                  onClick={() => openOps('bookings')}
                  className="flex-1 py-1.5 px-2 rounded text-[11px] font-medium bg-[#181C24] border border-[#D4A24E]/28 text-[#E5DAC5] hover:border-[#EAB656] flex items-center justify-center gap-1 cursor-pointer"
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-[#EAB656]" />
                  <span>Bookings{snapshot.pendingBookings > 0 ? ` (${snapshot.pendingBookings})` : ''}</span>
                </button>
                <button
                  onClick={() => openOps('roster')}
                  className="flex-1 py-1.5 px-2 rounded text-[11px] font-medium bg-[#181C24] border border-[#2DD4BF]/30 text-[#E5DAC5] hover:border-[#2DD4BF] flex items-center justify-center gap-1 cursor-pointer"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-[#2DD4BF]" />
                  <span>Bio-Print</span>
                </button>
              </div>
            </aside>
          )}

          {/* Contextual Room / Elevator Inspector */}
          {!opsOpen && (selectedRoom || selectedShaft) && (
            <aside className="fixed top-16 right-4 z-20 w-64 bg-[#101216]/95 backdrop-blur-sm border border-[#D4A24E]/35 rounded-md p-3.5 shadow-xl">
              {selectedRoom && (() => {
                const def = ROOM_CATALOG[selectedRoom.type];
                const upgradeCost = Math.round(def.cost * (selectedRoom.level === 1 ? 0.65 : 1.1));
                const cap = def.capacity + (selectedRoom.level - 1) * 2;
                const isLobby = selectedRoom.type === 'lobby' || selectedRoom.type === 'ie_lobby';
                const isHall = selectedRoom.type === 'hallway' || selectedRoom.type === 'ie_corridor';
                const printSpecies: SpeciesType = snapshot.tier === 2 ? printSpeciesState : 'grey';
                const printCost =
                  snapshot.tier === 2
                    ? printSpecies === 'atlantean'
                      ? 3200
                      : printSpecies === 'noble'
                        ? 2400
                        : printSpecies === 'tall_white'
                          ? 2100
                          : printSpecies === 'reptilian' || printSpecies === 'crystalline'
                            ? 1750
                            : 1150
                    : 680;
                const hFloors = selectedRoom.height ?? def.height ?? 1;
                return (
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-[#EFE7D5]">{def.name}</div>
                        <div className="text-[11px] text-[#9C9486]">
                          Level {cfg.floorLabels[selectedRoom.floor] ?? selectedRoom.floor}
                          {hFloors > 1 ? ` · ${hFloors}X Tall` : ''} · Tier {selectedRoom.level}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          sim.selectedRoomId = null;
                          setSnapshot(sim.getSnapshot());
                        }}
                        className="text-[#8E8678] hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-y-1.5 text-xs border-y border-[#D4A24E]/15 py-2 font-mono tabular-nums">
                      <span className="text-[#9C9486] font-sans">Status</span>
                      <span className={`text-right ${selectedRoom.powered ? 'text-[#2DD4BF]' : 'text-[#F59E0B]'}`}>
                        {selectedRoom.powered ? 'Powered' : 'Low Power'}
                      </span>
                      {cap > 0 && (
                        <>
                          <span className="text-[#9C9486] font-sans">Occupants</span>
                          <span className="text-right text-[#EFE7D5]">{selectedRoom.occupantIds.length}/{cap}</span>
                        </>
                      )}
                      <span className="text-[#9C9486] font-sans">Power</span>
                      <span className="text-right text-[#60A5FA]">
                        {def.powerDraw < 0 ? `+${-def.powerDraw} MW` : `-${Math.round(def.powerDraw * (1 + (selectedRoom.level - 1) * 0.18))} MW`}
                      </span>
                      <span className="text-[#9C9486] font-sans">Revenue</span>
                      <span className="text-right text-[#EAB656]">{selectedRoom.totalRevenue.toLocaleString()} {cur}</span>
                      <span className="text-[#9C9486] font-sans">Visits</span>
                      <span className="text-right text-[#EFE7D5]">{selectedRoom.totalVisits}</span>
                    </div>

                    {selectedRoom.inventory && (
                      <div className="p-2.5 rounded bg-[#161920] border border-[#D4A24E]/20 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#D8CEBC] font-medium">{selectedRoom.inventory.label}</span>
                          <span className="font-mono tabular-nums text-[#2DD4BF]">
                            {selectedRoom.inventory.stock}/{selectedRoom.inventory.maxStock}
                          </span>
                        </div>
                        <div className="h-1.5 bg-[#0C0E12] rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              selectedRoom.inventory.stock < selectedRoom.inventory.maxStock * 0.3
                                ? 'bg-[#EF4444]'
                                : 'bg-[#2DD4BF]'
                            }`}
                            style={{
                              width: `${Math.min(100, Math.round((selectedRoom.inventory.stock / Math.max(1, selectedRoom.inventory.maxStock)) * 100))}%`,
                            }}
                          />
                        </div>
                        <button
                          onClick={() => {
                            sim.performRoomAction(selectedRoom.id);
                            setSnapshot(sim.getSnapshot());
                          }}
                          className="w-full py-1.5 px-2 rounded text-[11px] font-semibold bg-[#1F2937] border border-[#2DD4BF]/40 text-[#CCFBF1] hover:bg-[#2DD4BF]/20 transition-colors cursor-pointer"
                        >
                          {selectedRoom.inventory.manualLabel}
                        </button>
                        <label className="flex items-start gap-2 text-[10px] text-[#BFB5A3] cursor-pointer leading-snug">
                          <input
                            type="checkbox"
                            checked={selectedRoom.inventory.autoAction}
                            onChange={() => {
                              sim.toggleRoomAutoAction(selectedRoom.id);
                              setSnapshot(sim.getSnapshot());
                            }}
                            className="mt-0.5 accent-[#2DD4BF] cursor-pointer"
                          />
                          <span>{selectedRoom.inventory.autoLabel}</span>
                        </label>
                      </div>
                    )}

                    {selectedRoom.bioPrinter && (
                      <div className="p-2.5 rounded bg-[#0F1E22] border border-[#2DD4BF]/30 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#5EEAD4] font-semibold flex items-center gap-1">
                            <FlaskConical className="w-3 h-3" />
                            Bio-Printer Tank
                          </span>
                          <span className="font-mono uppercase text-[10px] text-[#CCFBF1]">
                            {selectedRoom.bioPrinter.phase}
                          </span>
                        </div>
                        {selectedRoom.bioPrinter.phase !== 'idle' && (
                          <div className="h-1.5 bg-[#081012] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#5EEAD4] transition-all"
                              style={{ width: `${Math.min(100, Math.round(selectedRoom.bioPrinter.progress * 100))}%` }}
                            />
                          </div>
                        )}
                        {snapshot.tier === 2 && (
                          <div className="grid grid-cols-3 gap-1">
                            {([
                              { id: 'atlantean', label: 'Atlantean' },
                              { id: 'tall_white', label: 'Tall White' },
                              { id: 'noble', label: 'Noble' },
                              { id: 'reptilian', label: 'Reptilian' },
                              { id: 'crystalline', label: 'Crystal' },
                              { id: 'mycelian', label: 'Mycelian' },
                            ] as Array<{ id: SpeciesType; label: string }>).map((sp) => (
                              <button
                                key={sp.id}
                                onClick={() => setPrintSpeciesState(sp.id)}
                                className={`py-1 rounded text-[9px] font-medium border cursor-pointer ${
                                  printSpeciesState === sp.id
                                    ? 'bg-[#EAB656]/25 border-[#EAB656] text-[#FEF3C7]'
                                    : 'bg-[#091316] border-transparent text-[#94A3B8] hover:text-white'
                                }`}
                              >
                                {sp.label}
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="grid grid-cols-5 gap-1">
                          {(
                            [
                              { id: 'jelly', label: 'Jelly' },
                              { id: 'serpent', label: 'Serp' },
                              { id: 'starburst', label: 'Star' },
                              { id: 'embryo', label: 'Pod' },
                              { id: 'insectoid', label: 'Mantis' },
                              { id: 'nautilus', label: 'Naut' },
                              { id: 'monolith', label: 'Mono' },
                              { id: 'hydra', label: 'Hydra' },
                              { id: 'cyber_orb', label: 'Orb' },
                              { id: 'spore_drifter', label: 'Spore' },
                            ] as Array<{ id: AlienVariant; label: string }>
                          ).map((v) => (
                            <button
                              key={v.id}
                              onClick={() => setPrintVariant(v.id)}
                              className={`py-1 rounded text-[9px] font-medium border cursor-pointer ${
                                printVariant === v.id
                                  ? 'bg-[#2DD4BF]/25 border-[#5EEAD4] text-white'
                                  : 'bg-[#091316] border-transparent text-[#94A3B8] hover:text-white'
                              }`}
                            >
                              {v.label}
                            </button>
                          ))}
                        </div>
                        <button
                          disabled={selectedRoom.bioPrinter.phase !== 'idle' || !selectedRoom.powered}
                          onClick={() => {
                            sim.startBioPrint(selectedRoom.id, printSpecies, printVariant);
                            setSnapshot(sim.getSnapshot());
                          }}
                          className={`w-full py-1.5 px-2 rounded text-[11px] font-semibold transition-colors ${
                            selectedRoom.bioPrinter.phase !== 'idle' || !selectedRoom.powered
                              ? 'bg-[#142024] text-[#64748B] cursor-not-allowed'
                              : 'bg-[#14B8A6] text-[#042F2E] hover:bg-[#2DD4BF] cursor-pointer'
                          }`}
                        >
                          {selectedRoom.bioPrinter.phase === 'idle'
                            ? `Print Resident (${printCost.toLocaleString()} ${cur})`
                            : 'Tank Cycling...'}
                        </button>
                        <label className="flex items-start gap-2 text-[10px] text-[#CCFBF1]/80 cursor-pointer leading-snug">
                          <input
                            type="checkbox"
                            checked={selectedRoom.bioPrinter.autoPrint}
                            onChange={() => {
                              sim.toggleBioPrinterAuto(selectedRoom.id, printSpecies, printVariant);
                              setSnapshot(sim.getSnapshot());
                            }}
                            className="mt-0.5 accent-[#2DD4BF] cursor-pointer"
                          />
                          <span>Auto-print next resident when tank empties</span>
                        </label>
                      </div>
                    )}

                    {!isLobby && (
                      <div className="flex items-center gap-2">
                        {!isHall && selectedRoom.level < 3 && (
                          <button
                            onClick={() => {
                              sim.upgradeRoom(selectedRoom.id);
                              setSnapshot(sim.getSnapshot());
                            }}
                            className="flex-1 py-1.5 px-2.5 rounded text-xs font-medium bg-[#D4A24E] text-[#111317] hover:bg-[#EAB656] transition-colors cursor-pointer"
                          >
                            Upgrade ({upgradeCost.toLocaleString()})
                          </button>
                        )}
                        <button
                          onClick={() => {
                            sim.demolishAt(selectedRoom.floor, selectedRoom.col);
                            setSnapshot(sim.getSnapshot());
                          }}
                          className="p-1.5 rounded border border-[#EF4444]/40 text-[#F87171] hover:bg-[#7F1D1D]/40 transition-colors cursor-pointer"
                          title="Demolish room"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {selectedShaft && (
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-[#EFE7D5]">Vertical Elevator Shaft</div>
                      <div className="text-[11px] text-[#9C9486]">
                        {cfg.floorLabels[selectedShaft.topFloor] ?? selectedShaft.topFloor} to {cfg.floorLabels[selectedShaft.bottomFloor] ?? selectedShaft.bottomFloor}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        sim.selectedShaftId = null;
                        setSnapshot(sim.getSnapshot());
                      }}
                      className="text-[#8E8678] hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-y-1.5 text-xs border-y border-[#D4A24E]/15 py-2 font-mono tabular-nums">
                    <span className="text-[#9C9486] font-sans">Lift Cars</span>
                    <span className="text-right text-[#EAB656]">{selectedShaft.cars.length}/{MAX_CARS_PER_SHAFT}</span>
                    <span className="text-[#9C9486] font-sans">Queued</span>
                    <span className="text-right text-[#EFE7D5]">
                      {sim.agents.filter((a) => a.elevatorId === selectedShaft.id && a.state === 'waiting_elevator').length}
                    </span>
                  </div>

                  {selectedShaft.cars.length < MAX_CARS_PER_SHAFT && (
                    <button
                      onClick={() => {
                        sim.addElevatorCar(selectedShaft.id);
                        setSnapshot(sim.getSnapshot());
                      }}
                      className="w-full py-1.5 px-3 rounded text-xs font-medium bg-[#D4A24E] text-[#111317] hover:bg-[#EAB656] transition-colors cursor-pointer"
                    >
                      Add Car ({cfg.elevatorCarCost.toLocaleString()} {cur})
                    </button>
                  )}
                </div>
              )}
            </aside>
          )}

          {activeTool !== 'select' && (
            <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-3.5 py-2 rounded-md bg-[#111419]/96 border border-[#EAB656]/55 shadow-xl text-xs whitespace-nowrap">
              <span className="text-[#EAB656] font-medium">
                {activeTool === 'demolish'
                  ? 'Tap room to clear'
                  : activeTool === 'elevator'
                    ? 'Tap column to build lift'
                    : `Tap floor: ${ROOM_CATALOG[activeTool as RoomType].shortName}`}
              </span>
              <button
                onClick={() => {
                  setActiveTool('select');
                  soundEngine.playClick();
                }}
                className="px-2 py-0.5 rounded bg-white/10 text-[#EFE7D5] hover:bg-white/20 text-[11px] font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          )}

          {!paletteOpen && (
            <button
              onClick={() => {
                setPaletteOpen(true);
                soundEngine.playClick();
              }}
              className="fixed bottom-4 left-3 sm:left-4 z-20 px-3.5 py-2.5 rounded-md bg-[#101216]/95 border border-[#D4A24E]/45 text-xs font-semibold text-[#EAB656] shadow-lg flex items-center gap-2 cursor-pointer safe-pb"
            >
              <Building2 className="w-4 h-4" />
              <span>Build</span>
            </button>
          )}

          <div className="fixed bottom-4 right-3 sm:right-4 z-10 flex items-center gap-1 bg-[#101216]/92 border border-[#D4A24E]/28 rounded-md p-1 safe-pb">
            <button
              onClick={() => adjustZoom(-0.12)}
              className="p-2 sm:p-1.5 text-[#D7CCB8] hover:text-[#EAB656] cursor-pointer"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => fitCamera()}
              className="px-2 text-[11px] font-mono text-[#BFB5A3] hover:text-white cursor-pointer"
              title="Reset view"
            >
              Fit
            </button>
            <button
              onClick={() => adjustZoom(0.12)}
              className="p-2 sm:p-1.5 text-[#D7CCB8] hover:text-[#EAB656] cursor-pointer"
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {snapshot.notifications.length > 0 && (
            <div className={`fixed ${isMobileUI ? 'top-16' : 'bottom-4'} left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5 max-w-[90vw]`}>
              {snapshot.notifications.slice(0, 2).map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    sim.dismissNotification(n.id);
                    setSnapshot(sim.getSnapshot());
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-medium backdrop-blur-sm border shadow-lg flex items-center gap-2 cursor-pointer text-left ${
                    n.kind === 'success'
                      ? 'bg-[#0F2420]/95 border-[#2DD4BF]/45 text-[#CCFBF1]'
                      : n.kind === 'warning'
                        ? 'bg-[#2A1812]/95 border-[#F59E0B]/45 text-[#FDE68A]'
                        : 'bg-[#12151B]/95 border-[#D4A24E]/35 text-[#EFE7D5]'
                  }`}
                >
                  <span>{n.text}</span>
                  <X className="w-3 h-3 opacity-60 shrink-0" />
                </button>
              ))}
            </div>
          )}

          <OpsConsole
            open={opsOpen}
            tab={opsTab}
            onTabChange={setOpsTab}
            onClose={() => setOpsOpen(false)}
            snapshot={snapshot}
            sim={sim}
            onSync={() => setSnapshot(sim.getSnapshot())}
            onFocusFloor={(floor) => {
              focusFloor(floor);
              if (isMobileUI) setOpsOpen(false);
            }}
          />

          {/* Booking Collision Popup Modal (with Automatically pick the highest bidder checkbox!) */}
          {snapshot.activeCollision && (() => {
            const col = snapshot.activeCollision;
            const sorted = [...col.candidates].sort((a, b) => b.payoutCredits - a.payoutCredits);
            const highestId = sorted[0]?.id;
            const roomDef = ROOM_CATALOG[col.roomType];
            return (
              <div
                className="fixed inset-0 z-40 bg-[#07090D]/72 backdrop-blur-[2px] flex items-center justify-center p-4"
                onClick={() => {
                  sim.dismissCollision();
                  setSnapshot(sim.getSnapshot());
                }}
              >
                <div
                  className="max-w-md w-full bg-[#111419] border border-[#EAB656]/60 rounded-lg p-5 shadow-2xl space-y-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-[11px] uppercase tracking-wider text-[#F59E0B] font-semibold">
                        Booking Collision · {roomDef.shortName}
                      </div>
                      <h2
                        className="text-lg font-bold text-[#EFE7D5]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        Competing Reservations
                      </h2>
                    </div>
                    <button
                      onClick={() => {
                        sim.dismissCollision();
                        setSnapshot(sim.getSnapshot());
                      }}
                      className="p-1.5 -mr-1.5 -mt-1 rounded text-[#9C9486] hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                      aria-label="Close collision popup"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-[#CFC4B0] leading-relaxed">
                    Multiple groups are bidding for <span className="text-[#EAB656] font-medium">{roomDef.name}</span>. Choose which delegation gets the chamber:
                  </p>

                  <div className="space-y-2">
                    {sorted.map((bid) => {
                      const isBest = bid.id === highestId;
                      return (
                        <div
                          key={bid.id}
                          className={`p-3 rounded border flex items-center justify-between gap-3 ${
                            isBest ? 'bg-[#191D26] border-[#EAB656]/60' : 'bg-[#14171D] border-[#D4A24E]/22'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#EFE7D5]">
                              <span className="truncate">{bid.guestName}</span>
                              {isBest && (
                                <span className="text-[10px] font-mono text-[#EAB656] shrink-0">TOP BID</span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#9C9486] mt-0.5">
                              {bid.guestsCount} guests · {bid.stayLabel}
                            </div>
                            <div className="text-[11px] font-mono tabular-nums text-[#2DD4BF] mt-0.5">
                              +{bid.payoutCredits.toLocaleString()} {cur} · +{bid.payoutRp} RP
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              sim.resolveCollision(bid.id);
                              setSnapshot(sim.getSnapshot());
                            }}
                            className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer shrink-0 ${
                              isBest
                                ? 'bg-[#D4A24E] text-[#111317] hover:bg-[#EAB656]'
                                : 'bg-[#1F242E] border border-[#D4A24E]/35 text-[#EFE7D5] hover:border-[#EAB656]'
                            }`}
                          >
                            Accept
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Direct Auto-Pick Highest Bidder Checkbox requested by user */}
                  <label className="flex items-center gap-2.5 p-2.5 rounded bg-[#161A22] border border-[#D4A24E]/28 cursor-pointer text-xs text-[#E5DAC5]">
                    <input
                      type="checkbox"
                      checked={snapshot.policies.autoPickHighestBidder}
                      onChange={(e) => {
                        sim.setPolicy('autoPickHighestBidder', e.target.checked);
                        setSnapshot(sim.getSnapshot());
                      }}
                      className="accent-[#EAB656] cursor-pointer"
                    />
                    <span>Automatically pick the highest bidder</span>
                  </label>

                  {highestId && (
                    <button
                      onClick={() => {
                        sim.resolveCollision(highestId);
                        setSnapshot(sim.getSnapshot());
                      }}
                      className="w-full py-2 rounded text-xs font-semibold bg-[#2DD4BF] text-[#042F2E] hover:bg-[#5EEAD4] cursor-pointer"
                    >
                      Pick Highest Bidder Now
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* $1,000,000 CR Descent to Inner Earth Offer Modal */}
          {showDescentOffer && (
            <div
              className="fixed inset-0 z-40 bg-[#07090D]/76 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => {
                sim.descendOfferDismissed = true;
                setManualDescentModalOpen(false);
                setSnapshot(sim.getSnapshot());
              }}
            >
              <div
                className="max-w-lg w-full bg-[#111419] border border-[#2DD4BF]/60 rounded-lg p-6 shadow-2xl space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#2DD4BF] font-semibold">
                      1,000,000 {cur} Milestone Reached
                    </div>
                    <h2
                      className="text-xl sm:text-2xl font-bold text-[#EAB656] mt-0.5"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Descend to Inner Earth (Tier 2)
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      sim.descendOfferDismissed = true;
                      setManualDescentModalOpen(false);
                      setSnapshot(sim.getSnapshot());
                    }}
                    className="p-1.5 -mr-1.5 -mt-1 rounded text-[#9C9486] hover:text-white hover:bg-white/10 cursor-pointer"
                    aria-label="Close descent offer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-[#CFC4B0] leading-relaxed">
                  You have surpassed {TIER1_DESCENT_GOAL_CR.toLocaleString()} CR in Base 1. Launch the deeper Reptilian Inner Earth Metropolis—a wider 44×16 grid with 2X larger chambers, Snowpiercer lower castes, Armani-sleek labs, poison orchids, worm nurseries, and Dark & Paradox Rift reactors.
                </p>

                <div className="p-3.5 rounded bg-[#0C0F14] border border-[#D4A24E]/28 space-y-1.5 text-xs font-mono tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[#9C9486]">1:10 Treasury Exchange</span>
                    <span className="text-[#2DD4BF] font-semibold">
                      {snapshot.credits.toLocaleString()} CR → {convertedCredits.toLocaleString()} IE
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[#9C9486]">Simulated Base 1 Passive Income</span>
                    <span className="text-[#EAB656]">
                      +{Math.round(snapshot.upperBaseSimulatedDailyNet / TIER2_EXCHANGE_DIVISOR).toLocaleString()} IE/day
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[#9C9486]">Save Files</span>
                    <span className="text-[#EFE7D5]">Base 1 & Base 2 Saved Separately</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                  <button
                    onClick={handleDescend}
                    className="w-full sm:flex-1 py-2.5 px-4 rounded text-xs font-semibold bg-[#2DD4BF] text-[#042F2E] hover:bg-[#5EEAD4] cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ArrowDownCircle className="w-4 h-4" />
                    <span>Descend to Inner Earth ({convertedCredits.toLocaleString()} IE)</span>
                  </button>
                  <button
                    onClick={() => {
                      sim.descendOfferDismissed = true;
                      setManualDescentModalOpen(false);
                      setSnapshot(sim.getSnapshot());
                    }}
                    className="w-full sm:w-auto py-2.5 px-4 rounded text-xs border border-[#D4A24E]/35 text-[#CFC4B0] hover:text-white cursor-pointer"
                  >
                    Stay in Base 1
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Random Event Dispatch Modal */}
          {snapshot.activeEvent && (
            <div
              className="fixed inset-0 z-40 bg-[#07090D]/68 backdrop-blur-[2px] flex items-center justify-center p-4"
              onClick={() => {
                sim.dismissEvent();
                setSnapshot(sim.getSnapshot());
              }}
            >
              <div
                className="max-w-md w-full bg-[#111419] border border-[#EAB656]/55 rounded-lg p-5 sm:p-6 shadow-2xl space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] uppercase tracking-wider text-[#2DD4BF] font-medium">
                      Incoming Dispatch · {snapshot.activeEvent.category}
                    </div>
                    <h2
                      className="text-lg sm:text-xl font-bold text-[#EAB656]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {snapshot.activeEvent.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      sim.dismissEvent();
                      setSnapshot(sim.getSnapshot());
                    }}
                    className="p-1.5 -mr-1.5 -mt-1 rounded text-[#9C9486] hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                    aria-label="Close event dispatch"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[#CFC4B0] leading-relaxed">
                  {snapshot.activeEvent.description}
                </p>
                <div className="space-y-2 pt-1">
                  {snapshot.activeEvent.choices.map((choice) => {
                    const unaffordable =
                      typeof choice.creditsDelta === 'number' &&
                      choice.creditsDelta < 0 &&
                      snapshot.credits < -choice.creditsDelta;
                    return (
                      <button
                        key={choice.id}
                        disabled={unaffordable}
                        onClick={() => {
                          sim.resolveEvent(choice.id);
                          setSnapshot(sim.getSnapshot());
                        }}
                        className={`w-full text-left p-3 rounded border transition-colors ${
                          unaffordable
                            ? 'bg-[#15181F] border-transparent text-[#6E675C] cursor-not-allowed'
                            : 'bg-[#181C24] border-[#D4A24E]/35 text-[#EFE7D5] hover:border-[#EAB656] hover:bg-[#1F242E] cursor-pointer'
                        }`}
                      >
                        <div className="text-xs font-semibold">{choice.label}</div>
                        <div className="text-[11px] font-mono tabular-nums text-[#2DD4BF] mt-0.5">
                          {choice.effectText}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <label className="flex items-center gap-2 p-2.5 rounded bg-[#0C0F14] border border-[#EAB656]/28 cursor-pointer text-[11px] text-[#D8CEBC]">
                  <input
                    type="checkbox"
                    checked={snapshot.policies.autoResolveDispatches}
                    onChange={(e) => {
                      sim.setPolicy('autoResolveDispatches', e.target.checked);
                      setSnapshot(sim.getSnapshot());
                    }}
                    className="accent-[#EAB656] cursor-pointer"
                  />
                  <span>Automatically select best response for incoming dispatches</span>
                </label>

                <button
                  onClick={() => {
                    sim.dismissEvent();
                    setSnapshot(sim.getSnapshot());
                  }}
                  className="w-full py-1.5 text-[11px] text-[#9C9486] hover:text-[#EFE7D5] cursor-pointer"
                >
                  Handle Later
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Title Menu Overlay */}
      {phase === 'TITLE_MENU' && (
        <div className="fixed inset-0 z-30 bg-[#07090D]/55 backdrop-blur-[2px] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#111318]/94 border border-[#D4A24E]/45 rounded-lg p-8 text-center shadow-2xl">
            <h1
              className="text-4xl sm:text-5xl font-bold tracking-wide text-[#EAB656]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Deep Base
            </h1>
            <p className="mt-3 text-sm text-[#CFC4B0] leading-relaxed max-w-md mx-auto">
              Construct a subterranean cross-section base from the mountain radar outpost down to the Reptilian Inner Earth Metropolis. Manage live animated chambers, booking bids, bio-printers, and exotic reactors.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              {hasSave ? (
                <>
                  <button
                    onClick={continueSavedBase}
                    className="w-full sm:w-auto px-6 py-2.5 rounded text-sm font-semibold bg-[#D4A24E] text-[#111317] hover:bg-[#EAB656] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Continue Base
                  </button>
                  <button
                    onClick={startNewBase}
                    className="w-full sm:w-auto px-6 py-2.5 rounded text-sm font-medium border border-[#D4A24E]/40 text-[#EFE7D5] hover:bg-[#D4A24E]/12 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    New Base
                  </button>
                </>
              ) : (
                <button
                  onClick={startNewBase}
                  className="w-full sm:w-auto px-8 py-2.5 rounded text-sm font-semibold bg-[#D4A24E] text-[#111317] hover:bg-[#EAB656] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Start Game
                </button>
              )}
              <PWAInstallButton />
            </div>

            <div className="mt-6 pt-4 border-t border-[#D4A24E]/18 flex items-center justify-center gap-4 text-xs text-[#9C9486]">
              <button
                onClick={() => setShowRefModal(true)}
                className="underline decoration-[#D4A24E]/40 underline-offset-4 hover:text-[#EAB656] transition-colors cursor-pointer"
              >
                View Concept Blueprint
              </button>
              <span aria-hidden="true">·</span>
              <span>Auto-saves locally</span>
            </div>
          </div>
        </div>
      )}

      {/* 5-Star Victory Modal */}
      {phase === 'VICTORY' && (
        <div className="fixed inset-0 z-40 bg-[#07090D]/72 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#111318] border border-[#EAB656]/60 rounded-lg p-7 text-center shadow-2xl">
            <div className="flex items-center justify-center gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="w-5 h-5 text-[#EAB656] fill-[#EAB656]" />
              ))}
            </div>
            <h2
              className="text-2xl font-bold text-[#EAB656]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {snapshot.tier === 2 ? 'Inner Earth Sovereign' : 'Subterranean Citadel Achieved'}
            </h2>
            <p className="mt-2 text-sm text-[#CFC4B0]">
              Your base reached 5-Star status with {snapshot.research.toFixed(0)} RP and {snapshot.totalVisits} completed visits.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  localStorage.setItem(`deep_base_victory_acked_t${snapshot.tier}`, '1');
                  setPhase('PLAYING');
                }}
                className="px-5 py-2 rounded text-sm font-semibold bg-[#D4A24E] text-[#111317] hover:bg-[#EAB656] cursor-pointer"
              >
                Keep Building
              </button>
              <button
                onClick={resetCurrentTier}
                className="px-5 py-2 rounded text-sm font-medium border border-[#D4A24E]/40 text-[#EFE7D5] hover:bg-[#D4A24E]/10 cursor-pointer"
              >
                Reset Sector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-40 bg-[#07090D]/70 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-[#111318] border border-[#D4A24E]/35 rounded-lg p-6 text-center shadow-2xl">
            <h3 className="text-base font-semibold text-[#EFE7D5]">
              {snapshot.tier === 2 ? 'Reset Inner Earth Sector?' : 'Reset Base 1?'}
            </h3>
            <p className="mt-2 text-xs text-[#A8A092]">
              {snapshot.tier === 2
                ? 'This will reset your Inner Earth Base 2 layout while keeping your Base 1 save intact.'
                : 'This will replace Base 1 with a fresh starter outpost.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-1.5 rounded text-xs font-medium border border-[#D4A24E]/30 text-[#EFE7D5] hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={resetCurrentTier}
                className="px-4 py-1.5 rounded text-xs font-semibold bg-[#B91C1C] text-white hover:bg-[#DC2626] cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Original Blueprint Reference Modal */}
      {showRefModal && (
        <div
          className="fixed inset-0 z-50 bg-[#07090D]/82 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowRefModal(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl bg-[#111318] border border-[#D4A24E]/45 rounded-lg p-3 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2 pb-2">
              <span className="text-xs font-medium text-[#EAB656]" style={{ fontFamily: 'var(--font-display)' }}>
                Facility Cross-Section Reference
              </span>
              <button
                onClick={() => setShowRefModal(false)}
                className="text-[#A8A092] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={REFERENCE_IMAGE_URL}
              alt="Deep Underground Base Cross-Section Reference"
              className="max-h-[78vh] w-auto object-contain rounded mx-auto"
            />
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
