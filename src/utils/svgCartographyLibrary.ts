export type CartographyCategory =
  | 'terrain'
  | 'vegetation'
  | 'building'
  | 'path'
  | 'water'
  | 'natural'
  | 'object'
  | 'special'
  | 'cartographic';

export interface CustomSvgElementDef {
  id: string;
  key: string;
  label: string;
  category: CartographyCategory | string;
  aliases?: string[];
  svgMarkup: string; // Relative to origin (0,0), spanning roughly -40..40
  defaultRadius?: number;
  createdAt?: string;
}

export interface ElementRenderContext {
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  variant?: number;
  color?: string;
  label?: string;
}

export function escapeXml(value: string): string {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function isForbiddenDragonText(text: string): boolean {
  const norm = String(text || '').toLowerCase();
  return (
    norm.includes('dragão') ||
    norm.includes('dragao') ||
    norm.includes('dragon') ||
    norm.includes('wyrm')
  );
}

export function sanitizeSvgFragment(raw: string): string {
  if (!raw || isForbiddenDragonText(raw)) return '';
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<image[\s\S]*?>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .trim();
}

export function buildSharedSvgDefs(): string {
  return `
    <defs>
      <!-- Cave & Mountain Glows -->
      <radialGradient id="glow-blue" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55" />
        <stop offset="55%" stop-color="#0284c7" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#0284c7" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glow-violet" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#c084fc" stop-opacity="0.55" />
        <stop offset="55%" stop-color="#7e22ce" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#7e22ce" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glow-gold" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fde047" stop-opacity="0.6" />
        <stop offset="55%" stop-color="#d97706" stop-opacity="0.2" />
        <stop offset="100%" stop-color="#d97706" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glow-heat" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f97316" stop-opacity="0.42" />
        <stop offset="60%" stop-color="#9a3412" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#451a03" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glow-emerald" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#34d399" stop-opacity="0.45" />
        <stop offset="100%" stop-color="#059669" stop-opacity="0" />
      </radialGradient>

      <!-- Terrain Patterns -->
      <pattern id="pat-rock-strata" width="120" height="120" patternUnits="userSpaceOnUse">
        <rect width="120" height="120" fill="#131826" />
        <path d="M0,28 Q35,20 72,32 T120,24" fill="none" stroke="#1e293b" stroke-width="2" opacity="0.65" />
        <path d="M0,74 Q45,86 85,70 T120,78" fill="none" stroke="#0f172a" stroke-width="2.5" opacity="0.7" />
        <circle cx="24" cy="48" r="2" fill="#334155" opacity="0.45" />
        <circle cx="88" cy="18" r="1.8" fill="#334155" opacity="0.4" />
        <circle cx="62" cy="96" r="2.2" fill="#1e293b" opacity="0.55" />
      </pattern>

      <pattern id="pat-cavern-floor" width="90" height="90" patternUnits="userSpaceOnUse">
        <rect width="90" height="90" fill="#252f44" />
        <path d="M8,16 L24,10 L36,20 L20,28 Z" fill="#2d3952" opacity="0.55" />
        <path d="M52,54 L72,48 L80,66 L58,72 Z" fill="#1f283b" opacity="0.5" />
        <circle cx="18" cy="70" r="2" fill="#3b4966" opacity="0.6" />
        <circle cx="72" cy="22" r="1.5" fill="#475569" opacity="0.5" />
      </pattern>

      <pattern id="pat-grass-ground" width="80" height="80" patternUnits="userSpaceOnUse">
        <rect width="80" height="80" fill="#245338" />
        <path d="M12,24 L15,17 M18,25 L20,18" stroke="#34754f" stroke-width="1.5" stroke-linecap="round" opacity="0.6" />
        <path d="M52,60 L54,52 M57,61 L60,54" stroke="#1b402a" stroke-width="1.5" stroke-linecap="round" opacity="0.6" />
        <circle cx="64" cy="20" r="3" fill="#2c6343" opacity="0.45" />
      </pattern>

      <pattern id="pat-cobble" width="44" height="44" patternUnits="userSpaceOnUse">
        <rect width="44" height="44" fill="#4b4744" />
        <rect x="2" y="2" width="18" height="16" rx="4" fill="#5c5753" stroke="#3b3734" stroke-width="1.2" />
        <rect x="23" y="3" width="19" height="15" rx="4" fill="#55504c" stroke="#3b3734" stroke-width="1.2" />
        <rect x="4" y="22" width="20" height="19" rx="4" fill="#57524e" stroke="#3b3734" stroke-width="1.2" />
        <rect x="27" y="21" width="15" height="20" rx="4" fill="#615c57" stroke="#3b3734" stroke-width="1.2" />
      </pattern>

      <pattern id="pat-roof-tiles" width="16" height="12" patternUnits="userSpaceOnUse">
        <path d="M0,12 Q4,6 8,12 Q12,6 16,12" fill="none" stroke="rgba(0,0,0,0.28)" stroke-width="1.6" />
        <line x1="0" y1="6" x2="16" y2="6" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
      </pattern>

      <pattern id="pat-water-ripples" width="60" height="60" patternUnits="userSpaceOnUse">
        <rect width="60" height="60" fill="#0e4a7b" />
        <path d="M6,18 Q18,12 30,18 T54,18" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.32" />
        <path d="M12,44 Q24,38 36,44 T58,44" fill="none" stroke="#7dd3fc" stroke-width="1.2" opacity="0.26" />
      </pattern>
    </defs>
  `;
}

// =========================================================================
// 1. TERRENO
// =========================================================================
function renderTerrainPatch(kind: string, variant = 0): string {
  const seedOffset = (variant % 5) * 4;
  switch (kind) {
    case 'mineralized_soil':
      return `
        <path d="M-70,-28 Q-32,-56 26,-44 Q78,-30 68,18 Q54,56 -12,48 Q-68,38 -70,-28 Z" fill="#1e3a5f" opacity="0.55" />
        <path d="M-46,-14 Q-12,-34 24,-22 Q48,-6 36,18 Q12,34 -28,24 Z" fill="#312e81" opacity="0.38" />
        <circle cx="-18" cy="-4" r="3.5" fill="#7dd3fc" opacity="0.65" />
        <circle cx="22" cy="8" r="2.8" fill="#fde047" opacity="0.7" />
        <circle cx="4" cy="18" r="2.4" fill="#c084fc" opacity="0.65" />
      `;
    case 'gravel_patch':
    case 'gravel':
      return `
        <ellipse cx="0" cy="0" rx="52" ry="34" fill="#475569" opacity="0.45" />
        <circle cx="-22" cy="-8" r="4" fill="#94a3b8" opacity="0.65" />
        <circle cx="-6" cy="10" r="3" fill="#64748b" opacity="0.7" />
        <circle cx="14" cy="-6" r="4.5" fill="#cbd5e1" opacity="0.55" />
        <circle cx="28" cy="8" r="3.2" fill="#94a3b8" opacity="0.6" />
        <circle cx="-30" cy="12" r="2.5" fill="#cbd5e1" opacity="0.5" />
      `;
    case 'dirt_patch':
    case 'dirt':
      return `
        <path d="M-55,-18 Q-12,-42 40,-26 Q64,4 38,32 Q-8,44 -48,22 Z" fill="#5c4033" opacity="0.58" />
        <circle cx="-14" cy="-6" r="3" fill="#7c5846" opacity="0.6" />
        <circle cx="18" cy="10" r="4" fill="#4a3228" opacity="0.55" />
      `;
    case 'moss':
      return `
        <path d="M-34,-12 Q-8,-28 24,-18 Q38,6 18,24 Q-14,28 -32,8 Z" fill="#166534" opacity="0.65" />
        <path d="M-20,-6 Q2,-18 16,-6 Q20,10 2,14 Q-16,12 -20,-6 Z" fill="#4ade80" opacity="0.38" />
      `;
    case 'sand_patch':
    case 'sand':
      return `
        <path d="M-58,-20 Q0,-44 54,-16 Q66,18 28,36 Q-28,42 -58,10 Z" fill="#d4b483" opacity="0.68" />
        <path d="M-30,-8 Q0,-18 32,-6" fill="none" stroke="#b89460" stroke-width="2" opacity="0.5" />
      `;
    case 'mud_patch':
    case 'mud':
      return `
        <path d="M-46,-18 Q4,-34 42,-12 Q52,18 16,30 Q-32,34 -46,6 Z" fill="#3f2e21" opacity="0.72" />
        <ellipse cx="6" cy="4" rx="18" ry="8" fill="#291d14" opacity="0.55" />
      `;
    case 'snow_drift':
    case 'snow':
      return `
        <path d="M-50,-14 Q-8,-36 42,-18 Q58,10 26,28 Q-24,34 -50,8 Z" fill="#e0f2fe" opacity="0.7" />
        <path d="M-24,-6 Q8,-18 28,-2" fill="none" stroke="#bae6fd" stroke-width="3" opacity="0.8" />
      `;
    case 'grass_patch':
    case 'grass':
    default:
      return `
        <path d="M-42,-14 Q-4,-32 38,-14 Q48,14 14,28 Q-30,28 -42,4 Z" fill="#2f6e49" opacity="0.6" />
        <path d="M${-16 + seedOffset},4 L${-14 + seedOffset},-6 M${-10 + seedOffset},5 L${-7 + seedOffset},-4 M8,8 L10,-2 M13,9 L16,0" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round" opacity="0.7" />
      `;
  }
}

// =========================================================================
// 2. VEGETAÇÃO (COPAS ORGÂNICAS MULTICAMADAS TOP-DOWN, NUNCA CÍRCULO SIMPLES)
// =========================================================================
function renderVegetation(kind: string, variant = 0): string {
  const leafPalettes = [
    { dark: '#14532d', mid: '#15803d', light: '#4ade80', rim: '#86efac' },
    { dark: '#166534', mid: '#16a34a', light: '#22c55e', rim: '#bbf7d0' },
    { dark: '#1e4620', mid: '#2e6f2c', light: '#65a30d', rim: '#bef264' },
    { dark: '#7c2d12', mid: '#c2410c', light: '#f59e0b', rim: '#fde68a' } // Subtle autumn variant on variant%4===3
  ];
  const pal = leafPalettes[variant % 3]; // Vibrant lush greens by default

  switch (kind) {
    case 'ancient_tree':
      return `
        <ellipse cx="8" cy="14" rx="64" ry="52" fill="rgba(0,0,0,0.38)" />
        <!-- Exposed gnarled roots -->
        <path d="M-12,0 Q-44,18 -58,34 M8,4 Q46,16 62,30 M-4,-10 Q-38,-28 -52,-42 M10,-8 Q42,-28 56,-40" stroke="#5c3a21" stroke-width="7" stroke-linecap="round" fill="none" />
        <path d="M-38,-36 C-56,-22 -64,8 -46,32 C-30,52 12,56 38,40 C62,24 62,-16 42,-36 C22,-56 -16,-54 -38,-36 Z" fill="${pal.dark}" stroke="#052e16" stroke-width="2.5" />
        <path d="M-28,-24 C-44,-12 -46,12 -30,26 C-14,40 16,40 32,24 C44,10 42,-16 24,-28 C6,-40 -14,-36 -28,-24 Z" fill="${pal.mid}" />
        <path d="M-18,-18 C-28,-8 -26,8 -14,16 C-2,24 18,22 24,10 C30,-2 20,-18 6,-22 C-6,-26 -12,-22 -18,-18 Z" fill="${pal.light}" opacity="0.82" />
        <circle cx="-10" cy="-10" r="8" fill="${pal.rim}" opacity="0.55" />
      `;
    case 'pine_tree':
    case 'pine':
      return `
        <ellipse cx="6" cy="10" rx="34" ry="30" fill="rgba(0,0,0,0.36)" />
        <polygon points="0,-38 9,-14 34,-18 16,2 34,20 9,14 0,38 -9,14 -34,20 -16,2 -34,-18 -9,-14" fill="#14532d" stroke="#052e16" stroke-width="2" />
        <polygon points="0,-28 6,-9 24,-12 11,2 24,14 6,10 0,28 -6,10 -24,14 -11,2 -24,-12 -6,-9" fill="#15803d" />
        <polygon points="0,-16 4,-5 14,-7 7,1 14,8 4,6 0,16 -4,6 -14,8 -7,1 -14,-7 -4,-5" fill="#4ade80" opacity="0.85" />
        <circle cx="0" cy="0" r="4" fill="#bbf7d0" />
      `;
    case 'tree_large':
    case 'tree_broadleaf':
    case 'tree':
      return `
        <ellipse cx="7" cy="11" rx="44" ry="38" fill="rgba(0,0,0,0.35)" />
        <path d="M-26,-26 C-42,-14 -44,14 -28,28 C-14,42 18,40 32,24 C46,8 42,-18 26,-30 C10,-42 -12,-38 -26,-26 Z" fill="${pal.dark}" stroke="#052e16" stroke-width="2" />
        <path d="M-20,-18 C-30,-8 -30,12 -16,20 C-2,28 16,26 24,14 C32,2 28,-16 14,-22 C0,-28 -12,-24 -20,-18 Z" fill="${pal.mid}" />
        <path d="M-14,-14 C-20,-6 -18,6 -8,10 C2,14 14,10 16,2 C18,-6 10,-16 0,-18 C-8,-20 -10,-18 -14,-14 Z" fill="${pal.light}" opacity="0.85" />
        <circle cx="-6" cy="-8" r="6" fill="${pal.rim}" opacity="0.45" />
      `;
    case 'tree_small':
      return `
        <ellipse cx="4" cy="7" rx="24" ry="20" fill="rgba(0,0,0,0.3)" />
        <path d="M-15,-14 C-24,-6 -24,10 -14,17 C-4,24 12,22 18,12 C24,2 20,-12 10,-18 C0,-24 -8,-20 -15,-14 Z" fill="${pal.dark}" stroke="#052e16" stroke-width="1.6" />
        <path d="M-9,-9 C-14,-2 -12,8 -4,11 C4,14 12,10 13,2 C14,-6 6,-13 -2,-13 Z" fill="${pal.light}" opacity="0.85" />
      `;
    case 'bush':
    case 'shrub':
      return `
        <ellipse cx="3" cy="5" rx="19" ry="15" fill="rgba(0,0,0,0.28)" />
        <path d="M-12,-8 C-20,-2 -18,10 -8,13 C2,16 16,12 17,2 C18,-8 8,-14 -2,-13 C-8,-12 -10,-10 -12,-8 Z" fill="#166534" stroke="#052e16" stroke-width="1.4" />
        <circle cx="-4" cy="-2" r="7" fill="#22c55e" opacity="0.85" />
        <circle cx="5" cy="2" r="5.5" fill="#4ade80" opacity="0.7" />
      `;
    case 'sparse_vegetation':
      return `
        <ellipse cx="2" cy="4" rx="14" ry="10" fill="rgba(0,0,0,0.25)" />
        <path d="M-10,2 Q-6,-10 0,-6 Q6,-12 10,0 Q8,9 -2,8 Z" fill="#3f6212" stroke="#1a2e05" stroke-width="1.3" />
        <path d="M-6,4 L-9,-4 M0,4 L1,-6 M5,4 L8,-3" stroke="#84cc16" stroke-width="1.6" stroke-linecap="round" />
      `;
    case 'flowers':
      return `
        <ellipse cx="0" cy="0" rx="18" ry="13" fill="#15803d" opacity="0.75" />
        <circle cx="-7" cy="-3" r="3" fill="#f472b6" />
        <circle cx="-7" cy="-3" r="1.1" fill="#fef08a" />
        <circle cx="5" cy="-5" r="3.2" fill="#facc15" />
        <circle cx="5" cy="-5" r="1.1" fill="#9a3412" />
        <circle cx="2" cy="5" r="2.8" fill="#a855f7" />
        <circle cx="2" cy="5" r="1" fill="#fef08a" />
        <circle cx="-3" cy="6" r="2.5" fill="#fb7185" />
      `;
    case 'mushroom_cluster':
    case 'mushrooms':
      return `
        <ellipse cx="2" cy="3" rx="18" ry="13" fill="rgba(0,0,0,0.28)" />
        <circle cx="-7" cy="-3" r="7" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.4" />
        <circle cx="-9" cy="-5" r="1.6" fill="#fef2f2" />
        <circle cx="-5" cy="-1" r="1.4" fill="#fef2f2" />
        <circle cx="6" cy="-4" r="5.5" fill="#a855f7" stroke="#581c87" stroke-width="1.3" />
        <circle cx="5" cy="-5" r="1.4" fill="#f3e8ff" />
        <circle cx="2" cy="6" r="5" fill="#f59e0b" stroke="#78350f" stroke-width="1.3" />
        <circle cx="2" cy="6" r="1.3" fill="#fef3c7" />
      `;
    case 'exposed_roots':
    case 'roots':
      return `
        <path d="M-24,-10 Q-8,-2 0,0 Q14,-8 28,-14 M-18,16 Q-4,6 4,2 Q18,12 28,18 M-2,0 Q-14,10 -22,22" fill="none" stroke="#5c3a21" stroke-width="5" stroke-linecap="round" />
        <path d="M-22,-9 Q-8,-2 0,0 Q14,-8 26,-13" fill="none" stroke="#854d0e" stroke-width="2" stroke-linecap="round" />
      `;
    case 'fallen_log':
    case 'log':
      return `
        <g transform="rotate(18)">
          <rect x="-34" y="-6" width="68" height="16" rx="6" fill="rgba(0,0,0,0.32)" />
          <rect x="-36" y="-8" width="68" height="15" rx="5" fill="#78350f" stroke="#451a03" stroke-width="1.8" />
          <line x1="-26" y1="-3" x2="22" y2="-3" stroke="#92400e" stroke-width="2" />
          <ellipse cx="30" cy="-0.5" rx="4" ry="6.5" fill="#d97706" stroke="#451a03" stroke-width="1.2" />
          <path d="M-14,-8 Q-6,-14 2,-8 Q8,-2 -2,-1 Z" fill="#22c55e" opacity="0.8" />
        </g>
      `;
    case 'garden':
      return `
        <rect x="-32" y="-22" width="64" height="44" rx="5" fill="#3f2e21" stroke="#92400e" stroke-width="2" />
        <line x1="-24" y1="-12" x2="24" y2="-12" stroke="#15803d" stroke-width="6" stroke-linecap="round" />
        <line x1="-24" y1="0" x2="24" y2="0" stroke="#16a34a" stroke-width="6" stroke-linecap="round" />
        <line x1="-24" y1="12" x2="24" y2="12" stroke="#15803d" stroke-width="6" stroke-linecap="round" />
        <circle cx="-12" cy="-12" r="2.2" fill="#f43f5e" />
        <circle cx="10" cy="0" r="2.2" fill="#facc15" />
        <circle cx="-6" cy="12" r="2.2" fill="#fb923c" />
      `;
    default:
      return renderVegetation('bush', variant);
  }
}

// =========================================================================
// 3. CONSTRUÇÕES TOP-DOWN 90° (TELHADOS, CUMEEIRA, TELHAS, CHAMINÉ, JANELAS)
// =========================================================================
function renderBuilding(kind: string, variant = 0): string {
  const roofColors = ['#9a3412', '#7c2d12', '#92400e', '#475569'];
  const roof = roofColors[variant % roofColors.length];

  switch (kind) {
    case 'tavern':
      return `
        <!-- Yard & outdoor seating -->
        <rect x="-70" y="-48" width="144" height="104" rx="10" fill="#5c4738" opacity="0.45" />
        <rect x="-54" y="-36" width="112" height="72" rx="4" fill="rgba(0,0,0,0.42)" />
        <!-- L-shaped main pitched roof -->
        <rect x="-58" y="-42" width="112" height="58" rx="3" fill="${roof}" stroke="#291d14" stroke-width="2.5" />
        <rect x="-58" y="-42" width="112" height="58" rx="3" fill="url(#pat-roof-tiles)" />
        <rect x="8" y="-12" width="46" height="48" rx="3" fill="${roof}" stroke="#291d14" stroke-width="2.5" />
        <rect x="8" y="-12" width="46" height="48" rx="3" fill="url(#pat-roof-tiles)" />
        <!-- Ridge beams -->
        <line x1="-58" y1="-13" x2="54" y2="-13" stroke="#fde68a" stroke-width="3" opacity="0.7" />
        <line x1="31" y1="-13" x2="31" y2="36" stroke="#fde68a" stroke-width="3" opacity="0.7" />
        <!-- Chimney with warm ember -->
        <rect x="-42" y="-34" width="16" height="16" rx="2" fill="#64748b" stroke="#1e293b" stroke-width="2" />
        <circle cx="-34" cy="-26" r="4" fill="#1e293b" />
        <!-- Windows top-down -->
        <rect x="-32" y="13" width="14" height="5" fill="#fef08a" stroke="#451a03" stroke-width="1" />
        <rect x="-6" y="13" width="14" height="5" fill="#fef08a" stroke="#451a03" stroke-width="1" />
        <!-- Entry porch & hanging tavern sign -->
        <rect x="-26" y="16" width="24" height="12" fill="#78350f" stroke="#fef3c7" stroke-width="1.5" />
        <rect x="-34" y="28" width="14" height="6" rx="1" fill="#f59e0b" stroke="#451a03" stroke-width="1" />
        <!-- Outdoor barrels & table -->
        <circle cx="-50" cy="28" r="6" fill="#b45309" stroke="#451a03" stroke-width="1.5" />
        <circle cx="-38" cy="36" r="6" fill="#b45309" stroke="#451a03" stroke-width="1.5" />
      `;
    case 'stable':
      return `
        <!-- Fenced paddock -->
        <rect x="-62" y="-12" width="124" height="64" rx="4" fill="#785b3f" opacity="0.6" stroke="#92400e" stroke-width="3" stroke-dasharray="10 5" />
        <!-- Stable barn roof -->
        <rect x="-56" y="-42" width="112" height="44" rx="4" fill="rgba(0,0,0,0.38)" />
        <rect x="-58" y="-46" width="112" height="44" rx="3" fill="#854d0e" stroke="#451a03" stroke-width="2.5" />
        <rect x="-58" y="-46" width="112" height="44" rx="3" fill="url(#pat-roof-tiles)" />
        <line x1="-58" y1="-24" x2="54" y2="-24" stroke="#fde68a" stroke-width="3" opacity="0.65" />
        <!-- Hay bales & water trough in paddock -->
        <rect x="-44" y="10" width="18" height="12" rx="2" fill="#eab308" stroke="#854d0e" stroke-width="1.5" />
        <rect x="-22" y="16" width="18" height="12" rx="2" fill="#facc15" stroke="#854d0e" stroke-width="1.5" />
        <rect x="24" y="12" width="22" height="10" rx="2" fill="#0284c7" stroke="#451a03" stroke-width="2" />
      `;
    case 'shop_market':
    case 'market_stall':
      return `
        <rect x="-34" y="-20" width="68" height="40" rx="4" fill="rgba(0,0,0,0.34)" />
        <rect x="-36" y="-22" width="68" height="40" rx="3" fill="#fef3c7" stroke="#78350f" stroke-width="2" />
        <!-- Striped market awning -->
        <rect x="-36" y="-22" width="14" height="40" fill="#dc2626" />
        <rect x="-8" y="-22" width="14" height="40" fill="#dc2626" />
        <rect x="18" y="-22" width="14" height="40" fill="#dc2626" />
        <rect x="-36" y="-22" width="68" height="40" rx="3" fill="none" stroke="#451a03" stroke-width="2" />
        <!-- Crates beside stall -->
        <rect x="-44" y="4" width="10" height="10" fill="#b45309" stroke="#451a03" stroke-width="1.2" />
        <circle cx="38" cy="10" r="5" fill="#f59e0b" stroke="#451a03" stroke-width="1.2" />
      `;
    case 'tower':
      return `
        <circle cx="6" cy="8" r="36" fill="rgba(0,0,0,0.42)" />
        <circle cx="0" cy="0" r="34" fill="#64748b" stroke="#1e293b" stroke-width="3" />
        <!-- Battlements -->
        <circle cx="0" cy="0" r="28" fill="none" stroke="#cbd5e1" stroke-width="6" stroke-dasharray="11 7" />
        <circle cx="0" cy="0" r="22" fill="#475569" stroke="#334155" stroke-width="2" />
        <!-- Roof hatch / brazier -->
        <rect x="-8" y="-8" width="16" height="16" rx="2" fill="#78350f" stroke="#fde68a" stroke-width="1.5" />
      `;
    case 'house_large':
      return `
        <rect x="-46" y="-30" width="96" height="64" rx="5" fill="rgba(0,0,0,0.36)" />
        <rect x="-48" y="-34" width="96" height="64" rx="3" fill="${roof}" stroke="#291d14" stroke-width="2.4" />
        <rect x="-48" y="-34" width="96" height="64" rx="3" fill="url(#pat-roof-tiles)" />
        <line x1="-48" y1="-2" x2="48" y2="-2" stroke="#fde68a" stroke-width="2.8" opacity="0.65" />
        <rect x="24" y="-26" width="14" height="14" fill="#64748b" stroke="#1e293b" stroke-width="1.8" />
        <rect x="-26" y="27" width="12" height="5" fill="#fef08a" stroke="#451a03" stroke-width="1" />
        <rect x="8" y="27" width="12" height="5" fill="#fef08a" stroke="#451a03" stroke-width="1" />
        <rect x="-10" y="30" width="16" height="8" fill="#78350f" stroke="#fde68a" stroke-width="1.2" />
      `;
    case 'house_medium':
    case 'house':
      return `
        <rect x="-34" y="-22" width="72" height="48" rx="4" fill="rgba(0,0,0,0.35)" />
        <rect x="-36" y="-26" width="72" height="48" rx="3" fill="${roof}" stroke="#291d14" stroke-width="2.2" />
        <rect x="-36" y="-26" width="72" height="48" rx="3" fill="url(#pat-roof-tiles)" />
        <line x1="-36" y1="-2" x2="36" y2="-2" stroke="#fde68a" stroke-width="2.5" opacity="0.65" />
        <rect x="16" y="-20" width="11" height="11" fill="#64748b" stroke="#1e293b" stroke-width="1.5" />
        <rect x="-18" y="19" width="10" height="4" fill="#fef08a" stroke="#451a03" stroke-width="1" />
        <rect x="-4" y="22" width="14" height="6" fill="#78350f" stroke="#fde68a" stroke-width="1" />
      `;
    case 'house_small':
    case 'shed':
    default:
      return `
        <rect x="-22" y="-15" width="48" height="34" rx="4" fill="rgba(0,0,0,0.32)" />
        <rect x="-24" y="-18" width="48" height="34" rx="2" fill="${roof}" stroke="#291d14" stroke-width="2" />
        <rect x="-24" y="-18" width="48" height="34" rx="2" fill="url(#pat-roof-tiles)" />
        <line x1="-24" y1="-1" x2="24" y2="-1" stroke="#fde68a" stroke-width="2" opacity="0.6" />
        <rect x="8" y="-14" width="9" height="9" fill="#64748b" stroke="#1e293b" stroke-width="1.4" />
        <rect x="-6" y="16" width="12" height="5" fill="#78350f" />
      `;
    case 'ruins':
      return `
        <path d="M-34,-24 L-8,-24 L-8,-14 L-24,-14 L-24,18 L-34,18 Z" fill="#64748b" stroke="#1e293b" stroke-width="2" />
        <path d="M10,-24 L34,-24 L34,6 L24,6 L24,-14 L10,-14 Z" fill="#64748b" stroke="#1e293b" stroke-width="2" />
        <path d="M-14,16 L24,16 L24,26 L-14,26 Z" fill="#475569" stroke="#1e293b" stroke-width="2" />
        <circle cx="-4" cy="2" r="5" fill="#94a3b8" />
        <circle cx="10" cy="-4" r="3.5" fill="#64748b" />
      `;
    case 'bridge':
      return `
        <rect x="-54" y="-22" width="108" height="50" rx="5" fill="rgba(0,0,0,0.4)" />
        <rect x="-56" y="-24" width="108" height="48" rx="4" fill="#92400e" stroke="#fef3c7" stroke-width="2.4" />
        <line x1="-38" y1="-22" x2="-38" y2="22" stroke="#451a03" stroke-width="2.5" />
        <line x1="-20" y1="-22" x2="-20" y2="22" stroke="#451a03" stroke-width="2.5" />
        <line x1="-2" y1="-22" x2="-2" y2="22" stroke="#451a03" stroke-width="2.5" />
        <line x1="16" y1="-22" x2="16" y2="22" stroke="#451a03" stroke-width="2.5" />
        <line x1="34" y1="-22" x2="34" y2="22" stroke="#451a03" stroke-width="2.5" />
        <rect x="-60" y="-29" width="116" height="8" rx="2" fill="#b45309" stroke="#fde68a" stroke-width="1.2" />
        <rect x="-60" y="21" width="116" height="8" rx="2" fill="#b45309" stroke="#fde68a" stroke-width="1.2" />
      `;
  }
}

// =========================================================================
// 4. FORMAÇÕES NATURAIS & ÁGUA
// =========================================================================
function renderNatural(kind: string, variant = 0): string {
  switch (kind) {
    case 'rock_large':
    case 'rock_formation':
    case 'boulder':
      return `
        <polygon points="-32,12 -24,-22 6,-30 34,-12 28,22 -4,28" fill="rgba(0,0,0,0.4)" transform="translate(5,7)" />
        <polygon points="-32,12 -24,-22 6,-30 34,-12 28,22 -4,28" fill="#3b475e" stroke="#0f172a" stroke-width="2.5" />
        <polygon points="-24,-22 6,-30 14,-6 -12,2" fill="#64748b" opacity="0.85" />
        <polygon points="14,-6 34,-12 28,22 4,10" fill="#2c3548" opacity="0.85" />
        <line x1="-18" y1="-10" x2="8" y2="-18" stroke="#94a3b8" stroke-width="1.8" opacity="0.65" />
      `;
    case 'rock_medium':
    case 'rock':
      return `
        <polygon points="-20,8 -15,-14 6,-19 22,-6 16,15 -4,18" fill="rgba(0,0,0,0.36)" transform="translate(4,5)" />
        <polygon points="-20,8 -15,-14 6,-19 22,-6 16,15 -4,18" fill="#475569" stroke="#0f172a" stroke-width="2" />
        <polygon points="-15,-14 6,-19 9,-2 -8,2" fill="#64748b" />
        <line x1="-10" y1="-8" x2="6" y2="-12" stroke="#cbd5e1" stroke-width="1.2" opacity="0.55" />
      `;
    case 'pebbles':
    case 'stone_fragments':
      return `
        <polygon points="-14,-4 -8,-10 0,-6 -2,2 -12,2" fill="#64748b" stroke="#1e293b" stroke-width="1.2" />
        <polygon points="6,-10 14,-8 16,0 8,2" fill="#475569" stroke="#1e293b" stroke-width="1.2" />
        <polygon points="-4,8 4,6 8,14 -2,16" fill="#94a3b8" stroke="#1e293b" stroke-width="1.2" />
        <circle cx="14" cy="10" r="2.5" fill="#64748b" />
        <circle cx="-16" cy="10" r="2" fill="#94a3b8" />
      `;
    case 'rock_column':
    case 'column':
      return `
        <circle cx="6" cy="7" r="30" fill="rgba(0,0,0,0.45)" />
        <polygon points="-24,-10 -12,-26 14,-24 26,-6 22,18 -2,26 -24,14" fill="#334155" stroke="#0f172a" stroke-width="2.6" />
        <polygon points="-16,-8 -8,-18 10,-16 18,-4 14,12 -2,18 -16,8" fill="#475569" stroke="#94a3b8" stroke-width="1.4" />
        <circle cx="-2" cy="-2" r="7" fill="#64748b" />
      `;
    case 'stalactite_topdown':
    case 'stalactite':
      return `
        <circle cx="4" cy="5" r="22" fill="rgba(0,0,0,0.45)" />
        <circle cx="0" cy="0" r="20" fill="#334155" stroke="#0f172a" stroke-width="2" />
        <circle cx="0" cy="0" r="13" fill="#475569" stroke="#64748b" stroke-width="1.4" />
        <circle cx="0" cy="0" r="6" fill="#94a3b8" />
        <circle cx="-2" cy="-2" r="2.5" fill="#cbd5e1" />
      `;
    case 'fissure':
      return `
        <path d="M-46,-10 L-22,-2 L-6,-14 L18,-4 L42,-12 L48,-6 L20,6 L-4,-2 L-22,10 L-48,0 Z" fill="#050811" stroke="#475569" stroke-width="1.6" />
        <path d="M-44,-11 L-22,-3 L-6,-15 L18,-5 L42,-13" fill="none" stroke="#94a3b8" stroke-width="1.2" opacity="0.65" />
        <path d="M4,-1 L16,18 L24,16 L10,-1 Z" fill="#050811" />
      `;
    case 'puddle':
      return `
        <path d="M-24,-6 Q-6,-18 18,-10 Q30,4 12,16 Q-14,18 -24,4 Z" fill="#0369a1" opacity="0.72" stroke="#38bdf8" stroke-width="1.4" />
        <path d="M-12,-2 Q2,-8 12,-2" fill="none" stroke="#bae6fd" stroke-width="1.5" stroke-linecap="round" opacity="0.8" />
      `;
    case 'fountain':
      return `
        <circle cx="3" cy="4" r="32" fill="rgba(0,0,0,0.35)" />
        <circle cx="0" cy="0" r="30" fill="#64748b" stroke="#1e293b" stroke-width="2.5" />
        <circle cx="0" cy="0" r="23" fill="#0284c7" stroke="#bae6fd" stroke-width="1.5" />
        <circle cx="0" cy="0" r="8" fill="#94a3b8" stroke="#1e293b" stroke-width="1.8" />
        <circle cx="0" cy="0" r="3" fill="#e0f2fe" />
      `;
    case 'mountain_ridge':
      return `
        <path d="M-64,28 L-28,-24 L6,-36 L44,-14 L64,28 Z" fill="#334155" stroke="#0f172a" stroke-width="2.5" />
        <path d="M-28,-24 L6,-36 L10,12 L-18,20 Z" fill="#475569" />
        <path d="M-10,-16 L6,-36 L22,-18 L10,-10 L2,-18 Z" fill="#e2e8f0" opacity="0.75" />
      `;
    case 'rock_ring':
      return `
        ${[0, 45, 90, 135, 180, 225, 270, 315]
          .map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const rx = Math.round(Math.cos(rad) * 48);
            const ry = Math.round(Math.sin(rad) * 40);
            const rSize = idx % 2 === 0 ? 9 : 7;
            return `<circle cx="${rx}" cy="${ry}" r="${rSize}" fill="#64748b" stroke="#1e293b" stroke-width="1.6" />`;
          })
          .join('')}
      `;
    default:
      return renderNatural('rock_medium', variant);
  }
}

// =========================================================================
// 5. OBJETOS DE AMBIENTAÇÃO
// =========================================================================
function renderObject(kind: string): string {
  switch (kind) {
    case 'barrel_group':
    case 'barrels':
      return `
        <circle cx="-8" cy="-4" r="9" fill="#92400e" stroke="#451a03" stroke-width="1.8" />
        <circle cx="-8" cy="-4" r="5" fill="#b45309" />
        <circle cx="9" cy="-3" r="8.5" fill="#78350f" stroke="#451a03" stroke-width="1.8" />
        <circle cx="9" cy="-3" r="4.5" fill="#b45309" />
        <circle cx="0" cy="10" r="8.5" fill="#92400e" stroke="#451a03" stroke-width="1.8" />
      `;
    case 'crate_group':
    case 'crates':
      return `
        <rect x="-15" y="-12" width="16" height="16" rx="1.5" fill="#b45309" stroke="#451a03" stroke-width="1.6" />
        <line x1="-15" y1="-12" x2="1" y2="4" stroke="#78350f" stroke-width="1.4" />
        <rect x="4" y="-8" width="14" height="14" rx="1.5" fill="#92400e" stroke="#451a03" stroke-width="1.6" />
        <line x1="4" y1="-8" x2="18" y2="6" stroke="#78350f" stroke-width="1.4" />
      `;
    case 'wagon':
      return `
        <g transform="rotate(-12)">
          <rect x="-24" y="-12" width="44" height="24" rx="3" fill="rgba(0,0,0,0.35)" />
          <line x1="-38" y1="-6" x2="-22" y2="-6" stroke="#78350f" stroke-width="3" />
          <line x1="-38" y1="6" x2="-22" y2="6" stroke="#78350f" stroke-width="3" />
          <rect x="-24" y="-14" width="44" height="26" rx="2" fill="#92400e" stroke="#451a03" stroke-width="2" />
          <rect x="-18" y="-11" width="32" height="20" rx="2" fill="#fef3c7" stroke="#b45309" stroke-width="1.4" />
          <rect x="-18" y="-16" width="8" height="3" fill="#451a03" />
          <rect x="8" y="-16" width="8" height="3" fill="#451a03" />
          <rect x="-18" y="12" width="8" height="3" fill="#451a03" />
          <rect x="8" y="12" width="8" height="3" fill="#451a03" />
        </g>
      `;
    case 'campfire':
    case 'brazier':
      return `
        <circle cx="0" cy="0" r="24" fill="url(#glow-heat)" />
        <circle cx="0" cy="0" r="11" fill="#475569" stroke="#1e293b" stroke-width="1.8" />
        <line x1="-8" y1="-6" x2="8" y2="6" stroke="#78350f" stroke-width="3.5" stroke-linecap="round" />
        <line x1="-8" y1="6" x2="8" y2="-6" stroke="#78350f" stroke-width="3.5" stroke-linecap="round" />
        <circle cx="0" cy="0" r="6" fill="#f97316" />
        <circle cx="0" cy="0" r="3" fill="#fef08a" />
      `;
    case 'treasure_chest':
    case 'chest':
      return `
        <rect x="-14" y="-10" width="28" height="20" rx="3" fill="rgba(0,0,0,0.4)" transform="translate(2,3)" />
        <rect x="-14" y="-10" width="28" height="20" rx="3" fill="#92400e" stroke="#fef08a" stroke-width="2" />
        <line x1="-14" y1="0" x2="14" y2="0" stroke="#451a03" stroke-width="2.5" />
        <rect x="-4" y="-3" width="8" height="6" rx="1" fill="#fde047" stroke="#78350f" stroke-width="1" />
      `;
    case 'table_benches':
      return `
        <rect x="-18" y="-15" width="36" height="5" rx="1.5" fill="#78350f" stroke="#451a03" stroke-width="1" />
        <rect x="-20" y="-8" width="40" height="16" rx="2" fill="#92400e" stroke="#451a03" stroke-width="1.5" />
        <rect x="-18" y="10" width="36" height="5" rx="1.5" fill="#78350f" stroke="#451a03" stroke-width="1" />
      `;
    case 'fence_line':
      return `
        <line x1="-30" y1="0" x2="30" y2="0" stroke="#78350f" stroke-width="3.5" />
        <circle cx="-26" cy="0" r="3.5" fill="#92400e" stroke="#451a03" stroke-width="1.2" />
        <circle cx="0" cy="0" r="3.5" fill="#92400e" stroke="#451a03" stroke-width="1.2" />
        <circle cx="26" cy="0" r="3.5" fill="#92400e" stroke="#451a03" stroke-width="1.2" />
      `;
    default:
      return renderObject('crate_group');
  }
}

// =========================================================================
// 6. ELEMENTOS ESPECIAIS (CRISTAIS MULTICORES, GARRAS, CALOR, FRAGMENTOS)
// =========================================================================
function renderSpecial(kind: string, variant = 0, color?: string): string {
  const paletteMap: Record<string, { glow: string; dark: string; mid: string; light: string }> = {
    blue: { glow: 'url(#glow-blue)', dark: '#0369a1', mid: '#0ea5e9', light: '#bae6fd' },
    violet: { glow: 'url(#glow-violet)', dark: '#6b21a8', mid: '#a855f7', light: '#f3e8ff' },
    gold: { glow: 'url(#glow-gold)', dark: '#b45309', mid: '#f59e0b', light: '#fef08a' },
    emerald: { glow: 'url(#glow-emerald)', dark: '#047857', mid: '#10b981', light: '#a7f3d0' }
  };

  const pickedKey =
    color && paletteMap[color]
      ? color
      : variant % 3 === 0
      ? 'blue'
      : variant % 3 === 1
      ? 'violet'
      : 'gold';
  const cPal = paletteMap[pickedKey];

  switch (kind) {
    case 'crystal_cluster':
    case 'crystal_large':
      return `
        <circle cx="0" cy="0" r="56" fill="${cPal.glow}" />
        <ellipse cx="4" cy="10" rx="34" ry="20" fill="rgba(0,0,0,0.42)" />
        <polygon points="-28,10 -16,-24 2,-16 -6,18" fill="${cPal.dark}" stroke="${cPal.light}" stroke-width="1.8" />
        <polygon points="-14,14 -2,-32 18,-18 8,20" fill="${cPal.mid}" stroke="${cPal.light}" stroke-width="2" />
        <polygon points="-2,-26 14,-16 6,12 -4,8" fill="${cPal.light}" opacity="0.65" />
        <polygon points="8,14 24,-12 34,6 18,22" fill="${cPal.mid}" stroke="${cPal.light}" stroke-width="1.6" />
        <polygon points="-20,18 -8,4 4,18 -8,26" fill="${cPal.light}" opacity="0.85" />
      `;
    case 'crystal_small':
    case 'crystal_embedded':
      return `
        <circle cx="0" cy="0" r="28" fill="${cPal.glow}" />
        <polygon points="-14,6 -6,-14 6,-8 0,12" fill="${cPal.mid}" stroke="${cPal.light}" stroke-width="1.5" />
        <polygon points="2,8 12,-10 18,2 8,14" fill="${cPal.dark}" stroke="${cPal.light}" stroke-width="1.4" />
        <polygon points="-4,-10 4,-6 0,6" fill="${cPal.light}" opacity="0.7" />
      `;
    case 'bright_fragments':
    case 'mineral_vein_gold':
      return `
        <circle cx="0" cy="0" r="32" fill="url(#glow-gold)" />
        <polygon points="-16,-6 -10,-12 -4,-4 -10,0" fill="#fde047" stroke="#b45309" stroke-width="1.2" />
        <polygon points="8,-10 16,-6 12,2 4,-2" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2" />
        <polygon points="-6,10 2,6 6,14 -2,16" fill="#fef08a" stroke="#b45309" stroke-width="1.2" />
        <polygon points="14,8 20,6 18,14 12,12" fill="#c084fc" stroke="#f3e8ff" stroke-width="1" />
        <circle cx="-18" cy="10" r="2.2" fill="#38bdf8" />
        <circle cx="2" cy="-14" r="2" fill="#fde047" />
      `;
    case 'claw_marks':
      return `
        <g transform="rotate(${(variant % 4) * 22 - 30})">
          <path d="M-30,-14 Q0,-10 32,-16" fill="none" stroke="#94a3b8" stroke-width="5.5" stroke-linecap="round" opacity="0.55" />
          <path d="M-30,-14 Q0,-10 32,-16" fill="none" stroke="#090d16" stroke-width="3.2" stroke-linecap="round" />
          <path d="M-34,-2 Q0,2 34,-4" fill="none" stroke="#94a3b8" stroke-width="6" stroke-linecap="round" opacity="0.55" />
          <path d="M-34,-2 Q0,2 34,-4" fill="none" stroke="#090d16" stroke-width="3.5" stroke-linecap="round" />
          <path d="M-28,10 Q0,14 30,8" fill="none" stroke="#94a3b8" stroke-width="5.5" stroke-linecap="round" opacity="0.55" />
          <path d="M-28,10 Q0,14 30,8" fill="none" stroke="#090d16" stroke-width="3.2" stroke-linecap="round" />
        </g>
      `;
    case 'heat_scorch':
    case 'heated_stones':
      return `
        <circle cx="0" cy="0" r="42" fill="url(#glow-heat)" />
        <ellipse cx="0" cy="0" rx="26" ry="18" fill="#451a03" opacity="0.45" />
        <polygon points="-14,4 -10,-10 4,-12 14,-2 8,10 -6,12" fill="#57534e" stroke="#fb923c" stroke-width="1.8" />
        <polygon points="10,12 18,4 26,10 20,20" fill="#44403c" stroke="#f97316" stroke-width="1.5" />
      `;
    case 'footprints':
      return `
        <ellipse cx="-8" cy="-6" rx="4" ry="2.2" fill="#1e293b" opacity="0.7" transform="rotate(-15 -8 -6)" />
        <ellipse cx="4" cy="2" rx="4" ry="2.2" fill="#1e293b" opacity="0.7" transform="rotate(-15 4 2)" />
        <ellipse cx="16" cy="-4" rx="4" ry="2.2" fill="#1e293b" opacity="0.7" transform="rotate(-15 16 -4)" />
      `;
    case 'special_relic_focus':
      return `
        <circle cx="0" cy="0" r="58" fill="url(#glow-gold)" />
        <circle cx="0" cy="0" r="34" fill="#1e293b" opacity="0.65" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4" />
        <polygon points="-16,6 -8,-18 6,-12 0,14" fill="#d97706" stroke="#fef08a" stroke-width="1.6" />
        <polygon points="-4,10 6,-22 18,-8 10,16" fill="#f59e0b" stroke="#fef9c3" stroke-width="1.8" />
        <polygon points="-14,-8 -2,-2 6,-16 -6,-20" fill="#fde047" opacity="0.9" />
        <polygon points="-18,12 -6,4 4,18 -10,20" fill="#a855f7" stroke="#f3e8ff" stroke-width="1.4" />
        <circle cx="0" cy="0" r="5" fill="#fef9c3" />
      `;
    default:
      return renderSpecial('crystal_small', variant, color);
  }
}

// =========================================================================
// DISPATCHER COM CATÁLOGO EXTENSÍVEL + TRAVA ANTI-DRAGÃO
// =========================================================================
export function renderCartographicElement(
  rawType: string,
  ctx: ElementRenderContext,
  customCatalog: CustomSvgElementDef[] = []
): string {
  const key = String(rawType || '').toLowerCase().trim();
  if (!key || isForbiddenDragonText(key)) return '';

  const scale = ctx.scale ?? 1;
  const rotation = ctx.rotation ?? 0;
  const variant = ctx.variant ?? 0;
  let inner = '';

  // 1. Check persisted custom SVG elements first (allows newly learned components to override/extend)
  const customMatch = customCatalog.find(
    (c) =>
      c &&
      (String(c.key || '').toLowerCase().trim() === key ||
        (Array.isArray(c.aliases) && c.aliases.some((a) => String(a || '').toLowerCase().trim() === key)))
  );
  if (customMatch && customMatch.svgMarkup) {
    inner = sanitizeSvgFragment(customMatch.svgMarkup);
  }

  // 2. Built-in reusable 9-category catalog
  if (!inner) {
    if (
      ['mineralized_soil', 'gravel_patch', 'gravel', 'dirt_patch', 'dirt', 'moss', 'sand_patch', 'sand', 'mud_patch', 'mud', 'snow_drift', 'snow', 'grass_patch', 'grass'].includes(key)
    ) {
      inner = renderTerrainPatch(key, variant);
    } else if (
      ['ancient_tree', 'pine_tree', 'pine', 'tree_large', 'tree_broadleaf', 'tree', 'tree_small', 'bush', 'shrub', 'sparse_vegetation', 'flowers', 'mushroom_cluster', 'mushrooms', 'exposed_roots', 'roots', 'fallen_log', 'log', 'garden'].includes(key)
    ) {
      inner = renderVegetation(key, variant);
    } else if (
      ['tavern', 'stable', 'shop_market', 'market_stall', 'tower', 'house_large', 'house_medium', 'house', 'house_small', 'shed', 'ruins', 'bridge'].includes(key)
    ) {
      inner = renderBuilding(key, variant);
    } else if (
      ['rock_large', 'rock_formation', 'boulder', 'rock_medium', 'rock', 'pebbles', 'stone_fragments', 'rock_column', 'column', 'stalactite_topdown', 'stalactite', 'fissure', 'puddle', 'fountain', 'mountain_ridge', 'rock_ring'].includes(key)
    ) {
      inner = renderNatural(key, variant);
    } else if (
      ['barrel_group', 'barrels', 'crate_group', 'crates', 'wagon', 'campfire', 'brazier', 'treasure_chest', 'chest', 'table_benches', 'fence_line'].includes(key)
    ) {
      inner = renderObject(key);
    } else if (
      ['crystal_cluster', 'crystal_large', 'crystal_small', 'crystal_embedded', 'bright_fragments', 'mineral_vein_gold', 'claw_marks', 'heat_scorch', 'heated_stones', 'footprints', 'special_relic_focus'].includes(key)
    ) {
      inner = renderSpecial(key, variant, ctx.color);
    } else {
      // Semantic keyword fallback to built-in primitives (never falls back to unrelated objects!)
      if (key.includes('crista') || key.includes('crystal')) inner = renderSpecial('crystal_cluster', variant, ctx.color);
      else if (key.includes('garra') || key.includes('claw')) inner = renderSpecial('claw_marks', variant);
      else if (key.includes('calor') || key.includes('heat') || key.includes('queim')) inner = renderSpecial('heat_scorch', variant);
      else if (key.includes('fissur') || key.includes('rachad')) inner = renderNatural('fissure', variant);
      else if (key.includes('estalact')) inner = renderNatural('stalactite_topdown', variant);
      else if (key.includes('colun') || key.includes('pilar')) inner = renderNatural('rock_column', variant);
      else if (key.includes('poç') || key.includes('poca') || key.includes('puddle')) inner = renderNatural('puddle', variant);
      else if (key.includes('frag') || key.includes('minér') || key.includes('mineral') || key.includes('ouro')) inner = renderSpecial('bright_fragments', variant);
      else if (key.includes('pedr') || key.includes('rocha') || key.includes('stone')) inner = renderNatural('rock_medium', variant);
      else if (key.includes('árvor') || key.includes('arvor') || key.includes('tree')) inner = renderVegetation('tree_broadleaf', variant);
      else if (key.includes('pinheir') || key.includes('pine')) inner = renderVegetation('pine_tree', variant);
      else if (key.includes('veget') || key.includes('arbust') || key.includes('moita')) inner = renderVegetation('sparse_vegetation', variant);
      else if (key.includes('cogum')) inner = renderVegetation('mushroom_cluster', variant);
      else if (key.includes('tavern')) inner = renderBuilding('tavern', variant);
      else if (key.includes('estáb') || key.includes('estab')) inner = renderBuilding('stable', variant);
      else if (key.includes('mercad') || key.includes('loja') || key.includes('barrac')) inner = renderBuilding('market_stall', variant);
      else if (key.includes('casa') || key.includes('cabana')) inner = renderBuilding('house_medium', variant);
      else if (key.includes('carroç') || key.includes('carroc')) inner = renderObject('wagon');
      else if (key.includes('pont')) inner = renderBuilding('bridge', variant);
      else if (key.includes('fogueir')) inner = renderObject('campfire');
    }
  }

  if (!inner) return '';

  return `<g transform="translate(${Math.round(ctx.x)}, ${Math.round(ctx.y)}) rotate(${Math.round(rotation)}) scale(${scale.toFixed(2)})">${inner}</g>`;
}
