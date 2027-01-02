import { GameSimulation } from './simulation';
import {
  Agent,
  BaseTier,
  ElevatorShaft,
  DIMENSION_REALMS,
  FLOOR_H,
  FLOOR_SLAB_H,
  GRID_COLS,
  MAX_FLOOR,
  EXTRA_ART,
  PlacedRoom,
  ROOM_CATALOG,
  RoomType,
  SceneryActor,
  SEED_ART,
  SpeciesType,
  TIER2_ART,
  TIER3_ART,
  TILE_W,
  TierLayoutConfig,
  ToolType,
  getElevatorStyle,
  getThemeParkStyle,
  getThemedRoomDef,
  getTierConfig,
} from './types';

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

export interface HoverCell {
  floor: number;
  col: number;
}

export const WORLD_SURFACE_Y = 360;
export const WORLD_WIDTH = GRID_COLS * TILE_W;
export const WORLD_HEIGHT = WORLD_SURFACE_Y + (MAX_FLOOR + 1) * FLOOR_H + 220;

export function getWorldDimensions(tier: BaseTier) {
  const cfg = getTierConfig(tier);
  return {
    cfg,
    width: cfg.gridCols * cfg.tileW,
    height: WORLD_SURFACE_Y + (cfg.maxFloor + 1) * cfg.floorH + 260,
  };
}

export function getFloorTopY(floor: number, cfg: TierLayoutConfig = getTierConfig(1)): number {
  return WORLD_SURFACE_Y + floor * cfg.floorH;
}

export function getFloorBaseY(floor: number, cfg: TierLayoutConfig = getTierConfig(1)): number {
  return WORLD_SURFACE_Y + (floor + 1) * cfg.floorH - cfg.floorSlabH;
}

