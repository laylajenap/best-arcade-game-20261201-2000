// GLOWTIDE — configuration: one place for every tunable number.
// The reef is a 1280x720 trench; the squid swims left-to-right drift
// while the current pushes hazards in from the right edge.

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  deep: '#04101f',
  waterTop: '#06263f',
  waterBottom: '#020812',
  glowCyan: '#4de8ff',
  glowGold: '#ffd94d',
  plankton: '#7dffb0',
  coralPink: '#ff6fa5',
  urchin: '#c86bff',
  mineInk: '#1a1a2e',
  danger: '#ff4d5e',
  foam: '#d8f6ff',
  sand: '#3a2f5e',
};

export const PLAYER = {
  radius: 22,
  accel: 2600,
  maxSpeed: 430,
  drag: 3.4,
  dashSpeed: 950,
  dashTime: 0.16,
  dashCooldown: 1.4,
  invulnerableAfterHit: 1.6,
  startLives: 3,
};

export const SCORING = {
  plankton: 10,
  pearl: 50,
  nearMiss: 25,
  waveClear: 100,
  comboStep: 8,
  comboCap: 8,
};

export const WAVES = {
  // wave n (1-based): how many of each hazard spawn, and how fast the current runs.
  baseUrchins: 5,
  urchinsPerWave: 2,
  baseMines: 1,
  minesPerWave: 1,
  basePlankton: 9,
  planktonPerWave: 1,
  currentBase: 55,
  currentPerWave: 9,
  spawnIntervalBase: 1.15,
  spawnIntervalMin: 0.45,
};

export const TIMING = {
  waveLength: 26,
  waveBreak: 4,
  pearlEveryWaves: 2,
  nearMissRadius: 74,
};

export const SHOT_SEEDS = { title: 11, play: 23, risk: 47, over: 91 };
