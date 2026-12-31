import { GameSimulation } from './simulation';
import {
  Agent,
  ElevatorShaft,
  FLOOR_H,
  FLOOR_LABELS,
  FLOOR_SLAB_H,
  GRID_COLS,
  MAX_FLOOR,
  PlacedRoom,
  ROOM_CATALOG,
  RoomType,
  TILE_W,
  ToolType,
} from './types';

export interface CameraState {
  x: number; // world px offset
  y: number; // world px offset
  zoom: number;
}

export interface HoverCell {
  floor: number;
  col: number;
}

export const WORLD_SURFACE_Y = 230;
export const WORLD_WIDTH = GRID_COLS * TILE_W;
export const WORLD_HEIGHT = WORLD_SURFACE_Y + (MAX_FLOOR + 1) * FLOOR_H + 140;

export function getFloorTopY(floor: number): number {
  return WORLD_SURFACE_Y + floor * FLOOR_H;
}

export function getFloorBaseY(floor: number): number {
  return WORLD_SURFACE_Y + (floor + 1) * FLOOR_H - FLOOR_SLAB_H;
}

function hashNoise(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export class BaseRenderer {
  private rockPattern: CanvasPattern | null = null;
  private rockCanvas: HTMLCanvasElement | null = null;
  private roomImages: Map<string, HTMLImageElement> = new Map();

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
    h: number
  ): void {
    const ir = img.naturalWidth / img.naturalHeight;
    const tr = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (ir > tr) {
      sw = img.naturalHeight * tr;
      sx = (img.naturalWidth - sw) * 0.5;
    } else {
      sh = img.naturalWidth / tr;
      sy = (img.naturalHeight - sh) * 0.5;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  private ensureRockPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
    if (this.rockPattern) return this.rockPattern;
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const rctx = c.getContext('2d');
    if (!rctx) return null;

    rctx.fillStyle = '#171516';
    rctx.fillRect(0, 0, 160, 160);

    // Subtle stratified basalt & warm iron rock grain
    for (let i = 0; i < 48; i += 1) {
      const y = hashNoise(i * 3.1) * 160;
      const h = 4 + hashNoise(i * 7.7) * 14;
      const tone = 22 + Math.floor(hashNoise(i * 11.3) * 20);
      rctx.fillStyle = `rgba(${tone + 6}, ${tone + 2}, ${tone}, 0.45)`;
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

    // Rock crevices / highlights
    for (let i = 0; i < 90; i += 1) {
      const x = hashNoise(i * 19.7) * 160;
      const y = hashNoise(i * 23.1) * 160;
      const w = 6 + hashNoise(i * 5.9) * 18;
      const h = 2 + hashNoise(i * 13.7) * 6;
      rctx.fillStyle = i % 3 === 0 ? 'rgba(130, 108, 86, 0.08)' : 'rgba(5, 4, 6, 0.35)';
      rctx.fillRect(x, y, w, h);
    }

    this.rockCanvas = c;
    this.rockPattern = ctx.createPattern(c, 'repeat');
    return this.rockPattern;
  }

  public screenToWorld(sx: number, sy: number, cam: CameraState): { wx: number; wy: number } {
    return {
      wx: (sx - cam.x) / cam.zoom,
      wy: (sy - cam.y) / cam.zoom,
    };
  }

  public worldToCell(wx: number, wy: number): HoverCell | null {
    const col = Math.floor(wx / TILE_W);
    const floor = Math.floor((wy - WORLD_SURFACE_Y) / FLOOR_H);
    if (col < 0 || col >= GRID_COLS || floor < 0 || floor > MAX_FLOOR) return null;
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
    // Base backdrop fill
    ctx.save();
    ctx.fillStyle = '#0B0D11';
    ctx.fillRect(0, 0, viewW, viewH);

    // Apply camera transform
    ctx.translate(cam.x, cam.y);
    ctx.scale(cam.zoom, cam.zoom);

    const t = sim.simTime;

    // 1. Sky & mountain surface backdrop (spans wider than world)
    this.drawSurfaceSkyAndMountains(ctx, sim.hour, t);

    // 2. Subterranean rock body
    this.drawSubterraneanRock(ctx);

    // 3. Faint excavation grid lines for buildable tiles (only subtle)
    this.drawBuildGrid(ctx, activeTool);

    // 4. Floor level brass markers along the left edge
    this.drawFloorMarkers(ctx);

    // 5. Draw all placed rooms (except transit overlay train which renders on top)
    for (const room of sim.rooms) {
      this.drawRoom(ctx, room, sim, t);
    }

    // 6. Draw elevator shafts (behind agents walking into them, framing cars nicely)
    for (const shaft of sim.shafts) {
      this.drawElevatorShaft(ctx, shaft, sim, t);
    }

    // 7. Draw agents walking and waiting
    for (const agent of sim.agents) {
      if (agent.state === 'riding_elevator' || agent.state === 'in_room') continue;
      this.drawAgent(ctx, agent, t);
    }

    // 8. Subtle carved rock ceiling lip overlapping each floor slab for authentic cross-section depth
    this.drawCrossSectionLips(ctx, sim);

    // 9. Selection highlight
    this.drawSelection(ctx, sim, t);

    // 10. Placement ghost preview
    if (hover && activeTool !== 'select') {
      this.drawHoverPreview(ctx, sim, activeTool, hover);
    }

    // 11. Floating credit/tier texts
    this.drawFloatingTexts(ctx, sim);

    ctx.restore();
  }

  private drawSurfaceSkyAndMountains(ctx: CanvasRenderingContext2D, hour: number, t: number): void {
    const padX = 520;
    const x0 = -padX;
    const w = WORLD_WIDTH + padX * 2;
    const skyTop = -260;
    const skyBottom = WORLD_SURFACE_Y + 40;

    // Shift sky slightly from dusk amber twilight to cool deep mountain night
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

    // Soft sunset glow near right radar ridge (matches reference mood)
    const sunGrad = ctx.createRadialGradient(WORLD_WIDTH * 0.68, WORLD_SURFACE_Y - 12, 10, WORLD_WIDTH * 0.68, WORLD_SURFACE_Y - 12, 340);
    sunGrad.addColorStop(0, `rgba(244, 162, 89, ${0.26 + daylight * 0.22})`);
    sunGrad.addColorStop(0.5, 'rgba(184, 104, 62, 0.14)');
    sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(x0, skyTop, w, skyBottom - skyTop);

    // Subtle stars in upper sky
    ctx.fillStyle = 'rgba(240, 232, 214, 0.65)';
    for (let i = 0; i < 42; i += 1) {
      const sx = x0 + hashNoise(i * 13.3) * w;
      const sy = skyTop + 20 + hashNoise(i * 29.7) * 260;
      const twinkle = 0.4 + 0.6 * Math.sin(t * 1.4 + i);
      ctx.globalAlpha = twinkle * (1 - daylight * 0.55);
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;

    // Distant mountain range silhouette
    ctx.fillStyle = '#242934';
    ctx.beginPath();
    ctx.moveTo(x0, WORLD_SURFACE_Y + 20);
    const peaks = [
      [-420, 120],
      [-210, 60],
      [-30, 118],
      [150, 48],
      [340, 105],
      [560, 42],
      [780, 112],
      [980, 58],
      [1220, 100],
      [1480, 40],
      [1720, 110],
    ];
    for (const [px, py] of peaks) {
      ctx.lineTo(px, WORLD_SURFACE_Y - py);
    }
    ctx.lineTo(x0 + w, WORLD_SURFACE_Y + 20);
    ctx.closePath();
    ctx.fill();

    // Closer warm-lit ridge with pine silhouette
    ctx.fillStyle = '#181A1F';
    ctx.beginPath();
    ctx.moveTo(x0, WORLD_SURFACE_Y + 26);
    for (let px = x0; px <= x0 + w; px += 44) {
      const ridge = 14 + Math.sin(px * 0.008) * 18 + Math.cos(px * 0.022) * 10;
      ctx.lineTo(px, WORLD_SURFACE_Y - ridge);
    }
    ctx.lineTo(x0 + w, WORLD_SURFACE_Y + 26);
    ctx.closePath();
    ctx.fill();

    // Pine trees along left mountain edge
    for (let i = 0; i < 14; i += 1) {
      const tx = 18 + i * 24 + hashNoise(i * 4.7) * 10;
      if (tx > 180 && tx < 560) continue; // keep lobby clear
      const h = 24 + hashNoise(i * 9.3) * 26;
      const base = WORLD_SURFACE_Y - 12;
      ctx.fillStyle = '#111618';
      ctx.beginPath();
      ctx.moveTo(tx, base - h);
      ctx.lineTo(tx - 9, base);
      ctx.lineTo(tx + 9, base);
      ctx.closePath();
      ctx.fill();
    }

    // Surface radar station on the right ridge (iconic outpost silhouette from reference)
    this.drawSurfaceRadarComplex(ctx, WORLD_WIDTH * 0.72, WORLD_SURFACE_Y - 8, t);
  }

  private drawSurfaceRadarComplex(ctx: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
    // Low bunker building
    ctx.fillStyle = '#25262B';
    ctx.fillRect(rx - 44, ry - 26, 98, 28);
    ctx.fillStyle = '#36363D';
    ctx.fillRect(rx - 44, ry - 26, 98, 4);
    // Warm lit outpost windows
    ctx.fillStyle = '#EAB656';
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(rx - 32 + i * 16, ry - 16, 8, 6);
    }

    // Rotating radar dish
    ctx.save();
    ctx.translate(rx - 14, ry - 36);
    ctx.fillStyle = '#4B4E56';
    ctx.fillRect(-3, 0, 6, 12);
    ctx.rotate(Math.sin(t * 0.7) * 0.45 - 0.35);
    ctx.strokeStyle = '#B8A98E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -10, 16, 0.25 * Math.PI, 0.95 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, -12);
    ctx.lineTo(-10, -24);
    ctx.stroke();
    ctx.restore();

    // Antenna masts with blinking amber/red beacon
    const masts = [rx + 28, rx + 46];
    for (let i = 0; i < masts.length; i += 1) {
      const mx = masts[i];
      const mh = i === 0 ? 52 : 38;
      ctx.strokeStyle = '#5B5C63';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mx, ry - 26);
      ctx.lineTo(mx, ry - 26 - mh);
      ctx.stroke();
      const pulse = Math.sin(t * 3 + i * 2) > 0.3;
      if (pulse) {
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(mx, ry - 26 - mh, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawSubterraneanRock(ctx: CanvasRenderingContext2D): void {
    const padX = 520;
    const x0 = -padX;
    const w = WORLD_WIDTH + padX * 2;
    const y0 = WORLD_SURFACE_Y;
    const h = WORLD_HEIGHT - y0 + 260;

    const pattern = this.ensureRockPattern(ctx);
    ctx.fillStyle = pattern ?? '#151314';
    ctx.fillRect(x0, y0, w, h);

    // Subtle vertical depth vignette getting warmer-obsidian deeper down
    const depthGrad = ctx.createLinearGradient(0, y0, 0, WORLD_HEIGHT);
    depthGrad.addColorStop(0, 'rgba(12, 10, 10, 0.1)');
    depthGrad.addColorStop(0.55, 'rgba(8, 9, 13, 0.32)');
    depthGrad.addColorStop(1, 'rgba(20, 14, 10, 0.58)');
    ctx.fillStyle = depthGrad;
    ctx.fillRect(x0, y0, w, h);

    // Top crust line across the whole mountain shelf
    ctx.fillStyle = '#2A231E';
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 2);
    for (let px = x0; px <= x0 + w; px += 32) {
      ctx.lineTo(px, y0 - 3 + Math.sin(px * 0.03) * 4);
    }
    ctx.lineTo(x0 + w, y0 + 16);
    ctx.lineTo(x0, y0 + 16);
    ctx.closePath();
    ctx.fill();

    // Ornate subtle brass side frame lines framing the buildable cavern width
    ctx.strokeStyle = 'rgba(212, 162, 78, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, y0 + 12, WORLD_WIDTH, (MAX_FLOOR + 1) * FLOOR_H - 12);
  }

  private drawBuildGrid(ctx: CanvasRenderingContext2D, activeTool: ToolType): void {
    const showStrong = activeTool !== 'select';
    ctx.strokeStyle = showStrong ? 'rgba(212, 162, 78, 0.13)' : 'rgba(212, 162, 78, 0.045)';
    ctx.lineWidth = 1;

    for (let f = 1; f <= MAX_FLOOR; f += 1) {
      const y = getFloorBaseY(f);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_WIDTH, y);
      ctx.stroke();
    }

    if (showStrong) {
      for (let c = 0; c <= GRID_COLS; c += 1) {
        const x = c * TILE_W;
        ctx.beginPath();
        ctx.moveTo(x, WORLD_SURFACE_Y + FLOOR_H);
        ctx.lineTo(x, getFloorBaseY(MAX_FLOOR));
        ctx.stroke();
      }
    }
  }

  private drawFloorMarkers(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.font = '600 13px "Cinzel", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let f = 0; f <= MAX_FLOOR; f += 1) {
      const cy = getFloorTopY(f) + (FLOOR_H - FLOOR_SLAB_H) * 0.5;
      const label = FLOOR_LABELS[f];
      ctx.fillStyle = f === 0 ? 'rgba(234, 182, 86, 0.85)' : 'rgba(218, 198, 160, 0.72)';
      ctx.fillText(label, -18, cy);

      // Tiny horizontal brass leader tick
      ctx.strokeStyle = 'rgba(212, 162, 78, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-12, cy);
      ctx.lineTo(-2, cy);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRoom(ctx: CanvasRenderingContext2D, room: PlacedRoom, sim: GameSimulation, t: number): void {
    const x = room.col * TILE_W;
    const y = getFloorTopY(room.floor);
    const w = room.width * TILE_W;
    const h = FLOOR_H - FLOOR_SLAB_H;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Dark recessed cavern interior base
    ctx.fillStyle = '#121318';
    ctx.fillRect(x, y, w, h);

    const def = ROOM_CATALOG[room.type];
    const plate = this.getRoomImage(def.imagePath);

    if (plate) {
      this.drawCoverImage(ctx, plate, x, y, w, h);

      // Variant tint so Utilities, Grey Embassy, Bio-Stasis, Zero-Point read distinctly
      if (room.type === 'utilities') {
        ctx.fillStyle = 'rgba(14, 116, 144, 0.34)';
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'embassy') {
        ctx.fillStyle = 'rgba(100, 116, 139, 0.36)';
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'vault') {
        ctx.fillStyle = 'rgba(13, 148, 136, 0.28)';
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'zeropoint') {
        ctx.fillStyle = 'rgba(59, 130, 246, 0.26)';
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'hangar') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
        ctx.fillRect(x, y, w, h);
      }

      // Soft bottom vignette for crisp agent silhouette contrast & grounding
      const ground = ctx.createLinearGradient(0, y + h - 34, 0, y + h);
      ground.addColorStop(0, 'rgba(8, 10, 14, 0)');
      ground.addColorStop(1, 'rgba(8, 10, 14, 0.65)');
      ctx.fillStyle = ground;
      ctx.fillRect(x, y + h - 34, w, 34);

      // Animated live overlays on top of crisp painted interiors
      if (room.type === 'command') {
        const pulse = 0.14 + 0.08 * Math.sin(t * 2.4);
        const halo = ctx.createRadialGradient(x + w * 0.5, y + h * 0.46, 6, x + w * 0.5, y + h * 0.46, 48);
        halo.addColorStop(0, `rgba(103, 232, 249, ${pulse})`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'research' || room.type === 'vault') {
        ctx.fillStyle = 'rgba(204, 251, 241, 0.72)';
        for (let i = 0; i < 6; i += 1) {
          const bx = x + 36 + i * ((w - 72) / 5);
          const by = y + h - 12 - (((t * 18 + i * 21 + room.specimenSeed) % (h - 22)));
          ctx.beginPath();
          ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (room.type === 'power' || room.type === 'zeropoint') {
        const pulse = 0.18 + 0.14 * Math.sin(t * 4.2);
        const halo = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, 4, x + w * 0.5, y + h * 0.5, 58);
        halo.addColorStop(0, `rgba(96, 165, 250, ${pulse})`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(x, y, w, h);
      } else if (room.type === 'transit') {
        this.drawMaglevOverlay(ctx, x, y, w, h, sim, room, t);
      } else if (room.type === 'training') {
        // Subtle cyan firing-range pulse on the left holographic alien targets
        const shotCycle = (t * 2.1 + room.specimenSeed) % 1;
        if (shotCycle < 0.22) {
          const flash = (1 - shotCycle / 0.22) * 0.38;
          const beam = ctx.createLinearGradient(x + w * 0.14, y + h * 0.45, x + w * 0.03, y + h * 0.42);
          beam.addColorStop(0, `rgba(103, 232, 249, ${flash})`);
          beam.addColorStop(1, 'rgba(34, 211, 238, 0)');
          ctx.fillStyle = beam;
          ctx.fillRect(x, y + h * 0.28, w * 0.22, h * 0.35);
        }
        // Subtle sweeping telemetry scanline on right display console
        const scanY = y + h * (0.28 + 0.42 * ((t * 0.45) % 1));
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.fillRect(x + w * 0.72, scanY, w * 0.24, 2);
      } else if (room.type === 'armory') {
        // Saucer propulsion core pulse in center bay
        const coreGlow = 0.18 + 0.14 * Math.sin(t * 3.8 + room.specimenSeed);
        const halo = ctx.createRadialGradient(x + w * 0.54, y + h * 0.48, 4, x + w * 0.54, y + h * 0.48, 46);
        halo.addColorStop(0, `rgba(56, 189, 248, ${coreGlow})`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(x, y, w, h);
        // Weapon case shimmer sweep
        const sweepX = x + ((t * 42 + room.specimenSeed) % (w * 0.32));
        ctx.fillStyle = 'rgba(207, 250, 254, 0.12)';
        ctx.fillRect(sweepX, y + 10, 12, h - 24);
      } else if (room.type === 'memory') {
        // Iconic periodic Neuralyzer optical flash pulse inside center booth
        const flashPhase = (t * 0.55 + room.specimenSeed * 0.13) % 3.2;
        if (flashPhase < 0.32) {
          const alpha = Math.pow(1 - flashPhase / 0.32, 2) * 0.62;
          const booth = ctx.createRadialGradient(x + w * 0.5, y + h * 0.46, 2, x + w * 0.5, y + h * 0.46, w * 0.42);
          booth.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          booth.addColorStop(0.45, `rgba(186, 230, 253, ${alpha * 0.55})`);
          booth.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = booth;
          ctx.fillRect(x, y, w, h);
        }
      } else if (room.type === 'hangar') {
        // Sweeping runway beacon lights along bay floor
        for (let i = 0; i < 6; i += 1) {
          const activeIdx = Math.floor(t * 4) % 6;
          ctx.fillStyle = i === activeIdx ? 'rgba(96, 165, 250, 0.85)' : 'rgba(56, 189, 248, 0.2)';
          ctx.fillRect(x + 26 + i * ((w - 52) / 5), y + h - 8, 12, 3);
        }
        const craftGlow = 0.2 + 0.12 * Math.sin(t * 3.1);
        const halo = ctx.createRadialGradient(x + w * 0.54, y + h * 0.48, 6, x + w * 0.54, y + h * 0.48, 64);
        halo.addColorStop(0, `rgba(125, 211, 252, ${craftGlow})`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(x, y, w, h);
      }
    } else {
      switch (room.type) {
        case 'lobby':
          this.drawLobby(ctx, x, y, w, h, t);
          break;
        case 'hallway':
          this.drawHallway(ctx, x, y, w, h);
          break;
        case 'command':
          this.drawCommandCenter(ctx, x, y, w, h, room, t);
          break;
        case 'training':
        case 'armory':
        case 'memory':
        case 'hangar':
          this.drawCommandCenter(ctx, x, y, w, h, room, t);
          break;
        case 'quarters':
          this.drawQuarters(ctx, x, y, w, h, room);
          break;
        case 'mess':
          this.drawMessHall(ctx, x, y, w, h);
          break;
        case 'utilities':
          this.drawPowerCore(ctx, x, y, w, h, t);
          break;
        case 'research':
          this.drawResearchLab(ctx, x, y, w, h, room, t);
          break;
        case 'transit':
          this.drawTransitHub(ctx, x, y, w, h, sim, room, t);
          break;
        case 'power':
          this.drawPowerCore(ctx, x, y, w, h, t);
          break;
        case 'reptilian':
          this.drawReptilianChambers(ctx, x, y, w, h, t);
          break;
        case 'embassy':
          this.drawGreyEmbassy(ctx, x, y, w, h, t);
          break;
        case 'vault':
          this.drawBioStasisVault(ctx, x, y, w, h, room, t);
          break;
        case 'zeropoint':
          this.drawZeroPointCore(ctx, x, y, w, h, t);
          break;
      }
    }

    // Low-power dim flicker overlay
    if (!room.powered) {
      const flicker = 0.45 + 0.15 * Math.sin(t * 14 + room.specimenSeed);
      ctx.fillStyle = `rgba(10, 6, 4, ${flicker})`;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#F59E0B';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('LOW PWR', x + w - 8, y + 14);
    }

    // Crisp recognizable brass room placard in top-left corner
    if (def.plateLabel) {
      ctx.font = '600 9px "JetBrains Mono", monospace';
      const labelW = ctx.measureText(def.plateLabel).width + 10;
      ctx.fillStyle = 'rgba(11, 13, 17, 0.78)';
      ctx.fillRect(x + 5, y + 5, labelW, 14);
      ctx.strokeStyle = def.accentHex + '88';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(x + 5, y + 5, labelW, 14);
      ctx.fillStyle = def.accentHex;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.plateLabel, x + 10, y + 12.2);
      ctx.textBaseline = 'alphabetic';
    }

    // Tier indicator chevrons (subtle brass dots on top-right)
    if (room.level > 1) {
      for (let i = 0; i < room.level - 1; i += 1) {
        ctx.fillStyle = '#EAB656';
        ctx.fillRect(x + w - 10 - i * 8, y + 7, 5, 5);
      }
    }

    // Subtle recessed steel/stone room border
    ctx.strokeStyle = 'rgba(212, 162, 78, 0.34)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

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
    const isThisHub = sim.train.hubRoomId === room.id;
    const trainOffset = isThisHub ? sim.train.xOffset : -1.8;
    if (isThisHub && sim.train.phase !== 'away') {
      const trainW = w * 0.78;
      const trainH = 31;
      const tx = x + (w - trainW) * 0.5 + trainOffset * w;
      const ty = y + h - 12 - trainH;

      const uGlow = ctx.createLinearGradient(tx, ty + trainH - 4, tx, ty + trainH + 12);
      uGlow.addColorStop(0, 'rgba(34, 211, 238, 0.8)');
      uGlow.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = uGlow;
      ctx.fillRect(tx + 12, ty + trainH - 2, trainW - 24, 12);

      const bodyGrad = ctx.createLinearGradient(tx, ty, tx, ty + trainH);
      bodyGrad.addColorStop(0, '#F1F5F9');
      bodyGrad.addColorStop(0.55, '#94A3B8');
      bodyGrad.addColorStop(1, '#334155');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(tx + 20, ty);
      ctx.lineTo(tx + trainW - 26, ty);
      ctx.quadraticCurveTo(tx + trainW + 10, ty + 6, tx + trainW, ty + trainH);
      ctx.lineTo(tx + 4, ty + trainH);
      ctx.quadraticCurveTo(tx - 6, ty + 8, tx + 20, ty);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FDE68A';
      for (let wx = tx + 26; wx < tx + trainW - 36; wx += 22) {
        ctx.fillRect(wx, ty + 9, 14, 7);
      }
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(tx + 12, ty + trainH - 6, trainW - 24, 2.5);
    } else if (Math.sin(t * 2.2) > 0.2) {
      ctx.fillStyle = 'rgba(11, 13, 17, 0.7)';
      ctx.fillRect(x + w * 0.5 - 52, y + 8, 104, 14);
      ctx.fillStyle = '#67E8F9';
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MAGLEV EN ROUTE', x + w * 0.5, y + 18);
    }
  }

  private drawLobby(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#2C2824');
    bg.addColorStop(1, '#1A1715');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Armored concrete awning overhead
    ctx.fillStyle = '#3B3732';
    ctx.fillRect(x, y, w, 12);
    ctx.fillStyle = '#D4A24E';
    ctx.fillRect(x, y + 12, w, 2);

    // Warm entrance bay glow
    const glow = ctx.createRadialGradient(x + w * 0.5, y + h * 0.6, 8, x + w * 0.5, y + h * 0.6, w * 0.45);
    glow.addColorStop(0, 'rgba(234, 182, 86, 0.3)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);

    // Blast door & security desk
    ctx.fillStyle = '#1E242B';
    ctx.fillRect(x + w - 78, y + 26, 54, h - 26);
    ctx.strokeStyle = '#9C7B42';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + w - 78, y + 26, 54, h - 26);
    // Amber caution strip
    ctx.fillStyle = '#D4A24E';
    ctx.fillRect(x + w - 74, y + 26, 46, 3);

    // Reception terminal
    ctx.fillStyle = '#332C24';
    ctx.fillRect(x + 28, y + h - 20, 62, 20);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x + 36, y + h - 30, 18, 10);

    // Label banner
    ctx.fillStyle = 'rgba(234, 182, 86, 0.85)';
    ctx.font = '600 10px "Cinzel", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('OUTPOST ENTRY', x + 16, y + 26);

    // Subtle scanner beam
    const scanX = x + 30 + ((t * 25) % 45);
    ctx.fillStyle = 'rgba(45, 212, 191, 0.25)';
    ctx.fillRect(scanX, y + 32, 2, h - 32);
  }

  private drawHallway(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1D1B1A');
    bg.addColorStop(1, '#141312');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Concrete ribs
    ctx.fillStyle = '#2B2825';
    for (let rx = x + 12; rx < x + w; rx += 38) {
      ctx.fillRect(rx, y, 8, h);
    }
    // Floor runner
    ctx.fillStyle = '#383028';
    ctx.fillRect(x, y + h - 5, w, 5);
    // Warm overhead strip
    ctx.fillStyle = 'rgba(234, 182, 86, 0.55)';
    ctx.fillRect(x + w * 0.2, y + 4, w * 0.6, 2);
  }

  private drawCommandCenter(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, _room: PlacedRoom, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#151E2B');
    bg.addColorStop(0.55, '#1B2532');
    bg.addColorStop(1, '#0F141D');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Wall displays left & right
    ctx.fillStyle = 'rgba(30, 58, 92, 0.75)';
    ctx.fillRect(x + 24, y + 14, 72, 28);
    ctx.fillRect(x + w - 96, y + 14, 72, 28);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 24, y + 14, 72, 28);
    ctx.strokeRect(x + w - 96, y + 14, 72, 28);

    // Crimson/gold base banners flanking globe
    const bannerXs = [x + 114, x + w - 128];
    for (const bx of bannerXs) {
      ctx.fillStyle = '#5C1C22';
      ctx.fillRect(bx, y + 6, 14, 34);
      ctx.fillStyle = '#D4A24E';
      ctx.beginPath();
      ctx.arc(bx + 7, y + 22, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center Holographic Earth Globe (iconic centerpiece from image 01!)
    const gx = x + w * 0.5;
    const gy = y + h * 0.45;
    const r = 24;

    const halo = ctx.createRadialGradient(gx, gy, 4, gx, gy, r * 2.1);
    halo.addColorStop(0, 'rgba(56, 189, 248, 0.48)');
    halo.addColorStop(0.5, 'rgba(45, 212, 191, 0.16)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(gx, gy, r * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Globe sphere
    const gFill = ctx.createRadialGradient(gx - 6, gy - 6, 2, gx, gy, r);
    gFill.addColorStop(0, 'rgba(186, 230, 253, 0.85)');
    gFill.addColorStop(0.6, 'rgba(14, 165, 233, 0.45)');
    gFill.addColorStop(1, 'rgba(7, 89, 133, 0.55)');
    ctx.fillStyle = gFill;
    ctx.beginPath();
    ctx.arc(gx, gy, r, 0, Math.PI * 2);
    ctx.fill();

    // Rotating wireframe arcs
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(gx, gy, r, r * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      const rx = Math.abs(Math.cos(t * 0.45 + (i * Math.PI) / 3)) * r;
      ctx.beginPath();
      ctx.ellipse(gx, gy, Math.max(1.5, rx), r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Animated continents blip
    ctx.fillStyle = 'rgba(110, 231, 183, 0.72)';
    const shift = ((t * 14) % (r * 1.4)) - r * 0.7;
    ctx.beginPath();
    ctx.arc(gx + shift * 0.65, gy - 5, 5, 0, Math.PI * 2);
    ctx.arc(gx + shift * 0.65 + 4, gy + 5, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Curved brass/slate control consoles along bottom
    ctx.fillStyle = '#242934';
    ctx.fillRect(x + 14, y + h - 18, w - 28, 18);
    ctx.fillStyle = '#D4A24E';
    ctx.fillRect(x + 14, y + h - 19, w - 28, 1.5);
    // Tiny glowing console dots
    for (let cx = x + 28; cx < x + w - 28; cx += 22) {
      ctx.fillStyle = (Math.floor(cx + t * 4) % 3 === 0) ? '#38BDF8' : '#EAB656';
      ctx.fillRect(cx, y + h - 14, 10, 4);
    }
  }

  private drawQuarters(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, _room: PlacedRoom): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#2B2219');
    bg.addColorStop(1, '#1A140F');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Warm brass ceiling lamps
    const lamps = [x + w * 0.25, x + w * 0.75];
    for (const lx of lamps) {
      const pool = ctx.createRadialGradient(lx, y + 18, 4, lx, y + 36, 56);
      pool.addColorStop(0, 'rgba(244, 188, 92, 0.34)');
      pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pool;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = '#1E1A16';
      ctx.fillRect(lx - 1, y, 2, 11);
      ctx.fillStyle = '#D4A24E';
      ctx.beginPath();
      ctx.moveTo(lx - 9, y + 14);
      ctx.lineTo(lx + 9, y + 14);
      ctx.lineTo(lx + 5, y + 10);
      ctx.lineTo(lx - 5, y + 10);
      ctx.closePath();
      ctx.fill();
    }

    // Two-tier wooden bunk beds
    const bunkPositions = [x + 18, x + w * 0.5 + 8];
    for (const bx of bunkPositions) {
      const bw = 64;
      // Frame posts
      ctx.fillStyle = '#5B4028';
      ctx.fillRect(bx, y + 26, 4, h - 26);
      ctx.fillRect(bx + bw - 4, y + 26, 4, h - 26);
      // Lower & upper mattresses
      for (const my of [y + h - 18, y + h - 40]) {
        ctx.fillStyle = '#6E5034';
        ctx.fillRect(bx + 2, my + 7, bw - 4, 4);
        ctx.fillStyle = '#4B5563'; // blanket
        ctx.fillRect(bx + 6, my, bw - 22, 8);
        ctx.fillStyle = '#E5DFD3'; // pillow
        ctx.fillRect(bx + bw - 18, my + 1, 12, 6);
      }
    }
  }

  private drawMessHall(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#2F2217');
    bg.addColorStop(1, '#1A130D');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Overhead warm pendant pool
    for (let lx = x + 48; lx < x + w - 20; lx += 82) {
      const pool = ctx.createRadialGradient(lx, y + 22, 4, lx, y + 40, 62);
      pool.addColorStop(0, 'rgba(244, 178, 86, 0.36)');
      pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pool;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = '#181410';
      ctx.fillRect(lx - 1, y, 2, 13);
      ctx.fillStyle = '#C99640';
      ctx.beginPath();
      ctx.moveTo(lx - 12, y + 17);
      ctx.lineTo(lx + 12, y + 17);
      ctx.lineTo(lx + 6, y + 12);
      ctx.lineTo(lx - 6, y + 12);
      ctx.closePath();
      ctx.fill();
    }

    // Crimson emblem banner
    ctx.fillStyle = '#5C1C22';
    ctx.fillRect(x + w * 0.5 - 10, y + 6, 20, 32);
    ctx.fillStyle = '#EAB656';
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + 21, 5, 0, Math.PI * 2);
    ctx.fill();

    // Dining tables
    for (let tx = x + 22; tx < x + w - 42; tx += 74) {
      ctx.fillStyle = '#6B4629';
      ctx.fillRect(tx, y + h - 22, 52, 5);
      ctx.fillStyle = '#3B2718';
      ctx.fillRect(tx + 8, y + h - 17, 4, 17);
      ctx.fillRect(tx + 40, y + h - 17, 4, 17);
      // Warm plates / mugs
      ctx.fillStyle = '#EAE0CC';
      ctx.fillRect(tx + 10, y + h - 24, 8, 2);
      ctx.fillRect(tx + 34, y + h - 24, 8, 2);
    }
  }

  private drawResearchLab(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#0E2429');
    bg.addColorStop(1, '#091519');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // 5 glowing turquoise specimen tanks (matching Research Labs level 03!)
    const tankCount = Math.max(3, Math.floor((w - 28) / 56));
    const spacing = (w - 28) / tankCount;

    for (let i = 0; i < tankCount; i += 1) {
      const tx = x + 14 + i * spacing + 4;
      const tw = spacing - 10;
      const ty = y + 8;
      const th = h - 20;

      // Tank ambient glow
      const tg = ctx.createLinearGradient(tx, ty, tx, ty + th);
      tg.addColorStop(0, 'rgba(45, 212, 191, 0.52)');
      tg.addColorStop(0.5, 'rgba(14, 165, 233, 0.42)');
      tg.addColorStop(1, 'rgba(13, 148, 136, 0.58)');
      ctx.fillStyle = tg;
      ctx.fillRect(tx, ty, tw, th);

      // Tank metallic caps
      ctx.fillStyle = '#2B353C';
      ctx.fillRect(tx - 2, ty - 3, tw + 4, 5);
      ctx.fillRect(tx - 2, ty + th - 2, tw + 4, 5);

      // Specimen silhouettes bobbing gently inside
      const cx = tx + tw * 0.5;
      const cy = ty + th * 0.5 + Math.sin(t * 1.6 + i * 1.4 + room.specimenSeed) * 3.5;
      const kind = (i + room.specimenSeed) % 4;
      ctx.fillStyle = 'rgba(10, 44, 52, 0.72)';
      ctx.strokeStyle = 'rgba(167, 243, 208, 0.65)';
      ctx.lineWidth = 1.1;

      if (kind === 0) {
        // Jellyfish specimen
        ctx.beginPath();
        ctx.arc(cx, cy - 6, 9, Math.PI, 0);
        ctx.fill();
        for (let k = -6; k <= 6; k += 4) {
          ctx.beginPath();
          ctx.moveTo(cx + k, cy - 6);
          ctx.quadraticCurveTo(cx + k + Math.sin(t * 3 + k) * 3, cy + 5, cx + k, cy + 16);
          ctx.stroke();
        }
      } else if (kind === 1) {
        // Coiled serpent specimen
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy + 16);
        ctx.bezierCurveTo(cx + 12, cy + 6, cx - 12, cy - 8, cx + 4, cy - 16);
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(20, 74, 68, 0.85)';
        ctx.stroke();
        ctx.lineWidth = 1.2;
      } else if (kind === 2) {
        // Radial star entity
        for (let a = 0; a < 8; a += 1) {
          const ang = (a / 8) * Math.PI * 2 + t * 0.2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ang) * 12, cy + Math.sin(ang) * 12);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#CCFBF1';
        ctx.fill();
      } else {
        // Grey alien silhouette
        ctx.beginPath();
        ctx.ellipse(cx, cy - 8, 6.5, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx, cy + 8, 4.5, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rising bubbles
      ctx.fillStyle = 'rgba(224, 242, 254, 0.6)';
      const by = ty + th - (((t * 18 + i * 19) % (th - 6)) + 3);
      ctx.beginPath();
      ctx.arc(tx + 8 + ((i * 7) % Math.max(8, tw - 12)), by, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lab floor console strip
    ctx.fillStyle = '#14262E';
    ctx.fillRect(x, y + h - 10, w, 10);
  }

  private drawTransitHub(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, sim: GameSimulation, room: PlacedRoom, t: number): void {
    // Arched subterranean tunnel backdrop
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1B2028');
    bg.addColorStop(1, '#10141A');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Warm arched tunnel rings
    ctx.strokeStyle = 'rgba(234, 182, 86, 0.32)';
    ctx.lineWidth = 3;
    for (let rx = x + 36; rx < x + w; rx += 74) {
      ctx.beginPath();
      ctx.arc(rx, y + h - 2, 42, Math.PI, 0);
      ctx.stroke();
    }

    // Glowing teal rail bed
    ctx.fillStyle = 'rgba(34, 211, 238, 0.45)';
    ctx.fillRect(x, y + h - 12, w, 3);
    ctx.fillStyle = '#262C36';
    ctx.fillRect(x, y + h - 9, w, 9);

    // Overhead teal transit light bar
    ctx.fillStyle = 'rgba(45, 212, 191, 0.55)';
    ctx.fillRect(x + 12, y + 6, w - 24, 2.5);

    // Sleek silver Maglev bullet train rushing through tunnel!
    const isThisHub = sim.train.hubRoomId === room.id;
    const trainOffset = isThisHub ? sim.train.xOffset : -1.8;
    if (isThisHub && sim.train.phase !== 'away') {
      const trainW = w * 0.78;
      const trainH = 29;
      const tx = x + (w - trainW) * 0.5 + trainOffset * w;
      const ty = y + h - 12 - trainH;

      // Teal under-glow
      const uGlow = ctx.createLinearGradient(tx, ty + trainH - 4, tx, ty + trainH + 10);
      uGlow.addColorStop(0, 'rgba(34, 211, 238, 0.75)');
      uGlow.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = uGlow;
      ctx.fillRect(tx + 12, ty + trainH - 2, trainW - 24, 12);

      // Metallic silver body with bullet nose
      const bodyGrad = ctx.createLinearGradient(tx, ty, tx, ty + trainH);
      bodyGrad.addColorStop(0, '#E2E8F0');
      bodyGrad.addColorStop(0.5, '#94A3B8');
      bodyGrad.addColorStop(1, '#334155');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(tx + 18, ty);
      ctx.lineTo(tx + trainW - 24, ty);
      ctx.quadraticCurveTo(tx + trainW + 8, ty + 4, tx + trainW, ty + trainH);
      ctx.lineTo(tx + 4, ty + trainH);
      ctx.quadraticCurveTo(tx - 6, ty + 8, tx + 18, ty);
      ctx.closePath();
      ctx.fill();

      // Warm lit windows
      ctx.fillStyle = '#FDE68A';
      for (let wx = tx + 26; wx < tx + trainW - 36; wx += 22) {
        ctx.fillRect(wx, ty + 9, 14, 7);
      }
      // Cyan racing stripe
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(tx + 12, ty + trainH - 6, trainW - 24, 2.5);
    } else {
      // Quiet next-train indicator on archway
      ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      const blink = Math.sin(t * 2) > 0 ? 'MAGLEV EN ROUTE' : 'PLATFORM READY';
      ctx.fillText(blink, x + w * 0.5, y + 22);
    }
  }

  private drawPowerCore(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1B202A');
    bg.addColorStop(1, '#0E1218');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Thick brushed-steel side conduits (matching level 05 Power Core!)
    ctx.fillStyle = '#5B626E';
    ctx.fillRect(x + 6, y + 18, w * 0.34, 12);
    ctx.fillRect(x + w * 0.66 - 6, y + 18, w * 0.34, 12);
    ctx.fillRect(x + 12, y + 40, w * 0.28, 9);
    ctx.fillRect(x + w * 0.72 - 12, y + 40, w * 0.28, 9);
    // Metallic highlights
    ctx.fillStyle = '#9CA3AF';
    ctx.fillRect(x + 6, y + 20, w * 0.34, 2.5);
    ctx.fillRect(x + w * 0.66 - 6, y + 20, w * 0.34, 2.5);

    // Central reactor housing
    const cx = x + w * 0.5;
    const cy = y + h * 0.48;
    const pulse = 0.85 + 0.15 * Math.sin(t * 4.2);

    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 78);
    glow.addColorStop(0, `rgba(96, 165, 250, ${0.7 * pulse})`);
    glow.addColorStop(0.45, `rgba(37, 99, 235, ${0.32 * pulse})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);

    // Housing steel pillars
    ctx.fillStyle = '#2F3640';
    ctx.fillRect(cx - 38, y + 4, 76, h - 8);
    ctx.fillStyle = '#4B5563';
    ctx.fillRect(cx - 44, y + 10, 88, 6);
    ctx.fillRect(cx - 44, y + h - 18, 88, 8);

    // Glowing blue fusion core window
    ctx.fillStyle = `rgba(56, 189, 248, ${0.9 * pulse})`;
    ctx.fillRect(cx - 22, y + 20, 44, 30);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(cx - 10, y + 24, 20, 22);

    // Golden catwalk railing
    ctx.strokeStyle = '#D4A24E';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 24, y + h - 18);
    ctx.lineTo(x + w - 24, y + h - 18);
    ctx.stroke();

    // Blue telemetry consoles along corners
    ctx.fillStyle = '#0EA5E9';
    ctx.fillRect(x + 18, y + h - 14, 24, 8);
    ctx.fillRect(x + w - 42, y + h - 14, 24, 8);
  }

  private drawReptilianChambers(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    // Rich opulent warm golden vaulted chamber (matching level 06!)
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#33240E');
    bg.addColorStop(0.55, '#261B0A');
    bg.addColorStop(1, '#1A1207');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Golden ambient glow from chandeliers
    const g = ctx.createRadialGradient(x + w * 0.5, y + 24, 8, x + w * 0.5, y + 36, w * 0.55);
    g.addColorStop(0, 'rgba(234, 182, 86, 0.45)');
    g.addColorStop(0.6, 'rgba(180, 122, 34, 0.16)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    // Gilded marble columns & vaulted arches
    const archCount = Math.max(3, Math.floor(w / 72));
    const archW = w / archCount;
    for (let i = 0; i < archCount; i += 1) {
      const ax = x + i * archW;
      // Arched recess
      ctx.strokeStyle = '#C9963B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ax + archW * 0.5, y + 34, archW * 0.42, Math.PI, 0);
      ctx.stroke();

      // Column shaft
      ctx.fillStyle = '#8F6A28';
      ctx.fillRect(ax - 3, y + 22, 6, h - 22);
      ctx.fillStyle = '#EAB656';
      ctx.fillRect(ax - 5, y + 22, 10, 4);

      // Hanging miniature chandelier
      const lx = ax + archW * 0.5;
      const flicker = 0.8 + 0.2 * Math.sin(t * 3 + i * 1.7);
      ctx.fillStyle = `rgba(253, 224, 130, ${flicker})`;
      ctx.beginPath();
      ctx.arc(lx, y + 19, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center crimson & gold council banner
    ctx.fillStyle = '#6B1C22';
    ctx.fillRect(x + w * 0.5 - 12, y + 14, 24, 34);
    ctx.fillStyle = '#EAB656';
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + 28, 6, 0, Math.PI * 2);
    ctx.fill();

    // Ornate golden council round table in the center
    const tx = x + w * 0.5;
    ctx.fillStyle = '#B8842D';
    ctx.beginPath();
    ctx.ellipse(tx, y + h - 14, 48, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F5CC70';
    ctx.fillRect(tx - 16, y + h - 22, 32, 4);

    // Reflective gold marble floor sheen
    ctx.fillStyle = 'rgba(234, 182, 86, 0.22)';
    ctx.fillRect(x, y + h - 5, w, 5);
  }

  private drawGreyEmbassy(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1C2430');
    bg.addColorStop(1, '#10151D');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Sleek silver curved wall ribs
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const ox = x + 36 + i * ((w - 72) / 3);
      ctx.beginPath();
      ctx.moveTo(ox, y + h);
      ctx.quadraticCurveTo(ox, y + 12, x + w * 0.5, y + 4);
      ctx.stroke();
    }

    // Glowing cool diplomatic ring above table
    const cx = x + w * 0.5;
    const pulse = 0.7 + 0.3 * Math.sin(t * 2.2);
    ctx.strokeStyle = `rgba(186, 230, 253, ${pulse})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, y + 26, 36, 9, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Titanium diplomatic dais
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 44, y + h - 16, 88, 16);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(cx - 44, y + h - 16, 88, 3);
  }

  private drawBioStasisVault(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, room: PlacedRoom, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#0C1E22');
    bg.addColorStop(1, '#061114');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const pods = 4;
    const spacing = (w - 28) / pods;
    for (let i = 0; i < pods; i += 1) {
      const px = x + 16 + i * spacing;
      const pw = spacing - 10;
      const scanY = y + 12 + (((t * 24 + i * 17) % (h - 32)));
      ctx.fillStyle = 'rgba(20, 184, 166, 0.35)';
      ctx.fillRect(px, y + 10, pw, h - 22);
      ctx.strokeStyle = '#5EEAD4';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(px, y + 10, pw, h - 22);
      // Scan beam
      ctx.fillStyle = 'rgba(204, 251, 241, 0.8)';
      ctx.fillRect(px + 2, scanY, pw - 4, 2);
    }
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(x, y + h - 8, w, 8);
    void room;
  }

  private drawZeroPointCore(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number): void {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#0F1829');
    bg.addColorStop(1, '#070C14');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    const cx = x + w * 0.5;
    const cy = y + h * 0.48;
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 88);
    glow.addColorStop(0, 'rgba(147, 197, 253, 0.78)');
    glow.addColorStop(0.4, 'rgba(59, 130, 246, 0.35)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);

    // Spinning gyroscopic rings
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * (0.9 + i * 0.35) * (i % 2 === 0 ? 1 : -1));
      ctx.beginPath();
      ctx.ellipse(0, 0, 28 - i * 4, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawElevatorShaft(ctx: CanvasRenderingContext2D, shaft: ElevatorShaft, sim: GameSimulation, _t: number): void {
    const x = shaft.col * TILE_W;
    const topY = getFloorTopY(shaft.topFloor);
    const botY = getFloorBaseY(shaft.bottomFloor);
    const h = botY - topY;

    // Warm dark glass shaft backing
    const sg = ctx.createLinearGradient(x, topY, x + TILE_W, topY);
    sg.addColorStop(0, '#1B1610');
    sg.addColorStop(0.5, '#2C2214');
    sg.addColorStop(1, '#1B1610');
    ctx.fillStyle = sg;
    ctx.fillRect(x + 2, topY, TILE_W - 4, h);

    // Subtle vertical brass glow rails
    ctx.fillStyle = 'rgba(234, 182, 86, 0.48)';
    ctx.fillRect(x + 5, topY, 2.5, h);
    ctx.fillRect(x + TILE_W - 7.5, topY, 2.5, h);

    // Brass structural frame ribs at every floor
    for (let f = shaft.topFloor; f <= shaft.bottomFloor; f += 1) {
      const fy = getFloorTopY(f);
      ctx.fillStyle = '#9E7330';
      ctx.fillRect(x, fy, TILE_W, 4);
      ctx.fillStyle = 'rgba(244, 198, 108, 0.28)';
      ctx.fillRect(x + 8, fy + 4, TILE_W - 16, 2);

      // Waiting count indicator at floor landing
      const waiting = sim.agents.filter(
        (a) => a.elevatorId === shaft.id && a.state === 'waiting_elevator' && a.floor === f
      );
      if (waiting.length > 0) {
        const maxWait = Math.max(...waiting.map((w) => w.waitTime));
        ctx.fillStyle = maxWait > 9 ? '#EF4444' : maxWait > 5 ? '#F59E0B' : '#2DD4BF';
        ctx.beginPath();
        ctx.arc(x + TILE_W - 10, fy + 14, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw elevator cars
    for (const car of shaft.cars) {
      const carH = 44;
      const carW = TILE_W - 14;
      const cx = x + 7;
      const floorBase = getFloorBaseY(Math.floor(car.floorPos)) + (car.floorPos - Math.floor(car.floorPos)) * FLOOR_H;
      const cy = floorBase - carH;

      // Glowing amber cabin interior
      ctx.fillStyle = '#F5C469';
      ctx.fillRect(cx, cy, carW, carH);

      // Passenger silhouettes inside cabin
      const pCount = Math.min(4, car.passengerIds.length);
      for (let i = 0; i < pCount; i += 1) {
        ctx.fillStyle = '#1E1A15';
        ctx.fillRect(cx + 6 + i * 8, cy + 16, 5, 22);
        ctx.beginPath();
        ctx.arc(cx + 8.5 + i * 8, cy + 13, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sliding brass-tinted glass doors
      const doorHalf = (carW * 0.5) * (1 - car.doorOpen * 0.85);
      ctx.fillStyle = 'rgba(40, 32, 20, 0.45)';
      ctx.fillRect(cx, cy, doorHalf, carH);
      ctx.fillRect(cx + carW - doorHalf, cy, doorHalf, carH);

      // Outer cabin brass trim
      ctx.strokeStyle = '#EAB656';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, cy, carW, carH);
    }

    // Outer shaft border
    ctx.strokeStyle = 'rgba(212, 162, 78, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 1, topY, TILE_W - 2, h);
  }

  private drawAgent(ctx: CanvasRenderingContext2D, a: Agent, _t: number): void {
    const px = a.xCol * TILE_W;
    const baseY = getFloorBaseY(a.floor);
    const bob = a.state === 'waiting_elevator' ? 0 : Math.abs(Math.sin(a.walkPhase)) * 2.5;
    const y = baseY - bob;

    ctx.save();
    ctx.translate(px, y);

    if (a.species === 'operative') {
      // Crisp Men in Black tailored black suit, white shirt V, black tie & sunglasses
      ctx.fillStyle = '#090C11';
      ctx.fillRect(-3.6, -18, 7.2, 13);
      // White shirt collar triangle
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(-1.8, -18);
      ctx.lineTo(1.8, -18);
      ctx.lineTo(0, -13);
      ctx.closePath();
      ctx.fill();
      // Narrow black tie
      ctx.fillStyle = '#090C11';
      ctx.fillRect(-0.5, -17.5, 1, 5);
      // Trousers
      ctx.fillStyle = '#0B0E14';
      ctx.fillRect(-3, -6, 2.5, 6);
      ctx.fillRect(0.5, -6, 2.5, 6);
      // Head
      ctx.fillStyle = '#E2BFA2';
      ctx.beginPath();
      ctx.arc(0, -21, 3.3, 0, Math.PI * 2);
      ctx.fill();
      // Hair cap
      ctx.fillStyle = '#18181B';
      ctx.beginPath();
      ctx.arc(0, -22, 3.2, Math.PI, Math.PI * 2);
      ctx.fill();
      // Iconic dark MIB sunglasses
      ctx.fillStyle = '#020617';
      ctx.fillRect(-2.7, -21.8, 5.4, 1.8);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.fillRect(-2.2, -21.6, 1.1, 0.7);
      ctx.fillRect(0.8, -21.6, 1.1, 0.7);
    } else if (a.species === 'scientist') {
      // Crisp white lab coat
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(-4, -18, 8, 13);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-2.5, -6, 2, 6);
      ctx.fillRect(0.5, -6, 2, 6);
      ctx.fillStyle = '#E2BFA2';
      ctx.beginPath();
      ctx.arc(0, -21, 3.3, 0, Math.PI * 2);
      ctx.fill();
      // Tiny glowing cyan tablet
      ctx.fillStyle = '#2DD4BF';
      ctx.fillRect(a.facing * 4, -14, 2.5, 4);
    } else if (a.species === 'grey') {
      // Metallic Grey Envoy
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(-2.8, -16, 5.6, 11);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(-2.5, -5, 2, 5);
      ctx.fillRect(0.5, -5, 2, 5);
      // Iconic enlarged oval head
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.ellipse(0, -21, 4.4, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Dark almond eyes
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(-1.8, -21, 1.3, 2, -0.3, 0, Math.PI * 2);
      ctx.ellipse(1.8, -21, 1.3, 2, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Tall Reptilian Dignitary in gilded burgundy robes
      ctx.fillStyle = '#6E1D24';
      ctx.beginPath();
      ctx.moveTo(-5.5, 0);
      ctx.lineTo(-4, -21);
      ctx.lineTo(4, -21);
      ctx.lineTo(5.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#EAB656';
      ctx.fillRect(-1, -20, 2, 18);
      // Emerald reptilian head
      ctx.fillStyle = '#6E8F4E';
      ctx.beginPath();
      ctx.ellipse(0, -24.5, 4.2, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(a.facing * 1.5 - 0.5, -25.2, 1.4, 1.2);
    }

    // Impatience warning dot when waiting long at elevator
    if (a.state === 'waiting_elevator' && a.waitTime > 6) {
      ctx.fillStyle = a.waitTime > 10 ? '#EF4444' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(0, -31, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawCrossSectionLips(ctx: CanvasRenderingContext2D, _sim: GameSimulation): void {
    // Organic dark rock ledges separating every subterranean floor
    for (let f = 0; f <= MAX_FLOOR; f += 1) {
      const y = getFloorBaseY(f);
      ctx.fillStyle = '#231E1A';
      ctx.fillRect(0, y, WORLD_WIDTH, FLOOR_SLAB_H);
      // Subtle metallic floor edge highlight
      ctx.fillStyle = 'rgba(212, 162, 78, 0.22)';
      ctx.fillRect(0, y, WORLD_WIDTH, 1.5);
    }
  }

  private drawSelection(ctx: CanvasRenderingContext2D, sim: GameSimulation, t: number): void {
    const pulse = 0.75 + 0.25 * Math.sin(t * 5);
    if (sim.selectedRoomId) {
      const r = sim.rooms.find((rm) => rm.id === sim.selectedRoomId);
      if (r) {
        const x = r.col * TILE_W;
        const y = getFloorTopY(r.floor);
        const w = r.width * TILE_W;
        const h = FLOOR_H - FLOOR_SLAB_H;
        ctx.strokeStyle = `rgba(234, 182, 86, ${pulse})`;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);
      }
    } else if (sim.selectedShaftId) {
      const s = sim.shafts.find((sh) => sh.id === sim.selectedShaftId);
      if (s) {
        const x = s.col * TILE_W;
        const topY = getFloorTopY(s.topFloor);
        const h = getFloorBaseY(s.bottomFloor) - topY;
        ctx.strokeStyle = `rgba(234, 182, 86, ${pulse})`;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x - 1, topY - 1, TILE_W + 2, h + 2);
      }
    }
  }

  private drawHoverPreview(
    ctx: CanvasRenderingContext2D,
    sim: GameSimulation,
    tool: ToolType,
    hover: HoverCell
  ): void {
    const x = hover.col * TILE_W;
    const y = getFloorTopY(hover.floor);
    const h = FLOOR_H - FLOOR_SLAB_H;

    if (tool === 'demolish') {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2;
      ctx.fillRect(x, y, TILE_W, h);
      ctx.strokeRect(x, y, TILE_W, h);
      return;
    }

    if (tool === 'elevator') {
      const check = sim.canPlaceElevator(hover.floor, hover.col);
      ctx.fillStyle = check.ok ? 'rgba(234, 182, 86, 0.28)' : 'rgba(239, 68, 68, 0.24)';
      ctx.strokeStyle = check.ok ? '#EAB656' : '#EF4444';
      ctx.lineWidth = 2;
      ctx.fillRect(x, y, TILE_W, h);
      ctx.strokeRect(x, y, TILE_W, h);
      ctx.fillStyle = check.ok ? '#FEF3C7' : '#FECACA';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(check.ok ? `${check.cost}` : 'X', x + TILE_W / 2, y + h / 2);
      return;
    }

    const def = ROOM_CATALOG[tool as RoomType];
    if (!def) return;
    const check = sim.canPlaceRoom(def.type, hover.floor, hover.col);
    const w = def.width * TILE_W;
    ctx.fillStyle = check.ok ? 'rgba(45, 212, 191, 0.24)' : 'rgba(239, 68, 68, 0.24)';
    ctx.strokeStyle = check.ok ? '#2DD4BF' : '#EF4444';
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = check.ok ? '#CCFBF1' : '#FECACA';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      check.ok ? `${def.shortName} · ${def.cost.toLocaleString()} CR` : (check.reason ?? 'Blocked'),
      x + w * 0.5,
      y + h * 0.5 + 4
    );
  }

  private drawFloatingTexts(ctx: CanvasRenderingContext2D, sim: GameSimulation): void {
    ctx.save();
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (const ft of sim.floatingTexts) {
      const progress = ft.life / ft.maxLife;
      const alpha = 1 - progress;
      const px = ft.xCol * TILE_W;
      const py = getFloorTopY(ft.floor) + 18 - progress * 26;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = '#090B0E';
      ctx.fillText(ft.text, px + 1, py + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, px, py);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