function hashNoise(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

type ActorPose =
  | { kind: 'walk'; x: number; y: number; facing: -1 | 1; phase: number }
  | { kind: 'sit'; x: number; y: number; facing: -1 | 1 }
  | { kind: 'sleep'; x: number; y: number; facing: -1 | 1; blanketColor?: string }
  | { kind: 'queue'; x: number; y: number; facing: -1 | 1 }
  | { kind: 'flash_handler'; x: number; y: number; facing: -1 | 1; flashing: boolean };

const PORTAL_BACKDROP_PATHS: string[] = [
  TIER3_ART.tropicalLaserSunSky,
  TIER3_ART.dimensionMarket,
  TIER3_ART.spaceportAqueous,
  TIER3_ART.themeParkMed,
  EXTRA_ART.parkMallOfCosmos,
  EXTRA_ART.parkAbyssalSolaris,
  EXTRA_ART.parkBaroqueSurreal,
  EXTRA_ART.parkEclipseVoid,
  EXTRA_ART.hyperverseBazaar,
  EXTRA_ART.biomedCryoTankSuite,
  SEED_ART.cosmicMandala,
  SEED_ART.mirrorLabyrinth,
  SEED_ART.submergedCitadel,
  SEED_ART.clockworkForge,
  SEED_ART.seaSpiderAbyss,
  SEED_ART.ouroborosCyber,
  SEED_ART.runicGrove,
  TIER2_ART.innerEarthSky,
  TIER2_ART.atlanteanAtrium,
  TIER2_ART.photonicSim,
  TIER2_ART.poisonOrchids,
  TIER2_ART.darkChaoticPower,
  TIER2_ART.armaniLab,
];

export class BaseRenderer {
  private rockPatternT1: CanvasPattern | null = null;
  private rockPatternT2: CanvasPattern | null = null;
  private roomImages: Map<string, HTMLImageElement> = new Map();
  private portalScratchCanvas: HTMLCanvasElement | null = null;
  private portalScratchCtx: CanvasRenderingContext2D | null = null;

  private isPortalRoomType(type: RoomType): boolean {
    return (
      type === 'd3_portal_gate' ||
      type === 'd3_dim_market' ||
      type === 'd3_fate_orrery' ||
      type === 'd3_mirror_labyrinth' ||
      type === 'd3_universe_exchange' ||
      type === 'd3_hyperverse_bazaar' ||
      type === 'd3_stargate_bazaar' ||
      type === 'ie_atlantean_embassy' ||
      type === 'ie_chaos_reactor' ||
      type === 'ie_photonic_sim' ||
      type === 'aether'
    );
  }

  private getRoomImage(path?: string): HTMLImageElement | null {
    if (!path) return null;
    let img = this.roomImages.get(path);
    if (!img) {
      img = new Image();
      img.src = path;
      this.roomImages.set(path, img);
    }
    return img.complete && img.naturalWidth > 0 ? img : null;
  }

  private drawCoverImage(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
    cropInset = 0
  ): void {
    const baseW = img.naturalWidth * (1 - cropInset * 2);
    const baseH = img.naturalHeight * (1 - cropInset * 2);
    const baseX = img.naturalWidth * cropInset;
    const baseY = img.naturalHeight * cropInset;

    const ir = baseW / baseH;
    const tr = w / h;
    let sx = baseX;
    let sy = baseY;
    let sw = baseW;
    let sh = baseH;
    if (ir > tr) {
      sw = baseH * tr;
      sx = baseX + (baseW - sw) * 0.5;
    } else {
      sh = baseW / tr;
      sy = baseY + (baseH - sh) * 0.5;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  private ensureRockPattern(ctx: CanvasRenderingContext2D, tier: BaseTier): CanvasPattern | null {
    if (tier === 1 && this.rockPatternT1) return this.rockPatternT1;
    if (tier === 2 && this.rockPatternT2) return this.rockPatternT2;

    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const rctx = c.getContext('2d');
    if (!rctx) return null;

    rctx.fillStyle = tier === 2 ? '#121017' : '#171516';
    rctx.fillRect(0, 0, 160, 160);

    for (let i = 0; i < 48; i += 1) {
      const y = hashNoise(i * 3.1) * 160;
      const h = 4 + hashNoise(i * 7.7) * 14;
      const tone = (tier === 2 ? 18 : 22) + Math.floor(hashNoise(i * 11.3) * 18);
      rctx.fillStyle =
        tier === 2
          ? `rgba(${tone + 4}, ${tone}, ${tone + 10}, 0.5)`
          : `rgba(${tone + 6}, ${tone + 2}, ${tone}, 0.45)`;
      rctx.beginPath();
      rctx.moveTo(0, y);
      for (let x = 0; x <= 160; x += 20) {
        rctx.lineTo(x, y + (hashNoise(i * 17 + x) - 0.5) * 6);
      }
      rctx.lineTo(160, y + h);
      rctx.lineTo(0, y + h);
      rctx.closePath();
      rctx.fill();
    }

    for (let i = 0; i < 90; i += 1) {
      const x = hashNoise(i * 19.7) * 160;
      const y = hashNoise(i * 23.1) * 160;
      const w = 6 + hashNoise(i * 5.9) * 18;
      const h = 2 + hashNoise(i * 13.7) * 6;
      rctx.fillStyle =
        tier === 2
          ? i % 9 === 0
            ? 'rgba(45, 212, 191, 0.08)'
            : i % 5 === 0
              ? 'rgba(234, 182, 86, 0.06)'
              : 'rgba(4, 3, 8, 0.42)'
          : i % 3 === 0
            ? 'rgba(130, 108, 86, 0.08)'
            : 'rgba(5, 4, 6, 0.35)';
      rctx.fillRect(x, y, w, h);
    }

    const pattern = ctx.createPattern(c, 'repeat');
    if (tier === 2) this.rockPatternT2 = pattern;
    else this.rockPatternT1 = pattern;
    return pattern;
  }

  public screenToWorld(sx: number, sy: number, cam: CameraState): { wx: number; wy: number } {
    return {
      wx: (sx - cam.x) / cam.zoom,
      wy: (sy - cam.y) / cam.zoom,
    };
  }

  public worldToCell(wx: number, wy: number, tier: BaseTier = 1): HoverCell | null {
    const cfg = getTierConfig(tier);
    const col = Math.floor(wx / cfg.tileW);
    const floor = Math.floor((wy - WORLD_SURFACE_Y) / cfg.floorH);
    if (col < 0 || col >= cfg.gridCols || floor < 0 || floor > cfg.maxFloor) return null;
    return { floor, col };
  }

  public render(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    sim: GameSimulation,
    cam: CameraState,
    activeTool: ToolType,
    hover: HoverCell | null
  ): void {
    const cfg = sim.getLayoutConfig();
    const worldW = cfg.gridCols * cfg.tileW;
    const worldH = WORLD_SURFACE_Y + (cfg.maxFloor + 1) * cfg.floorH + 260;

    ctx.save();
    ctx.fillStyle = sim.tier === 2 ? '#09070D' : '#0B0D11';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.translate(cam.x, cam.y);
    ctx.scale(cam.zoom, cam.zoom);

    const t = sim.simTime;

    // 1. Upper Horizon: Surface (T1), Inner Earth Cavern (T2), or Tropical Laser-Sun Garden & Cosmic Realms (T3–T10)
    if (sim.tier >= 3) {
      this.drawCosmicGardenScenery(ctx, sim.sceneryActors, t, cfg, worldW);
    } else if (sim.tier === 2) {
      this.drawInnerEarthScenery(ctx, sim.sceneryActors, t, cfg, worldW);
    } else {
      this.drawSurfaceSkyAndMountains(ctx, sim.hour, t, worldW);
    }

    // 2. Subterranean / dimension-matched animated placement background
    this.drawSubterraneanRock(ctx, cfg, worldW, worldH, t);

    // 3. Faint excavation grid lines
    this.drawBuildGrid(ctx, activeTool, cfg, worldW);

    // 4. Floor markers along the left edge
    this.drawFloorMarkers(ctx, cfg);

    // 5. All placed rooms (empty architectural interiors + animated equipment + live in_room actors)
    for (const room of sim.rooms) {
      this.drawRoom(ctx, room, sim, t, cfg);
    }

    // 6. Elevator shafts & cars
    for (const shaft of sim.shafts) {
      this.drawElevatorShaft(ctx, shaft, sim, t, cfg);
    }

    // 7. Agents walking corridors & waiting at elevators
    for (const agent of sim.agents) {
      if (agent.state === 'riding_elevator' || agent.state === 'in_room') continue;
      this.drawAgent(ctx, agent, t, cfg);
    }

    // 8. Cross-section floor slab lips (skip across 2X-tall multi-story chambers)
    this.drawCrossSectionLips(ctx, cfg, worldW, sim.rooms);

    // 9. Selection highlight
    this.drawSelection(ctx, sim, t, cfg);

    // 10. Placement ghost preview
    if (hover && activeTool !== 'select') {
      this.drawHoverPreview(ctx, sim, activeTool, hover, cfg);
    }

    // 11. Floating texts
    this.drawFloatingTexts(ctx, sim, cfg);

    ctx.restore();
  }

  private drawInnerEarthScenery(
    ctx: CanvasRenderingContext2D,
    sceneryActors: SceneryActor[],
    t: number,
    cfg: TierLayoutConfig,
    worldW: number
  ): void {
    const padX = 960;
    const x0 = -padX;
    const w = worldW + padX * 2;
    const skyTop = -620;
    const skyBottom = WORLD_SURFACE_Y + 40;

    // Deep hollow-earth cavern vault backdrop
    const grad = ctx.createLinearGradient(0, skyTop, 0, skyBottom);
    grad.addColorStop(0, '#0D0B18');
    grad.addColorStop(0.45, '#191C2B');
    grad.addColorStop(0.85, '#1A2D33');
    grad.addColorStop(1, '#1A1412');
    ctx.fillStyle = grad;
    ctx.fillRect(x0, skyTop, w, skyBottom - skyTop);

    const skyImg = this.getRoomImage(TIER2_ART.innerEarthSky);
    if (skyImg) {
      ctx.save();
      ctx.globalAlpha = 0.94;
      this.drawCoverImage(ctx, skyImg, -320, -520, worldW + 640, WORLD_SURFACE_Y + 520);
      ctx.restore();
      // Atmospheric depth blend at edges
      const edgeFade = ctx.createLinearGradient(x0, 0, worldW + padX, 0);
      edgeFade.addColorStop(0, 'rgba(9, 7, 13, 0.92)');
      edgeFade.addColorStop(0.14, 'rgba(9, 7, 13, 0)');
      edgeFade.addColorStop(0.86, 'rgba(9, 7, 13, 0)');
      edgeFade.addColorStop(1, 'rgba(9, 7, 13, 0.92)');
      ctx.fillStyle = edgeFade;
      ctx.fillRect(x0, skyTop, w, skyBottom - skyTop);
    }

    // Pulsing Inner Earth central core sun above the cavern spires
    const coreX = worldW * 0.5;
    const coreY = WORLD_SURFACE_Y - 380;
    const corePulse = 0.28 + 0.14 * Math.sin(t * 1.8);
    const sunHalo = ctx.createRadialGradient(coreX, coreY, 16, coreX, coreY, 440);
    sunHalo.addColorStop(0, `rgba(254, 240, 138, ${corePulse + 0.24})`);
    sunHalo.addColorStop(0.35, `rgba(245, 158, 11, ${corePulse * 0.7})`);
    sunHalo.addColorStop(0.75, 'rgba(20, 184, 166, 0.12)');
    sunHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sunHalo;
    ctx.fillRect(x0, skyTop, w, skyBottom - skyTop);

    // Drifting geothermal bioluminescent spores & river shimmers
    for (let i = 0; i < 42; i += 1) {
      const sx = ((hashNoise(i * 17.3) * worldW) + Math.sin(t * 0.4 + i) * 32);
      const sy = WORLD_SURFACE_Y - 50 - ((t * 16 + i * 29) % 340);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(94, 234, 212, 0.55)' : 'rgba(253, 224, 71, 0.45)';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // Gilded obsidian promenade walkway along the cavern shelf
    ctx.fillStyle = '#1E1A18';
    ctx.fillRect(-160, WORLD_SURFACE_Y - 14, worldW + 320, 16);
    ctx.fillStyle = 'rgba(234, 182, 86, 0.45)';
    ctx.fillRect(-160, WORLD_SURFACE_Y - 14, worldW + 320, 2.5);

    // Animated Reptilians & Nobles strolling along the Inner Earth cavern promenade!
    for (const actor of sceneryActors) {
      this.drawSceneryReptilian(ctx, actor, WORLD_SURFACE_Y - 13, t, cfg);
    }

    // Subtle cruising ships across Inner Earth cavern skies using screen-blended HD sprites
    this.drawCruisingShips(ctx, worldW, t, 2);
  }

  private drawCruisingShips(
    ctx: CanvasRenderingContext2D,
    worldW: number,
    t: number,
    tier: BaseTier
  ): void {
    const ophanimImg = this.getRoomImage(TIER3_ART.shipOphanim);
    const aqueousImg = this.getRoomImage(TIER3_ART.shipAqueous);
    const count = tier >= 3 ? 5 : 2;
    for (let i = 0; i < count; i += 1) {
      const dir = i % 2 === 0 ? 1 : -1;
      const speed = 64 + i * 22;
      const span = worldW + 900;
      const rawX = ((t * speed + i * 740) % span) - 450;
      const sx = dir === 1 ? rawX : worldW - rawX;
      const sy = WORLD_SURFACE_Y - 165 - (i % 3) * 95 + Math.sin(t * 1.4 + i) * 14;
      const img = i % 2 === 0 ? ophanimImg : aqueousImg;
      const sw = tier >= 3 ? 190 + (i % 2) * 55 : 150;
      const sh = sw * 0.56;
      if (img) {
        ctx.save();
        ctx.translate(sx, sy);
        if (dir === -1) ctx.scale(-1, 1);
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.92;
        ctx.drawImage(img, -sw * 0.5, -sh * 0.5, sw, sh);
        ctx.restore();
      }
    }
  }

  private drawCosmicGardenScenery(
    ctx: CanvasRenderingContext2D,
    sceneryActors: SceneryActor[],
    t: number,
    cfg: TierLayoutConfig,
    worldW: number
  ): void {
    const padX = 960;
    const x0 = -padX;
    const w = worldW + padX * 2;
    const skyTop = -640;
    const skyBottom = WORLD_SURFACE_Y + 40;

    ctx.fillStyle = '#07191A';
    ctx.fillRect(x0, skyTop, w, skyBottom - skyTop);

    const skyImg = this.getRoomImage(TIER3_ART.tropicalLaserSunSky);
    if (skyImg) {
      ctx.save();
      ctx.filter = cfg.skyFilter || 'none';
      this.drawCoverImage(ctx, skyImg, -360, -540, worldW + 720, WORLD_SURFACE_Y + 540);
      ctx.restore();
    }

    // Tier 4–10 curated atmospheric color grading
    if (cfg.skyOverlay) {
      ctx.fillStyle = cfg.skyOverlay;
      ctx.fillRect(x0, skyTop, w, skyBottom - skyTop);
    }

    // Overhead Laser generating the Artificial Sun!
    const sunX = worldW * 0.5;
    const sunY = WORLD_SURFACE_Y - 335;
    const pulse = 0.85 + 0.15 * Math.sin(t * 2.6);
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 260 * pulse);
    sunGlow.addColorStop(0, 'rgba(255, 253, 224, 0.96)');
    sunGlow.addColorStop(0.24, 'rgba(253, 224, 71, 0.65)');
    sunGlow.addColorStop(0.55, 'rgba(45, 212, 191, 0.22)');
    sunGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(x0, skyTop, w, skyBottom - skyTop);

    // Focusing laser emitters sculpting the sun sphere
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let k = -2; k <= 2; k += 1) {
      const ex = sunX + k * 420;
      const ey = skyTop - 20;
      const alpha = 0.22 + 0.14 * Math.sin(t * 5 + k * 1.1);
      ctx.strokeStyle = k === 0 ? `rgba(254,240,138,${alpha + 0.2})` : `rgba(56,189,248,${alpha})`;
      ctx.lineWidth = k === 0 ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(sunX, sunY);
      ctx.stroke();
    }
    ctx.restore();

    // Sparkling floating universal pollen / stars
    for (let i = 0; i < 64; i += 1) {
      const sx = hashNoise(i * 19.3) * worldW + Math.sin(t * 0.6 + i) * 40;
      const sy = WORLD_SURFACE_Y - 30 - ((t * 22 + i * 31) % 380);
      const twinkle = 0.35 + 0.55 * Math.abs(Math.sin(t * 3.1 + i * 0.9));
      ctx.fillStyle = i % 3 === 0 ? `rgba(253,224,71,${twinkle})` : i % 3 === 1 ? `rgba(94,234,212,${twinkle})` : `rgba(244,114,182,${twinkle})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    // Lush tropical crystal terrace promenade
    ctx.fillStyle = '#132A27';
    ctx.fillRect(-160, WORLD_SURFACE_Y - 14, worldW + 320, 16);
    ctx.fillStyle = cfg.accentHex;
    ctx.fillRect(-160, WORLD_SURFACE_Y - 14, worldW + 320, 3);

    // Cruising Ophanim & Aqueous HD Ship Sprites (screen blended, zero black box!)
    this.drawCruisingShips(ctx, worldW, t, cfg.tier);

    // Patrolling cosmic beings on the sunlit garden terrace
    for (const actor of sceneryActors) {
      this.drawSceneryReptilian(ctx, actor, WORLD_SURFACE_Y - 13, t, cfg);
    }
  }

  private drawSceneryReptilian(
    ctx: CanvasRenderingContext2D,
    actor: SceneryActor,
    baseY: number,
    t: number,
    cfg: TierLayoutConfig
  ): void {
    const px = actor.xCol * cfg.tileW;
    const walking = actor.pauseTimer <= 0;
    const bob = walking ? Math.abs(Math.sin(actor.walkPhase)) * 3.5 : 0;

    ctx.save();
    ctx.translate(px, baseY);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 1, actor.species === 'atlantean' ? 19 : 12, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);

    if (actor.species === 'atlantean') {
      // Towering, broad-shouldered Atlantean ambassador with Orichalcum mantle & trident
      ctx.scale(1.42, 1.54);
      const cloak = ctx.createLinearGradient(-13, -50, 13, 0);
      cloak.addColorStop(0, '#0F766E');
      cloak.addColorStop(0.55, '#115E59');
      cloak.addColorStop(1, '#042F2E');
      ctx.fillStyle = cloak;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-10, -45);
      ctx.lineTo(10, -45);
      ctx.lineTo(12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(-10, -46, 20, 6);
      ctx.fillStyle = '#99F6E4';
      ctx.beginPath();
      ctx.ellipse(0, -55, 8.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(actor.facing * 12, 0);
      ctx.lineTo(actor.facing * 12, -58);
      ctx.stroke();
    } else if (actor.species === 'tall_white') {
      // Very tall & skinny Tall White scientist in luminous porcelain cloak
      ctx.scale(0.72, 1.42);
      const robe = ctx.createLinearGradient(-9, -48, 9, 0);
      robe.addColorStop(0, '#F8FAFC');
      robe.addColorStop(0.6, '#E2E8F0');
      robe.addColorStop(1, '#94A3B8');
      ctx.fillStyle = robe;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-6, -48);
      ctx.lineTo(6, -48);
      ctx.lineTo(8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.ellipse(0, -58, 7.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(actor.facing * 2 - 2, -60, 4, 2);
    } else if (actor.species === 'noble') {
      // Haute-Armani Inner Earth Noble in obsidian & champagne-gold cloak
      ctx.scale(1.06, 1.12);
      const cloak = ctx.createLinearGradient(-12, -50, 12, 0);
      cloak.addColorStop(0, '#18181B');
      cloak.addColorStop(0.55, '#27272A');
      cloak.addColorStop(1, '#09090B');
      ctx.fillStyle = cloak;
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(-7, -48);
      ctx.lineTo(7, -48);
      ctx.lineTo(11, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(-1.5, -47, 3, 42);
      ctx.fillStyle = '#84CC16';
      ctx.beginPath();
      ctx.ellipse(0, -56, 8, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(actor.facing * 3 - 1, -58, 3, 2);
    } else if (actor.species === 'titan_homunculus') {
      ctx.translate(0, -30 + Math.sin(t * 4.6 + actor.walkPhase) * 6);
      this.drawTitanHomunculus(
        ctx,
        t,
        Math.floor(t * 0.45 + actor.xCol) % 2 === 0 ? 'baby_baphomet' : 'hyper_glyph',
        1.15
      );
    } else {
      // Compact Reptilian Inner Earth scout
      ctx.scale(0.84, 0.84);
      const robe = ctx.createLinearGradient(-11, -44, 11, 0);
      robe.addColorStop(0, '#9F1239');
      robe.addColorStop(0.5, '#6E1D24');
      robe.addColorStop(1, '#3B0A10');
      ctx.fillStyle = robe;
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(-7.5, -43);
      ctx.lineTo(7.5, -43);
      ctx.lineTo(11, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#EAB656';
      ctx.fillRect(-2, -41, 4, 38);
      ctx.fillStyle = '#658541';
      ctx.beginPath();
      ctx.ellipse(0, -51, 8.2, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(actor.facing * 3 - 1, -53, 2.8, 2.2);
    }
    ctx.restore();
    void t;
  }

  private drawSurfaceSkyAndMountains(ctx: CanvasRenderingContext2D, hour: number, t: number, worldW: number): void {
    const padX = 960;
    const x0 = -padX;
    const w = worldW + padX * 2;
    const skyTop = -480;
    const skyBottom = WORLD_SURFACE_Y + 60;

    const daylight = Math.max(0, Math.sin(((hour - 5) / 14) * Math.PI));
    const grad = ctx.createLinearGradient(0, skyTop, 0, skyBottom);
    if (daylight > 0.2) {
      grad.addColorStop(0, '#1B283A');
      grad.addColorStop(0.55, '#4A4352');
      grad.addColorStop(0.82, '#9C6B4D');
      grad.addColorStop(1, '#3B2C28');
    } else {
      grad.addColorStop(0, '#0C111B');
      grad.addColorStop(0.6, '#1B2538');
      grad.addColorStop(0.88, '#4F3830');
      grad.addColorStop(1, '#231A18');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x0, skyTop, w, skyBottom - skyTop);

    const sunGrad = ctx.createRadialGradient(worldW * 0.68, WORLD_SURFACE_Y - 24, 20, worldW * 0.68, WORLD_SURFACE_Y - 24, 620);
    sunGrad.addColorStop(0, `rgba(244, 162, 89, ${0.26 + daylight * 0.22})`);
    sunGrad.addColorStop(0.5, 'rgba(184, 104, 62, 0.14)');
    sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(x0, skyTop, w, skyBottom - skyTop);

    ctx.fillStyle = 'rgba(240, 232, 214, 0.65)';
    for (let i = 0; i < 64; i += 1) {
      const sx = x0 + hashNoise(i * 13.3) * w;
      const sy = skyTop + 30 + hashNoise(i * 29.7) * 520;
      const twinkle = 0.4 + 0.6 * Math.sin(t * 1.4 + i);
      ctx.globalAlpha = twinkle * (1 - daylight * 0.55);
      ctx.fillRect(sx, sy, 3.2, 3.2);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#242934';
    ctx.beginPath();
    ctx.moveTo(x0, WORLD_SURFACE_Y + 30);
    const peaks = [
      [-840, 220],
      [-420, 110],
      [-60, 210],
      [300, 92],
      [680, 195],
      [1120, 82],
      [1560, 208],
      [1960, 106],
      [2440, 188],
      [2960, 78],
      [3440, 210],
    ];
    for (const [px, py] of peaks) {
      ctx.lineTo(px, WORLD_SURFACE_Y - py);
    }
    ctx.lineTo(x0 + w, WORLD_SURFACE_Y + 30);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#181A1F';
    ctx.beginPath();
    ctx.moveTo(x0, WORLD_SURFACE_Y + 40);
    for (let px = x0; px <= x0 + w; px += 80) {
      const ridge = 24 + Math.sin(px * 0.004) * 32 + Math.cos(px * 0.011) * 18;
      ctx.lineTo(px, WORLD_SURFACE_Y - ridge);
    }
    ctx.lineTo(x0 + w, WORLD_SURFACE_Y + 40);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 16; i += 1) {
      const tx = 36 + i * 48 + hashNoise(i * 4.7) * 18;
      if (tx > 360 && tx < 1120) continue;
      const h = 46 + hashNoise(i * 9.3) * 48;
      const base = WORLD_SURFACE_Y - 20;
      ctx.fillStyle = '#111618';
      ctx.beginPath();
      ctx.moveTo(tx, base - h);
      ctx.lineTo(tx - 17, base);
      ctx.lineTo(tx + 17, base);
      ctx.closePath();
      ctx.fill();
    }

    this.drawSurfaceRadarComplex(ctx, worldW * 0.72, WORLD_SURFACE_Y - 14, t);
  }

  private drawSurfaceRadarComplex(ctx: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
    ctx.fillStyle = '#25262B';
    ctx.fillRect(rx - 86, ry - 52, 192, 54);
    ctx.fillStyle = '#36363D';
    ctx.fillRect(rx - 86, ry - 52, 192, 8);
    ctx.fillStyle = '#EAB656';
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(rx - 62 + i * 32, ry - 32, 16, 12);
    }

    ctx.save();
    ctx.translate(rx - 28, ry - 70);
    ctx.fillStyle = '#4B4E56';
    ctx.fillRect(-6, 0, 12, 24);
    ctx.rotate(Math.sin(t * 0.7) * 0.45 - 0.35);
    ctx.strokeStyle = '#B8A98E';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -20, 32, 0.25 * Math.PI, 0.95 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -24);
    ctx.lineTo(-20, -48);
    ctx.stroke();
    ctx.restore();

    const masts = [rx + 56, rx + 90];
    for (let i = 0; i < masts.length; i += 1) {
      const mx = masts[i];
      const mh = i === 0 ? 102 : 76;
      ctx.strokeStyle = '#5B5C63';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(mx, ry - 52);
      ctx.lineTo(mx, ry - 52 - mh);
      ctx.stroke();
      const pulse = Math.sin(t * 3 + i * 2) > 0.3;
      if (pulse) {
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(mx, ry - 52 - mh, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawSubterraneanRock(
    ctx: CanvasRenderingContext2D,
    cfg: TierLayoutConfig,
    worldW: number,
    worldH: number,
    t: number
  ): void {
    const padX = 520;
    const x0 = -padX;
    const w = worldW + padX * 2;
    const y0 = WORLD_SURFACE_Y;
    const h = worldH - y0 + 260;
    const tier = cfg.tier;

    // Distinct dimension-matched placement backgrounds per base level!
    if (tier === 4) {
      // Solaris Underwater Ocean Trenches
      const ocean = ctx.createLinearGradient(0, y0, 0, worldH);
      ocean.addColorStop(0, '#073647');
      ocean.addColorStop(0.35, '#06263A');
      ocean.addColorStop(0.75, '#041727');
      ocean.addColorStop(1, '#020B16');
      ctx.fillStyle = ocean;
      ctx.fillRect(x0, y0, w, h);

      // Undulating underwater caustic light shafts
      ctx.save();
      for (let i = 0; i < 12; i += 1) {
        const bx = x0 + (i / 11) * w + Math.sin(t * 0.45 + i * 1.3) * 90;
        const beamW = 90 + (i % 3) * 45;
        const grad = ctx.createLinearGradient(bx, y0, bx + 60, y0 + h * 0.72);
        grad.addColorStop(0, `rgba(94, 234, 212, ${0.13 + Math.sin(t * 1.2 + i) * 0.04})`);
        grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx - beamW * 0.3, y0);
        ctx.lineTo(bx + beamW * 0.3, y0);
        ctx.lineTo(bx + beamW * 1.15, y0 + h * 0.75);
        ctx.lineTo(bx - beamW * 0.55, y0 + h * 0.75);
        ctx.closePath();
        ctx.fill();
      }
      // Swaying abyssal kelp silhouettes & rising bioluminescent bubbles
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.22)';
      ctx.lineWidth = 6;
      for (let k = 0; k < 24; k += 1) {
        const kx = x0 + ((k * 271) % w);
        const kh = 260 + (k % 5) * 95;
        ctx.beginPath();
        ctx.moveTo(kx, y0 + h);
        ctx.bezierCurveTo(
          kx + Math.sin(t * 0.9 + k) * 42,
          y0 + h - kh * 0.4,
          kx - Math.cos(t * 0.7 + k) * 38,
          y0 + h - kh * 0.75,
          kx + Math.sin(t * 1.1 + k * 0.6) * 52,
          y0 + h - kh
        );
        ctx.stroke();
      }
      for (let b = 0; b < 42; b += 1) {
        const bx = x0 + ((b * 197.3) % w) + Math.sin(t * 1.1 + b) * 18;
        const by = y0 + h - (((t * (28 + (b % 5) * 9) + b * 140) % h));
        const br = 3 + (b % 4) * 2.2;
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (tier === 3) {
      // Sunlit tropical sandstone strata + turquoise crystal veins & hanging vines
      const sand = ctx.createLinearGradient(0, y0, 0, worldH);
      sand.addColorStop(0, '#2B2418');
      sand.addColorStop(0.5, '#172326');
      sand.addColorStop(1, '#0F1B24');
      ctx.fillStyle = sand;
      ctx.fillRect(x0, y0, w, h);
      ctx.save();
      for (let i = 0; i < 16; i += 1) {
        const sy = y0 + 80 + i * 240;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.14)' : 'rgba(251, 191, 36, 0.1)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let px = x0; px <= x0 + w; px += 120) {
          const yy = sy + Math.sin(px * 0.004 + i + t * 0.25) * 26;
          if (px === x0) ctx.moveTo(px, yy);
          else ctx.lineTo(px, yy);
        }
        ctx.stroke();
      }
      for (let s = 0; s < 28; s += 1) {
        const sx = x0 + ((s * 241) % w);
        const sy = y0 + ((s * 317 + Math.sin(t + s) * 25) % (h * 0.9));
        ctx.fillStyle = `rgba(94, 234, 212, ${0.18 + Math.sin(t * 2.1 + s) * 0.12})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (tier === 5) {
      // Seraphim gilded obsidian + amber plasma arcs & halo rings
      const bg = ctx.createLinearGradient(0, y0, 0, worldH);
      bg.addColorStop(0, '#1C140A');
      bg.addColorStop(0.55, '#120C14');
      bg.addColorStop(1, '#26130B');
      ctx.fillStyle = bg;
      ctx.fillRect(x0, y0, w, h);
      ctx.save();
      for (let r = 0; r < 6; r += 1) {
        const rx = x0 + w * (0.16 + r * 0.14);
        const ry = y0 + h * (0.2 + (r % 2) * 0.34);
        ctx.strokeStyle = `rgba(251, 191, 36, ${0.12 + 0.05 * Math.sin(t * 1.4 + r)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 260, 88, t * 0.08 * (r % 2 === 0 ? 1 : -1), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (tier === 6) {
      // Logos indigo crystalline wireframe blueprint grid
      const bg = ctx.createLinearGradient(0, y0, 0, worldH);
      bg.addColorStop(0, '#0B1026');
      bg.addColorStop(0.5, '#0F1233');
      bg.addColorStop(1, '#070A1B');
      ctx.fillStyle = bg;
      ctx.fillRect(x0, y0, w, h);
      ctx.save();
      const step = 140;
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.12)';
      ctx.lineWidth = 1.4;
      for (let gx = x0; gx < x0 + w; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, y0);
        ctx.lineTo(gx, y0 + h);
        ctx.stroke();
      }
      for (let gy = y0; gy < y0 + h; gy += step) {
        ctx.beginPath();
        ctx.moveTo(x0, gy);
        ctx.lineTo(x0 + w, gy);
        ctx.stroke();
      }
      // Travelling Logos signal pulses
      for (let p = 0; p < 14; p += 1) {
        const px = x0 + ((p * 379 + t * 75) % w);
        const py = y0 + (Math.floor((p * 251) % Math.max(1, h / step)) * step);
        ctx.fillStyle = `rgba(167, 139, 250, ${0.25 + 0.2 * Math.sin(t * 4 + p)})`;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (tier === 7) {
      // Loom of Life living bark / emerald root veins & golden pollen
      const bg = ctx.createLinearGradient(0, y0, 0, worldH);
      bg.addColorStop(0, '#102117');
      bg.addColorStop(0.55, '#0B1A14');
      bg.addColorStop(1, '#14240E');
      ctx.fillStyle = bg;
      ctx.fillRect(x0, y0, w, h);
      ctx.save();
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.13)';
      ctx.lineWidth = 4;
      for (let v = 0; v < 18; v += 1) {
        const vx = x0 + ((v * 290) % w);
        ctx.beginPath();
        ctx.moveTo(vx, y0);
        ctx.bezierCurveTo(
          vx + Math.sin(v + t * 0.3) * 140,
          y0 + h * 0.33,
          vx - Math.cos(v + t * 0.25) * 140,
          y0 + h * 0.66,
          vx + Math.sin(v * 2) * 80,
          y0 + h
        );
        ctx.stroke();
      }
      for (let s = 0; s < 32; s += 1) {
        const sx = x0 + ((s * 223) % w) + Math.sin(t * 0.9 + s) * 28;
        const sy = y0 + h - ((t * 19 + s * 133) % h);
        ctx.fillStyle = 'rgba(190, 242, 100, 0.32)';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (tier === 8) {
      // Baroque / Dalí / Moroccan pastel arches & faintly rotating brass clockwork
      const bg = ctx.createLinearGradient(0, y0, 0, worldH);
      bg.addColorStop(0, '#2A1D28');
      bg.addColorStop(0.5, '#1B1A2E');
      bg.addColorStop(1, '#261822');
      ctx.fillStyle = bg;
      ctx.fillRect(x0, y0, w, h);
      ctx.save();
      for (let g = 0; g < 10; g += 1) {
        const gx = x0 + ((g * 470 + 180) % w);
        const gy = y0 + 280 + (g % 3) * 520;
        const gr = 120 + (g % 3) * 65;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(t * (g % 2 === 0 ? 0.12 : -0.1));
        ctx.strokeStyle = g % 2 === 0 ? 'rgba(244, 114, 182, 0.14)' : 'rgba(251, 191, 36, 0.13)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, gr, 0, Math.PI * 2);
        ctx.stroke();
        for (let tIdx = 0; tIdx < 12; tIdx += 1) {
          const a = (tIdx / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (gr - 12), Math.sin(a) * (gr - 12));
          ctx.lineTo(Math.cos(a) * (gr + 12), Math.sin(a) * (gr + 12));
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    } else if (tier === 9) {
      // Erebus dark obsidian void with rising crimson embers
      const bg = ctx.createLinearGradient(0, y0, 0, worldH);
      bg.addColorStop(0, '#0D0609');
      bg.addColorStop(0.55, '#12050B');
      bg.addColorStop(1, '#22060F');
      ctx.fillStyle = bg;
      ctx.fillRect(x0, y0, w, h);
      ctx.save();
      for (let e = 0; e < 36; e += 1) {
        const ex = x0 + ((e * 257) % w) + Math.sin(t * 1.4 + e) * 26;
        const ey = y0 + h - ((t * (32 + (e % 5) * 12) + e * 149) % h);
        ctx.fillStyle = `rgba(244, 63, 94, ${0.22 + 0.18 * Math.sin(t * 4 + e)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.5 + (e % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (tier === 10) {
      // Twin-Arc Synthesis gold & obsidian aurora waves
      const bg = ctx.createLinearGradient(0, y0, 0, worldH);
      bg.addColorStop(0, '#090910');
      bg.addColorStop(0.5, '#16111F');
      bg.addColorStop(1, '#1F1809');
      ctx.fillStyle = bg;
      ctx.fillRect(x0, y0, w, h);
      ctx.save();
      for (let a = 0; a < 8; a += 1) {
        const ay = y0 + 220 + a * 340;
        ctx.strokeStyle = a % 2 === 0 ? 'rgba(253, 224, 71, 0.15)' : 'rgba(232, 121, 249, 0.14)';
        ctx.lineWidth = 18;
        ctx.beginPath();
        for (let px = x0; px <= x0 + w; px += 90) {
          const yy = ay + Math.sin(px * 0.002 + t * 0.8 + a) * 58;
          if (px === x0) ctx.moveTo(px, yy);
          else ctx.lineTo(px, yy);
        }
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Tier 1 bedrock & Tier 2 Inner Earth basalt with animated conduits / magma veins!
      const pattern = this.ensureRockPattern(ctx, tier);
      ctx.fillStyle = pattern ?? (tier === 2 ? '#100E16' : '#151314');
      ctx.fillRect(x0, y0, w, h);

      const depthGrad = ctx.createLinearGradient(0, y0, 0, worldH);
      if (tier === 2) {
        depthGrad.addColorStop(0, 'rgba(8, 12, 18, 0.15)');
        depthGrad.addColorStop(0.55, 'rgba(18, 10, 26, 0.38)');
        depthGrad.addColorStop(1, 'rgba(54, 14, 22, 0.68)');
      } else {
        depthGrad.addColorStop(0, 'rgba(12, 10, 10, 0.1)');
        depthGrad.addColorStop(0.55, 'rgba(8, 9, 13, 0.32)');
        depthGrad.addColorStop(1, 'rgba(20, 14, 10, 0.58)');
      }
      ctx.fillStyle = depthGrad;
      ctx.fillRect(x0, y0, w, h);

      ctx.save();
      if (tier === 2) {
        // Subtle pulsing magma veins
        for (let m = 0; m < 10; m += 1) {
          const mx = x0 + ((m * 390) % w);
          ctx.strokeStyle = `rgba(251, 146, 60, ${0.09 + 0.05 * Math.sin(t * 1.5 + m)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(mx, y0 + h);
          ctx.quadraticCurveTo(mx + Math.sin(m) * 180, y0 + h * 0.6, mx - 90, y0 + h * 0.25);
          ctx.stroke();
        }
      } else {
        // Subtle glowing subterranean utility conduits
        for (let c = 0; c < 6; c += 1) {
          const cy = y0 + 180 + c * 155;
          ctx.fillStyle = `rgba(56, 189, 248, ${0.05 + 0.03 * Math.sin(t * 2 + c)})`;
          ctx.fillRect(x0, cy, w, 2);
        }
      }
      ctx.restore();
    }

    const lipColor =
      tier === 4
        ? '#0E7490'
        : tier === 3
          ? '#3F3220'
          : tier === 7
            ? '#1E3A26'
            : tier === 8
              ? '#3E283B'
              : tier === 9
                ? '#2B0E17'
                : tier === 10
                  ? '#3B2F12'
                  : tier === 2
                    ? '#231C28'
                    : '#2A231E';
    ctx.fillStyle = lipColor;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 2);
    for (let px = x0; px <= x0 + w; px += 32) {
      ctx.lineTo(px, y0 - 3 + Math.sin(px * 0.03 + (tier === 4 ? t * 2.5 : 0)) * 4);
    }
    ctx.lineTo(x0 + w, y0 + 16);
    ctx.lineTo(x0, y0 + 16);
    ctx.closePath();
    ctx.fill();

    const borderHex =
      tier === 4
        ? 'rgba(94, 234, 212, 0.34)'
        : tier === 6
          ? 'rgba(129, 140, 248, 0.34)'
          : tier === 9
            ? 'rgba(244, 63, 94, 0.32)'
            : tier === 10
              ? 'rgba(253, 224, 71, 0.38)'
              : tier === 2
                ? 'rgba(234, 182, 86, 0.28)'
                : 'rgba(212, 162, 78, 0.22)';
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, y0 + 12, worldW, (cfg.maxFloor + 1) * cfg.floorH - 12);
  }

  private drawBuildGrid(ctx: CanvasRenderingContext2D, activeTool: ToolType, cfg: TierLayoutConfig, worldW: number): void {
    const showStrong = activeTool !== 'select';
    ctx.strokeStyle = showStrong ? 'rgba(212, 162, 78, 0.14)' : 'rgba(212, 162, 78, 0.05)';
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let f = 1; f <= cfg.maxFloor; f += 1) {
      const y = getFloorBaseY(f, cfg);
      ctx.moveTo(0, y);
      ctx.lineTo(worldW, y);
    }
    if (showStrong) {
      const topY = WORLD_SURFACE_Y + cfg.floorH;
      const botY = getFloorBaseY(cfg.maxFloor, cfg);
      for (let c = 0; c <= cfg.gridCols; c += 1) {
        const x = c * cfg.tileW;
        ctx.moveTo(x, topY);
        ctx.lineTo(x, botY);
      }
    }
    ctx.stroke();
  }

  private drawFloorMarkers(ctx: CanvasRenderingContext2D, cfg: TierLayoutConfig): void {
    ctx.save();
    ctx.font = '600 22px "Cinzel", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let f = 0; f <= cfg.maxFloor; f += 1) {
      const cy = getFloorTopY(f, cfg) + (cfg.floorH - cfg.floorSlabH) * 0.5;
      const label = cfg.floorLabels[f] ?? String(f);
      ctx.fillStyle = f === 0 ? 'rgba(234, 182, 86, 0.92)' : 'rgba(218, 198, 160, 0.8)';
      ctx.fillText(label, -30, cy);

      ctx.strokeStyle = 'rgba(212, 162, 78, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-22, cy);
      ctx.lineTo(-4, cy);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRoom(
    ctx: CanvasRenderingContext2D,
    room: PlacedRoom,
    sim: GameSimulation,
    t: number,
    cfg: TierLayoutConfig
  ): void {
    const def = ROOM_CATALOG[room.type];
    const hFloors = room.height ?? def.height ?? 1;
    const x = room.col * cfg.tileW;
    const y = getFloorTopY(room.floor, cfg);
    const w = room.width * cfg.tileW;
    const h = hFloors * cfg.floorH - cfg.floorSlabH;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    ctx.fillStyle = '#121318';
    ctx.fillRect(x, y, w, h);

    const isThemeParkRoom = room.type === 'd3_theme_park' || room.type === 'd3_paradox_theater';
    const parkStyle = isThemeParkRoom
      ? getThemeParkStyle(cfg.tier, room.type === 'd3_paradox_theater')
      : null;
    const emptyPlate = this.getRoomImage(parkStyle ? parkStyle.imagePath : def.placedPlatePath);
    const isPortalRoom = this.isPortalRoomType(room.type);
    const isDimMarket =
      room.type === 'd3_portal_gate' ||
      room.type === 'd3_dim_market' ||
      room.type === 'd3_fate_orrery' ||
      room.type === 'd3_mirror_labyrinth' ||
      room.type === 'd3_universe_exchange' ||
      room.type === 'd3_hyperverse_bazaar' ||
      room.type === 'd3_stargate_bazaar';

    if (isPortalRoom && room.powered) {
      // Big rotating portal display behind foreground plate with translucent cutout hole + sparkly phase transitions
      this.drawRotatingPortalHole(ctx, x, y, w, h, room, emptyPlate, def, cfg, t);
    } else if (emptyPlate) {
      const cropInset =
        room.type === 'ie_armani_lab' || room.type === 'ie_dark_energy' || room.type === 'ie_chaos_reactor'
          ? 0.16
          : room.type === 'ie_photonic_sim'
            ? 0.12
            : 0;
      ctx.save();
      if (isDimMarket && room.powered) ctx.globalAlpha = 0.78;
      // Theme parks already have distinct generated art per tier—skip heavy hue-shift filter so each looks truly unique!
      if (cfg.tier >= 4 && room.type.startsWith('d3_') && !isThemeParkRoom) {
        ctx.filter = cfg.skyFilter || 'none';
      }
      this.drawCoverImage(ctx, emptyPlate, x, y, w, h, cropInset);
      ctx.restore();
    }

    if (emptyPlate) {

      // Subtle atmospheric mood tint so shared plates retain distinct caste/tier identity
      if (room.type === 'ie_bunks' || room.type === 'ie_canteen') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'ie_geothermal') {
        ctx.fillStyle = 'rgba(124, 45, 18, 0.24)';
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'ie_penthouse') {
        ctx.fillStyle = 'rgba(88, 28, 135, 0.24)';
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'utilities') {
        ctx.fillStyle = 'rgba(8, 51, 68, 0.26)';
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'ie_chaos_reactor') {
        ctx.fillStyle = 'rgba(136, 19, 55, 0.22)';
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'ie_cryo_vault') {
        ctx.fillStyle = 'rgba(8, 47, 73, 0.28)';
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'ie_armory_vault') {
        ctx.fillStyle = 'rgba(120, 53, 15, 0.22)';
        ctx.fillRect(x, y, w, h);
      }

      const ground = ctx.createLinearGradient(0, y + h - 84, 0, y + h);
      ground.addColorStop(0, 'rgba(8, 10, 14, 0)');
      ground.addColorStop(1, 'rgba(8, 10, 14, 0.65)');
      ctx.fillStyle = ground;
      ctx.fillRect(x, y + h - 84, w, 84);

      // Animated moving parts & subtle equipment overlays over clean HD backgrounds
      this.drawEmptyRoomMechanisms(ctx, x, y, w, h, sim, room, t);

      // Extra ambient Level 2+ floating motes & scanning energy lines
      if (cfg.tier >= 2 && room.powered) {
        const moteCount = cfg.tier >= 3 ? 12 : 8;
        for (let m = 0; m < moteCount; m += 1) {
          const mx = x + 36 + ((hashNoise(m * 13.7 + room.specimenSeed) * (w - 72) + Math.sin(t * 0.9 + m) * 28));
          const my = y + h - 24 - ((t * (18 + (m % 5) * 6) + m * 57) % Math.max(40, h - 48));
          const col = m % 2 === 0 ? def.accentHex : '#FFFFFF';
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.22 + 0.25 * Math.sin(t * 3 + m);
          ctx.beginPath();
          ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Tier 8 Baroque / Dalí / Moroccan / Pastel decorative art framing
      if (cfg.tier === 8) {
        const themed = getThemedRoomDef(room.type, cfg.tier);
        ctx.strokeStyle = themed.accentHex;
        ctx.lineWidth = 5;
        ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
      }
    } else {
      switch (room.type) {
        case 'd3_lobby':
          this.drawLobby(ctx, x, y, w, h, t, true);
          break;
        case 'd3_corridor':
          this.drawHallway(ctx, x, y, w, h, true);
          break;
        case 'lobby':
          this.drawLobby(ctx, x, y, w, h, t, false);
          break;
        case 'ie_lobby':
          this.drawLobby(ctx, x, y, w, h, t, true);
          break;
        case 'hallway':
        case 'ie_corridor':
          this.drawHallway(ctx, x, y, w, h, room.type === 'ie_corridor');
          break;
        case 'command':
        case 'ie_throne_ops':
          this.drawCommandCenter(ctx, x, y, w, h, room, t);
          break;
        case 'training':
        case 'ie_training_arena':
          this.drawTrainingLab(ctx, x, y, w, h, room, t);
          break;
        case 'armory':
        case 'hangar':
        case 'ie_armory_vault':
        case 'ie_interceptor_bay':
          this.drawArmoryOrHangar(ctx, x, y, w, h, room, t);
          break;
        case 'memory':
        case 'ie_neuro_salon':
          this.drawNeuralyzerChamber(ctx, x, y, w, h, room, t);
          break;
        case 'quarters':
        case 'ie_bunks':
        case 'ie_penthouse':
          this.drawQuarters(ctx, x, y, w, h, room);
          break;
        case 'mess':
        case 'breakroom':
        case 'ie_canteen':
          this.drawMessHall(ctx, x, y, w, h, room, t);
          break;
        case 'utilities':
        case 'ie_geothermal':
          this.drawUtilitiesBay(ctx, x, y, w, h, room, t);
          break;
        case 'power':
          this.drawPowerCore(ctx, x, y, w, h, t);
          break;
        case 'research':
        case 'ie_armani_lab':
        case 'ie_venom_foundry':
        case 'ie_med_bay':
        case 'ie_photonic_sim':
          this.drawResearchLab(ctx, x, y, w, h, room, t);
          break;
        case 'hydrofarm':
        case 'ie_hydro_dome':
          this.drawHydroFarm(ctx, x, y, w, h, room, t);
          break;
        case 'transit':
        case 'ie_rail':
          this.drawTransitHub(ctx, x, y, w, h, sim, room, t);
          break;
        case 'reptilian':
        case 'ie_atlantean_embassy':
          this.drawReptilianChambers(ctx, x, y, w, h, t);
          break;
        case 'embassy':
          this.drawGreyEmbassy(ctx, x, y, w, h, t);
          break;
        case 'vault':
        case 'ie_cryo_vault':
          this.drawBioStasisVault(ctx, x, y, w, h, room, t);
          break;
        case 'zeropoint':
          this.drawZeroPointCore(ctx, x, y, w, h, t);
          break;
        case 'aether':
        case 'ie_free_energy':
          this.drawFreeEnergyCore(ctx, x, y, w, h, t);
          break;
        case 'ie_dark_energy':
          this.drawDarkEnergyCore(ctx, x, y, w, h, t);
          break;
        case 'ie_chaos_reactor':
          this.drawParadoxRiftCore(ctx, x, y, w, h, t);
          break;
        default:
          this.drawCommandCenter(ctx, x, y, w, h, room, t);
          break;
      }
    }

    // Upper mezzanine catwalk on 2X-tall megachambers
    if (hFloors >= 2 && emptyPlate) {
      const mezzY = y + Math.round(cfg.floorH * 0.92);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(x + 28, mezzY, w - 56, 6);
      ctx.fillStyle = 'rgba(234, 182, 86, 0.35)';
      ctx.fillRect(x + 28, mezzY, w - 56, 1.5);
    }

    // LIVE ANIMATED IN-ROOM ACTORS! (Sitting at meeting tables, filling bunks, queuing at buffet, getting neuralyzed!)
    this.drawInRoomActors(ctx, room, sim, x, y, w, h, t, cfg);

    // Low-power dim flicker overlay
    if (!room.powered) {
      const flicker = 0.45 + 0.15 * Math.sin(t * 14 + room.specimenSeed);
      ctx.fillStyle = `rgba(10, 6, 4, ${flicker})`;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#F59E0B';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('LOW PWR', x + w - 16, y + 28);
    }

    // Crisp recognizable brass placard in top-left corner
    if (def.plateLabel) {
      ctx.font = '600 15px "JetBrains Mono", monospace';
      const labelW = ctx.measureText(def.plateLabel).width + 20;
      ctx.fillStyle = 'rgba(11, 13, 17, 0.84)';
      ctx.fillRect(x + 10, y + 10, labelW, 24);
      ctx.strokeStyle = def.accentHex + 'AA';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x + 10, y + 10, labelW, 24);
      ctx.fillStyle = def.accentHex;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.plateLabel, x + 20, y + 22.5);
      ctx.textBaseline = 'alphabetic';
    }

    // Diegetic Room Inventory Gauge along top-right
    if (room.inventory) {
      const gw = 110;
      const gh = 10;
      const gx = x + w - gw - 14;
      const gy = y + 16;
      const ratio = Math.max(0, Math.min(1, room.inventory.stock / Math.max(1, room.inventory.maxStock)));
      ctx.fillStyle = 'rgba(11, 13, 17, 0.82)';
      ctx.fillRect(gx - 2, gy - 2, gw + 4, gh + 4);
      ctx.fillStyle = ratio < 0.25 ? '#EF4444' : ratio < 0.55 ? '#F59E0B' : room.inventory.autoAction ? '#2DD4BF' : '#EAB656';
      ctx.fillRect(gx, gy, gw * ratio, gh);
      ctx.strokeStyle = 'rgba(212, 162, 78, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(gx - 2, gy - 2, gw + 4, gh + 4);
    }

    if (room.level > 1) {
      const pipY = room.inventory ? y + 36 : y + 14;
      for (let i = 0; i < room.level - 1; i += 1) {
        ctx.fillStyle = '#EAB656';
        ctx.fillRect(x + w - 20 - i * 16, pipY, 10, 10);
      }
    }

    ctx.strokeStyle = 'rgba(212, 162, 78, 0.36)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    ctx.restore();
  }

  private drawDimensionBackdrop(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    dimIdx: number,
    t: number
  ): void {
    const realm = DIMENSION_REALMS[dimIdx % DIMENSION_REALMS.length];
    const cx = x + w * 0.5;
    const cy = y + h * 0.48;
    const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(w, h) * 0.65);
    bg.addColorStop(0, realm.accentHex);
    bg.addColorStop(0.45, realm.secondaryHex);
    bg.addColorStop(1, realm.primaryHex);
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 2;
    const rBase = Math.min(w, h) * 0.34;
    if (realm.geometry === 'rings' || realm.geometry === 'orb') {
      for (let i = 1; i <= 4; i += 1) {
        ctx.save();
        ctx.rotate(t * (0.4 + i * 0.15) * (i % 2 === 0 ? 1 : -1));
        ctx.beginPath();
        ctx.ellipse(0, 0, rBase * (i * 0.32), rBase * (i * 0.15), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (realm.geometry === 'tesseract' || realm.geometry === 'grid') {
      for (let i = 0; i < 3; i += 1) {
        const s = rBase * (0.45 + i * 0.38);
        ctx.save();
        ctx.rotate(t * (0.28 + i * 0.14) * (i % 2 === 0 ? 1 : -1));
        ctx.strokeRect(-s, -s, s * 2, s * 2);
        ctx.restore();
      }
    } else if (realm.geometry === 'spiral') {
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 10; a += 0.25) {
        const rad = a * (rBase / 16);
        const px = Math.cos(a + t * 1.6) * rad;
        const py = Math.sin(a + t * 1.6) * rad;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else {
      const sides = realm.geometry === 'hex' ? 6 : realm.geometry === 'star' ? 8 : 5;
      for (let ring = 1; ring <= 3; ring += 1) {
        const rad = rBase * ring * 0.4;
        ctx.beginPath();
        for (let k = 0; k <= sides; k += 1) {
          const ang = (k / sides) * Math.PI * 2 + t * 0.5 * ring;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private drawSparkleStar(
    ctx: CanvasRenderingContext2D,
    sx: number,
    sy: number,
    size: number,
    color: string,
    alpha: number,
    rot = 0
  ): void {
    if (alpha <= 0.02 || size <= 0.5) return;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.18, -size * 0.18, size, 0);
    ctx.quadraticCurveTo(size * 0.18, size * 0.18, 0, size);
    ctx.quadraticCurveTo(-size * 0.18, size * 0.18, -size, 0);
    ctx.quadraticCurveTo(-size * 0.18, -size * 0.18, 0, -size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawRotatingPortalHole(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    room: PlacedRoom,
    frontPlate: HTMLImageElement | null,
    def: { accentHex: string; type: RoomType },
    cfg: TierLayoutConfig,
    t: number
  ): void {
    const isLargePortal =
      room.type === 'd3_portal_gate' ||
      room.type === 'd3_universe_exchange' ||
      room.type === 'd3_hyperverse_bazaar' ||
      room.type === 'd3_stargate_bazaar' ||
      room.type === 'd3_dim_market' ||
      room.type === 'ie_atlantean_embassy';
    const cx = x + w * 0.5;
    const cy = y + h * 0.47;
    const radiusBase = Math.min(w * (isLargePortal ? 0.34 : 0.28), h * (isLargePortal ? 0.43 : 0.36));
    const rx = radiusBase * (isLargePortal ? 1.08 : 0.98);
    const ry = radiusBase;

    // Fast portal switching cycle (3.1s per world, 0.72s sparkling phase transition)
    const period = isLargePortal ? 3.0 : 3.6;
    const phaseFrac = 0.26; // last 26% of each cycle phases rapidly to next portal
    const cyclePos = t / period + (room.specimenSeed % 17) * 0.37;
    const stepIdx = Math.floor(cyclePos);
    const frac = cyclePos - stepIdx;
    const rawPhase = frac > 1 - phaseFrac ? (frac - (1 - phaseFrac)) / phaseFrac : 0;
    const blend = rawPhase * rawPhase * (3 - 2 * rawPhase); // smoothstep
    const sparkBurst = Math.sin(rawPhase * Math.PI); // peaks mid-phase-switch

    const baseIdx = (room.dimensionIdx ?? 0) + stepIdx;
    const fromIdx = ((baseIdx % PORTAL_BACKDROP_PATHS.length) + PORTAL_BACKDROP_PATHS.length) % PORTAL_BACKDROP_PATHS.length;
    const toIdx = (fromIdx + 1) % PORTAL_BACKDROP_PATHS.length;
    const realmFrom = DIMENSION_REALMS[fromIdx % DIMENSION_REALMS.length];
    const realmTo = DIMENSION_REALMS[toIdx % DIMENSION_REALMS.length];

    const imgFrom = this.getRoomImage(PORTAL_BACKDROP_PATHS[fromIdx]);
    const imgTo = this.getRoomImage(PORTAL_BACKDROP_PATHS[toIdx]);

    // 1. Draw the rotating destination portal artwork behind the translucent hole
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.15, ry * 1.15, 0, 0, Math.PI * 2);
    ctx.clip();

    // Base procedural gradient behind images
    this.drawDimensionBackdrop(ctx, cx - rx * 1.25, cy - ry * 1.25, rx * 2.5, ry * 2.5, fromIdx, t * 1.35);

    const drawSpinningPortalImg = (
      img: HTMLImageElement | null,
      angle: number,
      scale: number,
      alpha: number,
      tintHex: string
    ) => {
      if (!img || alpha <= 0.01) return;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.globalAlpha = alpha;
      const drawSize = Math.max(rx, ry) * 2.45 * scale;
      this.drawCoverImage(ctx, img, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize, 0.04);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = alpha * 0.24;
      ctx.fillStyle = tintHex;
      ctx.fillRect(-drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      ctx.restore();
    };

    const spinFrom = t * 0.28 + room.specimenSeed * 0.5 + blend * 0.9;
    const spinTo = -t * 0.34 + room.specimenSeed * 0.3 - (1 - blend) * 0.9;
    drawSpinningPortalImg(imgFrom, spinFrom, 1.06 + blend * 0.22, 1 - blend * 0.85, realmFrom.accentHex);
    if (blend > 0.01) {
      drawSpinningPortalImg(imgTo, spinTo, 0.88 + blend * 0.2, blend, realmTo.accentHex);
    }

    // Swirling light tunnel sheen inside the portal window
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const vortex = ctx.createRadialGradient(cx, cy, radiusBase * 0.06, cx, cy, radiusBase * 1.15);
    vortex.addColorStop(0, `rgba(255,255,255,${0.26 + sparkBurst * 0.42})`);
    vortex.addColorStop(0.55, blend > 0.4 ? `${realmTo.secondaryHex}44` : `${realmFrom.secondaryHex}33`);
    vortex.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = vortex;
    ctx.fillRect(cx - rx * 1.25, cy - ry * 1.25, rx * 2.5, ry * 2.5);

    // Expanding phase-flash ring during portal switch
    if (sparkBurst > 0.04) {
      const rippleR = radiusBase * (0.2 + rawPhase * 1.1);
      ctx.strokeStyle = `rgba(255, 255, 255, ${sparkBurst * 0.85})`;
      ctx.lineWidth = 4 + sparkBurst * 8;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rippleR * 1.08, rippleR, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    // 2. Draw the room's front plate with a soft translucent hole punched in front of the rotating portal
    if (frontPlate) {
      const maxDim = 640;
      const scaleRatio = Math.min(1, maxDim / Math.max(w, h, 1));
      const sw = Math.max(64, Math.round(w * scaleRatio));
      const sh = Math.max(64, Math.round(h * scaleRatio));
      if (!this.portalScratchCanvas) {
        this.portalScratchCanvas = document.createElement('canvas');
        this.portalScratchCtx = this.portalScratchCanvas.getContext('2d');
      }
      if (this.portalScratchCanvas.width !== sw || this.portalScratchCanvas.height !== sh) {
        this.portalScratchCanvas.width = sw;
        this.portalScratchCanvas.height = sh;
      }
      const sctx = this.portalScratchCtx;
      if (sctx) {
        sctx.save();
        sctx.globalCompositeOperation = 'source-over';
        sctx.clearRect(0, 0, sw, sh);
        if (cfg.tier >= 4 && room.type.startsWith('d3_')) {
          sctx.filter = cfg.skyFilter || 'none';
        } else {
          sctx.filter = 'none';
        }
        const cropInset = room.type === 'ie_chaos_reactor' ? 0.16 : room.type === 'ie_photonic_sim' ? 0.12 : 0;
        this.drawCoverImage(sctx, frontPlate, 0, 0, sw, sh, cropInset);
        sctx.filter = 'none';

        // Punch translucent circular hole showing the rotating portal behind!
        const scx = sw * 0.5;
        const scy = sh * 0.47;
        const sr = radiusBase * scaleRatio;
        sctx.globalCompositeOperation = 'destination-out';
        sctx.save();
        sctx.translate(scx, scy);
        sctx.scale(isLargePortal ? 1.08 : 0.98, 1);
        const hole = sctx.createRadialGradient(0, 0, sr * 0.1, 0, 0, sr * 1.04);
        hole.addColorStop(0, 'rgba(0,0,0,0.88)');
        hole.addColorStop(0.62, 'rgba(0,0,0,0.82)');
        hole.addColorStop(0.86, 'rgba(0,0,0,0.34)');
        hole.addColorStop(1, 'rgba(0,0,0,0)');
        sctx.fillStyle = hole;
        sctx.beginPath();
        sctx.arc(0, 0, sr * 1.04, 0, Math.PI * 2);
        sctx.fill();
        sctx.restore();
        sctx.restore();

        ctx.drawImage(this.portalScratchCanvas, x, y, w, h);
      }
    }

    // 3. Ornate counter-rotating portal frame rings around the translucent aperture
    ctx.save();
    ctx.translate(cx, cy);
    const activeColor = blend > 0.5 ? realmTo.accentHex : realmFrom.accentHex;
    const secondaryColor = blend > 0.5 ? realmTo.secondaryHex : realmFrom.secondaryHex;

    // Outer ambient bloom ring
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = activeColor;
    ctx.globalAlpha = 0.42 + sparkBurst * 0.45;
    ctx.lineWidth = 10 + sparkBurst * 8;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 1.01, ry * 1.01, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Inner bright glass rim
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4 + sparkBurst * 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating segmented Stargate glyphs
    ctx.save();
    ctx.rotate(t * 0.55 + blend * 1.1);
    const segs = 12;
    for (let i = 0; i < segs; i += 1) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = a0 + 0.24;
      ctx.strokeStyle = i % 2 === 0 ? secondaryColor : '#FDE68A';
      ctx.lineWidth = i % 3 === 0 ? 4.5 : 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 1.03, ry * 1.03, 0, a0, a1);
      ctx.stroke();
    }
    ctx.restore();

    // Counter-rotating inner iris arc
    ctx.save();
    ctx.rotate(-t * 0.9 - blend * 1.5);
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([12, 18]);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // 4. Sparkly animation: orbiting rim stars + explosive phase-switch starbursts
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const ambientSparks = 14;
    for (let i = 0; i < ambientSparks; i += 1) {
      const ang = (i / ambientSparks) * Math.PI * 2 + t * (0.65 + (i % 3) * 0.22);
      const radMod = 0.88 + Math.sin(t * 2.8 + i * 1.9) * 0.17;
      const sx = cx + Math.cos(ang) * rx * radMod;
      const sy = cy + Math.sin(ang) * ry * radMod;
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 4.2 + i * 2.7));
      const sz = (3.5 + (i % 3) * 2.2) * (0.8 + sparkBurst * 0.6);
      this.drawSparkleStar(
        ctx,
        sx,
        sy,
        sz,
        i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? activeColor : secondaryColor,
        twinkle * (0.7 + sparkBurst * 0.3),
        t * 2 + i
      );
    }

    if (sparkBurst > 0.05) {
      const burstCount = 16;
      for (let b = 0; b < burstCount; b += 1) {
        const ang = (b / burstCount) * Math.PI * 2 + stepIdx * 1.3 + rawPhase * 1.1;
        const dist = radiusBase * (0.18 + rawPhase * 1.08 + (b % 3) * 0.12);
        const sx = cx + Math.cos(ang) * dist * 1.08;
        const sy = cy + Math.sin(ang) * dist;
        const sz = (5 + (b % 4) * 2.6) * sparkBurst;
        this.drawSparkleStar(
          ctx,
          sx,
          sy,
          sz,
          b % 2 === 0 ? '#FFFFFF' : realmTo.accentHex,
          sparkBurst * 0.95,
          t * 5 + b
        );
      }
    }
    ctx.restore();

    // Small live badge showing the currently phased world name
    if (isLargePortal) {
      const activeRealm = blend > 0.5 ? realmTo : realmFrom;
      const badgeW = Math.min(w - 24, 240);
      ctx.fillStyle = 'rgba(11, 13, 17, 0.78)';
      ctx.fillRect(cx - badgeW * 0.5, y + 14, badgeW, 24);
      ctx.strokeStyle = `${activeRealm.secondaryHex}99`;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - badgeW * 0.5, y + 14, badgeW, 24);
      ctx.fillStyle = activeRealm.secondaryHex;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `DIM ${activeRealm.id + 1}/10 · ${activeRealm.name.toUpperCase()}`,
        cx,
        y + 30
      );
    }
    void def;
  }

  private drawEmptyRoomMechanisms(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    sim: GameSimulation,
    room: PlacedRoom,
    t: number
  ): void {
    const powered = room.powered;
    const seed = room.specimenSeed;

    if (room.type === 'transit' || room.type === 'ie_rail' || room.type === 'd3_star_rail') {
      const step = Math.floor(t * 6) % 5;
      for (let i = 0; i < 5; i += 1) {
        const active = powered && i === step;
        const dx = 36 + i * 28;
        ctx.fillStyle = active
          ? room.type === 'ie_rail'
            ? 'rgba(251, 191, 36, 0.85)'
            : 'rgba(34, 211, 238, 0.9)'
          : 'rgba(148, 163, 184, 0.22)';
        ctx.beginPath();
        ctx.arc(x + w * 0.5 - dx, y + h - 18 - i * 4, 2.4, 0, Math.PI * 2);
        ctx.arc(x + w * 0.5 + dx, y + h - 18 - i * 4, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      this.drawMaglevOverlay(ctx, x, y, w, h, sim, room, t);
      return;
    }

    if (
      room.type === 'hangar' ||
      room.type === 'ie_interceptor_bay' ||
      room.type === 'd3_spaceport' ||
      room.type === 'd3_solar_sail_port' ||
      room.type === 'd3_kardashev_dock'
    ) {
      this.drawArmoryMechanisms(ctx, x, y, w, h, t, powered, seed);
      this.drawInterceptorOverlay(ctx, x, y, w, h, sim, room, t);
      return;
    }

    if (
      room.type === 'd3_portal_gate' ||
      room.type === 'd3_dim_market' ||
      room.type === 'd3_fate_orrery' ||
      room.type === 'd3_mirror_labyrinth' ||
      room.type === 'd3_universe_exchange' ||
      room.type === 'd3_stargate_bazaar'
    ) {
      // Big rotating translucent portal aperture + sparkly phase-switch badge is rendered directly in drawRotatingPortalHole
      if (room.bioPrinter) {
        this.drawBioPrinterOverlay(ctx, x, y, w, h, room, t, 0.85);
      }
      return;
    }

    if (room.type === 'd3_hyperverse_bazaar') {
      this.drawHyperverseOverlay(ctx, x, y, w, h, room, t, powered);
      return;
    }

    if (room.type === 'd3_biomed_foundry' || room.type === 'd3_titan_nursery') {
      if (powered) {
        // Scanning robotic lasers & dual live EKG/DNA readouts alongside detailed stasis biotank
        ctx.save();
        const scanX = x + w * (0.2 + 0.15 * Math.sin(t * 2.1 + seed));
        const scanY = y + h * (0.35 + 0.22 * Math.cos(t * 1.6 + seed));
        ctx.strokeStyle = room.type === 'd3_titan_nursery' ? 'rgba(250, 204, 21, 0.72)' : 'rgba(34, 211, 238, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.12, y + 18);
        ctx.lineTo(scanX, scanY);
        ctx.stroke();
        ctx.fillStyle = room.type === 'd3_titan_nursery' ? '#FDE047' : '#67E8F9';
        ctx.beginPath();
        ctx.arc(scanX, scanY, 5 + Math.sin(t * 9) * 2, 0, Math.PI * 2);
        ctx.fill();

        // Live DNA double helix & EKG waveform
        const hx = x + w * 0.18;
        const hy = y + h * 0.52;
        for (let k = 0; k < 14; k += 1) {
          const yy = hy - 68 + k * 10;
          const dx = Math.sin(t * 3.5 + k * 0.65) * 14;
          ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
          ctx.beginPath();
          ctx.moveTo(hx - dx, yy);
          ctx.lineTo(hx + dx, yy);
          ctx.stroke();
          ctx.fillStyle = room.type === 'd3_titan_nursery' ? '#FACC15' : '#22D3EE';
          ctx.beginPath();
          ctx.arc(hx - dx, yy, 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#F472B6';
          ctx.beginPath();
          ctx.arc(hx + dx, yy, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (room.bioPrinter) {
        this.drawBioPrinterOverlay(ctx, x, y, w, h, room, t, 0.72);
      }
      return;
    }

    if (room.type === 'd3_mri_suite' || room.type === 'd3_bci_eeg_lab') {
      const cx = x + w * 0.5;
      const cy = y + h * 0.52;
      if (powered) {
        ctx.save();
        const col = room.type === 'd3_mri_suite' ? '#34D399' : '#22D3EE';
        // Rotating gantry arcs & sweeping laser scan line
        for (let rIdx = 0; rIdx < 2; rIdx += 1) {
          ctx.strokeStyle = rIdx === 0 ? col : '#A78BFA';
          ctx.lineWidth = rIdx === 0 ? 4.5 : 2.5;
          ctx.beginPath();
          const rad = Math.min(w, h) * (0.24 + rIdx * 0.08);
          const ang = t * (rIdx === 0 ? 2.2 : -1.5);
          ctx.arc(cx, cy, rad, ang, ang + Math.PI * 1.45);
          ctx.stroke();
        }
        const sweepY = y + h * (0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.8)));
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.25, sweepY);
        ctx.lineTo(x + w * 0.75, sweepY);
        ctx.stroke();
        // Oscillating EEG/EKG waveform monitor
        ctx.fillStyle = 'rgba(5, 16, 24, 0.7)';
        ctx.fillRect(x + 24, y + 24, Math.min(260, w * 0.34), 48);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        const mw = Math.min(240, w * 0.31);
        for (let k = 0; k < 44; k += 1) {
          const wx = x + 34 + (k / 43) * mw;
          const spike = k % 11 === 4 ? -14 : k % 11 === 5 ? 9 : 0;
          const wy = y + 48 + Math.sin(k * 0.65 + t * 8) * 6 + spike;
          if (k === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
        ctx.restore();
      }
      if (room.bioPrinter) {
        this.drawBioPrinterOverlay(ctx, x, y, w, h, room, t, 0.82);
      }
      return;
    }

    if (room.type === 'd3_theme_park' || room.type === 'd3_paradox_theater') {
      const style = getThemeParkStyle(sim.tier, room.type === 'd3_paradox_theater');
      this.drawThemeParkRides(ctx, x, y, w, h, style, t, powered, seed);
      return;
    }

    if (
      room.type === 'd3_dyson_kythera' ||
      room.type === 'd3_kythera_forge' ||
      room.type === 'd3_singularity_core' ||
      room.type === 'd3_vampiric_antimatter' ||
      room.type === 'd3_foam_reactor' ||
      room.type === 'ie_ouroboros_core'
    ) {
      const cx = x + w * 0.5;
      const cy = y + h * 0.48;
      const r = Math.min(w, h) * 0.3;
      const color =
        room.type === 'd3_vampiric_antimatter'
          ? '#F43F5E'
          : room.type === 'd3_kythera_forge' || room.type === 'ie_ouroboros_core'
            ? '#FB923C'
            : room.type === 'd3_dyson_kythera'
              ? '#FDE047'
              : room.type === 'd3_foam_reactor'
                ? '#2DD4BF'
                : '#818CF8';
      ctx.save();
      ctx.translate(cx, cy);
      for (let ring = 1; ring <= 4; ring += 1) {
        ctx.save();
        ctx.rotate(t * (0.45 + ring * 0.25) * (ring % 2 === 0 ? 1 : -1));
        ctx.strokeStyle = color;
        ctx.lineWidth = ring === 1 ? 5 : 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * (ring * 0.32), r * (ring * 0.14), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 14 + Math.sin(t * 5) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (room.bioPrinter) {
        this.drawBioPrinterOverlay(ctx, x, y, w, h, room, t, 0.84);
      }
      return;
    }

    if (room.type === 'd3_chrono_reef' || room.type === 'd3_ring_citadel' || room.type === 'd3_runic_loom') {
      if (powered) {
        const sparkColor =
          room.type === 'd3_runic_loom'
            ? 'rgba(74, 222, 128, 0.72)'
            : room.type === 'd3_ring_citadel'
              ? 'rgba(56, 189, 248, 0.68)'
              : 'rgba(167, 139, 250, 0.72)';
        for (let i = 0; i < 12; i += 1) {
          const sx = x + w * (0.1 + ((i * 0.08 + Math.sin(t * 0.7 + i) * 0.03) % 0.8));
          const sy = y + h * (0.25 + ((i * 0.17 + Math.cos(t * 1.1 + i) * 0.08) % 0.55));
          ctx.fillStyle = sparkColor;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.4 + Math.sin(t * 4 + i) * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (room.bioPrinter) {
        this.drawBioPrinterOverlay(ctx, x, y, w, h, room, t, 0.84);
      }
      return;
    }

    if (room.type === 'alpine_lodge') {
      if (powered) {
        // Warm hearth & mountain beacon pulse
        const glow = ctx.createRadialGradient(x + w * 0.34, y + h * 0.62, 4, x + w * 0.34, y + h * 0.62, 64);
        glow.addColorStop(0, `rgba(251, 191, 36, ${0.26 + 0.08 * Math.sin(t * 3)})`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(x, y, w, h);
      }
      return;
    }

    if (room.type === 'armory' || room.type === 'ie_armory_vault') {
      this.drawArmoryMechanisms(ctx, x, y, w, h, t, powered, seed);
      return;
    }

    if (room.type === 'ie_photonic_sim') {
      // Laser beams & rotating simulated universe holographic galaxy + offset Bio-Printer!
      const gx = x + w * 0.44;
      const gy = y + h * 0.44;
      if (powered) {
        const sources = [
          [x + w * 0.16, y + h * 0.28],
          [x + w * 0.16, y + h * 0.68],
          [x + w * 0.68, y + h * 0.26],
          [x + w * 0.66, y + h * 0.72],
        ];
        for (let i = 0; i < sources.length; i += 1) {
          const [sx, sy] = sources[i];
          const beamAlpha = 0.35 + 0.35 * Math.sin(t * 6 + i * 1.4);
          ctx.strokeStyle = i % 2 === 0 ? `rgba(34, 211, 238, ${beamAlpha})` : `rgba(192, 132, 252, ${beamAlpha})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(gx, gy);
          ctx.stroke();
        }
        // Rotating simulated spiral universe orb
        const uniGlow = ctx.createRadialGradient(gx, gy, 6, gx, gy, 92);
        uniGlow.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
        uniGlow.addColorStop(0.4, 'rgba(56, 189, 248, 0.38)');
        uniGlow.addColorStop(0.75, 'rgba(168, 85, 247, 0.22)');
        uniGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = uniGlow;
        ctx.beginPath();
        ctx.arc(gx, gy, 92, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(gx, gy);
        for (let r = 0; r < 3; r += 1) {
          ctx.save();
          ctx.rotate(t * (0.65 + r * 0.35) * (r % 2 === 0 ? 1 : -1) + r * 0.7);
          ctx.strokeStyle = r === 0 ? 'rgba(165, 243, 252, 0.85)' : 'rgba(216, 180, 254, 0.65)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([10, 6]);
          ctx.beginPath();
          ctx.ellipse(0, 0, 56 - r * 12, 20 - r * 3, r * 0.4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }
      if (room.bioPrinter) {
        this.drawBioPrinterOverlay(ctx, x, y, w, h, room, t, 0.82);
      }
      return;
    }

    if (room.type === 'ie_med_bay') {
      // Telomere regen pods, rising healing nanite bubbles, scanning autodoc arm, & EKG bar
      if (powered) {
        for (let i = 0; i < 12; i += 1) {
          const bx = x + w * (0.14 + (i % 5) * 0.17) + Math.sin(t * 2 + i) * 6;
          const by = y + h - 32 - ((t * 32 + i * 28) % Math.max(80, h - 70));
          ctx.fillStyle = i % 2 === 0 ? 'rgba(52, 211, 153, 0.7)' : 'rgba(103, 232, 249, 0.65)';
          ctx.beginPath();
          ctx.arc(bx, by, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        const scanY = y + 48 + (Math.sin(t * 1.8 + seed) * 0.5 + 0.5) * (h - 108);
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.25, scanY);
        ctx.lineTo(x + w * 0.75, scanY);
        ctx.stroke();
        // Floating orbiting autodoc drone
        const dx = x + w * 0.5 + Math.cos(t * 1.5) * (w * 0.26);
        const dy = y + h * 0.36 + Math.sin(t * 2.4) * 18;
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.arc(dx, dy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(dx, dy, 11, 0, Math.PI * 2);
        ctx.stroke();
      }
      return;
    }

    if (room.type === 'ie_atlantean_embassy') {
      // Glowing orichalcum water-gate shimmer + lagoon floor ripples
      const gx = x + w * 0.5;
      const gy = y + h * 0.48;
      if (powered) {
        const portal = ctx.createRadialGradient(gx, gy, 10, gx, gy, 128);
        portal.addColorStop(0, `rgba(45, 212, 191, ${0.32 + 0.14 * Math.sin(t * 2.6)})`);
        portal.addColorStop(0.55, 'rgba(14, 165, 233, 0.2)');
        portal.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = portal;
        ctx.fillRect(x, y, w, h);
        for (let r = 0; r < 4; r += 1) {
          const rx = x + 60 + ((r * 190 + t * 28) % Math.max(120, w - 120));
          ctx.strokeStyle = 'rgba(153, 246, 228, 0.42)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(rx, y + h - 18, 26 + (r % 2) * 10, 4, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      return;
    }

    if (
      room.bioPrinter &&
      (room.type === 'research' ||
        room.type === 'vault' ||
        room.type === 'ie_armani_lab' ||
        room.type === 'ie_venom_foundry' ||
        room.type === 'ie_cryo_vault')
    ) {
      if (room.bioPrinter.phase !== 'idle') {
        this.drawBioPrinterOverlay(ctx, x, y, w, h, room, t);
      } else {
        // Rising stasis bubbles + scanning horizontal laser sweep across the center vitrine
        for (let i = 0; i < 8; i += 1) {
          const bx = x + w * (0.16 + i * 0.1) + Math.sin(t * 2.2 + i + seed) * 6;
          const by = y + h - 22 - ((t * 28 + i * 29) % Math.max(60, h - 50));
          ctx.fillStyle = room.type === 'ie_venom_foundry' ? 'rgba(244, 114, 182, 0.55)' : 'rgba(153, 246, 228, 0.62)';
          ctx.beginPath();
          ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        if (powered) {
          const scanY = y + 36 + ((Math.sin(t * 1.4 + seed) * 0.5 + 0.5) * (h - 74));
          ctx.strokeStyle = room.type === 'ie_armani_lab' ? 'rgba(253, 224, 71, 0.45)' : 'rgba(94, 234, 212, 0.45)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x + w * 0.36, scanY);
          ctx.lineTo(x + w * 0.64, scanY);
          ctx.stroke();
        }
      }
      return;
    }

    if (room.type === 'mess' || room.type === 'ie_canteen') {
      const buffetX = x + 22;
      const buffetW = Math.min(200, Math.max(104, w * 0.34));
      const isCanteen = room.type === 'ie_canteen';
      ctx.fillStyle = isCanteen ? 'rgba(30, 41, 59, 0.92)' : 'rgba(66, 44, 28, 0.92)';
      ctx.fillRect(buffetX, y + h - 38, buffetW, 38);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(buffetX - 3, y + h - 41, buffetW + 6, 4);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.58)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(buffetX + 4, y + h - 62, buffetW - 8, 20);
      for (let tx = buffetX + 12; tx < buffetX + buffetW - 22; tx += 32) {
        ctx.fillStyle = isCanteen ? '#F59E0B' : '#EAB656';
        ctx.fillRect(tx, y + h - 45, 22, 4);
        const sy = y + h - 52 - ((t * 15 + tx) % 16);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
        ctx.beginPath();
        ctx.arc(tx + 11, sy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (room.type === 'breakroom') {
      // Curling espresso steam wisps & flickering vending indicator lights
      for (let i = 0; i < 4; i += 1) {
        const sx = x + w * 0.43 + Math.sin(t * 2.8 + i) * 5;
        const sy = y + h - 68 - ((t * 18 + i * 11) % 30);
        ctx.fillStyle = 'rgba(241, 245, 249, 0.32)';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
      if (powered) {
        const blink = Math.floor(t * 3 + seed) % 3;
        for (let i = 0; i < 3; i += 1) {
          ctx.fillStyle = i === blink ? '#2DD4BF' : '#34D399';
          ctx.fillRect(x + 28 + i * 16, y + h - 94, 6, 3);
        }
      }
      return;
    }

    if (room.type === 'hydrofarm' || room.type === 'ie_hydro_dome') {
      // Spinning ceiling mist rotors + drifting irrigation spray & sap bubbles
      const rotorCount = room.type === 'ie_hydro_dome' ? 5 : 3;
      if (powered) {
        for (let i = 0; i < rotorCount; i += 1) {
          const mx = x + w * (0.16 + i * (0.68 / Math.max(1, rotorCount - 1)));
          const my = y + 34;
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(t * 5 + i);
          ctx.strokeStyle = 'rgba(234, 182, 86, 0.72)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-8, 0);
          ctx.lineTo(8, 0);
          ctx.stroke();
          ctx.restore();

          // Falling mist droplets across chamber height
          for (let d = 0; d < 4; d += 1) {
            const dy = my + 14 + ((t * 44 + d * 24 + i * 17) % Math.max(54, h - 80));
            ctx.fillStyle = room.type === 'ie_hydro_dome' ? 'rgba(110, 231, 183, 0.45)' : 'rgba(186, 230, 253, 0.42)';
            ctx.beginPath();
            ctx.arc(mx + (d - 1.5) * 8 + Math.sin(t * 2 + d) * 4, dy, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      return;
    }

    if (room.type === 'quarters' || room.type === 'ie_bunks' || room.type === 'ie_penthouse') {
      // Spinning brass wall exhaust fan + soft warm lamp shimmer
      const fx = x + w - 34;
      const fy = y + 36;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(powered ? t * 4.5 : 0);
      ctx.strokeStyle = 'rgba(234, 182, 86, 0.7)';
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.moveTo(0, -7);
      ctx.lineTo(0, 7);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (room.type === 'utilities' || room.type === 'ie_geothermal') {
      // Spinning flywheel turbine & oscillating pressure dial needles
      const cx = x + w * 0.5;
      const cy = y + h * 0.5;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(powered ? t * 2.8 : 0);
      ctx.strokeStyle = room.type === 'ie_geothermal' ? 'rgba(251, 146, 60, 0.75)' : 'rgba(103, 232, 249, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.moveTo(-22, 0);
      ctx.lineTo(22, 0);
      ctx.moveTo(0, -22);
      ctx.lineTo(0, 22);
      ctx.stroke();
      ctx.restore();
      // Gauge needle
      const gx = x + w * 0.24;
      const gy = y + h * 0.44;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.beginPath();
      ctx.arc(gx, gy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 1.6;
      const ang = -0.7 + Math.sin(t * 3.4 + seed) * 0.9;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(ang) * 8, gy + Math.sin(ang) * 8);
      ctx.stroke();
      return;
    }

    if (room.type === 'memory' || room.type === 'ie_neuro_salon') {
      // Rotating optical scanner ring & scrolling waveform bars on debriefing screens
      const cx = x + w * 0.5;
      const cy = y + 36;
      if (powered) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 1.8);
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.ellipse(0, 0, 28, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        for (let b = 0; b < 5; b += 1) {
          const bh = 6 + Math.abs(Math.sin(t * 5 + b * 1.3)) * 14;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
          ctx.fillRect(x + w * 0.74 + b * 7, y + h - 52 - bh, 4, bh);
        }
      }
      return;
    }

    if (room.type === 'ie_orchid_house') {
      for (let i = 0; i < 14; i += 1) {
        const sx = x + 60 + ((i * 93 + Math.sin(t * 1.4 + i) * 28) % Math.max(80, w - 120));
        const sy = y + h - 22 - ((t * 18 + i * 33) % (h - 46));
        ctx.fillStyle = i % 2 === 0 ? 'rgba(236, 72, 153, 0.62)' : 'rgba(52, 211, 153, 0.52)';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (room.type === 'ie_worm_nursery') {
      for (let i = 0; i < 6; i += 1) {
        const lx = x + w * (0.14 + i * 0.15) + Math.sin(t * 2.4 + i) * 14;
        const ly = y + h * 0.56 + Math.cos(t * 1.9 + i * 2) * 8;
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.76)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(lx - 14, ly);
        ctx.quadraticCurveTo(lx, ly - 8, lx + 14, ly);
        ctx.stroke();
      }
      // Rising steam puffs on left boiler pipes
      for (let s = 0; s < 3; s += 1) {
        const sy = y + h * 0.36 - ((t * 18 + s * 12) % 28);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.28)';
        ctx.beginPath();
        ctx.arc(x + w * 0.14 + Math.sin(t * 2 + s) * 4, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (room.type === 'command' || room.type === 'embassy' || room.type === 'ie_throne_ops') {
      const isT2 = room.type === 'ie_throne_ops';
      const gx = x + w * 0.5;
      const gy = y + h * 0.48;
      const pulse = 0.16 + 0.1 * Math.sin(t * 3 + seed);
      const halo = ctx.createRadialGradient(gx, gy, 8, gx, gy, 95);
      halo.addColorStop(0, isT2 ? `rgba(253, 224, 71, ${pulse})` : `rgba(56, 189, 248, ${pulse})`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x, y, w, h);

      if (powered) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(t * 0.65);
        ctx.strokeStyle = isT2 ? 'rgba(253, 224, 71, 0.55)' : 'rgba(103, 232, 249, 0.62)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 44, 15, 0.18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    if (room.type === 'training' || room.type === 'ie_training_arena') {
      // Shimmering laser hurdle bars & moving holographic targets + periodic firing pulse
      const pulse = 0.45 + 0.4 * Math.sin(t * 6);
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.36, y + h - 32);
      ctx.lineTo(x + w * 0.64, y + h - 48);
      ctx.stroke();

      // Sliding holo aim reticle over the target booth
      const targetX = x + 48 + ((Math.sin(t * 1.9 + seed) * 0.5 + 0.5) * Math.min(220, w * 0.25));
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(targetX, y + h * 0.48, 10, 0, Math.PI * 2);
      ctx.stroke();

      const cycle = (t * 2.1 + seed) % 1;
      if (cycle < 0.22 && powered) {
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.9)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.22, y + h - 56);
        ctx.lineTo(targetX, y + h * 0.48);
        ctx.stroke();
      }
      return;
    }

    if (
      room.type === 'power' ||
      room.type === 'zeropoint' ||
      room.type === 'aether' ||
      room.type === 'ie_free_energy' ||
      room.type === 'ie_dark_energy' ||
      room.type === 'ie_chaos_reactor'
    ) {
      const pulse = 0.18 + 0.14 * Math.sin(t * 4.2 + seed);
      const cx = x + w * 0.5;
      const cy = y + h * 0.48;
      const isChaos = room.type === 'ie_chaos_reactor';
      const isDark = room.type === 'ie_dark_energy';
      const isFree = room.type === 'aether' || room.type === 'ie_free_energy';
      const color = isChaos
        ? `rgba(244, 63, 94, ${pulse + 0.14})`
        : isDark
          ? `rgba(129, 140, 248, ${pulse + 0.12})`
          : isFree
            ? `rgba(192, 132, 252, ${pulse + 0.14})`
            : `rgba(56, 189, 248, ${pulse})`;
      const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 135);
      halo.addColorStop(0, color);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x, y, w, h);

      // Rotating translucent energy rings over core
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 2; i += 1) {
        ctx.save();
        ctx.rotate(t * (1.2 + i * 0.6) * (i === 0 ? 1 : -1));
        ctx.strokeStyle = isChaos
          ? 'rgba(251, 113, 133, 0.55)'
          : isDark
            ? 'rgba(165, 180, 252, 0.55)'
            : isFree
              ? 'rgba(253, 224, 71, 0.55)'
              : 'rgba(125, 211, 252, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.ellipse(0, 0, 56 - i * 16, 22 - i * 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (room.type === 'reptilian' || room.type === 'ie_banquet' || room.type === 'ie_high_conclave') {
      const warm = 0.14 + 0.08 * Math.sin(t * 2.4 + seed);
      const halo = ctx.createRadialGradient(x + w * 0.5, y + 40, 12, x + w * 0.5, y + 40, w * 0.48);
      halo.addColorStop(0, `rgba(253, 224, 71, ${warm})`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x, y, w, h);
    }
  }

  private drawArmoryMechanisms(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    t: number,
    powered: boolean,
    seed: number
  ): void {
    // Oscillating brass gantry crane clamps & saucer hover plasma pulse
    const sway = powered ? Math.sin(t * 1.9 + seed) * 5 : 0;
    const cx = x + w * 0.56;
    const cy = y + h * 0.46 + sway * 0.35;
    if (powered) {
      const hover = ctx.createRadialGradient(cx, cy + 26, 4, cx, cy + 26, 52);
      hover.addColorStop(0, 'rgba(34, 211, 238, 0.45)');
      hover.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hover;
      ctx.fillRect(cx - 56, cy - 10, 112, 86);

      // Rotating cyan holographic orb on right workbench
      const ox = x + w * 0.81;
      const oy = y + h - 46;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(t * 2.2);
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Blinking weapon rack case lights
      const idx = Math.floor(t * 3 + seed) % 3;
      ctx.fillStyle = 'rgba(94, 234, 212, 0.8)';
      ctx.fillRect(x + 28 + idx * 36, y + 34, 8, 3);
    }
  }

  private drawInterceptorOverlay(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    sim: GameSimulation,
    room: PlacedRoom,
    t: number
  ): void {
    const flightStates = sim.getTrainStates(room.id);
    const fleetCount = Math.max(1, flightStates.length);
    let anyVisible = false;

    for (let i = 0; i < fleetCount; i += 1) {
      const fs = flightStates[i];
      if (!fs || fs.phase === 'away') continue;
      anyVisible = true;
      const useSolarSail =
        room.type === 'd3_solar_sail_port' ||
        (room.type === 'd3_kardashev_dock' && i % 3 === 2);
      const useAqueous =
        !useSolarSail &&
        (room.type === 'd3_spaceport' || room.type === 'd3_kardashev_dock') &&
        (i % 2 === 1 || Math.floor(t / 12) % 2 === 1);
      const shipImg = this.getRoomImage(
        useSolarSail ? SEED_ART.solarSailShip : useAqueous ? TIER3_ART.shipAqueous : TIER3_ART.shipOphanim
      );
      const scaleMult = fleetCount > 1 ? 0.72 : 1.0;
      const craftW = Math.min(320, w * 0.44 * scaleMult);
      const craftH = craftW * 0.56;
      const slotShiftX = fleetCount > 1 ? ((i % 2 === 0 ? -0.18 : 0.18) * w) : 0;
      const laneRow = Math.floor(i / 2);
      const slotY = fleetCount > 2 ? y + h * (0.34 + laneRow * 0.3) : y + h * 0.46;
      const hoverY = fs.phase === 'stopped' ? Math.sin(t * 3 + i * 1.4) * 3.5 : 0;
      const cx = x + w * 0.5 + slotShiftX + fs.xOffset * w * 0.44;
      const cy = slotY + hoverY;

      if (shipImg) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.96;
        if ((fs.direction ?? 1) < 0) {
          ctx.translate(cx, cy);
          ctx.scale(-1, 1);
          ctx.drawImage(shipImg, -craftW * 0.5, -craftH * 0.5, craftW, craftH);
        } else {
          ctx.drawImage(shipImg, cx - craftW * 0.5, cy - craftH * 0.5, craftW, craftH);
        }
        ctx.restore();
      } else {
        const glow = ctx.createRadialGradient(cx, cy + 16, 4, cx, cy + 16, 64);
        glow.addColorStop(0, 'rgba(96, 165, 250, 0.65)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(cx - 64, cy - 30, 128, 96);
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.ellipse(cx, cy, craftW * 0.4, craftH * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (fleetCount > 1) {
      ctx.fillStyle = 'rgba(11, 13, 17, 0.8)';
      ctx.fillRect(x + 12, y + h - 30, 124, 20);
      ctx.fillStyle = '#60A5FA';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${fleetCount} CRAFT FLEET`, x + 18, y + h - 16);
    }

    if (!anyVisible && Math.sin(t * 2.2) > 0.2) {
      ctx.fillStyle = 'rgba(11, 13, 17, 0.76)';
      ctx.fillRect(x + w * 0.5 - 110, y + 14, 220, 24);
      ctx.fillStyle = '#60A5FA';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(room.type.startsWith('d3_') ? 'STARSHIP INBOUND' : 'INTERCEPTOR INBOUND', x + w * 0.5, y + 30);
    }
  }

  /**
   * Renders actors actively inside a room in context-aware animated poses + ambient station crew
   * walking back & forth between workstations without obscuring the HD room backgrounds!
   */
  private drawInRoomActors(
    ctx: CanvasRenderingContext2D,
    room: PlacedRoom,
    sim: GameSimulation,
    x: number,
    y: number,
    w: number,
    h: number,
    t: number,
    cfg: TierLayoutConfig
  ): void {
    if (room.type === 'hallway' || room.type === 'ie_corridor') return;

    const inside = sim.agents.filter((a) => a.state === 'in_room' && a.targetRoomId === room.id);
    const floorY = y + h;
    const actors: Agent[] = [...inside];
    const roomDef = ROOM_CATALOG[room.type];
    const hFloors = room.height ?? roomDef.height ?? 1;

    // Add deterministic ambient working crew in powered rooms so every active chamber has lively back-and-forth movement!
    if (room.powered && actors.length < (hFloors >= 2 ? 3 : 2)) {
      const crewCount = hFloors >= 2 ? 3 : w >= 600 ? 2 : 1;
      const pref = roomDef.preferredSpecies;
      for (let k = actors.length; k < crewCount; k += 1) {
        const sp: SpeciesType = pref.length > 0 ? pref[k % pref.length] : sim.tier === 2 ? 'reptilian' : 'operative';
        actors.push({
          id: `ambient_${room.id}_${k}`,
          species: sp,
          bioVariant: 'standard',
          name: 'Crew',
          roleTitle: 'Staff',
          currentNeed: 'Duty',
          aiScore: 1,
          aiGoalReason: 'Station Duty',
          floor: room.floor,
          xCol: room.col + room.width * 0.5,
          targetCol: room.col + room.width * 0.5,
          targetRoomId: room.id,
          targetFloor: room.floor,
          exitFloor: 0,
          exitCol: 6,
          state: 'in_room',
          waitTime: 0,
          roomTimer: 5,
          emergeTimer: 0,
          elevatorId: null,
          carId: null,
          happiness: 90,
          walkPhase: (room.specimenSeed + k * 2.1) % 6,
          facing: k % 2 === 0 ? 1 : -1,
          visitsRemaining: 1,
          accentColor: '#CBD5E1',
        });
      }
    }

    if (actors.length === 0) return;

    // Upper mezzanine worker patrolling 2-story chambers along upper catwalk
    if (hFloors >= 2 && room.powered) {
      const mezzY = y + Math.round(cfg.floorH * 0.92);
      const mezzActor = actors[actors.length - 1];
      const wave = 0.5 + 0.5 * Math.sin(t * 0.44 + room.specimenSeed + 1.3);
      const dWave = Math.cos(t * 0.44 + room.specimenSeed + 1.3);
      const mx = x + 64 + wave * Math.max(80, w - 128);
      this.drawAgent(ctx, mezzActor, t, cfg, {
        kind: 'walk',
        x: mx,
        y: mezzY,
        facing: dWave >= 0 ? 1 : -1,
        phase: t * 5.8,
      });
    }

    // 1. Neuralyzer Chambers (Subject in chair + Handler flashing optical device)
    if (room.type === 'memory' || room.type === 'ie_neuro_salon') {
      const chairX = x + w * 0.52;
      const flashPhase = (t * 0.55 + room.specimenSeed * 0.13) % 3.2;
      const flashing = flashPhase < 0.35;

      actors.forEach((a, idx) => {
        if (idx === 0) {
          this.drawAgent(ctx, a, t, cfg, { kind: 'sit', x: chairX, y: floorY - 12, facing: -1 });
        } else if (idx === 1) {
          this.drawAgent(ctx, a, t, cfg, {
            kind: 'flash_handler',
            x: chairX - 64,
            y: floorY,
            facing: 1,
            flashing,
          });
        } else {
          const wave = 0.5 + 0.5 * Math.sin(t * 0.7 + idx * 1.7 + room.specimenSeed);
          const dWave = Math.cos(t * 0.7 + idx * 1.7 + room.specimenSeed);
          const px = x + 44 + wave * Math.max(40, w - 88);
          this.drawAgent(ctx, a, t, cfg, { kind: 'walk', x: px, y: floorY, facing: dWave >= 0 ? 1 : -1, phase: t * 5 + idx });
        }
      });

      if (flashing) {
        const alpha = Math.pow(1 - flashPhase / 0.35, 2) * 0.72;
        const burst = ctx.createRadialGradient(chairX - 34, floorY - 46, 3, chairX - 34, floorY - 46, 140);
        burst.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        burst.addColorStop(0.4, `rgba(186, 230, 253, ${alpha * 0.55})`);
        burst.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = burst;
        ctx.fillRect(x, y, w, h);
      }
      return;
    }

    // 2. Bunks, Suites & Regenerative Med-Bay (Fill sleepers/patients + pacing attendant/doctor)
    if (room.type === 'quarters' || room.type === 'ie_bunks' || room.type === 'ie_penthouse' || room.type === 'ie_med_bay') {
      const cols = room.type === 'quarters' ? 2 : 3;
      const tiers = room.type === 'ie_bunks' ? 3 : 2;
      const spacing = (w - 48) / cols;
      actors.forEach((a, idx) => {
        const slot = idx % (cols * tiers);
        const colIdx = Math.floor(slot / tiers);
        const tierIdx = slot % tiers;
        const bx = x + 24 + colIdx * spacing + spacing * 0.5;
        const tierStep = room.type === 'ie_bunks' ? 46 : 54;
        const by = floorY - 18 - tierIdx * tierStep;
        if (idx === 0 && room.type === 'ie_med_bay') {
          this.drawAgent(ctx, a, t, cfg, {
            kind: 'sleep',
            x: x + w * 0.35,
            y: floorY - 38,
            facing: 1,
            blanketColor: '#0F766E',
          });
        } else if (room.type !== 'ie_med_bay' && (idx < cols * tiers - 1 || actors.length === 1)) {
          this.drawAgent(ctx, a, t, cfg, {
            kind: 'sleep',
            x: bx,
            y: by,
            facing: 1,
            blanketColor: room.type === 'ie_penthouse' ? '#701A75' : room.type === 'ie_bunks' ? '#334155' : '#475569',
          });
        } else {
          const wave = 0.5 + 0.5 * Math.sin(t * 0.55 + idx + room.specimenSeed);
          const dWave = Math.cos(t * 0.55 + idx + room.specimenSeed);
          const wx = x + 36 + wave * Math.max(50, w - 72);
          this.drawAgent(ctx, a, t, cfg, { kind: 'walk', x: wx, y: floorY, facing: dWave >= 0 ? 1 : -1, phase: t * 5 + idx });
        }
      });
      return;
    }

    // 3. Meeting Tables & Diplomacy (Delegates seated + 1 handler walking back & forth around consoles)
    if (
      room.type === 'command' ||
      room.type === 'embassy' ||
      room.type === 'reptilian' ||
      room.type === 'ie_throne_ops' ||
      room.type === 'ie_high_conclave' ||
      room.type === 'ie_atlantean_embassy'
    ) {
      const centerX = x + w * 0.5;
      const tableSpread = Math.min(220, w * 0.25);
      actors.forEach((a, idx) => {
        if (idx === actors.length - 1 && actors.length >= 2) {
          const wave = 0.5 + 0.5 * Math.sin(t * 0.48 + room.specimenSeed);
          const dWave = Math.cos(t * 0.48 + room.specimenSeed);
          const wx = x + 48 + wave * Math.max(60, w - 96);
          this.drawAgent(ctx, a, t, cfg, { kind: 'walk', x: wx, y: floorY, facing: dWave >= 0 ? 1 : -1, phase: t * 5.2 + idx });
        } else {
          const side = idx % 2 === 0 ? -1 : 1;
          const ring = Math.floor(idx / 2);
          const sx = centerX + side * (tableSpread - ring * 26 + Math.sin(t + idx) * 2);
          this.drawAgent(ctx, a, t, cfg, { kind: 'sit', x: sx, y: floorY - 8, facing: side === -1 ? 1 : -1 });
        }
      });
      return;
    }

    // 4. Cafeteria Buffet Line + Dining Tables
    if (room.type === 'mess' || room.type === 'breakroom' || room.type === 'ie_canteen' || room.type === 'ie_banquet') {
      actors.forEach((a, idx) => {
        if (idx % 2 === 0) {
          const lineW = Math.max(90, w * 0.34);
          const progress = ((t * 0.14 + idx * 0.31) % 1);
          const qx = x + 32 + progress * lineW;
          this.drawAgent(ctx, a, t, cfg, { kind: 'queue', x: qx, y: floorY, facing: 1 });
        } else {
          const tableStart = x + w * 0.48;
          const tableSpan = Math.max(80, w * 0.44);
          const seatX = tableStart + ((idx * 68) % tableSpan);
          this.drawAgent(ctx, a, t, cfg, { kind: 'sit', x: seatX, y: floorY - 8, facing: idx % 2 === 0 ? 1 : -1 });
        }
      });
      return;
    }

    // 5. All other rooms (Armory, Hangar, Training, Photonic Sim, Hydro Dome, Orchids, Worm Nursery, Power, Transit): smooth back & forth work pacing!
    actors.forEach((a, idx) => {
      const margin = 48;
      const span = Math.max(40, w - margin * 2);
      const wave = 0.5 + 0.5 * Math.sin(t * (0.52 + (idx % 3) * 0.16) + idx * 2.1 + room.specimenSeed);
      const dWave = Math.cos(t * (0.52 + (idx % 3) * 0.16) + idx * 2.1 + room.specimenSeed);
      const px = x + margin + wave * span;
      this.drawAgent(ctx, a, t, cfg, {
        kind: 'walk',
        x: px,
        y: floorY,
        facing: dWave >= 0 ? 1 : -1,
        phase: t * 6.5 + idx * 1.7,
      });
    });
  }

  private drawBioPrinterOverlay(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    room: PlacedRoom,
    t: number,
    cxRatio = 0.5
  ): void {
    const bp = room.bioPrinter;
    if (!bp) return;

    const tankW = 104;
    const tankH = Math.min(256, h - 38);
    const tx = x + w * cxRatio - tankW * 0.5;
    const ty = y + h - tankH - 18;
    const cx = tx + tankW * 0.5;
    const cy = ty + tankH * 0.52;

    // Species-tinted bioluminescent fluid hues!
    const fluidHue =
      bp.targetSpecies === 'titan_homunculus'
        ? { top: 'rgba(250, 204, 21, 0.72)', bot: 'rgba(192, 38, 211, 0.76)', edge: '#FDE047' }
        : bp.targetSpecies === 'vampiric_antimatter'
          ? { top: 'rgba(251, 113, 133, 0.66)', bot: 'rgba(136, 19, 55, 0.78)', edge: '#FDA4AF' }
          : bp.targetSpecies === 'star_weird' || bp.targetSpecies === 'geometric_archon'
            ? { top: 'rgba(192, 132, 252, 0.66)', bot: 'rgba(67, 56, 202, 0.78)', edge: '#DDD6FE' }
            : { top: 'rgba(94, 234, 212, 0.64)', bot: 'rgba(13, 148, 136, 0.76)', edge: '#99F6E4' };

    ctx.fillStyle = 'rgba(5, 16, 22, 0.8)';
    ctx.beginPath();
    ctx.roundRect(tx, ty, tankW, tankH, 10);
    ctx.fill();

    // Side conduit pipes & dual analog pressure gauges with swinging needles
    ctx.fillStyle = '#334155';
    ctx.fillRect(tx - 10, ty + 28, 10, 12);
    ctx.fillRect(tx + tankW, ty + 28, 10, 12);
    ctx.fillRect(tx - 10, ty + tankH - 42, 10, 12);
    ctx.fillRect(tx + tankW, ty + tankH - 42, 10, 12);
    for (const gx of [tx - 14, tx + tankW + 14]) {
      const gy = ty + 62;
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#EAB656';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(gx, gy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const ang = -1.2 + Math.sin(t * 2.7 + gx) * 0.9;
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(ang) * 7, gy + Math.sin(ang) * 7);
      ctx.stroke();
    }

    const fluidRatio =
      bp.phase === 'idle'
        ? 0.86
        : bp.phase === 'incubating'
          ? 0.25 + bp.progress * 0.72
          : bp.phase === 'draining'
            ? 0.97 * (1 - bp.progress)
            : 0;

    if (fluidRatio > 0.01) {
      const fh = (tankH - 8) * fluidRatio;
      const fy = ty + tankH - 4 - fh;
      const lg = ctx.createLinearGradient(tx, fy, tx, ty + tankH);
      lg.addColorStop(0, bp.phase === 'draining' ? 'rgba(224, 242, 254, 0.78)' : fluidHue.top);
      lg.addColorStop(1, fluidHue.bot);
      ctx.fillStyle = lg;
      ctx.fillRect(tx + 4, fy, tankW - 8, fh);

      // Rising oxygen/plasma bubbles inside the glass cylinder
      for (let b = 0; b < 9; b += 1) {
        const bx = tx + 14 + ((b * 11 + Math.sin(t * 2.4 + b) * 6) % (tankW - 28));
        const by = ty + tankH - 12 - ((t * (26 + (b % 3) * 14) + b * 27) % Math.max(18, fh - 10));
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bx, by, 2 + (b % 3) * 1.4, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(240, 253, 250, 0.92)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(tx + 4, fy);
      ctx.quadraticCurveTo(cx, fy + Math.sin(t * 7) * 3.5, tx + tankW - 4, fy);
      ctx.stroke();
    }

    // Laser calibration bar sweeping vertically during incubation
    if (bp.phase === 'incubating') {
      const ly = ty + 18 + (0.5 + 0.5 * Math.sin(t * 3.4)) * (tankH - 36);
      ctx.strokeStyle = fluidHue.edge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx + 5, ly);
      ctx.lineTo(tx + tankW - 5, ly);
      ctx.stroke();
    }

    if (bp.phase !== 'releasing') {
      const bob = Math.sin(t * 2.8) * 5;
      ctx.save();
      ctx.translate(cx, cy + bob);
      const scale = bp.phase === 'incubating' ? 0.6 + bp.progress * 0.45 : 1.05;
      ctx.scale(scale, scale);
      ctx.fillStyle = bp.phase === 'idle' ? 'rgba(204, 251, 241, 0.62)' : 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = fluidHue.edge;
      ctx.lineWidth = 2;
      if (bp.targetVariant === 'hyper_glyph' || bp.targetVariant === 'baby_baphomet' || bp.targetSpecies === 'titan_homunculus') {
        this.drawTitanHomunculus(ctx, t, bp.targetVariant === 'baby_baphomet' ? 'baby_baphomet' : 'hyper_glyph', 1);
      } else if (bp.targetVariant === 'jelly') {
        ctx.beginPath();
        ctx.arc(0, -10, 18, Math.PI, 0);
        ctx.fill();
        for (let k = -10; k <= 10; k += 6) {
          ctx.beginPath();
          ctx.moveTo(k, -10);
          ctx.quadraticCurveTo(k + Math.sin(t * 4 + k) * 5, 10, k, 28);
          ctx.stroke();
        }
      } else if (bp.targetVariant === 'starburst') {
        for (let a = 0; a < 8; a += 1) {
          const ang = (a / 8) * Math.PI * 2 + t * 0.5;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * 24, Math.sin(ang) * 24);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      } else if (bp.targetVariant === 'serpent') {
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-10, 26);
        ctx.bezierCurveTo(22, 10, -22, -12, 8, -28);
        ctx.stroke();
      } else if (bp.targetVariant === 'nautilus') {
        ctx.beginPath();
        ctx.arc(0, 0, 19, 0, Math.PI * 1.6);
        ctx.lineTo(0, 0);
        ctx.fill();
        ctx.stroke();
      } else if (bp.targetVariant === 'monolith') {
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.lineTo(14, 0);
        ctx.lineTo(0, 28);
        ctx.lineTo(-14, 0);
        ctx.closePath();
        ctx.fill();
      } else if (bp.targetVariant === 'hydra') {
        for (let hIdx = -1; hIdx <= 1; hIdx += 1) {
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(0, 26);
          ctx.quadraticCurveTo(hIdx * 24, -4, hIdx * 16, -24 + Math.abs(hIdx) * 4);
          ctx.stroke();
        }
      } else if (bp.targetVariant === 'cyber_orb') {
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 8, t * 0.6, 0, Math.PI * 2);
        ctx.stroke();
      } else if (bp.targetVariant === 'spore_drifter') {
        ctx.beginPath();
        ctx.ellipse(0, -14, 22, 12, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(-5, -14, 10, 34);
      } else {
        ctx.beginPath();
        ctx.ellipse(0, -12, 11, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0, 12, 8, 16, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 66);
      halo.addColorStop(0, 'rgba(204, 251, 241, 0.9)');
      halo.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(tx, ty, tankW, tankH);
    }

    const openFrac = bp.phase === 'opening' ? bp.progress : bp.phase === 'releasing' ? 1 : 0;
    const doorW = (tankW * 0.5) * (1 - openFrac * 0.92);
    if (doorW > 1) {
      ctx.fillStyle = 'rgba(20, 48, 56, 0.28)';
      ctx.fillRect(tx, ty, doorW, tankH);
      ctx.fillRect(tx + tankW - doorW, ty, doorW, tankH);
    }

    // Curved glass specular highlight streaks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(tx + 9, ty + 8, 8, tankH - 16);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(tx + tankW - 14, ty + 14, 4, tankH - 28);

    // Titanium glass frame + bolted brass endcaps
    ctx.strokeStyle = bp.phase === 'idle' ? 'rgba(234, 182, 86, 0.55)' : fluidHue.edge;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tankW, tankH, 10);
    ctx.stroke();

    for (const ey of [ty - 8, ty + tankH - 6]) {
      const capGrad = ctx.createLinearGradient(tx - 6, ey, tx + tankW + 6, ey);
      capGrad.addColorStop(0, '#3B2F1E');
      capGrad.addColorStop(0.5, '#D4A24E');
      capGrad.addColorStop(1, '#2D2419');
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.roundRect(tx - 6, ey, tankW + 12, 13, 3);
      ctx.fill();
      // Bolts
      ctx.fillStyle = '#0F172A';
      for (let bx = tx + 6; bx <= tx + tankW - 6; bx += 22) {
        ctx.beginPath();
        ctx.arc(bx, ey + 6.5, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (bp.phase !== 'idle') {
      const txt =
        bp.phase === 'incubating'
          ? `${Math.round(bp.progress * 100)}%`
          : bp.phase === 'draining'
            ? 'DRAIN'
            : bp.phase === 'opening'
              ? 'OPEN'
              : 'EMERGE';
      ctx.fillStyle = 'rgba(9, 14, 18, 0.88)';
      ctx.fillRect(cx - 32, ty + tankH - 28, 64, 18);
      ctx.fillStyle = fluidHue.edge;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(txt, cx, ty + tankH - 15);
    }
  }

  private drawThemeParkRides(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    style: ReturnType<typeof getThemeParkStyle>,
    t: number,
    powered: boolean,
    seed: number
  ): void {
    ctx.save();
    const speed = powered ? 1 : 0.12;

    // 1. Twinkling ceiling marquee festoon bulbs across the atrium
    const bulbCount = 16;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 26);
    ctx.quadraticCurveTo(x + w * 0.5, y + 66, x + w - 20, y + 26);
    ctx.stroke();
    for (let i = 0; i < bulbCount; i += 1) {
      const f = i / (bulbCount - 1);
      const bx = x + 20 + f * (w - 40);
      const by = y + 26 + 4 * f * (1 - f) * 40;
      const lit = Math.sin(t * 7 * speed + i * 0.9) > -0.2;
      ctx.fillStyle = lit ? (i % 2 === 0 ? style.marqueeHex : style.carHex) : 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(bx, by, lit ? 4.2 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Animated Roller Coaster spline with hills, vertical loop-de-loop, supports, and 5-car train!
    const coasterPoint = (u: number): { px: number; py: number; ang: number } => {
      // Loop region between u = 0.42 and 0.62
      if (u >= 0.4 && u <= 0.62 && style.rideMode !== 'baroque_carousel') {
        const lu = (u - 0.4) / 0.22;
        const theta = Math.PI * 0.5 - lu * Math.PI * 2;
        const lcx = x + w * 0.5;
        const lcy = y + h * 0.48;
        const lr = Math.min(w * 0.1, h * 0.24);
        return {
          px: lcx + Math.cos(theta) * lr,
          py: lcy + Math.sin(theta) * lr,
          ang: theta + Math.PI * 0.5,
        };
      }
      const px = x + 28 + u * (w - 56);
      const hill =
        Math.sin(u * Math.PI * 3.1 + seed) * (h * 0.18) +
        Math.cos(u * Math.PI * 5.2) * (h * 0.06);
      const py = y + h * 0.62 + hill;
      const py2 =
        y +
        h * 0.62 +
        Math.sin((u + 0.01) * Math.PI * 3.1 + seed) * (h * 0.18) +
        Math.cos((u + 0.01) * Math.PI * 5.2) * (h * 0.06);
      return { px, py, ang: Math.atan2(py2 - py, (w - 56) * 0.01) };
    };

    // Vertical struts
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    for (let s = 0.04; s <= 0.96; s += 0.08) {
      const p = coasterPoint(s);
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.px, y + h - 8);
      ctx.stroke();
    }

    // Track rails
    ctx.strokeStyle = style.trackHex;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    const steps = 90;
    for (let i = 0; i <= steps; i += 1) {
      const p = coasterPoint(i / steps);
      if (i === 0) ctx.moveTo(p.px, p.py);
      else ctx.lineTo(p.px, p.py);
    }
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Multi-car illuminated roller coaster train with tiny riders!
    if (powered) {
      const headU = ((t * 0.22 + (seed % 10) * 0.11) % 1 + 1) % 1;
      for (let c = 0; c < 5; c += 1) {
        const cu = ((headU - c * 0.022) % 1 + 1) % 1;
        const p = coasterPoint(cu);
        ctx.save();
        ctx.translate(p.px, p.py - 5);
        ctx.rotate(p.ang);
        ctx.fillStyle = c === 0 ? style.carHex : style.accentHex;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-10, -7, 20, 11, 3);
        ctx.fill();
        ctx.stroke();
        // Tiny cheering rider silhouette
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(0, -10, 3.2, 0, Math.PI * 2);
        ctx.fill();
        if (c === 0) {
          // Headlight cone
          const beam = ctx.createLinearGradient(10, -2, 60, -2);
          beam.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
          beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(10, -4);
          ctx.lineTo(58, -18);
          ctx.lineTo(58, 12);
          ctx.lineTo(10, 2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 3. Rotating Ferris Wheel on the right side with upright swinging gondolas & riders!
    const fx = x + w * 0.78;
    const fy = y + h * 0.48;
    const fr = Math.min(w * 0.14, h * 0.34);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fx - fr * 0.58, y + h - 8);
    ctx.lineTo(fx, fy);
    ctx.lineTo(fx + fr * 0.58, y + h - 8);
    ctx.stroke();

    ctx.strokeStyle = style.wheelHex;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(fx, fy, fr * 0.68, 0, Math.PI * 2);
    ctx.stroke();

    const spokes = 10;
    for (let i = 0; i < spokes; i += 1) {
      const ang = (i / spokes) * Math.PI * 2 + t * 0.42 * speed;
      const gx = fx + Math.cos(ang) * fr;
      const gy = fy + Math.sin(ang) * fr;
      ctx.strokeStyle = 'rgba(255,255,255,0.38)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(gx, gy);
      ctx.stroke();

      // Upright swinging gondola!
      const sway = Math.sin(t * 2.5 + i) * 0.12;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(sway);
      ctx.fillStyle = i % 2 === 0 ? style.carHex : style.marqueeHex;
      ctx.beginPath();
      ctx.roundRect(-7, 2, 14, 11, 4);
      ctx.fill();
      // Tiny rider heads inside gondola
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-2.5, 4, 2.2, 0, Math.PI * 2);
      ctx.arc(2.5, 4, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(fx, fy, 7, 0, Math.PI * 2);
    ctx.fill();

    // 4. Secondary Ride on the left side varied by park theme!
    const lx = x + w * 0.21;
    const ly = y + h * 0.56;
    if (style.rideMode === 'eclipse_drop' || style.rideMode === 'mall_coaster' || style.rideMode === 'synthesis_sky') {
      // Drop Tower with flashing rail & bouncing rider carriage
      const topY = y + h * 0.14;
      const botY = y + h - 18;
      ctx.fillStyle = '#334155';
      ctx.fillRect(lx - 8, topY, 16, botY - topY);
      ctx.strokeStyle = style.accentHex;
      ctx.lineWidth = 2;
      ctx.strokeRect(lx - 8, topY, 16, botY - topY);
      const dropPhase = (t * 0.55 * speed) % 1;
      const frac = dropPhase < 0.65 ? dropPhase / 0.65 : 1 - Math.pow((dropPhase - 0.65) / 0.35, 2);
      const carY = botY - frac * (botY - topY - 26);
      ctx.fillStyle = style.carHex;
      ctx.beginPath();
      ctx.roundRect(lx - 22, carY, 44, 14, 4);
      ctx.fill();
      for (let r = -14; r <= 14; r += 7) {
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(lx + r, carY - 3, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Baroque / Abyssal / Canopy Spinning Carousel with bobbing rides!
      const cw = 96;
      ctx.fillStyle = style.wheelHex;
      ctx.beginPath();
      ctx.moveTo(lx - cw * 0.55, ly - 32);
      ctx.lineTo(lx, ly - 64);
      ctx.lineTo(lx + cw * 0.55, ly - 32);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(lx - cw * 0.5, ly + 28, cw, 12);
      for (let p = 0; p < 5; p += 1) {
        const ang = (p / 5) * Math.PI * 2 + t * 1.4 * speed;
        const px = lx + Math.cos(ang) * (cw * 0.38);
        const bob = Math.sin(ang * 2 + t * 3) * 10;
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, ly - 32);
        ctx.lineTo(px, ly + 28);
        ctx.stroke();
        ctx.fillStyle = p % 2 === 0 ? style.carHex : style.marqueeHex;
        ctx.beginPath();
        ctx.ellipse(px, ly + bob, 9, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floating soap-bubble rides inside the Solaris Abyssal Dome
    if (style.rideMode === 'abyssal_dome' && powered) {
      for (let b = 0; b < 8; b += 1) {
        const bx = x + 60 + ((b * 119 + Math.sin(t * 0.9 + b) * 34) % (w - 120));
        const by = y + h - 24 - ((t * 28 + b * 67) % (h - 60));
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(bx, by, 10 + (b % 3) * 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private drawHyperverseOverlay(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    room: PlacedRoom,
    t: number,
    powered: boolean
  ): void {
    if (!powered) return;
    const cx = x + w * 0.5;
    const cy = y + h * 0.48;
    const glyphs = ['Ω', 'Ψ', 'Φ', 'Λ', 'Δ', 'Θ', 'Σ', 'Π', 'Ξ', 'Γ', 'α', 'β', 'ζ'];
    ctx.save();
    // Foaming iridescent bubbles between orbiting mini-multiverses ("multiverse with ADHD")
    for (let i = 0; i < 6; i += 1) {
      const ang = t * (0.65 + (i % 3) * 0.25) * (i % 2 === 0 ? 1 : -1) + i * 1.05;
      const rad = Math.min(w, h) * (0.22 + (i % 3) * 0.08);
      const gx = cx + Math.cos(ang) * rad * 1.25;
      const gy = cy + Math.sin(ang) * rad * 0.72;
      const hue = (t * 140 + i * 60) % 360;
      // Foaming bridge arc to center
      ctx.strokeStyle = `hsla(${hue}, 90%, 72%, 0.52)`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(
        (cx + gx) * 0.5 + Math.sin(t * 7 + i) * 32,
        (cy + gy) * 0.5 + Math.cos(t * 6 + i) * 24,
        gx,
        gy
      );
      ctx.stroke();
      ctx.setLineDash([]);

      // Orbiting mini-universe foam sphere
      const og = ctx.createRadialGradient(gx, gy, 2, gx, gy, 22);
      og.addColorStop(0, '#FFFFFF');
      og.addColorStop(0.45, `hsla(${hue}, 95%, 65%, 0.85)`);
      og.addColorStop(1, `hsla(${(hue + 80) % 360}, 95%, 55%, 0)`);
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(gx, gy, 22, 0, Math.PI * 2);
      ctx.fill();

      // Constantly snapping ADHD universal vector arrow!
      const vAng = Math.floor(t * 3.8 + i * 2.1) * 1.17 + room.specimenSeed;
      ctx.strokeStyle = `hsl(${(hue + 150) % 360}, 95%, 78%)`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(vAng) * 32, gy + Math.sin(vAng) * 32);
      ctx.stroke();

      // Phase-shifting Greek symbol hovering inside the foam orb
      const gIdx = Math.floor(t * 5 + i * 3) % glyphs.length;
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 18px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(glyphs[gIdx], gx, gy);
    }
    ctx.restore();
  }

  private drawTitanHomunculus(
    ctx: CanvasRenderingContext2D,
    t: number,
    variant: 'hyper_glyph' | 'baby_baphomet',
    scale = 1
  ): void {
    const glyphs = ['Ω', 'Ψ', 'Φ', 'Λ', 'Δ', 'Θ', 'Σ', 'Π', 'Ξ', 'Γ', 'α', 'β', 'ζ'];
    const hue = (t * 165) % 360;
    const primary = `hsl(${hue}, 95%, 66%)`;
    const secondary = `hsl(${(hue + 140) % 360}, 95%, 70%)`;
    ctx.save();
    ctx.scale(scale, scale);

    // Jagged phase-shifting symbolic halo behind the spoiled constant
    const spikes = 9;
    ctx.save();
    ctx.rotate(t * 2.1);
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= spikes * 2; i += 1) {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? 22 + Math.sin(t * 11 + i) * 3.5 : 11;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    if (variant === 'baby_baphomet') {
      // Cute-weird horned baby-beast homunculus silhouette ("baby Baphomet")
      ctx.fillStyle = `hsl(${(hue + 20) % 360}, 62%, 34%)`;
      // Tiny flapping wings
      const wing = Math.sin(t * 9) * 5;
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(-22, -12 + wing);
      ctx.lineTo(-14, 6);
      ctx.moveTo(6, -2);
      ctx.lineTo(22, -12 + wing);
      ctx.lineTo(14, 6);
      ctx.fill();
      // Chubby baby-beast torso & big head
      ctx.beginPath();
      ctx.ellipse(0, 6, 9, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(0, -7, 10, 0, Math.PI * 2);
      ctx.fill();
      // Curved goat horns
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-5, -14);
      ctx.quadraticCurveTo(-15, -26, -6, -28);
      ctx.moveTo(5, -14);
      ctx.quadraticCurveTo(15, -26, 6, -28);
      ctx.stroke();
      // Glowing mischievous eyes + Greek forehead sigil
      ctx.fillStyle = '#09090B';
      ctx.beginPath();
      ctx.arc(-4, -6, 2.2, 0, Math.PI * 2);
      ctx.arc(4, -6, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 11px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(glyphs[Math.floor(t * 4.5) % glyphs.length], 0, -12);
    } else {
      // Pure sharp color-changing, phase-shifting Greek symbol Titan!
      const glitchX = Math.sin(t * 23) > 0.7 ? (Math.random() - 0.5) * 5 : 0;
      ctx.font = '900 32px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = secondary;
      ctx.fillText(glyphs[Math.floor(t * 5.2 + 1) % glyphs.length], glitchX + 2.5, 1.5);
      ctx.fillStyle = primary;
      ctx.fillText(glyphs[Math.floor(t * 5.2) % glyphs.length], glitchX, 0);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.strokeText(glyphs[Math.floor(t * 5.2) % glyphs.length], glitchX, 0);
    }

    // Foaming multiverse soap bubbles popping around the Titan
    for (let f = 0; f < 4; f += 1) {
      const fa = t * 2.2 + f * 1.57;
      const fx = Math.cos(fa) * (16 + Math.sin(t * 4 + f) * 5);
      const fy = Math.sin(fa) * 14;
      ctx.strokeStyle = `hsla(${(hue + f * 75) % 360}, 95%, 80%, 0.75)`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(fx, fy, 3 + (f % 2) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawMaglevOverlay(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    sim: GameSimulation,
    room: PlacedRoom,
    t: number
  ): void {
    const trainStates = sim.getTrainStates(room.id);
    const laneCount = Math.max(1, trainStates.length);
    const isSpine = room.type === 'ie_rail';
    const isPrism = room.type === 'd3_star_rail';
    const laneAccents = isSpine
      ? ['#F59E0B', '#2DD4BF', '#C084FC', '#4ADE80']
      : isPrism
        ? ['#22D3EE', '#F472B6', '#FBBF24', '#818CF8']
        : ['#22D3EE', '#EAB656', '#C084FC', '#34D399'];

    let anyVisible = false;
    const baseTrackBottom = y + h - 20;
    const maxVerticalBand = Math.max(44, h - 54);
    const trainH = laneCount >= 3 ? Math.max(26, Math.min(44, Math.floor(maxVerticalBand / laneCount) - 4)) : isSpine ? 68 : 54;
    const laneGap = laneCount > 1 ? Math.min(trainH + 10, Math.floor((maxVerticalBand - trainH) / (laneCount - 1))) : 0;

    for (let i = 0; i < laneCount; i += 1) {
      const ts = trainStates[i];
      const trackY = baseTrackBottom - i * laneGap;
      const accent = laneAccents[i % laneAccents.length];

      // Parallel guide rail for added express tracks
      if (i > 0) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.fillRect(x + 8, trackY - 3, w - 16, 6);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(x + 10, trackY - 1, w - 20, 2);
        ctx.globalAlpha = 1;
      }

      if (!ts || ts.phase === 'away') continue;
      anyVisible = true;
      const dir = ts.direction ?? 1;
      const trainW = w * 0.74;
      const tx = x + (w - trainW) * 0.5 + ts.xOffset * w;
      const ty = trackY - trainH;

      const uGlow = ctx.createLinearGradient(tx, ty + trainH - 6, tx, ty + trainH + 18);
      uGlow.addColorStop(0, accent + 'AA');
      uGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = uGlow;
      ctx.fillRect(tx + 18, ty + trainH - 4, trainW - 36, 20);

      const bodyGrad = ctx.createLinearGradient(tx, ty, tx, ty + trainH);
      if (isSpine) {
        bodyGrad.addColorStop(0, '#475569');
        bodyGrad.addColorStop(0.55, '#1E293B');
        bodyGrad.addColorStop(1, '#0F172A');
      } else if (isPrism) {
        bodyGrad.addColorStop(0, '#E0F2FE');
        bodyGrad.addColorStop(0.55, '#38BDF8');
        bodyGrad.addColorStop(1, '#1E1B4B');
      } else {
        bodyGrad.addColorStop(0, '#F1F5F9');
        bodyGrad.addColorStop(0.55, '#94A3B8');
        bodyGrad.addColorStop(1, '#334155');
      }
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      if (dir >= 0) {
        ctx.moveTo(tx + 30, ty);
        ctx.lineTo(tx + trainW - 44, ty);
        ctx.quadraticCurveTo(tx + trainW + 16, ty + trainH * 0.22, tx + trainW, ty + trainH);
        ctx.lineTo(tx + 8, ty + trainH);
        ctx.quadraticCurveTo(tx - 10, ty + trainH * 0.25, tx + 30, ty);
      } else {
        ctx.moveTo(tx + 44, ty);
        ctx.lineTo(tx + trainW - 30, ty);
        ctx.quadraticCurveTo(tx + trainW + 10, ty + trainH * 0.25, tx + trainW - 8, ty + trainH);
        ctx.lineTo(tx, ty + trainH);
        ctx.quadraticCurveTo(tx - 16, ty + trainH * 0.22, tx + 44, ty);
      }
      ctx.closePath();
      ctx.fill();

      // Riveted armor bands on Spine / Multi-car segments
      ctx.strokeStyle = accent + '77';
      ctx.lineWidth = 2;
      for (let bx = tx + 72; bx < tx + trainW - 72; bx += 92) {
        ctx.beginPath();
        ctx.moveTo(bx, ty + 3);
        ctx.lineTo(bx, ty + trainH - 3);
        ctx.stroke();
      }

      const winH = Math.max(7, Math.round(trainH * 0.24));
      const winY = ty + Math.round(trainH * 0.28);
      ctx.fillStyle = isSpine ? '#FDE68A' : '#FEF08A';
      for (let wx = tx + 44; wx < tx + trainW - 60; wx += 42) {
        ctx.fillRect(wx, winY, 26, winH);
      }
      ctx.fillStyle = accent;
      ctx.fillRect(tx + 20, ty + trainH - 8, trainW - 40, 4);

      // Headlight beam on front nose
      const headX = dir >= 0 ? tx + trainW - 4 : tx + 4;
      ctx.fillStyle = accent + 'CC';
      ctx.beginPath();
      ctx.arc(headX, ty + trainH * 0.68, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (laneCount > 1) {
      ctx.fillStyle = 'rgba(11, 13, 17, 0.84)';
      ctx.fillRect(x + 12, y + h - 30, 128, 20);
      ctx.fillStyle = isSpine ? '#EAB656' : '#22D3EE';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${laneCount} TRAINS ACTIVE`, x + 18, y + h - 16);
    }

    if (!anyVisible && Math.sin(t * 2.2) > 0.2) {
      ctx.fillStyle = 'rgba(11, 13, 17, 0.78)';
      ctx.fillRect(x + w * 0.5 - 102, y + 14, 204, 26);
      ctx.fillStyle = isSpine ? '#EAB656' : '#67E8F9';
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(isSpine ? 'SPINE RAIL EN ROUTE' : isPrism ? 'PRISM RAIL EN ROUTE' : 'MAGLEV EN ROUTE', x + w * 0.5, y + 32);
    }
  }

  private drawLobby(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, innerEarth: boolean): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, innerEarth ? '#241B14' : '#2C2824');
    bg.addColorStop(1, innerEarth ? '#120D0A' : '#1A1715');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = innerEarth ? '#422E1A' : '#3B3732';
    ctx.fillRect(x, y, w, 14);
    ctx.fillStyle = '#D4A24E';
    ctx.fillRect(x, y + 14, w, 3);

    const glow = ctx.createRadialGradient(x + w * 0.5, y + h * 0.6, 12, x + w * 0.5, y + h * 0.6, w * 0.45);
    glow.addColorStop(0, innerEarth ? 'rgba(234, 182, 86, 0.36)' : 'rgba(234, 182, 86, 0.28)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);

    // Arched obsidian columns
    ctx.fillStyle = innerEarth ? '#78350F' : '#3F372E';
    for (let cx = x + 36; cx < x + w - 80; cx += 120) {
      ctx.fillRect(cx, y + 18, 14, h - 18);
    }

    // Blast door & scanner arch
    ctx.fillStyle = '#1E242B';
    ctx.fillRect(x + w - 104, y + 36, 74, h - 36);
    ctx.strokeStyle = '#9C7B42';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + w - 104, y + 36, 74, h - 36);
    ctx.fillStyle = '#D4A24E';
    ctx.fillRect(x + w - 100, y + 36, 66, 4);

    // Reception desk
    ctx.fillStyle = '#332C24';
    ctx.fillRect(x + 36, y + h - 30, 110, 30);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x + 48, y + h - 46, 32, 16);

    const scanX = x + 40 + ((t * 42) % 90);
    ctx.fillStyle = 'rgba(45, 212, 191, 0.3)';
    ctx.fillRect(scanX, y + 40, 3, h - 40);
  }

  private drawHallway(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, innerEarth: boolean): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, innerEarth ? '#181620' : '#1D1B1A');
    bg.addColorStop(1, innerEarth ? '#0E0D14' : '#141312');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = innerEarth ? '#2E2938' : '#2B2825';
    for (let rx = x + 18; rx < x + w; rx += 54) {
      ctx.fillRect(rx, y, 10, h);
    }
    ctx.fillStyle = innerEarth ? '#3B2F20' : '#383028';
    ctx.fillRect(x, y + h - 8, w, 8);
    ctx.fillStyle = 'rgba(234, 182, 86, 0.55)';
    ctx.fillRect(x + w * 0.15, y + 6, w * 0.7, 3);
  }

  private drawCommandCenter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    room: PlacedRoom,
    t: number
  ): void {
    const isTier2 = room.type === 'ie_throne_ops';
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, isTier2 ? '#1A1320' : '#151E2B');
    bg.addColorStop(0.55, isTier2 ? '#211B2B' : '#1B2532');
    bg.addColorStop(1, '#0F141D');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Wall displays
    ctx.fillStyle = isTier2 ? 'rgba(88, 28, 135, 0.45)' : 'rgba(30, 58, 92, 0.75)';
    ctx.fillRect(x + 32, y + 26, w * 0.2, 46);
    ctx.fillRect(x + w - 32 - w * 0.2, y + 26, w * 0.2, 46);
    ctx.strokeStyle = isTier2 ? 'rgba(234, 182, 86, 0.55)' : 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x + 32, y + 26, w * 0.2, 46);
    ctx.strokeRect(x + w - 32 - w * 0.2, y + 26, w * 0.2, 46);

    // Center Holographic Globe
    const gx = x + w * 0.5;
    const gy = y + h * 0.44;
    const r = isTier2 ? 42 : 34;

    const halo = ctx.createRadialGradient(gx, gy, 6, gx, gy, r * 2.1);
    halo.addColorStop(0, isTier2 ? 'rgba(234, 182, 86, 0.42)' : 'rgba(56, 189, 248, 0.48)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(gx, gy, r * 2.1, 0, Math.PI * 2);
    ctx.fill();

    const gFill = ctx.createRadialGradient(gx - 8, gy - 8, 3, gx, gy, r);
    gFill.addColorStop(0, isTier2 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(186, 230, 253, 0.85)');
    gFill.addColorStop(0.6, isTier2 ? 'rgba(217, 119, 6, 0.45)' : 'rgba(14, 165, 233, 0.45)');
    gFill.addColorStop(1, 'rgba(15, 23, 42, 0.65)');
    ctx.fillStyle = gFill;
    ctx.beginPath();
    ctx.arc(gx, gy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isTier2 ? 'rgba(253, 224, 71, 0.7)' : 'rgba(186, 230, 253, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(gx, gy, r, r * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      const rx = Math.abs(Math.cos(t * 0.45 + (i * Math.PI) / 3)) * r;
      ctx.beginPath();
      ctx.ellipse(gx, gy, Math.max(2, rx), r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Long central conference/strategy table + chairs ready for actors!
    const tableW = Math.min(w * 0.56, 360);
    const tx = gx - tableW * 0.5;
    ctx.fillStyle = '#334155';
    ctx.fillRect(tx, y + h - 34, tableW, 8);
    ctx.fillStyle = '#D4A24E';
    ctx.fillRect(tx, y + h - 35, tableW, 2);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(tx + 24, y + h - 26, 12, 26);
    ctx.fillRect(tx + tableW - 36, y + h - 26, 12, 26);

    // Empty chairs flanking the meeting table
    for (const cx of [tx - 24, tx - 56, tx + tableW + 8, tx + tableW + 40]) {
      if (cx > x + 16 && cx < x + w - 28) {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(cx, y + h - 42, 14, 24);
        ctx.fillStyle = '#475569';
        ctx.fillRect(cx - 2, y + h - 20, 18, 5);
        ctx.fillRect(cx + 5, y + h - 15, 4, 15);
      }
    }
  }

  private drawTrainingLab(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#161C24');
    bg.addColorStop(1, '#0C1016');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Firing lane dividers & ceiling LEDs
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x + 20, y + h - 36, 90, 36);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x + 24, y + h - 36, 82, 3);

    // Holographic tactical silhouettes at right target range
    for (let i = 0; i < 3; i += 1) {
      const tx = x + w - 58 - i * 44;
      const ty = y + h - 98;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 2;
      ctx.strokeRect(tx, ty, 28, 72);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
      ctx.fillRect(tx + 2, ty + 2, 24, 68);
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(tx + 14, ty + 24, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Periodic laser blaster beam across range
    const cycle = (t * 2.1 + room.specimenSeed) % 1;
    if (cycle < 0.25) {
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 110, y + h - 56);
      ctx.lineTo(x + w - 70, y + h - 72);
      ctx.stroke();
    }
  }

  private drawArmoryOrHangar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom, t: number): void {
    const isHangar = room.type === 'hangar';
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, isHangar ? '#0F172A' : '#18202C');
    bg.addColorStop(1, '#090D14');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    if (isHangar) {
      // Runway strip lights
      for (let i = 0; i < 6; i += 1) {
        const activeIdx = Math.floor(t * 4) % 6;
        ctx.fillStyle = i === activeIdx ? '#60A5FA' : 'rgba(56, 189, 248, 0.22)';
        ctx.fillRect(x + 48 + i * ((w - 96) / 5), y + h - 14, 24, 5);
      }
      // Sleek suspended stealth interceptor hull
      const cx = x + w * 0.52;
      const cy = y + h * 0.46 + Math.sin(t * 1.4) * 3;
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(cx - 120, cy + 16);
      ctx.lineTo(cx, cy - 26);
      ctx.lineTo(cx + 130, cy + 14);
      ctx.lineTo(cx, cy + 28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(cx - 28, cy + 2, 56, 6);
    } else {
      // Glowing equipment racks & hovering saucer propulsion core
      for (let rx = x + 36; rx < x + 190; rx += 54) {
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(rx, y + 36, 40, h - 54);
        ctx.fillStyle = '#22D3EE';
        ctx.fillRect(rx + 8, y + 54, 24, 5);
        ctx.fillRect(rx + 8, y + 76, 24, 5);
      }
      const cx = x + w * 0.68;
      const cy = y + h * 0.48;
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 64);
      glow.addColorStop(0, 'rgba(34, 211, 238, 0.55)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 44, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawNeuralyzerChamber(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom, t: number): void {
    const isSalon = room.type === 'ie_neuro_salon';
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, isSalon ? '#14131A' : '#1E242D');
    bg.addColorStop(1, '#0C0F14');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Acoustic diamond panels
    ctx.strokeStyle = isSalon ? 'rgba(234, 182, 86, 0.22)' : 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1.5;
    for (let px = x + 36; px < x + w - 36; px += 64) {
      ctx.strokeRect(px, y + 32, 46, h - 72);
    }

    // Center white/obsidian neuralyzer optical chair
    const cx = x + w * 0.56;
    const fy = y + h;
    ctx.fillStyle = isSalon ? '#18181B' : '#E2E8F0';
    ctx.beginPath();
    ctx.roundRect(cx - 18, fy - 52, 36, 32, 6);
    ctx.fill();
    ctx.fillStyle = isSalon ? '#D4A24E' : '#475569';
    ctx.fillRect(cx - 24, fy - 24, 48, 8);
    ctx.fillRect(cx - 4, fy - 16, 8, 16);

    // Overhead optical projector ring
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, y + 36, 34, 10, 0, 0, Math.PI * 2);
    ctx.stroke();

    // If no actors currently inside, still animate subtle diagnostic optical pulse
    const flashPhase = (t * 0.55 + room.specimenSeed * 0.13) % 3.2;
    if (flashPhase < 0.25) {
      const alpha = Math.pow(1 - flashPhase / 0.25, 2) * 0.35;
      const glow = ctx.createRadialGradient(cx, y + h * 0.5, 6, cx, y + h * 0.5, 110);
      glow.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x, y, w, h);
    }
  }

  private drawQuarters(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom): void {
    const isBunks = room.type === 'ie_bunks';
    const isSilk = room.type === 'ie_penthouse';
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, isBunks ? '#1C2026' : isSilk ? '#231428' : '#2B2219');
    bg.addColorStop(1, isBunks ? '#0E1014' : isSilk ? '#120916' : '#1A140F');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const cols = room.type === 'quarters' ? 2 : 3;
    const tiers = isBunks ? 3 : 2;
    const spacing = (w - 48) / cols;

    for (let c = 0; c < cols; c += 1) {
      const cx = x + 24 + c * spacing + spacing * 0.5;
      const bw = Math.min(130, spacing - 24);
      const bx = cx - bw * 0.5;

      // Overhead warm lamp or riveted steam pipe
      const pool = ctx.createRadialGradient(cx, y + 24, 6, cx, y + 52, 86);
      pool.addColorStop(0, isSilk ? 'rgba(244, 114, 182, 0.25)' : isBunks ? 'rgba(245, 158, 11, 0.22)' : 'rgba(244, 188, 92, 0.3)');
      pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pool;
      ctx.fillRect(x, y, w, h);

      // Vertical frame posts
      ctx.fillStyle = isBunks ? '#475569' : isSilk ? '#D4A24E' : '#5B4028';
      ctx.fillRect(bx, y + 34, 6, h - 34);
      ctx.fillRect(bx + bw - 6, y + 34, 6, h - 34);

      const tierStep = isBunks ? 46 : 54;
      for (let tr = 0; tr < tiers; tr += 1) {
        const my = y + h - 24 - tr * tierStep;
        ctx.fillStyle = isBunks ? '#334155' : isSilk ? '#581C87' : '#6E5034';
        ctx.fillRect(bx + 4, my + 8, bw - 8, 5);
        ctx.fillStyle = isSilk ? '#831843' : isBunks ? '#475569' : '#3B4856';
        ctx.fillRect(bx + 8, my, bw - 34, 9);
        ctx.fillStyle = isSilk ? '#FDF2F8' : '#E5DFD3';
        ctx.fillRect(bx + bw - 28, my + 1, 18, 7);
      }
    }
  }

  private drawMessHall(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom, t: number): void {
    const isCanteen = room.type === 'ie_canteen';
    const isBreak = room.type === 'breakroom';
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, isCanteen ? '#1F2227' : isBreak ? '#1C2422' : '#2F2217');
    bg.addColorStop(1, isCanteen ? '#101216' : '#16120D');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Overhead pendant lights
    for (let lx = x + 64; lx < x + w - 40; lx += 116) {
      const pool = ctx.createRadialGradient(lx, y + 26, 4, lx, y + 48, 84);
      pool.addColorStop(0, isCanteen ? 'rgba(251, 191, 36, 0.28)' : 'rgba(244, 178, 86, 0.34)');
      pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pool;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#181410';
      ctx.fillRect(lx - 1.5, y, 3, 18);
      ctx.fillStyle = isCanteen ? '#64748B' : '#C99640';
      ctx.beginPath();
      ctx.moveTo(lx - 16, y + 24);
      ctx.lineTo(lx + 16, y + 24);
      ctx.lineTo(lx + 8, y + 16);
      ctx.lineTo(lx - 8, y + 16);
      ctx.closePath();
      ctx.fill();
    }

    // LEFT HALF: Steaming Buffet Serving Line + Sneeze Guard + Food Trays!
    const buffetX = x + 22;
    const buffetW = Math.max(120, w * 0.38);
    ctx.fillStyle = isCanteen ? '#334155' : '#4A3422';
    ctx.fillRect(buffetX, y + h - 42, buffetW, 42);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(buffetX - 4, y + h - 45, buffetW + 8, 5);
    // Sneeze guard glass canopy
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(buffetX + 4, y + h - 68, buffetW - 8, 22);
    // Warm chafing food trays + rising steam wisps
    for (let tx = buffetX + 14; tx < buffetX + buffetW - 24; tx += 34) {
      ctx.fillStyle = isBreak ? '#34D399' : '#F59E0B';
      ctx.fillRect(tx, y + h - 50, 24, 5);
      const sy = y + h - 58 - ((t * 14 + tx) % 14);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.arc(tx + 12, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // RIGHT HALF: Empty Dining Tables & Chairs!
    const tablesStart = x + buffetW + 44;
    for (let tx = tablesStart; tx < x + w - 72; tx += 96) {
      // Chairs left & right
      ctx.fillStyle = isCanteen ? '#1E293B' : '#3B2718';
      ctx.fillRect(tx - 12, y + h - 34, 10, 34);
      ctx.fillRect(tx + 66, y + h - 34, 10, 34);
      // Table top & legs
      ctx.fillStyle = isCanteen ? '#475569' : '#78502E';
      ctx.fillRect(tx, y + h - 30, 64, 6);
      ctx.fillStyle = '#271A10';
      ctx.fillRect(tx + 10, y + h - 24, 6, 24);
      ctx.fillRect(tx + 48, y + h - 24, 6, 24);
      // Plates
      ctx.fillStyle = '#EAE0CC';
      ctx.fillRect(tx + 10, y + h - 33, 12, 3);
      ctx.fillRect(tx + 42, y + h - 33, 12, 3);
    }
  }

  private drawUtilitiesBay(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom, t: number): void {
    const isGeo = room.type === 'ie_geothermal';
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, isGeo ? '#1A2429' : '#132229');
    bg.addColorStop(1, '#0A1216');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Overhead scrubber ducts & vertical pressure tanks
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 12, y + 26, w - 24, 14);
    const cols = Math.max(3, Math.floor((w - 40) / 110));
    const step = (w - 40) / cols;
    for (let i = 0; i < cols; i += 1) {
      const px = x + 28 + i * step;
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(px, y + 42, 48, h - 56);
      ctx.strokeStyle = isGeo ? '#F59E0B' : '#67E8F9';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 6, y + 52, 36, h - 80);
      const level = 0.4 + 0.3 * Math.sin(t * 2 + i);
      ctx.fillStyle = isGeo ? 'rgba(249, 115, 22, 0.5)' : 'rgba(103, 232, 249, 0.5)';
      ctx.fillRect(px + 8, y + 54 + (1 - level) * 32, 32, 24);
    }
  }

  private drawHydroFarm(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#0D261A');
    bg.addColorStop(1, '#07140D');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const towers = Math.max(4, Math.floor((w - 40) / 95));
    const step = (w - 40) / towers;
    for (let i = 0; i < towers; i += 1) {
      const tx = x + 28 + i * step;
      ctx.fillStyle = '#1E3A2F';
      ctx.fillRect(tx, y + 26, 46, h - 38);
      // Grow lamps & lush leaves
      ctx.fillStyle = 'rgba(134, 239, 172, 0.25)';
      ctx.fillRect(tx + 4, y + 32, 38, h - 52);
      for (let shelf = 0; shelf < 3; shelf += 1) {
        const sy = y + 48 + shelf * 42;
        ctx.fillStyle = '#4ADE80';
        ctx.fillRect(tx + 8, sy, 30, 12);
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(tx + 6, sy - 6, 34, 2.5);
      }
    }
    void room;
    void t;
  }

  private drawResearchLab(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom, t: number): void {
    const isArmani = room.type === 'ie_armani_lab';
    const isVenom = room.type === 'ie_venom_foundry';
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    if (isArmani) {
      bg.addColorStop(0, '#1C1D24');
      bg.addColorStop(0.55, '#121319');
      bg.addColorStop(1, '#09090D');
    } else if (isVenom) {
      bg.addColorStop(0, '#1D1128');
      bg.addColorStop(1, '#0A0612');
    } else {
      bg.addColorStop(0, '#0E2429');
      bg.addColorStop(1, '#091519');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const tankCount = Math.max(3, Math.floor((w - 40) / 110));
    const spacing = (w - 40) / tankCount;

    for (let i = 0; i < tankCount; i += 1) {
      const tx = x + 20 + i * spacing + 8;
      const tw = spacing - 18;
      const ty = y + 26;
      const th = h - 46;

      // Armani lab uses minimalist obsidian-champagne vitrines; bio lab uses turquoise tubes; venom uses amethyst stills
      const tg = ctx.createLinearGradient(tx, ty, tx, ty + th);
      if (isArmani) {
        tg.addColorStop(0, 'rgba(248, 250, 252, 0.22)');
        tg.addColorStop(0.5, 'rgba(234, 182, 86, 0.16)');
        tg.addColorStop(1, 'rgba(30, 41, 59, 0.45)');
      } else if (isVenom) {
        tg.addColorStop(0, 'rgba(236, 72, 153, 0.42)');
        tg.addColorStop(1, 'rgba(109, 40, 217, 0.56)');
      } else {
        tg.addColorStop(0, 'rgba(45, 212, 191, 0.48)');
        tg.addColorStop(0.5, 'rgba(14, 165, 233, 0.36)');
        tg.addColorStop(1, 'rgba(13, 148, 136, 0.54)');
      }
      ctx.fillStyle = tg;
      ctx.fillRect(tx, ty, tw, th);

      ctx.strokeStyle = isArmani ? 'rgba(212, 162, 78, 0.65)' : isVenom ? 'rgba(244, 114, 182, 0.6)' : 'rgba(94, 234, 212, 0.55)';
      ctx.lineWidth = isArmani ? 2 : 1.5;
      ctx.strokeRect(tx, ty, tw, th);

      const cx = tx + tw * 0.5;
      const cy = ty + th * 0.5 + Math.sin(t * 1.6 + i * 1.4 + room.specimenSeed) * 4;
      if (isArmani) {
        // Rotating haute-couture golden DNA helix inside vitrine
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
        ctx.lineWidth = 2.2;
        for (let dy = -38; dy <= 38; dy += 12) {
          const sx = Math.sin(t * 2 + dy * 0.1 + i) * 14;
          ctx.beginPath();
          ctx.moveTo(cx - sx, cy + dy);
          ctx.lineTo(cx + sx, cy + dy);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
        const by = ty + th - (((t * 22 + i * 19) % (th - 10)) + 5);
        ctx.beginPath();
        ctx.arc(cx + Math.sin(t * 2 + i) * 10, by, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Interactive Bio-Printer Tank overlay in the center!
    if (room.bioPrinter) {
      this.drawBioPrinterOverlay(ctx, x, y, w, h, room, t);
    }

    ctx.fillStyle = isArmani ? '#18181B' : '#14262E';
    ctx.fillRect(x, y + h - 14, w, 14);
  }

  private drawTransitHub(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, sim: GameSimulation, room: PlacedRoom, t: number): void {
    const isSpine = room.type === 'ie_rail';
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, isSpine ? '#14171E' : '#1B2028');
    bg.addColorStop(1, '#0C0F14');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = isSpine ? 'rgba(234, 182, 86, 0.35)' : 'rgba(34, 211, 238, 0.28)';
    ctx.lineWidth = 3.5;
    for (let rx = x + 64; rx < x + w; rx += 124) {
      ctx.beginPath();
      ctx.arc(rx, y + h - 4, 72, Math.PI, 0);
      ctx.stroke();
    }

    ctx.fillStyle = isSpine ? 'rgba(245, 158, 11, 0.45)' : 'rgba(34, 211, 238, 0.45)';
    ctx.fillRect(x, y + h - 18, w, 4);
    ctx.fillStyle = '#262C36';
    ctx.fillRect(x, y + h - 14, w, 14);

    this.drawMaglevOverlay(ctx, x, y, w, h, sim, room, t);
  }

  private drawPowerCore(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1B202A');
    bg.addColorStop(1, '#0E1218');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#5B626E';
    ctx.fillRect(x + 12, y + 34, w * 0.34, 18);
    ctx.fillRect(x + w * 0.66 - 12, y + 34, w * 0.34, 18);

    const cx = x + w * 0.5;
    const cy = y + h * 0.48;
    const pulse = 0.85 + 0.15 * Math.sin(t * 4.2);

    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 110);
    glow.addColorStop(0, `rgba(96, 165, 250, ${0.72 * pulse})`);
    glow.addColorStop(0.5, `rgba(37, 99, 235, ${0.32 * pulse})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#2F3640';
    ctx.fillRect(cx - 56, y + 12, 112, h - 24);
    ctx.fillStyle = `rgba(56, 189, 248, ${0.9 * pulse})`;
    ctx.fillRect(cx - 32, y + 40, 64, 52);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(cx - 14, y + 48, 28, 36);
  }

  private drawReptilianChambers(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#33240E');
    bg.addColorStop(0.55, '#261B0A');
    bg.addColorStop(1, '#1A1207');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const g = ctx.createRadialGradient(x + w * 0.5, y + 36, 10, x + w * 0.5, y + 54, w * 0.55);
    g.addColorStop(0, 'rgba(234, 182, 86, 0.45)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    const archCount = Math.max(4, Math.floor(w / 100));
    const archW = w / archCount;
    for (let i = 0; i < archCount; i += 1) {
      const ax = x + i * archW;
      ctx.strokeStyle = '#C9963B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ax + archW * 0.5, y + 52, archW * 0.4, Math.PI, 0);
      ctx.stroke();

      ctx.fillStyle = '#8F6A28';
      ctx.fillRect(ax - 4, y + 34, 8, h - 34);
      const lx = ax + archW * 0.5;
      ctx.fillStyle = `rgba(253, 224, 130, ${0.75 + 0.25 * Math.sin(t * 3 + i)})`;
      ctx.beginPath();
      ctx.arc(lx, y + 30, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ornate golden council round table + empty velvet chairs
    const tx = x + w * 0.5;
    ctx.fillStyle = '#B8842D';
    ctx.beginPath();
    ctx.ellipse(tx, y + h - 22, 88, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F5CC70';
    ctx.fillRect(tx - 32, y + h - 32, 64, 6);
  }

  private drawGreyEmbassy(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1C2430');
    bg.addColorStop(1, '#10151D');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const cx = x + w * 0.5;
    const pulse = 0.7 + 0.3 * Math.sin(t * 2.2);
    ctx.strokeStyle = `rgba(186, 230, 253, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, y + 44, 56, 14, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Titanium diplomatic conference table
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 88, y + h - 28, 176, 28);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(cx - 88, y + h - 28, 176, 4);
  }

  private drawBioStasisVault(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#0C1E22');
    bg.addColorStop(1, '#061114');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const pods = 4;
    const spacing = (w - 40) / pods;
    for (let i = 0; i < pods; i += 1) {
      const px = x + 20 + i * spacing;
      const pw = spacing - 14;
      const scanY = y + 20 + (((t * 32 + i * 17) % (h - 48)));
      ctx.fillStyle = 'rgba(20, 184, 166, 0.32)';
      ctx.fillRect(px, y + 18, pw, h - 36);
      ctx.strokeStyle = '#5EEAD4';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, y + 18, pw, h - 36);
      ctx.fillStyle = 'rgba(204, 251, 241, 0.85)';
      ctx.fillRect(px + 2, scanY, pw - 4, 2.5);
    }
    if (room.bioPrinter) {
      this.drawBioPrinterOverlay(ctx, x, y, w, h, room, t);
    }
  }

  private drawZeroPointCore(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#0F1829');
    bg.addColorStop(1, '#070C14');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const cx = x + w * 0.5;
    const cy = y + h * 0.48;
    const glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, 118);
    glow.addColorStop(0, 'rgba(147, 197, 253, 0.78)');
    glow.addColorStop(0.45, 'rgba(59, 130, 246, 0.35)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * (0.9 + i * 0.35) * (i % 2 === 0 ? 1 : -1));
      ctx.beginPath();
      ctx.ellipse(0, 0, 48 - i * 8, 18, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawFreeEnergyCore(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1B112B');
    bg.addColorStop(1, '#0B0714');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const cx = x + w * 0.5;
    const cy = y + h * 0.48;
    const pulse = 0.25 + 0.16 * Math.sin(t * 4.4);
    const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 170);
    halo.addColorStop(0, `rgba(243, 232, 255, ${pulse + 0.25})`);
    halo.addColorStop(0.4, `rgba(192, 132, 252, ${pulse + 0.15})`);
    halo.addColorStop(0.8, `rgba(250, 204, 21, ${pulse * 0.4})`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x, y, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 4; i += 1) {
      ctx.save();
      ctx.rotate(t * (0.8 + i * 0.35) * (i % 2 === 0 ? 1 : -1));
      ctx.strokeStyle = i === 1 ? 'rgba(253, 224, 71, 0.8)' : 'rgba(216, 180, 254, 0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 86 - i * 16, 32 - i * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#FDF4FF';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawDarkEnergyCore(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#0C0D1D');
    bg.addColorStop(1, '#04050C');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const cx = x + w * 0.5;
    const cy = y + h * 0.48;
    // Gravitational lensing halo around black void core
    const lens = ctx.createRadialGradient(cx, cy, 24, cx, cy, 165);
    lens.addColorStop(0, 'rgba(129, 140, 248, 0.78)');
    lens.addColorStop(0.35, 'rgba(79, 70, 229, 0.38)');
    lens.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lens;
    ctx.fillRect(x, y, w, h);

    // Accretion rings
    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * (0.7 + i * 0.25) + i * 0.5);
      ctx.strokeStyle = 'rgba(165, 180, 252, 0.7)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 92 - i * 18, 28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Abyssal event horizon black sphere
    ctx.fillStyle = '#020207';
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#C7D2FE';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  private drawParadoxRiftCore(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1B0B17');
    bg.addColorStop(0.5, '#120819');
    bg.addColorStop(1, '#08040C');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const cx = x + w * 0.5;
    const cy = y + h * 0.48;
    const chaosGlow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 210);
    chaosGlow.addColorStop(0, 'rgba(251, 113, 133, 0.58)');
    chaosGlow.addColorStop(0.45, 'rgba(168, 85, 247, 0.34)');
    chaosGlow.addColorStop(0.8, 'rgba(250, 204, 21, 0.18)');
    chaosGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = chaosGlow;
    ctx.fillRect(x, y, w, h);

    // Jagged unstable crimson/gold/cyan paradox arcs
    for (let arc = 0; arc < 5; arc += 1) {
      ctx.strokeStyle = arc % 2 === 0 ? 'rgba(251, 113, 133, 0.85)' : 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const ang = (arc / 5) * Math.PI * 2 + t * 1.3;
      ctx.moveTo(cx, cy);
      for (let step = 1; step <= 4; step += 1) {
        const dist = step * 28;
        const jit = Math.sin(t * 14 + arc * 3 + step * 5) * 14;
        ctx.lineTo(cx + Math.cos(ang) * dist + jit, cy + Math.sin(ang) * dist * 0.65 - jit);
      }
      ctx.stroke();
    }

    // Counter-rotating chaotic tesseract diamonds + floating shards
    ctx.save();
    ctx.translate(cx, cy);
    for (let k = 0; k < 2; k += 1) {
      ctx.save();
      ctx.rotate(t * (k === 0 ? 1.4 : -1.9));
      ctx.strokeStyle = k === 0 ? '#F43F5E' : '#FDE047';
      ctx.lineWidth = 3;
      const sz = k === 0 ? 44 : 26;
      ctx.strokeRect(-sz, -sz, sz * 2, sz * 2);
      ctx.restore();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawElevatorShaft(
    ctx: CanvasRenderingContext2D,
    shaft: ElevatorShaft,
    sim: GameSimulation,
    t: number,
    cfg: TierLayoutConfig
  ): void {
    const style = getElevatorStyle(cfg.tier);
    const x = shaft.col * cfg.tileW;
    const topY = getFloorTopY(shaft.topFloor, cfg);
    const botY = getFloorBaseY(shaft.bottomFloor, cfg);
    const h = botY - topY;
    const cxMid = x + cfg.tileW * 0.5;

    // 1. Shaft backdrop gradient per dimension
    const sg = ctx.createLinearGradient(x, topY, x + cfg.tileW, topY);
    sg.addColorStop(0, style.shaftDarkHex);
    sg.addColorStop(0.5, style.shaftMidHex);
    sg.addColorStop(1, style.shaftDarkHex);
    ctx.fillStyle = sg;
    ctx.fillRect(x + 2, topY, cfg.tileW - 4, h);

    // 2. Dimension-specific core propulsion conduit / track
    ctx.save();
    if (cfg.tier === 1) {
      // Classic brass cables & guide tracks
      ctx.fillStyle = 'rgba(234, 182, 86, 0.48)';
      ctx.fillRect(x + 5, topY, 2.5, h);
      ctx.fillRect(x + cfg.tileW - 7.5, topY, 2.5, h);
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cxMid - 10, topY);
      ctx.lineTo(cxMid - 10, botY);
      ctx.moveTo(cxMid + 10, topY);
      ctx.lineTo(cxMid + 10, botY);
      ctx.stroke();
    } else if (cfg.tier === 2) {
      // Obsidian Mag-Rail pulsing coils
      ctx.fillStyle = 'rgba(245, 158, 11, 0.55)';
      ctx.fillRect(x + 5, topY, 3, h);
      ctx.fillRect(x + cfg.tileW - 8, topY, 3, h);
      for (let py = topY + 24; py < botY - 12; py += 44) {
        const pulse = 0.25 + 0.35 * Math.sin(t * 4.5 + py * 0.04);
        ctx.fillStyle = `rgba(45, 212, 191, ${pulse})`;
        ctx.fillRect(x + 10, py, cfg.tileW - 20, 3);
      }
    } else if (cfg.tier === 3) {
      // Geometric laser lattice tube
      ctx.fillStyle = 'rgba(45, 212, 191, 0.45)';
      ctx.fillRect(x + 5, topY, 2.5, h);
      ctx.fillRect(x + cfg.tileW - 7.5, topY, 2.5, h);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const beam = ctx.createLinearGradient(cxMid - 18, 0, cxMid + 18, 0);
      beam.addColorStop(0, 'rgba(45,212,191,0)');
      beam.addColorStop(0.5, 'rgba(103,232,249,0.34)');
      beam.addColorStop(1, 'rgba(45,212,191,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(cxMid - 18, topY, 36, h);
      ctx.restore();
    } else if (cfg.tier === 4) {
      // Solaris water column + rising bubbles
      ctx.fillStyle = 'rgba(14, 165, 233, 0.2)';
      ctx.fillRect(x + 6, topY, cfg.tileW - 12, h);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.fillRect(x + 5, topY, 3, h);
      ctx.fillRect(x + cfg.tileW - 8, topY, 3, h);
      const bubbleCount = Math.min(48, Math.max(10, Math.floor(h / 95)));
      ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
      for (let b = 0; b < bubbleCount; b += 1) {
        const bx = cxMid + Math.sin(t * 2.1 + b * 1.7) * (cfg.tileW * 0.28);
        const by = botY - ((t * (42 + (b % 3) * 14) + b * 97) % Math.max(60, h));
        ctx.beginPath();
        ctx.arc(bx, by, 2.2 + (b % 3) * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cfg.tier === 5) {
      // Seraphim gilded plasma rails
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(x + 5, topY, 3, h);
      ctx.fillRect(x + cfg.tileW - 8, topY, 3, h);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.5)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cxMid, topY);
      ctx.lineTo(cxMid, botY);
      ctx.stroke();
      ctx.restore();
    } else if (cfg.tier === 6) {
      // Logos Speed-of-Light photonic wave-guide accelerator!
      ctx.fillStyle = 'rgba(167, 139, 250, 0.65)';
      ctx.fillRect(x + 5, topY, 3, h);
      ctx.fillRect(x + cfg.tileW - 8, topY, 3, h);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const photonBeam = ctx.createLinearGradient(cxMid - 28, 0, cxMid + 28, 0);
      photonBeam.addColorStop(0, 'rgba(139,92,246,0)');
      photonBeam.addColorStop(0.35, 'rgba(167,139,250,0.42)');
      photonBeam.addColorStop(0.5, 'rgba(240,249,255,0.88)');
      photonBeam.addColorStop(0.65, 'rgba(56,189,248,0.42)');
      photonBeam.addColorStop(1, 'rgba(139,92,246,0)');
      ctx.fillStyle = photonBeam;
      ctx.fillRect(cxMid - 28, topY, 56, h);
      // Streaming photon chevrons shooting vertically
      const chevCount = Math.min(44, Math.max(8, Math.floor(h / 130)));
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.lineWidth = 1.8;
      for (let c = 0; c < chevCount; c += 1) {
        const cyChev = topY + ((t * 280 + c * 130) % Math.max(80, h));
        ctx.beginPath();
        ctx.moveTo(cxMid - 14, cyChev + 7);
        ctx.lineTo(cxMid, cyChev - 4);
        ctx.lineTo(cxMid + 14, cyChev + 7);
        ctx.stroke();
      }
      ctx.restore();
    } else if (cfg.tier === 7) {
      // Loom of Life intertwined bioluminescent vines
      ctx.fillStyle = 'rgba(74, 222, 128, 0.45)';
      ctx.fillRect(x + 5, topY, 2.5, h);
      ctx.fillRect(x + cfg.tileW - 7.5, topY, 2.5, h);
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let vy = topY; vy <= botY; vy += 24) {
        const vx = cxMid + Math.sin(vy * 0.035 + t * 1.6) * 20;
        if (vy === topY) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.stroke();
    } else if (cfg.tier === 8) {
      // Baroque Orrery golden + pastel filigree rails
      ctx.fillStyle = '#FBBF24';
      ctx.fillRect(x + 5, topY, 2.5, h);
      ctx.fillRect(x + cfg.tileW - 7.5, topY, 2.5, h);
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(cxMid, topY);
      ctx.lineTo(cxMid, botY);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (cfg.tier === 9) {
      // Erebus Dark Inversion upward-falling antimatter streaks
      ctx.fillStyle = 'rgba(244, 63, 94, 0.55)';
      ctx.fillRect(x + 5, topY, 2.5, h);
      ctx.fillRect(x + cfg.tileW - 7.5, topY, 2.5, h);
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.6)';
      ctx.lineWidth = 1.6;
      const sparks = Math.min(40, Math.max(8, Math.floor(h / 140)));
      for (let s = 0; s < sparks; s += 1) {
        const sy = botY - ((t * 210 + s * 145) % Math.max(80, h));
        const sx = cxMid + Math.sin(s * 3.1) * 18;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + 18);
        ctx.stroke();
      }
    } else {
      // Tier 10 Twin-Arc Synthesis: dual intertwined light (gold) & dark (violet) helices
      ctx.fillStyle = 'rgba(253, 224, 71, 0.65)';
      ctx.fillRect(x + 5, topY, 2.5, h);
      ctx.fillStyle = 'rgba(192, 132, 252, 0.65)';
      ctx.fillRect(x + cfg.tileW - 7.5, topY, 2.5, h);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#FDE047';
      ctx.beginPath();
      for (let hy = topY; hy <= botY; hy += 22) {
        const hx = cxMid + Math.sin(hy * 0.032 - t * 3.2) * 22;
        if (hy === topY) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.stroke();
      ctx.strokeStyle = '#C084FC';
      ctx.beginPath();
      for (let hy = topY; hy <= botY; hy += 22) {
        const hx = cxMid - Math.sin(hy * 0.032 - t * 3.2) * 22;
        if (hy === topY) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 3. Floor landing bars, mezzanine stops, & waiting indicator
    for (let f = shaft.topFloor; f <= shaft.bottomFloor; f += 1) {
      const fy = getFloorTopY(f, cfg);
      ctx.fillStyle = style.railHex;
      ctx.fillRect(x, fy, cfg.tileW, 4);
      ctx.fillStyle = `${style.beamHex}44`;
      ctx.fillRect(x + 8, fy + 4, cfg.tileW - 16, 2);

      // Decorative node at each floor on exotic tiers
      if (cfg.tier >= 3 && cfg.tier <= 8 && f % 2 === 0) {
        ctx.save();
        ctx.translate(cxMid, fy + 16);
        if (cfg.tier === 8) ctx.rotate(t * 0.8 + f);
        ctx.strokeStyle = `${style.railHex}66`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, cfg.tier === 8 ? 10 : 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Mid-floor mezzanine landing indicator on Base 2 & 3+
      if (cfg.tier >= 2 && f < shaft.bottomFloor) {
        const halfY = fy + cfg.floorH * 0.5;
        ctx.fillStyle = `${style.railHex}55`;
        ctx.fillRect(x + 10, halfY, 12, 3);
        ctx.fillRect(x + cfg.tileW - 22, halfY, 12, 3);
      }

      const waiting = sim.agents.filter(
        (a) => a.elevatorId === shaft.id && a.state === 'waiting_elevator' && a.floor === f
      );
      if (waiting.length > 0) {
        const maxWait = Math.max(...waiting.map((w) => w.waitTime));
        ctx.fillStyle = maxWait > 9 ? '#EF4444' : maxWait > 5 ? '#F59E0B' : '#2DD4BF';
        ctx.beginPath();
        ctx.arc(x + cfg.tileW - 10, fy + 14, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Dimension-styled elevator cars
    for (const car of shaft.cars) {
      const carH = cfg.tier >= 2 ? 156 : 88;
      const carW = cfg.tileW - 26;
      const cx = x + 13;
      const floorBase = getFloorBaseY(Math.floor(car.floorPos), cfg) + (car.floorPos - Math.floor(car.floorPos)) * cfg.floorH;
      const cy = floorBase - carH;
      const carMidX = cx + carW * 0.5;
      const carMidY = cy + carH * 0.5;
      const movingFast = Math.abs(car.velocity) > 3.2;

      // Relativistic speed-of-light / plasma wake trail when moving in Tier 3+
      if (cfg.tier >= 3 && Math.abs(car.velocity) > 0.6) {
        const dirSign = car.velocity >= 0 ? -1 : 1; // trail behind direction of motion
        const wakeLen = Math.min(260, Math.abs(car.velocity) * (cfg.tier >= 6 ? 26 : 16));
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const wake = ctx.createLinearGradient(0, carMidY, 0, carMidY + dirSign * wakeLen);
        wake.addColorStop(0, `${style.beamHex}AA`);
        wake.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = wake;
        ctx.fillRect(cx + 8, Math.min(carMidY, carMidY + dirSign * wakeLen), carW - 16, wakeLen);
        ctx.restore();
      }

      const cabGrad = ctx.createLinearGradient(cx, cy, cx + carW, cy);
      cabGrad.addColorStop(0, style.cabTopHex);
      cabGrad.addColorStop(0.5, style.cabMidHex);
      cabGrad.addColorStop(1, style.cabTopHex);

      ctx.save();
      if (cfg.tier === 4) {
        // Spherical Bathysphere cab
        ctx.fillStyle = cabGrad;
        ctx.beginPath();
        ctx.roundRect(cx + 2, cy + 12, carW - 4, carH - 14, 34);
        ctx.fill();
        ctx.strokeStyle = style.cabBorderHex;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        // Porthole window
        ctx.fillStyle = 'rgba(8, 47, 73, 0.72)';
        ctx.beginPath();
        ctx.arc(carMidX, carMidY, carW * 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (cfg.tier === 6) {
        // Logos Speed-of-Light photon pod (elongates slightly at relativistic speed)
        const stretch = movingFast ? 1.12 : 1;
        ctx.fillStyle = cabGrad;
        ctx.beginPath();
        ctx.moveTo(carMidX, cy - 10 * stretch);
        ctx.lineTo(cx + carW, cy + 32);
        ctx.lineTo(cx + carW - 6, cy + carH - 22);
        ctx.lineTo(carMidX, cy + carH + 10 * stretch);
        ctx.lineTo(cx + 6, cy + carH - 22);
        ctx.lineTo(cx, cy + 32);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else if (cfg.tier === 8) {
        // Baroque Orrery Cab with rotating brass halo
        ctx.fillStyle = cabGrad;
        ctx.beginPath();
        ctx.roundRect(cx + 4, cy + 6, carW - 8, carH - 12, 20);
        ctx.fill();
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.save();
        ctx.translate(carMidX, carMidY);
        ctx.rotate(t * 2.2);
        ctx.strokeStyle = '#F472B6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, carW * 0.56, carH * 0.22, 0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (cfg.tier === 9) {
        // Dark Inversion Void Shard Cab
        ctx.fillStyle = cabGrad;
        ctx.beginPath();
        ctx.moveTo(carMidX, cy + carH);
        ctx.lineTo(cx + carW, cy + 28);
        ctx.lineTo(cx + carW - 14, cy);
        ctx.lineTo(cx + 14, cy);
        ctx.lineTo(cx, cy + 28);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#F43F5E';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (cfg.tier === 10) {
        // Twin-Arc Synthesis Halo Pod
        ctx.fillStyle = cabGrad;
        ctx.beginPath();
        ctx.roundRect(cx + 2, cy + 8, carW - 4, carH - 16, 24);
        ctx.fill();
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.save();
        ctx.translate(carMidX, carMidY);
        ctx.rotate(t * 2.6);
        ctx.strokeStyle = '#C084FC';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, carW * 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else {
        // Tiers 1, 2, 3, 5, 7 cab frames
        ctx.fillStyle = cabGrad;
        const rad = cfg.tier === 7 ? 26 : cfg.tier === 3 ? 12 : 4;
        ctx.beginPath();
        ctx.roundRect(cx, cy, carW, carH, rad);
        ctx.fill();
        ctx.strokeStyle = style.cabBorderHex;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        if (cfg.tier === 5) {
          // Winged Ophanim halo behind Tier 5 cab
          ctx.save();
          ctx.translate(carMidX, carMidY);
          ctx.rotate(t * 1.8);
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
          ctx.lineWidth = 2;
          ctx.strokeRect(-carW * 0.42, -carW * 0.42, carW * 0.84, carW * 0.84);
          ctx.restore();
        }
      }

      const pCount = Math.min(4, car.passengerIds.length);
      for (let i = 0; i < pCount; i += 1) {
        ctx.fillStyle = cfg.tier === 9 ? '#FDE047' : '#1C1917';
        ctx.fillRect(cx + 12 + i * 16, cy + 36, 10, 48);
        ctx.beginPath();
        ctx.arc(cx + 17 + i * 16, cy + 28, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      const doorHalf = (carW * 0.5) * (1 - car.doorOpen * 0.85);
      ctx.fillStyle = cfg.tier >= 6 ? 'rgba(15, 23, 42, 0.32)' : 'rgba(40, 32, 20, 0.45)';
      ctx.fillRect(cx, cy, doorHalf, carH);
      ctx.fillRect(cx + carW - doorHalf, cy, doorHalf, carH);
      ctx.restore();
    }

    ctx.strokeStyle = `${style.railHex}94`;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 1, topY, cfg.tileW - 2, h);
  }

  private drawAgent(
    ctx: CanvasRenderingContext2D,
    a: Agent,
    t: number,
    cfg: TierLayoutConfig,
    pose?: ActorPose
  ): void {
    const px = pose ? pose.x : a.xCol * cfg.tileW;
    const baseY = pose ? pose.y : getFloorBaseY(a.floor, cfg);
    const facing = pose ? pose.facing : a.facing;

    if (pose?.kind === 'sleep') {
      // Sleeping horizontally inside a bunk bed or regen pod!
      ctx.save();
      ctx.translate(px, baseY);
      ctx.fillStyle = pose.blanketColor ?? '#475569';
      const breathe = Math.sin(t * 2.2 + a.walkPhase) * 1.2;
      ctx.beginPath();
      ctx.roundRect(-24, -10 + breathe * 0.3, 38, 10, 4);
      ctx.fill();
      ctx.fillStyle =
        a.species === 'reptilian' || a.species === 'noble'
          ? '#658541'
          : a.species === 'atlantean'
            ? '#5EEAD4'
            : a.species === 'tall_white'
              ? '#F8FAFC'
              : a.species === 'grey'
                ? '#94A3B8'
                : '#E2B490';
      ctx.beginPath();
      ctx.arc(19, -6, a.species === 'atlantean' ? 8 : 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const isWalking = pose ? pose.kind === 'walk' || pose.kind === 'queue' : a.state !== 'waiting_elevator';
    const phase = pose && 'phase' in pose ? pose.phase : pose?.kind === 'queue' ? t * 4.5 : a.walkPhase;
    const bob = isWalking ? Math.abs(Math.sin(phase)) * 4.5 : 0;
    const swing = isWalking ? Math.sin(phase) * 6 : 0;

    // Distinct morphological scale ratios:
    // Atlanteans are very big & broad; Tall Whites are very tall & skinny; Greys & Reptilians are smaller!
    let sx = 1;
    let sy = 1;
    if (!a.bioVariant || a.bioVariant === 'standard') {
      if (a.species === 'atlantean') {
        sx = 1.44;
        sy = 1.56;
      } else if (a.species === 'tall_white') {
        sx = 0.74;
        sy = 1.42;
      } else if (a.species === 'grey') {
        sx = 0.76;
        sy = 0.76;
      } else if (a.species === 'reptilian') {
        sx = 0.84;
        sy = 0.84;
      } else if (a.species === 'noble') {
        sx = 1.06;
        sy = 1.14;
      } else if (a.species === 'crystalline') {
        sx = 1.04;
        sy = 1.18;
      } else if (a.species === 'ophanim' || a.species === 'synthesis_being') {
        sx = 1.32;
        sy = 1.38;
      } else if (a.species === 'aqueous' || a.species === 'living_river') {
        sx = 1.2;
        sy = 1.24;
      }
    }
    // Apply Level 3+ natural size variation (0.75x to 2.8x)!
    const userScale = a.sizeScale ?? 1.0;
    sx *= userScale;
    sy *= userScale;

    ctx.save();
    ctx.translate(px, baseY);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 14 * sx, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (a.emergeTimer > 0) {
      const alpha = Math.min(0.9, a.emergeTimer * 0.65);
      const portal = ctx.createRadialGradient(0, -28 * sy, 4, 0, -28 * sy, 40 * Math.max(sx, sy));
      portal.addColorStop(0, `rgba(153, 246, 228, ${alpha})`);
      portal.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = portal;
      ctx.beginPath();
      ctx.arc(0, -28 * sy, 40 * Math.max(sx, sy), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(0, -bob);
    ctx.save();
    ctx.scale(sx, sy);

    if (a.bioVariant && a.bioVariant !== 'standard') {
      if (a.bioVariant === 'jelly') {
        const hover = Math.sin(t * 3.5 + phase * 0.2) * 5;
        ctx.translate(0, -14 + hover);
        const bellGrad = ctx.createRadialGradient(-4, -30, 2, 0, -24, 18);
        bellGrad.addColorStop(0, '#E0F2FE');
        bellGrad.addColorStop(0.55, '#22D3EE');
        bellGrad.addColorStop(1, '#0E7490');
        ctx.fillStyle = bellGrad;
        ctx.beginPath();
        ctx.arc(0, -24, 14, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.85)';
        ctx.lineWidth = 2.4;
        for (let k = -8; k <= 8; k += 4) {
          ctx.beginPath();
          ctx.moveTo(k, -24);
          ctx.quadraticCurveTo(k + Math.sin(t * 5 + k) * 6, -8, k + Math.cos(t * 4 + k) * 3, 6);
          ctx.stroke();
        }
      } else if (a.bioVariant === 'serpent') {
        const sway = Math.sin(t * 4 + phase * 0.3) * 4;
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#14532D';
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.bezierCurveTo(16 + sway, -14, -16 - sway, -28, 6 * facing, -46);
        ctx.stroke();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#4ADE80';
        ctx.beginPath();
        ctx.moveTo(-3, -3);
        ctx.bezierCurveTo(14 + sway, -15, -14 - sway, -29, 6 * facing, -46);
        ctx.stroke();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(6 * facing + facing * 2, -47, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (a.bioVariant === 'starburst') {
        ctx.translate(0, -28 + Math.sin(t * 3.8 + phase * 0.1) * 4);
        ctx.save();
        ctx.rotate(t * 0.9 * facing);
        for (let k = 0; k < 8; k += 1) {
          const ang = (k / 8) * Math.PI * 2;
          ctx.strokeStyle = k % 2 === 0 ? '#FDE68A' : '#F59E0B';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * 18, Math.sin(ang) * 18);
          ctx.stroke();
        }
        ctx.restore();
        const coreGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, 9);
        coreGrad.addColorStop(0, '#FFFFFF');
        coreGrad.addColorStop(0.6, '#FCD34D');
        coreGrad.addColorStop(1, '#B45309');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      } else if (a.bioVariant === 'embryo') {
        ctx.translate(0, -8 + Math.sin(t * 2.6) * 4);
        ctx.strokeStyle = 'rgba(153, 246, 228, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 3.8, 0, 0, Math.PI * 2);
        ctx.stroke();
        const bodyGrad = ctx.createRadialGradient(-4, -22, 2, 0, -20, 15);
        bodyGrad.addColorStop(0, '#F0FDFA');
        bodyGrad.addColorStop(0.6, '#99F6E4');
        bodyGrad.addColorStop(1, '#0F766E');
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.ellipse(0, -20, 10, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0, -39, 10.5, 11.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.ellipse(-4, -40, 2.5, 3.8, -0.25, 0, Math.PI * 2);
        ctx.ellipse(4, -40, 2.5, 3.8, 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (a.bioVariant === 'nautilus') {
        ctx.translate(0, -14 + Math.sin(t * 3) * 4);
        const shell = ctx.createRadialGradient(-3, -16, 2, 0, -14, 16);
        shell.addColorStop(0, '#FDE68A');
        shell.addColorStop(0.6, '#D97706');
        shell.addColorStop(1, '#78350F');
        ctx.fillStyle = shell;
        ctx.beginPath();
        ctx.arc(0, -16, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#99F6E4';
        ctx.lineWidth = 2.4;
        for (let k = -6; k <= 6; k += 4) {
          ctx.beginPath();
          ctx.moveTo(k, -4);
          ctx.quadraticCurveTo(k + Math.sin(t * 5 + k) * 4, 8, k * 1.3, 14);
          ctx.stroke();
        }
      } else if (a.bioVariant === 'monolith') {
        ctx.translate(0, -6 + Math.sin(t * 2.2) * 3);
        const mg = ctx.createLinearGradient(-10, -54, 10, -4);
        mg.addColorStop(0, '#38BDF8');
        mg.addColorStop(0.5, '#1E1B4B');
        mg.addColorStop(1, '#6D28D9');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.moveTo(0, -56);
        ctx.lineTo(12, -28);
        ctx.lineTo(0, -4);
        ctx.lineTo(-12, -28);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#BAE6FD';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else if (a.bioVariant === 'hydra') {
        ctx.fillStyle = '#065F46';
        ctx.beginPath();
        ctx.roundRect(-8, -22, 16, 22, 5);
        ctx.fill();
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 4;
        for (let hIdx = -1; hIdx <= 1; hIdx += 1) {
          const sway = Math.sin(t * 4.5 + hIdx * 1.5) * 4;
          ctx.beginPath();
          ctx.moveTo(hIdx * 3, -20);
          ctx.quadraticCurveTo(hIdx * 14 + sway, -36, hIdx * 12 + facing * 4, -50);
          ctx.stroke();
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.arc(hIdx * 12 + facing * 4, -50, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (a.bioVariant === 'cyber_orb') {
        ctx.translate(0, -28 + Math.sin(t * 4) * 4);
        const cg = ctx.createRadialGradient(-3, -3, 2, 0, 0, 12);
        cg.addColorStop(0, '#FFFFFF');
        cg.addColorStop(0.6, '#38BDF8');
        cg.addColorStop(1, '#1D4ED8');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#67E8F9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 6, t * 0.8, 0, Math.PI * 2);
        ctx.stroke();
      } else if (a.bioVariant === 'spore_drifter') {
        const hover = Math.sin(t * 2.8) * 3;
        ctx.translate(0, hover);
        ctx.fillStyle = '#86198F';
        ctx.fillRect(-4, -30, 8, 28);
        const cap = ctx.createRadialGradient(-4, -38, 2, 0, -34, 18);
        cap.addColorStop(0, '#F5D0FE');
        cap.addColorStop(0.6, '#EC4899');
        cap.addColorStop(1, '#701A75');
        ctx.fillStyle = cap;
        ctx.beginPath();
        ctx.ellipse(0, -32, 16, 9, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
      } else if (
        a.bioVariant === 'tesseract' ||
        a.bioVariant === 'icosahedron' ||
        a.bioVariant === 'mobius' ||
        a.bioVariant === 'star_weird_morph' ||
        a.bioVariant === 'ophanim_wheel' ||
        a.bioVariant === 'singularity_orb' ||
        a.bioVariant === 'helix_loom' ||
        a.bioVariant === 'paradox_prism' ||
        a.bioVariant === 'void_crown' ||
        a.bioVariant === 'aurora_seraph' ||
        a.bioVariant === 'hyper_glyph' ||
        a.bioVariant === 'baby_baphomet'
      ) {
        if (a.bioVariant === 'hyper_glyph' || a.bioVariant === 'baby_baphomet') {
          ctx.translate(0, -28 + Math.sin(t * 4.8 + phase * 0.35) * 7);
          this.drawTitanHomunculus(ctx, t, a.bioVariant, 1.05);
          ctx.restore();
          ctx.restore();
          return;
        }
        // Sparkling animated universal cosmic morphs (L3–L10!)
        ctx.translate(0, -28 + Math.sin(t * 3.4 + phase * 0.25) * 6);
        const glowColor = a.accentColor || '#38BDF8';
        const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
        aura.addColorStop(0, '#FFFFFF');
        aura.addColorStop(0.35, glowColor);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        if (a.bioVariant === 'ophanim_wheel' || a.bioVariant === 'aurora_seraph') {
          for (let r = 0; r < 3; r += 1) {
            ctx.save();
            ctx.rotate(t * (1.2 + r * 0.5) * (r % 2 === 0 ? 1 : -1));
            ctx.strokeStyle = r === 0 ? '#FDE047' : glowColor;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.ellipse(0, 0, 18 - r * 3, 7 + r * 2, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (a.bioVariant === 'tesseract' || a.bioVariant === 'paradox_prism') {
          ctx.rotate(t * 1.1);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.strokeRect(-11, -11, 22, 22);
          ctx.rotate(-t * 2.2);
          ctx.strokeStyle = glowColor;
          ctx.strokeRect(-7, -7, 14, 14);
        } else if (a.bioVariant === 'singularity_orb' || a.bioVariant === 'void_crown') {
          ctx.fillStyle = '#05040A';
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = a.bioVariant === 'void_crown' ? '#FDE047' : '#C084FC';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(0, 0, 20, 6, t * 0.9, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const pts = a.bioVariant === 'star_weird_morph' ? 7 : a.bioVariant === 'icosahedron' ? 6 : 8;
          ctx.rotate(t * 1.4);
          ctx.fillStyle = glowColor;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let k = 0; k <= pts; k += 1) {
            const ang = (k / pts) * Math.PI * 2;
            const rad = k % 2 === 0 ? 17 : 8;
            if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

        // Sparkle particles blinking in and out around cosmic shapes!
        for (let s = 0; s < 3; s += 1) {
          if (Math.sin(t * 8 + s * 2.1 + phase) > 0.25) {
            const sa = t * 2 + s * 2.09;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(Math.cos(sa) * 20, Math.sin(sa) * 14, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        ctx.strokeStyle = '#134E4A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-4, -14);
        ctx.lineTo(-9 + swing * 0.4, 0);
        ctx.moveTo(4, -14);
        ctx.lineTo(9 - swing * 0.4, 0);
        ctx.stroke();
        const shellGrad = ctx.createLinearGradient(-9, -38, 9, -12);
        shellGrad.addColorStop(0, '#5EEAD4');
        shellGrad.addColorStop(0.5, '#0F766E');
        shellGrad.addColorStop(1, '#451A03');
        ctx.fillStyle = shellGrad;
        ctx.beginPath();
        ctx.moveTo(0, -38);
        ctx.lineTo(10, -22);
        ctx.lineTo(5, -10);
        ctx.lineTo(-5, -10);
        ctx.lineTo(-10, -22);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#0F766E';
        ctx.beginPath();
        ctx.moveTo(0, -52);
        ctx.lineTo(8, -42);
        ctx.lineTo(0, -37);
        ctx.lineTo(-8, -42);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#5EEAD4';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-3, -50);
        ctx.lineTo(-10, -60);
        ctx.moveTo(3, -50);
        ctx.lineTo(10, -60);
        ctx.stroke();
      }
    } else if (a.species === 'atlantean') {
      // Very large broad-shouldered Atlantean Diplomat in Orichalcum armor & turquoise sea-cape
      ctx.fillStyle = '#042F2E';
      ctx.fillRect(-7 + swing * 0.4, -15, 6, 15);
      ctx.fillRect(1 - swing * 0.4, -15, 6, 15);

      const torso = ctx.createLinearGradient(-12, -44, 12, -12);
      torso.addColorStop(0, '#14B8A6');
      torso.addColorStop(0.55, '#0F766E');
      torso.addColorStop(1, '#042F2E');
      ctx.fillStyle = torso;
      ctx.beginPath();
      ctx.moveTo(-12, -42);
      ctx.lineTo(12, -42);
      ctx.lineTo(9, -12);
      ctx.lineTo(-9, -12);
      ctx.closePath();
      ctx.fill();

      // Golden Orichalcum shoulder pauldrons & chest trim
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(-13, -43, 26, 6);
      ctx.fillRect(-2, -40, 4, 24);

      const head = ctx.createRadialGradient(-2, -52, 2, 0, -50, 9);
      head.addColorStop(0, '#99F6E4');
      head.addColorStop(0.7, '#2DD4BF');
      head.addColorStop(1, '#0F766E');
      ctx.fillStyle = head;
      ctx.beginPath();
      ctx.arc(0, -50, 8, 0, Math.PI * 2);
      ctx.fill();

      // Crown crest
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.moveTo(-6, -56);
      ctx.lineTo(0, -64);
      ctx.lineTo(6, -56);
      ctx.closePath();
      ctx.fill();

      // Orichalcum Trident
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(facing * 12, 0);
      ctx.lineTo(facing * 12, -58);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(facing * 12 - 4, -58);
      ctx.lineTo(facing * 12 + 4, -58);
      ctx.stroke();
    } else if (a.species === 'tall_white') {
      // Very tall & skinny Tall White Optic Scientist
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(-4 + swing * 0.35, -14, 3.5, 14);
      ctx.fillRect(0.5 - swing * 0.35, -14, 3.5, 14);

      const robe = ctx.createLinearGradient(-7, -42, 7, -10);
      robe.addColorStop(0, '#FFFFFF');
      robe.addColorStop(0.65, '#E2E8F0');
      robe.addColorStop(1, '#94A3B8');
      ctx.fillStyle = robe;
      ctx.beginPath();
      ctx.roundRect(-7, -42, 14, 31, 3);
      ctx.fill();

      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-1.2, -41, 2.4, 24);

      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.ellipse(0, -52, 6.8, 9.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0EA5E9';
      ctx.fillRect(facing * 2.5 - 1.5, -54, 3.5, 2.2);
    } else if (a.species === 'crystalline') {
      // Floating faceted photonic crystal scholar
      ctx.translate(0, -8 + Math.sin(t * 2.8 + phase * 0.2) * 4);
      const cg = ctx.createLinearGradient(-10, -48, 10, -6);
      cg.addColorStop(0, '#E0F2FE');
      cg.addColorStop(0.45, '#38BDF8');
      cg.addColorStop(1, '#4338CA');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(0, -52);
      ctx.lineTo(11, -30);
      ctx.lineTo(6, -6);
      ctx.lineTo(-6, -6);
      ctx.lineTo(-11, -30);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -28, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (a.species === 'mycelian') {
      // Bioluminescent mushroom scholar
      ctx.fillStyle = '#D8B4FE';
      ctx.fillRect(-5 + swing * 0.3, -12, 4, 12);
      ctx.fillRect(1 - swing * 0.3, -12, 4, 12);
      ctx.fillStyle = '#F5D0FE';
      ctx.beginPath();
      ctx.roundRect(-6, -34, 12, 24, 4);
      ctx.fill();
      const cap = ctx.createRadialGradient(-3, -44, 2, 0, -40, 16);
      cap.addColorStop(0, '#F472B6');
      cap.addColorStop(0.6, '#C026D3');
      cap.addColorStop(1, '#701A75');
      ctx.fillStyle = cap;
      ctx.beginPath();
      ctx.ellipse(0, -37, 14, 9, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(-5, -42, 2, 0, Math.PI * 2);
      ctx.arc(4, -40, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (a.species === 'operative' || a.species === 'worker') {
      const isWorker = a.species === 'worker';
      ctx.fillStyle = isWorker ? '#1E293B' : '#090C11';
      ctx.fillRect(-6 + swing * 0.4, -14, 5.2, 14);
      ctx.fillRect(0.8 - swing * 0.4, -14, 5.2, 14);

      const suitGrad = ctx.createLinearGradient(-9, -39, 9, -12);
      if (isWorker) {
        suitGrad.addColorStop(0, '#64748B');
        suitGrad.addColorStop(0.5, '#334155');
        suitGrad.addColorStop(1, '#1E293B');
      } else {
        suitGrad.addColorStop(0, '#27272A');
        suitGrad.addColorStop(0.42, '#090C11');
        suitGrad.addColorStop(1, '#020617');
      }
      ctx.fillStyle = suitGrad;
      ctx.beginPath();
      ctx.roundRect(-8.5, -39, 17, 27, 4);
      ctx.fill();

      if (!isWorker) {
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.moveTo(-4, -39);
        ctx.lineTo(4, -39);
        ctx.lineTo(0, -27);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#020617';
        ctx.fillRect(-1.2, -38, 2.4, 12);
      } else {
        // Reflective orange Snowpiercer caste harness strip
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(-7, -28, 14, 3);
      }

      const headGrad = ctx.createRadialGradient(-2.5, -48, 1.5, 0, -45.5, 8);
      headGrad.addColorStop(0, '#F5D5BC');
      headGrad.addColorStop(0.7, '#D9AA85');
      headGrad.addColorStop(1, '#9A6C4B');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(0, -45.5, 7.2, 0, Math.PI * 2);
      ctx.fill();

      if (isWorker) {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(0, -48, 7.8, Math.PI, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#18181B';
        ctx.beginPath();
        ctx.arc(0, -47, 7.1, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#020617';
        ctx.fillRect(-6, -47.5, 12, 4);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.7)';
        ctx.fillRect(-5, -47, 2.8, 1.4);
        ctx.fillRect(1.8, -47, 2.8, 1.4);
      }
    } else if (a.species === 'scientist') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(-5.5 + swing * 0.4, -14, 4.8, 14);
      ctx.fillRect(0.8 - swing * 0.4, -14, 4.8, 14);
      const coatGrad = ctx.createLinearGradient(-9, -40, 9, -12);
      coatGrad.addColorStop(0, '#F8FAFC');
      coatGrad.addColorStop(0.65, '#CBD5E1');
      coatGrad.addColorStop(1, '#64748B');
      ctx.fillStyle = coatGrad;
      ctx.beginPath();
      ctx.roundRect(-8.5, -39, 17, 28, 3);
      ctx.fill();
      const headGrad = ctx.createRadialGradient(-2, -48, 1.5, 0, -45.5, 8);
      headGrad.addColorStop(0, '#F5D5BC');
      headGrad.addColorStop(1, '#A47857');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(0, -45.5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2DD4BF';
      ctx.fillRect(facing * 8, -31, 5.5, 8);
    } else if (a.species === 'grey') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(-5 + swing * 0.35, -13, 4.2, 13);
      ctx.fillRect(0.8 - swing * 0.35, -13, 4.2, 13);
      const bodyGrad = ctx.createLinearGradient(-6, -34, 6, -12);
      bodyGrad.addColorStop(0, '#CBD5E1');
      bodyGrad.addColorStop(0.5, '#64748B');
      bodyGrad.addColorStop(1, '#334155');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(-6.2, -35, 12.4, 24, 5);
      ctx.fill();
      const headGrad = ctx.createRadialGradient(-3, -49, 2, 0, -46, 12);
      headGrad.addColorStop(0, '#F1F5F9');
      headGrad.addColorStop(0.65, '#94A3B8');
      headGrad.addColorStop(1, '#475569');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.ellipse(0, -46, 9.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.ellipse(-3.8, -46, 2.8, 4.2, -0.28, 0, Math.PI * 2);
      ctx.ellipse(3.8, -46, 2.8, 4.2, 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else if (a.species === 'titan_homunculus') {
      // Spoiled-constant Greek Titan / horned Baby Baphomet homunculus
      ctx.translate(0, -28 + Math.sin(t * 5.2 + phase * 0.4) * 7);
      this.drawTitanHomunculus(ctx, t, Math.floor(t * 0.4 + phase) % 2 === 0 ? 'baby_baphomet' : 'hyper_glyph', 1.1);
    } else {
      // Reptilian & Haute Inner Earth Noble
      const isNoble = a.species === 'noble';
      const robeGrad = ctx.createLinearGradient(-12, -46, 12, 0);
      if (isNoble) {
        robeGrad.addColorStop(0, '#18181B');
        robeGrad.addColorStop(0.5, '#27272A');
        robeGrad.addColorStop(1, '#09090B');
      } else {
        robeGrad.addColorStop(0, '#9F1239');
        robeGrad.addColorStop(0.45, '#6E1D24');
        robeGrad.addColorStop(1, '#3B0A10');
      }
      ctx.fillStyle = robeGrad;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-8.5, -44);
      ctx.lineTo(8.5, -44);
      ctx.lineTo(12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = isNoble ? '#FDE047' : '#EAB656';
      ctx.fillRect(-2, -42, 4, 39);
      const headGrad = ctx.createRadialGradient(-3, -55, 2, 0, -52, 10);
      headGrad.addColorStop(0, '#A3E635');
      headGrad.addColorStop(0.6, '#658541');
      headGrad.addColorStop(1, '#365314');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.ellipse(0, -52, 8.8, 7.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(facing * 3.2 - 1, -54, 3, 2.4);
    }

    // Pose props (cafeteria tray OR neuralyzer wand)
    if (pose?.kind === 'queue') {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(facing * 8, -26, 14, 3);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(facing * 10, -29, 9, 3);
    } else if (pose?.kind === 'flash_handler') {
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(facing * 6, -32);
      ctx.lineTo(facing * 20, -40);
      ctx.stroke();
      ctx.fillStyle = pose.flashing ? '#FFFFFF' : '#38BDF8';
      ctx.beginPath();
      ctx.arc(facing * 22, -41, pose.flashing ? 5.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // undo species scale before wait alert

    if (!pose && a.state === 'waiting_elevator' && a.waitTime > 6) {
      ctx.fillStyle = a.waitTime > 10 ? '#EF4444' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(0, -68 * sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawCrossSectionLips(ctx: CanvasRenderingContext2D, cfg: TierLayoutConfig, worldW: number, rooms: PlacedRoom[]): void {
    for (let f = 0; f <= cfg.maxFloor; f += 1) {
      const y = getFloorBaseY(f, cfg);
      // Find any tall multi-story rooms spanning across the slab under floor `f`
      const spans = rooms
        .filter((r) => {
          const hf = r.height ?? ROOM_CATALOG[r.type].height ?? 1;
          return hf > 1 && f >= r.floor && f < r.floor + hf - 1;
        })
        .map((r) => ({ start: r.col * cfg.tileW, end: (r.col + r.width) * cfg.tileW }))
        .sort((a, b) => a.start - b.start);

      let cursorX = 0;
      for (const s of spans) {
        if (s.start > cursorX) {
          const segW = s.start - cursorX;
          ctx.fillStyle = cfg.tier === 2 ? '#1B171D' : '#231E1A';
          ctx.fillRect(cursorX, y, segW, cfg.floorSlabH);
          ctx.fillStyle = 'rgba(212, 162, 78, 0.28)';
          ctx.fillRect(cursorX, y, segW, 2.5);
        }
        cursorX = Math.max(cursorX, s.end);
      }
      if (cursorX < worldW) {
        const segW = worldW - cursorX;
        ctx.fillStyle = cfg.tier === 2 ? '#1B171D' : '#231E1A';
        ctx.fillRect(cursorX, y, segW, cfg.floorSlabH);
        ctx.fillStyle = 'rgba(212, 162, 78, 0.28)';
        ctx.fillRect(cursorX, y, segW, 2.5);
      }
    }
  }

  private drawSelection(ctx: CanvasRenderingContext2D, sim: GameSimulation, t: number, cfg: TierLayoutConfig): void {
    const pulse = 0.75 + 0.25 * Math.sin(t * 5);
    if (sim.selectedRoomId) {
      const r = sim.rooms.find((rm) => rm.id === sim.selectedRoomId);
      if (r) {
        const hFloors = r.height ?? ROOM_CATALOG[r.type].height ?? 1;
        const x = r.col * cfg.tileW;
        const y = getFloorTopY(r.floor, cfg);
        const w = r.width * cfg.tileW;
        const h = hFloors * cfg.floorH - cfg.floorSlabH;
        ctx.strokeStyle = `rgba(234, 182, 86, ${pulse})`;
        ctx.lineWidth = 4.5;
        ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
      }
    } else if (sim.selectedShaftId) {
      const s = sim.shafts.find((sh) => sh.id === sim.selectedShaftId);
      if (s) {
        const x = s.col * cfg.tileW;
        const topY = getFloorTopY(s.topFloor, cfg);
        const h = getFloorBaseY(s.bottomFloor, cfg) - topY;
        ctx.strokeStyle = `rgba(234, 182, 86, ${pulse})`;
        ctx.lineWidth = 4.5;
        ctx.strokeRect(x - 2, topY - 2, cfg.tileW + 4, h + 4);
      }
    }
  }

  private drawHoverPreview(
    ctx: CanvasRenderingContext2D,
    sim: GameSimulation,
    tool: ToolType,
    hover: HoverCell,
    cfg: TierLayoutConfig
  ): void {
    const x = hover.col * cfg.tileW;
    const y = getFloorTopY(hover.floor, cfg);
    const singleH = cfg.floorH - cfg.floorSlabH;

    if (tool === 'demolish') {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3.5;
      ctx.fillRect(x, y, cfg.tileW, singleH);
      ctx.strokeRect(x, y, cfg.tileW, singleH);
      return;
    }

    if (tool === 'elevator') {
      const check = sim.canPlaceElevator(hover.floor, hover.col);
      ctx.fillStyle = check.ok ? 'rgba(234, 182, 86, 0.28)' : 'rgba(239, 68, 68, 0.24)';
      ctx.strokeStyle = check.ok ? '#EAB656' : '#EF4444';
      ctx.lineWidth = 3.5;
      ctx.fillRect(x, y, cfg.tileW, singleH);
      ctx.strokeRect(x, y, cfg.tileW, singleH);
      ctx.fillStyle = check.ok ? '#FEF3C7' : '#FECACA';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(check.ok ? `${check.cost}` : 'X', x + cfg.tileW / 2, y + singleH / 2);
      return;
    }

    const def = getThemedRoomDef(tool as RoomType, sim.tier);
    if (!def) return;
    const hFloors = def.height ?? 1;
    const h = hFloors * cfg.floorH - cfg.floorSlabH;
    const check = sim.canPlaceRoom(def.type, hover.floor, hover.col);
    const w = def.width * cfg.tileW;

    // Show ghosted static placement preview image on hover when valid!
    const staticPreview = this.getRoomImage(def.imagePath);
    if (staticPreview && check.ok) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      this.drawCoverImage(ctx, staticPreview, x, y, w, h);
      ctx.restore();
    }

    ctx.fillStyle = check.ok ? 'rgba(45, 212, 191, 0.22)' : 'rgba(239, 68, 68, 0.24)';
    ctx.strokeStyle = check.ok ? '#2DD4BF' : '#EF4444';
    ctx.lineWidth = 3.5;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = check.ok ? '#CCFBF1' : '#FECACA';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      check.ok ? `${def.shortName} · ${def.cost.toLocaleString()} ${cfg.currencyLabel}` : (check.reason ?? 'Blocked'),
      x + w * 0.5,
      y + h * 0.5 + 8
    );
  }

  private drawFloatingTexts(ctx: CanvasRenderingContext2D, sim: GameSimulation, cfg: TierLayoutConfig): void {
    ctx.save();
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (const ft of sim.floatingTexts) {
      const progress = ft.life / ft.maxLife;
      const alpha = 1 - progress;
      const px = ft.xCol * cfg.tileW;
      const py = getFloorTopY(ft.floor, cfg) + 34 - progress * 48;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = '#090B0E';
      ctx.fillText(ft.text, px + 2, py + 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, px, py);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
