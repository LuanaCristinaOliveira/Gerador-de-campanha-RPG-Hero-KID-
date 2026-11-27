import { CustomSvgElementDef, isForbiddenDragonText } from './svgCartographyLibrary';
import {
  BlueprintConnection,
  BlueprintElementSpec,
  BlueprintRegion,
  BlueprintWaterBody,
  MapBlueprint,
  RegionZone,
  composeCartographicSvg
} from './svgMapComposer';

export type HeroKidsBiome = 'cave' | 'forest' | 'river' | 'castle' | 'ice' | 'village' | 'city';

export interface MapZoneInput {
  label?: string;
  col?: number;
  row?: number;
  kind?: 'entry' | 'obstacle' | 'encounter' | 'treasure';
}

export interface HeroKidsMapSvgOptions {
  title: string;
  mapType: 'tactical_grid' | 'regional';
  biome?: HeroKidsBiome | string;
  environment?: string;
  hasWater?: boolean;
  hasBridge?: boolean;
  zones?: MapZoneInput[];
  legendTitles?: string[];
  blueprint?: Partial<MapBlueprint>;
  customCatalog?: CustomSvgElementDef[];
}

function inferLayoutKind(raw?: string, mapType?: 'tactical_grid' | 'regional'): MapBlueprint['layoutKind'] {
  const text = String(raw || '').toLowerCase();
  if (text.includes('cavern') || text.includes('subterr') || text.includes('crista') || text.includes('gruta') || text.includes('cave')) {
    return 'cave';
  }
  if (text.includes('cidad') || text.includes('city') || text.includes('mercad') || text.includes('tavern') || text.includes('vila') || text.includes('village')) {
    return text.includes('vila') || text.includes('village') ? 'village' : 'city';
  }
  if (text.includes('castel') || text.includes('castle') || text.includes('torre') || text.includes('masmorra') || text.includes('ruin')) {
    return 'castle';
  }
  if (text.includes('gelo') || text.includes('ice') || text.includes('neve') || text.includes('frost')) {
    return 'ice';
  }
  if (text.includes('rio') || text.includes('river') || text.includes('lago') || text.includes('ponte')) {
    return 'river';
  }
  if (text.includes('florest') || text.includes('bosqu') || text.includes('forest') || text.includes('vale')) {
    return 'forest';
  }
  return mapType === 'tactical_grid' ? 'cave' : 'forest';
}

function normalizeZone(raw?: string, fallback: RegionZone = 'center'): RegionZone {
  const z = String(raw || '').toLowerCase();
  if (z.includes('noroest') || z.includes('northwest')) return 'northwest';
  if (z.includes('nordest') || z.includes('northeast')) return 'northeast';
  if (z.includes('sudoest') || z.includes('southwest')) return 'southwest';
  if (z.includes('sudest') || z.includes('southeast')) return 'southeast';
  if (z.includes('oest') || z.includes('west')) return 'west';
  if (z.includes('lest') || z.includes('east')) return 'east';
  if (z.includes('nort') || z.includes('north')) return 'north';
  if (z.includes('sul') || z.includes('south')) return 'south';
  if (z.includes('centr') || z.includes('center')) return 'center';
  return fallback;
}

function ensureElementInRegion(
  region: BlueprintRegion,
  type: string,
  count: number,
  placement: BlueprintElementSpec['placement'] = 'interior',
  color?: string
) {
  const safeType = String(type || '').trim();
  if (!safeType || isForbiddenDragonText(safeType)) return;
  const existing = region.elements.find(
    (e) => String(e?.type || '').toLowerCase() === safeType.toLowerCase() && (!color || e.color === color)
  );
  if (!existing) {
    region.elements.push({ type: safeType, count, placement, ...(color ? { color } : {}) });
  } else if ((existing.count || 1) < count) {
    existing.count = count;
  }
}

function ensureConnection(
  connections: BlueprintConnection[],
  fromId: string,
  toId: string,
  kind: BlueprintConnection['kind'],
  width?: number,
  features?: BlueprintElementSpec[]
) {
  const exists = connections.some(
    (c) =>
      (c.fromRegionId === fromId && c.toRegionId === toId) ||
      (c.fromRegionId === toId && c.toRegionId === fromId)
  );
  if (!exists) {
    connections.push({ fromRegionId: fromId, toRegionId: toId, kind, width, features });
  }
}

