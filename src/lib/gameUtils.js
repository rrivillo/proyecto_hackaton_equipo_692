import { LEVEL_THRESHOLDS, COMBO_TIERS } from './constants';

export function computeMatchXP(matchSize, chain) {
  let base;
  if (matchSize <= 3) base = 30;
  else if (matchSize === 4) base = 80;
  else if (matchSize === 5) base = 100;
  else base = 100 + (matchSize - 5) * 30;
  const mult = 1 + (chain - 1) * 0.5;
  return Math.round(base * mult);
}

export function getComboTier(chain) {
  let tier = COMBO_TIERS[0];
  for (const t of COMBO_TIERS) {
    if (chain >= t.min) tier = t;
  }
  return tier;
}

export function xpForNextLevel(playerLevel) {
  if (playerLevel >= LEVEL_THRESHOLDS.length) return Infinity;
  return LEVEL_THRESHOLDS[playerLevel];
}
