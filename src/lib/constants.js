export const ITEMS = ['🍃', '🌸', '🍄', '🌰', '💎'];
export const SIZE = 8;

export const LEVELS = [
  { targets: { '🍃': 15, '🌸': 10 }, moves: 25, zone: 0 },
  { targets: { '🌸': 12, '🌰': 12 }, moves: 24, zone: 1 },
  { targets: { '🍃': 15, '🌸': 10, '🍄': 10 }, moves: 24, zone: 2 },
  { targets: { '🍄': 15, '🌰': 15, '💎': 10 }, moves: 22, zone: 3 },
  { targets: { '💎': 20, '🌸': 15, '🍃': 15, '🍄': 10 }, moves: 22, zone: 4 },
  { targets: { '🍃': 18, '🌰': 18, '💎': 18 }, moves: 22, zone: 5 },
  { targets: { '🌸': 18, '🍄': 18, '🌰': 18 }, moves: 21, zone: 6 },
  { targets: { '🍃': 18, '🌸': 18, '🍄': 20, '💎': 18 }, moves: 20, zone: 7 },
  { targets: { '🌰': 20, '💎': 20, '🍃': 20, '🌸': 20 }, moves: 20, zone: 8 },
  { targets: { '🍃': 20, '🌸': 20, '🍄': 20, '🌰': 20, '💎': 20 }, moves: 20, zone: 9 },
];

export const ZONES = [
  { name: 'Ancient Tree', desc: 'The heart of the garden', icon: '🌳', cls: 'z1' },
  { name: 'Mushroom Circle', desc: 'A ring of whispering fungi', icon: '🍄', cls: 'z2' },
  { name: 'Flower Bed', desc: 'Petals of forgotten spring', icon: '🌸', cls: 'z3' },
  { name: 'Seedling Grove', desc: 'Where new life takes root', icon: '🌱', cls: 'z4' },
  { name: 'Crystal Spring', desc: 'Waters of renewal', icon: '💎', cls: 'z5' },
  { name: 'Mossy Ruins', desc: 'Stones reclaimed by nature', icon: '🏛️', cls: 'z6' },
  { name: 'Firefly Hollow', desc: 'A glade of living lights', icon: '✨', cls: 'z7' },
  { name: 'Thornveil Passage', desc: 'Where shadows once ruled', icon: '🌑', cls: 'z8' },
  { name: 'Sun Terrace', desc: 'Warmth returns to the heights', icon: '☀️', cls: 'z9' },
  { name: 'Bloom Nexus', desc: 'The source of all growth', icon: '🌺', cls: 'z10' },
];

export const OBSTACLE_CONFIGS = [
  null,
  { vines: 4, stones: 0, stoneHP: 0 },
  { vines: 4, stones: 3, stoneHP: 1 },
  { vines: 5, stones: 4, stoneHP: 1 },
  { vines: 6, stones: 5, stoneHP: 2 },
  { vines: 6, stones: 5, stoneHP: 2 },
  { vines: 7, stones: 6, stoneHP: 2 },
  { vines: 8, stones: 6, stoneHP: 2 },
  { vines: 9, stones: 7, stoneHP: 3 },
  { vines: 10, stones: 8, stoneHP: 3 },
];

export const OBSTACLE_INTROS = [
  null,
  {
    title: '🌿 Thorny Vines Awaken',
    lore: "As you step toward the Mushroom Circle, the blight retaliates. Thorny vines — fed by the garden's fading magic — lash across the board, blocking your path.",
    warning: 'Thorny Vines cannot be selected or swapped. Match items adjacent to them to cut them away.',
  },
  {
    title: '🪨 Blight Stones Emerge',
    lore: 'The corrupted earth hardens into blight stones — ancient rocks twisted by shadow. They anchor the blight deeper into the garden.',
    warning: 'Blight Stones are immovable. Match items next to them to chip away at their form. Some require multiple hits to shatter.',
  },
  {
    title: '🌿🪨 The Blight Thickens',
    lore: 'Vines and stones together now choke the Seedling Grove. The corruption grows more resilient the deeper you go.',
    warning: 'Clear vines by matching adjacent items. Stronger Blight Stones require 2 hits to destroy.',
  },
  {
    title: '🌿🪨 The Heart of Corruption',
    lore: 'At the Crystal Spring, the blight makes its final stand. Every vine and stone pulses with dark energy, guarding the last traces of color.',
    warning: 'The board is heavily obstructed. Plan your moves carefully — every match must count.',
  },
  {
    title: '🌿🪨 Ruins Entangled',
    lore: 'The Mossy Ruins are strangled by ancient vines and stones fused with shadow. The blight has had centuries to fortify these walls.',
    warning: 'Vines and stones are densely packed. Focus on creating chain reactions to clear clusters.',
  },
  {
    title: '🌿🪨 Shadows Deepen',
    lore: 'Beyond the Firefly Hollow, darkness thickens. Vines coil tighter and stones grow harder, feeding on the fading light around them.',
    warning: 'Obstacle density is increasing. Look for cascading matches to break through.',
  },
  {
    title: '🌿🪨 The Thornveil Rises',
    lore: 'A wall of thorns and petrified blight guards the passage ahead. The corruption here is ancient and unyielding.',
    warning: 'Maximum vine coverage and reinforced stones. Every move counts — plan two steps ahead.',
  },
  {
    title: '🪨 Stones of the Abyss',
    lore: 'The deepest stones pulse with a dark heartbeat. Three strikes are needed to shatter each one. The blight fights desperately to survive.',
    warning: 'Blight Stones now require 3 hits to destroy. Prioritize stone-adjacent matches.',
  },
];

export const LEVEL_THRESHOLDS = [0, 300, 750, 1400, 2300, 3500, 5000, 7000, 9500, 12500, 16000];

export const COMBO_TIERS = [
  { min: 2, label: 'COMBO', cls: 'tier-1', glow: 'glow-1', shake: 'shake-1' },
  { min: 3, label: 'SUPER!', cls: 'tier-2', glow: 'glow-2', shake: 'shake-2' },
  { min: 4, label: 'AMAZING!', cls: 'tier-3', glow: 'glow-3', shake: 'shake-3' },
  { min: 5, label: 'LEGENDARY!', cls: 'tier-4', glow: 'glow-3', shake: 'shake-3' },
];