export function normalizeMapBlueprint(options: HeroKidsMapSvgOptions): MapBlueprint {
  const combinedText = `${String(options.title || '')} ${String(options.environment || '')} ${String(options.biome || '')}`.toLowerCase();
  const layoutKind = options.blueprint?.layoutKind || inferLayoutKind(combinedText, options.mapType);

  let regions: BlueprintRegion[] = Array.isArray(options.blueprint?.regions)
    ? options.blueprint!.regions
        .filter((r) => r && !isForbiddenDragonText(String(r.name || '')))
        .map((r, idx) => ({
          id: String(r.id || `reg-${idx + 1}`),
          name: String(r.name || `Região ${idx + 1}`),
          zone: normalizeZone(r.zone, idx === 0 ? 'west' : 'center'),
          shape: r.shape,
          floorType: r.floorType,
          keepCenterClear: Boolean(r.keepCenterClear),
          cx: typeof r.cx === 'number' ? r.cx : undefined,
          cy: typeof r.cy === 'number' ? r.cy : undefined,
          rx: typeof r.rx === 'number' ? r.rx : undefined,
          ry: typeof r.ry === 'number' ? r.ry : undefined,
          elements: Array.isArray(r.elements)
            ? r.elements
                .map((e: any) => ({
                  ...e,
                  type: String(e?.type || e?.kind || e?.name || '').trim()
                }))
                .filter((e) => e.type && !isForbiddenDragonText(e.type))
            : []
        }))
    : [];

  let connections: BlueprintConnection[] = Array.isArray(options.blueprint?.connections)
    ? options.blueprint!.connections
        .filter((c) => c && c.fromRegionId && c.toRegionId)
        .map((c: any) => ({
          fromRegionId: String(c.fromRegionId),
          toRegionId: String(c.toRegionId),
          kind: c.kind || (layoutKind === 'cave' ? 'tunnel' : layoutKind === 'city' || layoutKind === 'village' ? 'street' : 'trail'),
          width: typeof c.width === 'number' ? c.width : undefined,
          features: Array.isArray(c.features)
            ? c.features
                .map((f: any) => ({
                  ...f,
                  type: String(f?.type || f?.kind || f?.name || '').trim()
                }))
                .filter((f: any) => f.type && !isForbiddenDragonText(f.type))
            : undefined
        }))
    : [];

  let waterBodies: BlueprintWaterBody[] = Array.isArray(options.blueprint?.waterBodies)
    ? options.blueprint!.waterBodies.filter((w) => w && w.kind)
    : [];

  // Build spatial structure from description if AI returned fewer than 2 regions
  if (regions.length < 2) {
    if (layoutKind === 'cave') {
      regions = [
        {
          id: 'reg-west',
          name: 'Entrada da Caverna',
          zone: 'west',
          shape: 'entrance_funnel',
          floorType: 'dirt_gravel',
          elements: [
            { type: 'rock_large', count: 3, placement: 'wall' },
            { type: 'pebbles', count: 4, placement: 'interior' },
            { type: 'sparse_vegetation', count: 3, placement: 'exterior' }
          ]
        },
        {
          id: 'reg-center',
          name: options.legendTitles?.[1] || 'Câmara Principal',
          zone: 'center',
          shape: 'irregular_chamber',
          floorType: 'mineralized',
          keepCenterClear: true,
          elements: [
            { type: 'crystal_cluster', count: 3, placement: 'wall', color: 'blue' },
            { type: 'crystal_cluster', count: 2, placement: 'interior', color: 'violet' },
            { type: 'rock_medium', count: 3, placement: 'edge' }
          ]
        },
        {
          id: 'reg-east',
          name: options.legendTitles?.[3] || 'Câmara do Tesouro',
          zone: 'east',
          shape: 'irregular_chamber',
          floorType: 'rock',
          keepCenterClear: true,
          elements: [
            { type: 'rock_column', count: 3, placement: 'wall' },
            { type: 'crystal_cluster', count: 2, placement: 'wall', color: 'gold' }
          ]
        }
      ];
      connections = [
        { fromRegionId: 'reg-west', toRegionId: 'reg-center', kind: 'tunnel' },
        { fromRegionId: 'reg-center', toRegionId: 'reg-east', kind: 'tunnel' }
      ];
    } else if (layoutKind === 'city' || layoutKind === 'village') {
      regions = [
        {
          id: 'reg-west',
          name: options.legendTitles?.[0] || 'Portão & Estábulo',
          zone: 'west',
          shape: 'district',
          floorType: 'dirt_gravel',
          elements: [
            { type: 'stable', count: 1, placement: 'edge' },
            { type: 'house_small', count: 2, placement: 'edge' },
            { type: 'wagon', count: 1, placement: 'interior' },
            { type: 'tree_broadleaf', count: 3, placement: 'exterior' }
          ]
        },
        {
          id: 'reg-center',
          name: options.legendTitles?.[1] || 'Praça do Mercado',
          zone: 'center',
          shape: 'plaza',
          floorType: 'cobble',
          keepCenterClear: true,
          elements: [
            { type: 'market_stall', count: 3, placement: 'around_center' },
            { type: 'tavern', count: 1, placement: 'edge' },
            { type: 'barrel_group', count: 2, placement: 'edge' }
          ]
        },
        {
          id: 'reg-north',
          name: options.legendTitles?.[2] || 'Bairro das Casas & Jardins',
          zone: 'north',
          shape: 'district',
          floorType: 'grass',
          elements: [
            { type: 'house_medium', count: 2, placement: 'interior' },
            { type: 'house_large', count: 1, placement: 'edge' },
            { type: 'flowers', count: 2, placement: 'interior' },
            { type: 'tree_broadleaf', count: 2, placement: 'edge' }
          ]
        },
        {
          id: 'reg-east',
          name: options.legendTitles?.[3] || 'Torre & Bairro Leste',
          zone: 'east',
          shape: 'district',
          floorType: 'grass',
          elements: [
            { type: 'tower', count: 1, placement: 'edge' },
            { type: 'house_medium', count: 2, placement: 'interior' },
            { type: 'tree_broadleaf', count: 3, placement: 'edge' }
          ]
        }
      ];
      connections = [
        { fromRegionId: 'reg-west', toRegionId: 'reg-center', kind: 'street' },
        { fromRegionId: 'reg-center', toRegionId: 'reg-north', kind: 'street' },
        { fromRegionId: 'reg-center', toRegionId: 'reg-east', kind: 'street' }
      ];
    } else {
      regions = [
        {
          id: 'reg-west',
          name: options.legendTitles?.[0] || 'Trilha de Entrada',
          zone: 'west',
          shape: 'clearing',
          floorType: 'dirt_gravel',
          elements: [
            { type: 'tree_broadleaf', count: 5, placement: 'edge' },
            { type: 'bush', count: 4, placement: 'interior' }
          ]
        },
        {
          id: 'reg-center',
          name: options.legendTitles?.[1] || 'Clareira Central',
          zone: 'center',
          shape: 'clearing',
          floorType: 'grass',
          keepCenterClear: true,
          elements: [
            { type: 'ancient_tree', count: 1, placement: 'edge' },
            { type: 'mushroom_cluster', count: 3, placement: 'interior' },
            { type: 'fallen_log', count: 2, placement: 'edge' }
          ]
        },
        {
          id: 'reg-east',
          name: options.legendTitles?.[3] || 'Destino da Aventura',
          zone: 'east',
          shape: 'clearing',
          floorType: 'grass',
          elements: [
            { type: 'pine_tree', count: 5, placement: 'edge' },
            { type: 'rock_medium', count: 3, placement: 'wall' }
          ]
        }
      ];
      connections = [
        { fromRegionId: 'reg-west', toRegionId: 'reg-center', kind: 'trail' },
        { fromRegionId: 'reg-center', toRegionId: 'reg-east', kind: 'trail' }
      ];
    }
  }

  // -----------------------------------------------------------------------
  // DESCRIPTION COVERAGE CHECK (Guarantee every requested feature is drawn!)
  // -----------------------------------------------------------------------
  const findOrAddRegion = (zone: RegionZone, defaultName: string, shape: BlueprintRegion['shape'], floorType: BlueprintRegion['floorType']): BlueprintRegion => {
    const found = regions.find((r) => r.zone === zone);
    if (found) return found;
    const created: BlueprintRegion = {
      id: `reg-${zone}`,
      name: defaultName,
      zone,
      shape,
      floorType,
      elements: []
    };
    regions.push(created);
    return created;
  };

  if (layoutKind === 'cave') {
    if (combinedText.includes('entrada') || combinedText.includes('oeste')) {
      const rWest = findOrAddRegion('west', 'Entrada da Caverna', 'entrance_funnel', 'dirt_gravel');
      ensureElementInRegion(rWest, 'rock_large', 3, 'wall');
      ensureElementInRegion(rWest, 'pebbles', 4, 'interior');
      if (combinedText.includes('vegeta')) ensureElementInRegion(rWest, 'sparse_vegetation', 3, 'exterior');
    }

    if (combinedText.includes('corredor das garras') || combinedText.includes('garras') || combinedText.includes('noroeste')) {
      const rNw = findOrAddRegion('northwest', 'Corredor das Garras', 'corridor_hub', 'rock');
      ensureElementInRegion(rNw, 'claw_marks', 4, 'wall');
      ensureElementInRegion(rNw, 'stone_fragments', 3, 'interior');
      ensureElementInRegion(rNw, 'crystal_embedded', 3, 'wall', 'blue');
      if (combinedText.includes('aquecid') || combinedText.includes('calor')) {
        ensureElementInRegion(rNw, 'heated_stones', 2, 'edge');
      }
      const westR = regions.find((r) => r.zone === 'west') || regions[0];
      const centerR = regions.find((r) => r.zone === 'center') || regions[1];
      if (westR) ensureConnection(connections, westR.id, rNw.id, 'tunnel', 76, [{ type: 'claw_marks', count: 3, placement: 'wall' }]);
      if (centerR) ensureConnection(connections, rNw.id, centerR.id, 'tunnel', 74);
    }

    if (combinedText.includes('salão dos cristais') || combinedText.includes('salao dos cristais') || combinedText.includes('cristais')) {
      const rCenter = findOrAddRegion('center', 'Salão dos Cristais', 'irregular_chamber', 'mineralized');
      rCenter.keepCenterClear = true;
      rCenter.floorType = 'mineralized';
      ensureElementInRegion(rCenter, 'mineralized_soil', 3, 'interior');
      ensureElementInRegion(rCenter, 'crystal_cluster', 2, 'edge', 'blue');
      ensureElementInRegion(rCenter, 'crystal_cluster', 2, 'edge', 'violet');
      if (combinedText.includes('dourad')) {
        ensureElementInRegion(rCenter, 'crystal_cluster', 2, 'wall', 'gold');
      }
      ensureElementInRegion(rCenter, 'crystal_small', 5, 'interior');
      ensureElementInRegion(rCenter, 'rock_medium', 3, 'edge');
    }

    if (combinedText.includes('lago') || combinedText.includes('nordeste')) {
      const rNe = findOrAddRegion('northeast', 'Lago Subterrâneo', 'irregular_chamber', 'rock');
      if (!waterBodies.some((w) => w.kind === 'lake' && w.regionId === rNe.id)) {
        waterBodies.push({ regionId: rNe.id, kind: 'lake', narrowPassageSide: 'south' });
      }
      ensureElementInRegion(rNe, 'crystal_small', 4, 'edge', 'blue');
      if (combinedText.includes('estalactite')) {
        ensureElementInRegion(rNe, 'stalactite_topdown', 4, 'wall');
      }
      const nwR = regions.find((r) => r.zone === 'northwest');
      const centerR = regions.find((r) => r.zone === 'center');
      const eastR = regions.find((r) => r.zone === 'east');
      if (nwR) ensureConnection(connections, nwR.id, rNe.id, 'tunnel', 66);
      if (centerR) ensureConnection(connections, centerR.id, rNe.id, 'narrow_passage', 52);
      if (eastR) ensureConnection(connections, rNe.id, eastR.id, 'narrow_passage', 54);
    }

    if (combinedText.includes('fragmento') || combinedText.includes('sudeste')) {
      const rSe = findOrAddRegion('southeast', 'Câmara dos Fragmentos', 'irregular_chamber', 'mineralized');
      ensureElementInRegion(rSe, 'special_relic_focus', 1, 'center', 'gold');
      ensureElementInRegion(rSe, 'rock_ring', 1, 'center');
      ensureElementInRegion(rSe, 'bright_fragments', 5, 'around_center');
      ensureElementInRegion(rSe, 'crystal_small', 3, 'wall', 'violet');
      const centerR = regions.find((r) => r.zone === 'center');
      const eastR = regions.find((r) => r.zone === 'east');
      if (centerR) ensureConnection(connections, centerR.id, rSe.id, 'tunnel', 68);
      if (eastR) ensureConnection(connections, rSe.id, eastR.id, 'tunnel', 68);
    }

    if (combinedText.includes('câmara central') || combinedText.includes('camara central') || combinedText.includes('leste')) {
      const rEast = findOrAddRegion('east', 'Câmara Central', 'irregular_chamber', 'rock');
      rEast.keepCenterClear = true;
      ensureElementInRegion(rEast, 'crystal_cluster', 2, 'wall', 'blue');
      ensureElementInRegion(rEast, 'crystal_cluster', 2, 'wall', 'gold');
      ensureElementInRegion(rEast, 'rock_column', 3, 'edge');
      const centerR = regions.find((r) => r.zone === 'center');
      if (centerR) ensureConnection(connections, centerR.id, rEast.id, 'tunnel', 76);
    }

    // Environmental cave details requested in text
    if (combinedText.includes('fissur')) {
      const targets = regions.filter((r) => r.zone === 'center' || r.zone === 'east');
      targets.forEach((r) => ensureElementInRegion(r, 'fissure', 2, 'interior'));
    }
    if (combinedText.includes('poç') || combinedText.includes('poca')) {
      const targets = regions.filter((r) => r.zone === 'northeast' || r.zone === 'center');
      targets.forEach((r) => ensureElementInRegion(r, 'puddle', 2, 'edge'));
    }
    if (combinedText.includes('minera') || combinedText.includes('dourad')) {
      const targets = regions.filter((r) => r.zone === 'southeast' || r.zone === 'center');
      targets.forEach((r) => ensureElementInRegion(r, 'mineral_vein_gold', 2, 'edge'));
    }
    if (combinedText.includes('calor') || combinedText.includes('aquecid')) {
      const rNw = regions.find((r) => r.zone === 'northwest') || regions[0];
      if (rNw) ensureElementInRegion(rNw, 'heat_scorch', 2, 'edge');
    }
  } else {
    // Non-cave description coverage checks (City / Village / Forest)
    const centerR = regions.find((r) => r.zone === 'center') || regions[0];
    const eastR = regions.find((r) => r.zone === 'east') || regions[regions.length - 1] || centerR;
    if ((combinedText.includes('tavern') || combinedText.includes('estala')) && centerR) {
      ensureElementInRegion(centerR, 'tavern', 1, 'edge');
    }
    if ((combinedText.includes('estáb') || combinedText.includes('estab')) && regions[0]) {
      ensureElementInRegion(regions[0], 'stable', 1, 'edge');
    }
    if ((combinedText.includes('mercad') || combinedText.includes('barrac') || combinedText.includes('feir')) && centerR) {
      ensureElementInRegion(centerR, 'market_stall', 3, 'around_center');
    }
    if ((combinedText.includes('torre') || combinedText.includes('muralh') || combinedText.includes('castel')) && eastR) {
      ensureElementInRegion(eastR, 'tower', 1, 'edge');
    }
    if ((combinedText.includes('casa') || combinedText.includes('vila') || combinedText.includes('cidad')) && eastR) {
      ensureElementInRegion(eastR, 'house_medium', 2, 'interior');
    }
    if (combinedText.includes('carroç') || combinedText.includes('carroc')) ensureElementInRegion(centerR, 'wagon', 1, 'interior');
    if ((combinedText.includes('font') || combinedText.includes('poç')) && centerR && !waterBodies.some((w) => w.kind === 'fountain')) {
      waterBodies.push({ regionId: centerR.id, kind: 'fountain' });
    }
    if (combinedText.includes('fogueir') && centerR) ensureElementInRegion(centerR, 'campfire', 1, 'interior');
    if (combinedText.includes('jard') || combinedText.includes('flor')) ensureElementInRegion(centerR, 'flowers', 2, 'edge');
    if ((combinedText.includes('rio') || combinedText.includes('pont')) && !waterBodies.some((w) => w.kind === 'river')) {
      waterBodies.push({ regionId: centerR?.id, kind: 'river', hasBridge: true });
    }
  }

  // Ensure every region has at least one connection so no region is isolated
  if (regions.length > 1) {
    for (let i = 0; i < regions.length - 1; i++) {
      const a = regions[i];
      const hasConn = connections.some((c) => c.fromRegionId === a.id || c.toRegionId === a.id);
      if (!hasConn) {
        ensureConnection(
          connections,
          a.id,
          regions[i + 1].id,
          layoutKind === 'cave' ? 'tunnel' : layoutKind === 'city' || layoutKind === 'village' ? 'street' : 'trail'
        );
      }
    }
  }

  return {
    title: options.title || 'Mapa Hero Kids',
    mapType: options.mapType,
    layoutKind,
    atmosphere: options.blueprint?.atmosphere,
    regions,
    connections,
    waterBodies,
    customSvgElements: options.blueprint?.customSvgElements,
    legendTitles: options.legendTitles
  };
}

export function generateHeroKidsMapSvgRaw(options: HeroKidsMapSvgOptions): string {
  const blueprint = normalizeMapBlueprint(options);
  return composeCartographicSvg(blueprint, options.customCatalog || []);
}

export function generateHeroKidsMapSvgDataUrl(options: HeroKidsMapSvgOptions): string {
  const svg = generateHeroKidsMapSvgRaw(options);
  const base64 = Buffer.from(svg, 'utf8').toString('base64');
  return `data:image/svg+xml;base64,${base64}`;
}
