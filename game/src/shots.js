// GLOWTIDE — deterministic screenshot states for ?shot=.
// The screenshot driver loads the game with ?shot=title|play|risk|over
// and a fixed seed; each state is built from the same world code the
// live game uses, then rendered once, so every shot is a real render
// of the game's own code with the HUD on screen.

import { VIEW, SHOT_SEEDS } from './config.js';
import { PHASE, createWorld, startRun, addPopup } from './world.js';
import { makePlankton, makeUrchin, makeMine, makePearl } from './entities.js';
import { range } from './random.js';

function scatter(world, count, kinds) {
  const { rng } = world;
  const placed = [];
  for (let i = 0; i < count; i++) {
    const kind = kinds[i % kinds.length];
    const x = range(rng, VIEW.width * 0.45, VIEW.width - 60);
    const y = range(rng, 110, VIEW.height - 110);
    if (kind === 'plankton') placed.push(makePlankton(rng, x, y));
    else if (kind === 'urchin') placed.push(makeUrchin(rng, 3, x));
    else if (kind === 'mine') placed.push(makeMine(rng, 3, x));
    else if (kind === 'pearl') placed.push(makePearl(rng));
  }
  world.entities.push(...placed);
  return placed;
}

function buildTitle() {
  const world = createWorld(SHOT_SEEDS.title);
  world.time = 6.2;
  world.player.x = 185;
  world.player.y = 545;
  return world;
}

function buildPlay() {
  const world = createWorld(SHOT_SEEDS.play);
  startRun(world);
  world.time = 42.5;
  world.wave = 3;
  world.waveTimer = 14;
  world.score = 1240;
  world.combo = 5;
  world.bestCombo = 7;
  world.lives = 3;
  world.player.x = 480;
  world.player.y = 360;
  world.player.vx = 120;
  scatter(world, 14, ['plankton', 'plankton', 'urchin', 'plankton', 'mine', 'plankton', 'urchin']);
  addPopup(world, 560, 300, 'PLANKTON +18', '#d8f6ff');
  addPopup(world, 700, 240, 'COMBO x2.25', '#7dffb0');
  return world;
}

function buildRisk() {
  const world = createWorld(SHOT_SEEDS.risk);
  startRun(world);
  world.time = 88.4;
  world.wave = 5;
  world.waveTimer = 8;
  world.score = 2860;
  world.combo = 9;
  world.bestCombo = 11;
  world.lives = 2;
  world.player.x = 560;
  world.player.y = 330;
  world.player.dashing = true;
  world.player.dashCooldown = 0.7;
  world.player.vx = 700;
  // An urchin right in the dash path and a mine just below: the risk moment.
  const urchin = makeUrchin(world.rng, 5, 660);
  urchin.y = 330;
  urchin.vx = -120;
  const mine = makeMine(world.rng, 5, 700);
  mine.y = 430;
  world.entities.push(urchin, mine);
  scatter(world, 10, ['plankton', 'urchin', 'plankton', 'mine', 'plankton']);
  addPopup(world, 620, 260, 'RISK +25', '#ff9ecf');
  addPopup(world, 700, 380, 'SMASH +40', '#4de8ff');
  return world;
}

function buildOver() {
  const world = createWorld(SHOT_SEEDS.over);
  startRun(world);
  world.time = 121.7;
  world.wave = 4;
  world.score = 3420;
  world.combo = 0;
  world.bestCombo = 12;
  world.lives = 0;
  world.stats = { eaten: 87, pearls: 3, nearMisses: 11, dashKills: 6, wavesCleared: 3 };
  world.deathReason = 'Speared by a spiky urchin!';
  world.phase = PHASE.OVER;
  return world;
}

export function buildShotWorld(kind) {
  if (kind === 'play') return buildPlay();
  if (kind === 'risk') return buildRisk();
  if (kind === 'over') return buildOver();
  return buildTitle();
}

export const SHOT_QUERIES = {
  '1-title.jpg': '?shot=title&seed=11',
  '2-action.jpg': '?shot=play&seed=23',
  '3-risk.jpg': '?shot=risk&seed=47',
  '4-gameover.jpg': '?shot=over&seed=91',
};
