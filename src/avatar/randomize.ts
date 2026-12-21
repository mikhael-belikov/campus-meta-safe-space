import type { AvatarState } from '../types';

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const PALETTE = [
  '#7c3aed', '#06b6d4', '#f59e0b', '#ef4444', '#22c55e',
  '#ec4899', '#8b5cf6', '#14b8a6', '#f97316', '#6366f1',
  '#a855f7', '#0ea5e9', '#84cc16', '#e11d48', '#d946ef',
];

const ACCESSORIES = [
  'hat-beanie', 'hat-crown', 'hat-wizard',
  'glasses-round', 'glasses-star',
  'bow-tie', 'scarf', 'cape',
];

const EXPRESSIONS: AvatarState['expression'][] = ['happy', 'neutral', 'surprised'];

export function generateRandomAvatar(seed: number): AvatarState {
  const rng = seededRandom(seed);

  const color = PALETTE[Math.floor(rng() * PALETTE.length)];
  const eyeColor = PALETTE[Math.floor(rng() * PALETTE.length)];

  const numAccessories = Math.floor(rng() * 3);
  const accessories: string[] = [];
  const shuffled = [...ACCESSORIES].sort(() => rng() - 0.5);
  for (let i = 0; i < numAccessories; i++) {
    accessories.push(shuffled[i]);
  }

  const displacementCount = 642; // icosphere detail=3 vertex count
  const displacements: number[] = [];
  for (let i = 0; i < displacementCount; i++) {
    displacements.push((rng() - 0.5) * 0.3);
  }

  const expression = EXPRESSIONS[Math.floor(rng() * EXPRESSIONS.length)];

  return { seed, displacements, color, eyeColor, accessories, expression };
}
