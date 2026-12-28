export interface LevelProgress {
  level: number;
  currentXp: number;
  xpToNextLevel: number;
}

/**
 * XP needed to go from a level to the next one
 */
export function xpForNextLevel(level: number): number {
  return 100 * level;
}

/**
 * Adds XP, gaining as many levels as it is enough for and keeping the rest
 */
export function applyExperience(
  progress: LevelProgress,
  xp: number,
): LevelProgress {
  let { level, xpToNextLevel } = progress;
  let currentXp = progress.currentXp + xp;

  while (currentXp >= xpToNextLevel) {
    currentXp -= xpToNextLevel;
    level += 1;
    xpToNextLevel = xpForNextLevel(level);
  }

  return { level, currentXp, xpToNextLevel };
}
