import {
  CustomSvgElementDef,
  buildSharedSvgDefs,
  escapeXml,
  isForbiddenDragonText,
  renderCartographicElement
} from './svgCartographyLibrary';

export type RegionZone =
  | 'west'
  | 'northwest'
  | 'north'
  | 'northeast'
  | 'east'
  | 'southeast'
  | 'south'
  | 'southwest'
  | 'center';

export interface BlueprintElementSpec {
  type: string;
  count?: number;
  placement?: 'exterior' | 'wall' | 'edge' | 'around_center' | 'interior' | 'center' | 'corridor_side';
  color?: 'blue' | 'violet' | 'gold' | 'emerald' | string;
  scale?: number;
}

export interface BlueprintRegion {
  id: string;
  name: string;
  zone: RegionZone;
  shape?: 'irregular_chamber' | 'corridor_hub' | 'entrance_funnel' | 'clearing' | 'plaza' | 'district';
  floorType?: 'rock' | 'mineralized' | 'dirt_gravel' | 'grass' | 'cobble' | 'sand' | 'snow';
  keepCenterClear?: boolean;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  elements: BlueprintElementSpec[];
}

export interface BlueprintConnection {
  fromRegionId: string;
  toRegionId: string;
  kind: 'tunnel' | 'narrow_passage' | 'trail' | 'street' | 'road' | 'bridge';
  width?: number;
  features?: BlueprintElementSpec[];
}

export interface BlueprintWaterBody {
  regionId?: string;
  kind: 'lake' | 'river' | 'pond' | 'puddle' | 'waterfall' | 'fountain' | 'swamp';
  hasBridge?: boolean;
  narrowPassageSide?: 'south' | 'north' | 'west' | 'east';
}

export interface MapBlueprint {
  title: string;
  mapType: 'regional' | 'tactical_grid';
  layoutKind: 'cave' | 'forest' | 'city' | 'village' | 'castle' | 'river' | 'ice';
  atmosphere?: string;
  regions: BlueprintRegion[];
  connections: BlueprintConnection[];
  waterBodies?: BlueprintWaterBody[];
  customSvgElements?: CustomSvgElementDef[];
  legendTitles?: string[];
}

interface PlacedItem {
  x: number;
  y: number;
  r: number;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function createRng(seed: number) {
  let s = seed || 1234567;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function getZoneGeometry(zone: RegionZone, totalRegions: number): { cx: number; cy: number; rx: number; ry: number } {
  const map: Record<RegionZone, { cx: number; cy: number; rx: number; ry: number }> = {
    west: { cx: 195, cy: 485, rx: 120, ry: 110 },
    northwest: { cx: 435, cy: 205, rx: 145, ry: 95 },
    north: { cx: 760, cy: 170, rx: 165, ry: 100 },
    northeast: { cx: 1085, cy: 195, rx: 175, ry: 112 },
    center: { cx: 715, cy: 465, rx: 205, ry: 160 },
    southwest: { cx: 360, cy: 710, rx: 145, ry: 100 },
    south: { cx: 720, cy: 740, rx: 165, ry: 100 },
    southeast: { cx: 1005, cy: 720, rx: 160, ry: 105 },
    east: { cx: 1365, cy: 455, rx: 185, ry: 170 }
  };
  const base = map[zone] || map.center;
  if (totalRegions <= 3 && zone === 'center') {
    return { ...base, rx: 250, ry: 190 };
  }
  return base;
}

function generateOrganicChamberPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rng: () => number,
  pointsCount = 22,
  openWestMouth = false
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < pointsCount; i++) {
    const angle = (i / pointsCount) * Math.PI * 2;
    let jitter = 0.86 + rng() * 0.28;
    let px = cx + Math.cos(angle) * rx * jitter;
    let py = cy + Math.sin(angle) * ry * jitter;
    if (openWestMouth && Math.cos(angle) < -0.55) {
      px = Math.min(px, 32);
      py = cy + Math.sin(angle) * (ry * 1.15);
    }
    px = Math.max(20, Math.min(1580, px));
    py = Math.max(45, Math.min(855, py));
    pts.push({ x: Math.round(px), y: Math.round(py) });
  }
  return pts;
}

function pointsToClosedSmoothPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length < 3) return '';
  let d = `M ${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % pts.length];
    const mx = Math.round((curr.x + next.x) / 2);
    const my = Math.round((curr.y + next.y) / 2);
    d += ` Q ${curr.x},${curr.y} ${mx},${my}`;
  }
  return d + ' Z';
}

function buildCurvedPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  bendOffset: number
): { d: string; mx: number; my: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = Math.round((x1 + x2) / 2 + nx * bendOffset);
  const my = Math.round((y1 + y2) / 2 + ny * bendOffset);
  return {
    d: `M ${Math.round(x1)},${Math.round(y1)} Q ${mx},${my} ${Math.round(x2)},${Math.round(y2)}`,
    mx,
    my
  };
}

function hasOverlap(x: number, y: number, r: number, placed: PlacedItem[]): boolean {
  for (const item of placed) {
    if (Math.hypot(x - item.x, y - item.y) < r + item.r) {
      return true;
    }
  }
  return false;
}

function getElementRadius(type?: string): number {
  const t = String(type || '').toLowerCase();
  if (t.includes('tavern') || t.includes('stable') || t.includes('ancient_tree')) return 56;
  if (t.includes('house_large') || t.includes('mountain')) return 44;
  if (t.includes('crystal_cluster') || t.includes('crystal_large') || t.includes('rock_large') || t.includes('tree')) return 34;
  if (t.includes('rock_column') || t.includes('fountain') || t.includes('wagon')) return 28;
  if (t.includes('pebbles') || t.includes('footprints') || t.includes('fragments') || t.includes('mineral')) return 14;
  return 22;
}

function isWalkableTerrainOrMark(type?: string): boolean {
  const t = String(type || '').toLowerCase();
  return (
    t.includes('soil') ||
    t.includes('dirt') ||
    t.includes('gravel') ||
    t.includes('grass') ||
    t.includes('sand') ||
    t.includes('mud') ||
    t.includes('snow') ||
    t.includes('moss') ||
    t.includes('fissure') ||
    t.includes('heat') ||
    t.includes('scorch') ||
    t.includes('claw') ||
    t.includes('footprints') ||
    t.includes('fragments') ||
    t.includes('mineral') ||
    t.includes('puddle') ||
    t.includes('pebbles') ||
    t.includes('rock_ring')
  );
}

export function composeCartographicSvg(
  blueprint: MapBlueprint,
  customCatalog: CustomSvgElementDef[] = []
): string {
  const width = 1600;
  const height = 900;
  const isTactical = blueprint.mapType === 'tactical_grid';
  const isCaveLike = blueprint.layoutKind === 'cave';
  const rng = createRng(hashSeed(`${blueprint.title}|${blueprint.layoutKind}|${blueprint.regions.length}`));

  const mergedCatalog = [...customCatalog, ...(blueprint.customSvgElements || [])];
  const defs = buildSharedSvgDefs();

  // Compute concrete geometry for every region
  const resolvedRegions = (blueprint.regions || [])
    .filter((r) => r && !isForbiddenDragonText(String(r.name || '')))
    .map((r, idx) => {
      const geo = getZoneGeometry(r.zone, (blueprint.regions || []).length);
      return {
        ...r,
        id: String(r.id || `reg-${idx + 1}`),
        name: String(r.name || `Região ${idx + 1}`),
        cx: typeof r.cx === 'number' ? r.cx : geo.cx,
        cy: typeof r.cy === 'number' ? r.cy : geo.cy,
        rx: typeof r.rx === 'number' ? r.rx : geo.rx,
        ry: typeof r.ry === 'number' ? r.ry : geo.ry
      };
    });

  const regionById = new Map<string, (typeof resolvedRegions)[number]>();
  for (const r of resolvedRegions) {
    regionById.set(r.id, r);
  }

  // Layers accumulator
  const layer1Background: string[] = [];
  const layer2SoilTexture: string[] = [];
  const layer3WaterAndNaturalGround: string[] = [];
  const layer4PathsAndChambers: string[] = [];
  const layer5Vegetation: string[] = [];
  const layer6StructuresAndRocks: string[] = [];
  const layer7ObjectsAndSpecials: string[] = [];
  const layer8DetailsAndGlows: string[] = [];
  const layer9TacticalGrid: string[] = [];
  const layer10Cartographic: string[] = [];

  const placedObstacles: PlacedItem[] = [];

  // -----------------------------------------------------------------------
  // LAYER 1 & 2: BASE TERRAIN & TEXTURE
  // -----------------------------------------------------------------------
  if (isCaveLike) {
    layer1Background.push(`<rect width="${width}" height="${height}" fill="url(#pat-rock-strata)" />`);
    // Subtle mountain massif ridges on the surrounding rock wall
    for (let i = 0; i < 14; i++) {
      const mx = Math.round(80 + rng() * 1440);
      const my = Math.round(70 + rng() * 760);
      const insideAnyRegion = resolvedRegions.some(
        (reg) => Math.hypot((mx - reg.cx) / (reg.rx * 1.15), (my - reg.cy) / (reg.ry * 1.15)) < 1
      );
      if (!insideAnyRegion) {
        layer2SoilTexture.push(
          `<path d="M${mx - 42},${my + 10} L${mx - 10},${my - 18} L${mx + 26},${my - 6} L${mx + 44},${my + 16}" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round" opacity="0.45" />`
        );
      }
    }
    // Organic rocky mountain opening & gravel approach on west if west entrance exists
    const westRegion = resolvedRegions.find((r) => r.zone === 'west' || r.shape === 'entrance_funnel');
    if (westRegion) {
      layer2SoilTexture.push(`
        <path d="M0,${westRegion.cy - 140} Q75,${westRegion.cy - 115} 150,${westRegion.cy - 82} L150,${westRegion.cy + 82} Q75,${westRegion.cy + 115} 0,${westRegion.cy + 140} Z" fill="#2c2623" opacity="0.88" />
        <path d="M0,${westRegion.cy - 54} Q85,${westRegion.cy - 16} 195,${westRegion.cy}" fill="none" stroke="#6b5442" stroke-width="52" stroke-linecap="round" opacity="0.65" />
        <path d="M0,${westRegion.cy - 52} Q85,${westRegion.cy - 16} 195,${westRegion.cy}" fill="none" stroke="#94a3b8" stroke-width="3" stroke-dasharray="6 14" opacity="0.38" />
      `);
    }
  } else if (blueprint.layoutKind === 'ice') {
    layer1Background.push(`<rect width="${width}" height="${height}" fill="#173356" />`);
    layer2SoilTexture.push(`<rect width="${width}" height="${height}" fill="#1e3a5f" opacity="0.5" />`);
  } else if (blueprint.layoutKind === 'castle') {
    layer1Background.push(`<rect width="${width}" height="${height}" fill="#2b2623" />`);
    layer2SoilTexture.push(`<rect width="${width}" height="${height}" fill="url(#pat-cobble)" opacity="0.65" />`);
  } else {
    // Forest, City, Village, River
    layer1Background.push(`<rect width="${width}" height="${height}" fill="url(#pat-grass-ground)" />`);
  }

  // -----------------------------------------------------------------------
  // LAYER 3 & 4: CONNECTED CORRIDORS / ROADS + CHAMBERS / PLAZAS
  // -----------------------------------------------------------------------
  const resolvedConnections = (blueprint.connections || []).map((conn, idx) => {
    const fromR = regionById.get(conn.fromRegionId);
    const toR = regionById.get(conn.toRegionId);
    if (!fromR || !toR) return null;
    const bend = (idx % 2 === 0 ? 1 : -1) * (32 + (idx % 3) * 18);
    const curve = buildCurvedPath(fromR.cx, fromR.cy, toR.cx, toR.cy, bend);
    return { conn, fromR, toR, curve };
  }).filter((item): item is NonNullable<typeof item> => Boolean(item));

  if (isCaveLike) {
    // Pass A: Dark outer wall rim for corridors + chambers
    for (const item of resolvedConnections) {
      const w = item.conn.kind === 'narrow_passage' ? 56 : item.conn.width || 88;
      layer4PathsAndChambers.push(
        `<path d="${item.curve.d}" fill="none" stroke="#060913" stroke-width="${w + 26}" stroke-linecap="round" />`
      );
      layer4PathsAndChambers.push(
        `<path d="${item.curve.d}" fill="none" stroke="#3b4966" stroke-width="${w + 12}" stroke-linecap="round" />`
      );
    }

    const chamberPaths = resolvedRegions.map((r, idx) => {
      const pts = generateOrganicChamberPoints(
        r.cx,
        r.cy,
        r.rx,
        r.ry,
        createRng(hashSeed(r.id + r.name + idx)),
        24,
        r.zone === 'west' || r.shape === 'entrance_funnel'
      );
      const pathD = pointsToClosedSmoothPath(pts);
      return { region: r, pathD, pts };
    });

    for (const ch of chamberPaths) {
      layer4PathsAndChambers.push(
        `<path d="${ch.pathD}" fill="#060913" stroke="#060913" stroke-width="24" stroke-linejoin="round" />`
      );
      layer4PathsAndChambers.push(
        `<path d="${ch.pathD}" fill="#3b4966" stroke="#475569" stroke-width="10" stroke-linejoin="round" />`
      );
    }

    // Pass B: Walkable cavern interior floor (corridors first, then chambers on top so chambers look seamless)
    for (const item of resolvedConnections) {
      const w = item.conn.kind === 'narrow_passage' ? 46 : item.conn.width || 76;
      layer4PathsAndChambers.push(
        `<path d="${item.curve.d}" fill="none" stroke="url(#pat-cavern-floor)" stroke-width="${w}" stroke-linecap="round" />`
      );
      // Subtle worn gravel track along corridor without cutting across chamber interiors
      layer4PathsAndChambers.push(
        `<path d="${item.curve.d}" fill="none" stroke="#64748b" stroke-width="6" stroke-dasharray="10 14" opacity="0.28" />`
      );
    }
    for (const ch of chamberPaths) {
      const fill =
        ch.region.floorType === 'mineralized'
          ? '#243552'
          : ch.region.floorType === 'dirt_gravel'
          ? '#423934'
          : 'url(#pat-cavern-floor)';
      layer4PathsAndChambers.push(`<path d="${ch.pathD}" fill="${fill}" />`);
    }

    // Place corridor-specific features (e.g. claw marks on corridor rock edges, embedded crystals, heated stones)
    for (const item of resolvedConnections) {
      if (!Array.isArray(item.conn.features) || item.conn.features.length === 0) continue;
      const dx = item.toR.cx - item.fromR.cx;
      const dy = item.toR.cy - item.fromR.cy;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      let fIdx = 0;
      for (const feat of item.conn.features) {
        if (!feat) continue;
        const featType = String(feat.type || (feat as any).kind || (feat as any).name || '').trim();
        if (!featType || isForbiddenDragonText(featType)) continue;
        const count = Math.max(1, Math.min(8, feat.count || 2));
        for (let k = 0; k < count; k++) {
          const t = 0.28 + (k / Math.max(1, count - 1 || 1)) * 0.44;
          const bx = item.fromR.cx + dx * t;
          const by = item.fromR.cy + dy * t;
          const side = (fIdx % 2 === 0 ? 1 : -1) * (feat.placement === 'wall' ? 24 : 16);
          const px = bx + nx * side;
          const py = by + ny * side;
          const markup = renderCartographicElement(
            featType,
            { x: px, y: py, scale: feat.scale ?? 0.85, rotation: rng() * 360, variant: fIdx, color: feat.color },
            mergedCatalog
          );
          if (markup) {
            if (isWalkableTerrainOrMark(featType)) layer3WaterAndNaturalGround.push(markup);
            else layer7ObjectsAndSpecials.push(markup);
          }
          fIdx++;
        }
      }
    }
  } else {
    // Outdoor: City / Village / Forest / River
    for (const r of resolvedRegions) {
      if (r.shape === 'plaza' || r.floorType === 'cobble') {
        layer4PathsAndChambers.push(
          `<ellipse cx="${r.cx}" cy="${r.cy}" rx="${Math.round(r.rx * 0.72)}" ry="${Math.round(r.ry * 0.72)}" fill="url(#pat-cobble)" stroke="#78716c" stroke-width="4" />`
        );
      } else if (r.shape === 'clearing' || r.floorType === 'dirt_gravel') {
        layer4PathsAndChambers.push(
          `<ellipse cx="${r.cx}" cy="${r.cy}" rx="${Math.round(r.rx * 0.78)}" ry="${Math.round(r.ry * 0.78)}" fill="#5c4738" opacity="0.52" />`
        );
      }
    }

    for (const item of resolvedConnections) {
      const isStreet = item.conn.kind === 'street' || blueprint.layoutKind === 'city';
      const w = item.conn.width || (isStreet ? 42 : 28);
      layer4PathsAndChambers.push(
        `<path d="${item.curve.d}" fill="none" stroke="${isStreet ? '#3b3734' : '#6b4f3a'}" stroke-width="${w + 8}" stroke-linecap="round" />`
      );
      layer4PathsAndChambers.push(
        `<path d="${item.curve.d}" fill="none" stroke="${isStreet ? 'url(#pat-cobble)' : '#8c694d'}" stroke-width="${w}" stroke-linecap="round" />`
      );
    }
  }

  // -----------------------------------------------------------------------
  // LAYER 3B: WATER BODIES (LAKES, RIVERS, PONDS, PUDDLES, FOUNTAINS)
  // -----------------------------------------------------------------------
  for (const wb of blueprint.waterBodies || []) {
    const targetRegion = wb.regionId ? regionById.get(wb.regionId) : resolvedRegions[0];
    if (wb.kind === 'lake' && targetRegion) {
      // Shift lake slightly north inside chamber so narrow dry stone passage on south edge stays clearly walkable
      const lx = targetRegion.cx + 8;
      const ly = targetRegion.cy - 26;
      const lrx = Math.round(targetRegion.rx * 0.64);
      const lry = Math.round(targetRegion.ry * 0.48);
      const lakePts = generateOrganicChamberPoints(lx, ly, lrx, lry, createRng(hashSeed(targetRegion.id + 'lake')), 16);
      const lakePath = pointsToClosedSmoothPath(lakePts);
      layer3WaterAndNaturalGround.push(`
        <path d="${lakePath}" fill="#475569" stroke="#334155" stroke-width="10" opacity="0.88" />
        <path d="${lakePath}" fill="url(#pat-water-ripples)" stroke="#38bdf8" stroke-width="3" />
        <ellipse cx="${lx}" cy="${ly}" rx="${Math.round(lrx * 0.6)}" ry="${Math.round(lry * 0.55)}" fill="#082f49" opacity="0.65" />
        <path d="M${lx - Math.round(lrx * 0.45)},${ly - 8} Q${lx},${ly - 24} ${lx + Math.round(lrx * 0.4)},${ly - 6}" fill="none" stroke="#bae6fd" stroke-width="2.5" stroke-linecap="round" opacity="0.6" />
      `);
      placedObstacles.push({ x: lx, y: ly, r: Math.min(lrx, lry) * 0.72 });

      // Ensure narrow dry stone passage clearly skirts the south edge of the lake ABOVE the lake rim
      if (wb.narrowPassageSide || isCaveLike) {
        const passY = targetRegion.cy + Math.round(targetRegion.ry * 0.7);
        layer3WaterAndNaturalGround.push(`
          <path d="M${targetRegion.cx - targetRegion.rx + 18},${passY - 10} Q${targetRegion.cx},${passY + 10} ${targetRegion.cx + targetRegion.rx - 14},${passY - 4}" fill="none" stroke="#525f73" stroke-width="28" stroke-linecap="round" opacity="0.92" />
          <path d="M${targetRegion.cx - targetRegion.rx + 18},${passY - 10} Q${targetRegion.cx},${passY + 10} ${targetRegion.cx + targetRegion.rx - 14},${passY - 4}" fill="none" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8 12" opacity="0.52" />
        `);
        placedObstacles.push({ x: targetRegion.cx, y: passY, r: 24 });
      }
    } else if (wb.kind === 'river') {
      const hasWestAndCenter = resolvedRegions.some((r) => r.zone === 'west') && resolvedRegions.some((r) => r.zone === 'center');
      const rx1 = hasWestAndCenter ? 465 : targetRegion ? targetRegion.cx - 120 : 520;
      layer3WaterAndNaturalGround.push(`
        <path d="M${rx1},-20 C${rx1 + 60},220 ${rx1 - 50},460 ${rx1 + 40},920" fill="none" stroke="#0369a1" stroke-width="88" stroke-linecap="round" opacity="0.78" />
        <path d="M${rx1},-20 C${rx1 + 60},220 ${rx1 - 50},460 ${rx1 + 40},920" fill="none" stroke="url(#pat-water-ripples)" stroke-width="64" stroke-linecap="round" />
      `);
      for (let ry = 80; ry <= 820; ry += 120) {
        placedObstacles.push({ x: rx1, y: ry, r: 64 });
      }
      if (wb.hasBridge) {
        const bridgeSvg = renderCartographicElement('bridge', { x: rx1 - 6, y: 472, scale: 1.05 }, mergedCatalog);
        if (bridgeSvg) layer6StructuresAndRocks.push(bridgeSvg);
        placedObstacles.push({ x: rx1 - 6, y: 472, r: 60 });
      }
    } else if (wb.kind === 'fountain' && targetRegion) {
      const fSvg = renderCartographicElement('fountain', { x: targetRegion.cx, y: targetRegion.cy, scale: 1.1 }, mergedCatalog);
      if (fSvg) layer6StructuresAndRocks.push(fSvg);
      placedObstacles.push({ x: targetRegion.cx, y: targetRegion.cy, r: 36 });
    }
  }

  // -----------------------------------------------------------------------
  // LAYER 5, 6, 7 & 8: DESCRIPTION-DRIVEN REGION ELEMENTS (NO UNRELATED FILLER)
  // -----------------------------------------------------------------------
  for (const region of resolvedRegions) {
    let elemCounter = 0;
    for (const spec of region.elements || []) {
      if (!spec) continue;
      const specType = String(spec.type || (spec as any).kind || (spec as any).name || '').trim();
      if (!specType || isForbiddenDragonText(specType)) continue;
      const lower = specType.toLowerCase();
      const count = Math.max(1, Math.min(18, spec.count || 1));
      const radius = getElementRadius(specType) * (spec.scale ?? 1);
      const walkable = isWalkableTerrainOrMark(specType);

      for (let i = 0; i < count; i++) {
        let px = region.cx;
        let py = region.cy;
        let placedOk = false;

        for (let attempt = 0; attempt < 22; attempt++) {
          const angle = ((i + attempt * 0.37) / Math.max(1, count)) * Math.PI * 2 + rng() * 0.6;
          if (spec.placement === 'exterior') {
            px = Math.max(46, Math.min(132, region.cx - region.rx * (0.88 + rng() * 0.35)));
            py = region.cy + (rng() - 0.5) * region.ry * 1.45;
          } else if (spec.placement === 'wall' || spec.placement === 'edge') {
            const wallFrac = 0.64 + rng() * 0.14;
            px = region.cx + Math.cos(angle) * region.rx * wallFrac;
            py = region.cy + Math.sin(angle) * region.ry * wallFrac;
          } else if (spec.placement === 'around_center') {
            const ringFrac = 0.32 + rng() * 0.12;
            px = region.cx + Math.cos(angle) * region.rx * ringFrac;
            py = region.cy + Math.sin(angle) * region.ry * ringFrac;
          } else if (spec.placement === 'center') {
            px = region.cx;
            py = region.cy;
          } else {
            // interior: avoid keeping center blocked if keepCenterClear is true
            const minFrac = region.keepCenterClear ? 0.5 : 0.2;
            const frac = minFrac + rng() * (0.74 - minFrac);
            px = region.cx + Math.cos(angle) * region.rx * frac;
            py = region.cy + Math.sin(angle) * region.ry * frac;
          }

          const minX = spec.placement === 'exterior' ? 46 : 72;
          px = Math.max(minX, Math.min(width - 64, px));
          py = Math.max(60, Math.min(height - 60, py));

          if (walkable || spec.placement === 'center' || !hasOverlap(px, py, radius * 0.82, placedObstacles)) {
            placedOk = true;
            break;
          }
        }

        if (!placedOk && !walkable) {
          // Gentle fallback near chamber edge if crowded
          const fallbackAngle = (elemCounter * 1.1) % (Math.PI * 2);
          px = Math.max(72, Math.min(width - 64, region.cx + Math.cos(fallbackAngle) * region.rx * 0.65));
          py = Math.max(60, Math.min(height - 60, region.cy + Math.sin(fallbackAngle) * region.ry * 0.65));
        }

        if (!walkable) {
          placedObstacles.push({ x: px, y: py, r: radius * 0.8 });
        }

        const scale = (spec.scale ?? 1) * (0.88 + rng() * 0.24);
        const rot = lower.includes('house') || lower.includes('tavern') || lower.includes('stable') || lower.includes('market')
          ? (rng() - 0.5) * 14
          : rng() * 360;

        const svgMarkup = renderCartographicElement(
          specType,
          {
            x: px,
            y: py,
            scale,
            rotation: rot,
            variant: elemCounter,
            color: spec.color
          },
          mergedCatalog
        );

        if (svgMarkup) {
          if (walkable) {
            layer3WaterAndNaturalGround.push(svgMarkup);
          } else if (
            lower.includes('tree') ||
            lower.includes('pine') ||
            lower.includes('bush') ||
            lower.includes('veget') ||
            lower.includes('mushroom') ||
            lower.includes('flower') ||
            lower.includes('root') ||
            lower.includes('log')
          ) {
            layer5Vegetation.push(svgMarkup);
          } else if (
            lower.includes('house') ||
            lower.includes('tavern') ||
            lower.includes('stable') ||
            lower.includes('market') ||
            lower.includes('tower') ||
            lower.includes('bridge') ||
            lower.includes('rock') ||
            lower.includes('column') ||
            lower.includes('stalactite') ||
            lower.includes('ruin')
          ) {
            layer6StructuresAndRocks.push(svgMarkup);
          } else if (lower.includes('crystal')) {
            layer8DetailsAndGlows.push(svgMarkup);
          } else {
            layer7ObjectsAndSpecials.push(svgMarkup);
          }
        }
        elemCounter++;
      }
    }
  }

  // -----------------------------------------------------------------------
  // LAYER 9: TACTICAL GRID (STRICTLY ONLY FOR tactical_grid, NEVER REGIONAL)
  // -----------------------------------------------------------------------
  if (isTactical) {
    const cell = 100;
    for (let x = 0; x <= width; x += cell) {
      layer9TacticalGrid.push(
        `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="rgba(226,232,240,0.28)" stroke-width="2" />`
      );
    }
    for (let y = 0; y <= height; y += cell) {
      layer9TacticalGrid.push(
        `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="rgba(226,232,240,0.28)" stroke-width="2" />`
      );
    }
    const cols = 'ABCDEFGHIJKLMNOP'.split('');
    cols.forEach((letter, idx) => {
      layer9TacticalGrid.push(
        `<text x="${idx * cell + 50}" y="22" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="rgba(255,255,255,0.52)">${letter}</text>`
      );
    });
    for (let r = 1; r <= 9; r++) {
      layer9TacticalGrid.push(
        `<text x="16" y="${(r - 1) * cell + 55}" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="rgba(255,255,255,0.52)">${r}</text>`
      );
    }
  }

  // -----------------------------------------------------------------------
  // LAYER 10: ELEMENTOS CARTOGRÁFICOS (MOLDURA, ROSA DOS VENTOS, ESCALA, REGIÕES)
  // -----------------------------------------------------------------------
  layer10Cartographic.push(
    `<rect x="12" y="12" width="${width - 24}" height="${height - 24}" rx="12" fill="none" stroke="rgba(251,191,36,0.48)" stroke-width="3" />`
  );
  layer10Cartographic.push(
    `<rect x="20" y="20" width="${width - 40}" height="${height - 40}" rx="8" fill="none" stroke="rgba(253,230,138,0.22)" stroke-width="1.2" />`
  );

  // Compass Rose (top-right)
  layer10Cartographic.push(`
    <g transform="translate(1510, 86)">
      <circle cx="0" cy="0" r="38" fill="rgba(15,23,42,0.82)" stroke="#fbbf24" stroke-width="2" />
      <polygon points="0,-30 7,-7 30,0 7,7 0,30 -7,7 -30,0 -7,-7" fill="#fbbf24" />
      <polygon points="0,-20 4,-4 20,0 4,4 0,20 -4,4 -20,0 -4,-4" fill="#fef3c7" />
      <text x="0" y="-42" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#fef3c7">N</text>
    </g>
  `);

  // Graphic Scale Bar (bottom-right)
  layer10Cartographic.push(`
    <g transform="translate(1335, 845)">
      <rect x="-10" y="-18" width="230" height="32" rx="6" fill="rgba(15,23,42,0.84)" stroke="#475569" stroke-width="1.2" />
      <rect x="4" y="-4" width="40" height="6" fill="#fef3c7" />
      <rect x="44" y="-4" width="40" height="6" fill="#f59e0b" />
      <rect x="84" y="-4" width="40" height="6" fill="#fef3c7" />
      <text x="134" y="2" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#e2e8f0">Escala RPG</text>
    </g>
  `);

  // Subtle Region Name Labels & Discreet Location Badges
  resolvedRegions.forEach((r, idx) => {
    const cleanName = escapeXml(String(r.name || `Região ${idx + 1}`).slice(0, 28));
    const labelW = Math.max(124, cleanName.length * 6.8 + 26);
    const lx = Math.max(85, Math.min(width - labelW / 2 - 28, r.cx));
    const ly = Math.max(46, r.cy - r.ry + 12);
    layer10Cartographic.push(`
      <g transform="translate(${Math.round(lx)}, ${Math.round(ly)})">
        <rect x="${-Math.round(labelW / 2)}" y="-12" width="${Math.round(labelW)}" height="22" rx="7" fill="rgba(10,13,20,0.84)" stroke="#f59e0b" stroke-width="1.2" />
        <circle cx="${-Math.round(labelW / 2) + 12}" cy="-1" r="8" fill="#f59e0b" />
        <text x="${-Math.round(labelW / 2) + 12}" y="3" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="900" fill="#1e293b">${idx + 1}</text>
        <text x="8" y="3" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#fef3c7">${cleanName}</text>
      </g>
    `);
  });

  // Title Cartographic Banner (bottom-left)
  const cleanTitle = escapeXml(String(blueprint.title || 'Mapa Hero Kids').slice(0, 52));
  layer10Cartographic.push(`
    <g transform="translate(32, 836)">
      <rect x="0" y="0" width="520" height="36" rx="8" fill="rgba(10,13,20,0.88)" stroke="#f59e0b" stroke-width="1.8" />
      <text x="14" y="23" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#fef3c7">
        ${cleanTitle} · ${isTactical ? 'Grade Tática 16×9' : 'Mapa Regional'}
      </text>
    </g>
  `);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  ${defs}
  <g id="layer-1-background">${layer1Background.join('')}</g>
  <g id="layer-2-soil">${layer2SoilTexture.join('')}</g>
  <g id="layer-3-paths-chambers">${layer4PathsAndChambers.join('')}</g>
  <g id="layer-4-water-ground">${layer3WaterAndNaturalGround.join('')}</g>
  <g id="layer-5-vegetation">${layer5Vegetation.join('')}</g>
  <g id="layer-6-structures-rocks">${layer6StructuresAndRocks.join('')}</g>
  <g id="layer-7-objects-specials">${layer7ObjectsAndSpecials.join('')}</g>
  <g id="layer-8-details-glows">${layer8DetailsAndGlows.join('')}</g>
  <g id="layer-9-tactical-grid">${layer9TacticalGrid.join('')}</g>
  <g id="layer-10-cartographic">${layer10Cartographic.join('')}</g>
</svg>`;
}
