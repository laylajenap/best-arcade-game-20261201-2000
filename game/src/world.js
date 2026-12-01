// GLOWTIDE — the world: game state, player movement, waves and scoring.
// One rule to learn: eat the glow, dodge the spikes. Depth comes from
// the combo (each pickup in a row without a hit pays more), the dash
// (smash through one hazard, but it has a cooldown), and near-miss risk
// bonuses that pay for swimming close to danger.

import { VIEW, PLAYER, SCORING, WAVES, TIMING } from './config.js';
import { makeRng, clamp, range } from './random.js';
import { makeBubble, makePlankton, makeUrchin, makeMine, updateEntities, collideEntities, removeEntity, spawnWaveContent } from './entities.js';

export const PHASE = { TITLE: 'title', PLAYING: 'playing', BREAK: 'break', OVER: 'over' };

export function createWorld(seed) {
  const rng = makeRng(seed ?? ((Date.now() % 2147483647) | 1));
  const world = {
    rng,
    time: 0,
    phase: PHASE.TITLE,
    score: 0,
    bestCombo: 0,
    combo: 0,
    lives: PLAYER.startLives,
    wave: 1,
    waveTime: 0,
    waveTimer: TIMING.waveLength,
    current: WAVES.currentBase,
    spawnTimer: 1,
    player: freshPlayer(),
    entities: [],
    bubbles: [],
    popups: [],
    deathReason: '',
    shake: 0,
    flash: 0,
    stats: { eaten: 0, pearls: 0, nearMisses: 0, dashKills: 0, wavesCleared: 0 },
    muted: false,
  };
  for (let i = 0; i < 26; i++) world.bubbles.push(makeBubble(rng));
  seedTitleScene(world);
  return world;
}

export function freshPlayer() {
  return {
    x: 220,
    y: VIEW.height / 2,
    vx: 0,
    vy: 0,
    radius: PLAYER.radius,
    angle: 0,
    dashing: false,
    dashTimer: 0,
    dashCooldown: 0,
    invulnerableUntil: 0,
  };
}

// The title screen swims a calm reef behind the menu so the cover shot
// already shows the game, not an empty screen.
function seedTitleScene(world) {
  const { rng } = world;
  for (let i = 0; i < 7; i++) {
    const p = { kind: 'plankton', x: range(rng, 300, 1200), y: range(rng, 120, 620), r: 12, seed: rng(), vx: -14, bob: range(rng, 0, 6) };
    world.entities.push(p);
  }
  for (let i = 0; i < 3; i++) {
    world.entities.push({ kind: 'urchin', x: range(rng, 700, 1250), y: range(rng, 120, 620), r: 24, seed: rng(), vx: -40, vy: 20, scoredNearMiss: false });
  }
  world.player.x = 300;
  world.player.y = 360;
}

export function startRun(world) {
  world.phase = PHASE.PLAYING;
  world.score = 0;
  world.combo = 0;
  world.bestCombo = 0;
  world.lives = PLAYER.startLives;
  world.wave = 1;
  world.waveTime = 0;
  world.waveTimer = TIMING.waveLength;
  world.current = WAVES.currentBase;
  world.entities = [];
  world.popups = [];
  world.deathReason = '';
  world.stats = { eaten: 0, pearls: 0, nearMisses: 0, dashKills: 0, wavesCleared: 0 };
  world.player = freshPlayer();
  spawnWaveContent(world, 1);
}

export function addPopup(world, x, y, text, color) {
  world.popups.push({ x, y, text, color, life: 1.1, max: 1.1 });
}

function award(world, base, x, y, label) {
  const mult = 1 + Math.min(world.combo, SCORING.comboCap) * 0.25;
  const pts = Math.round(base * mult);
  world.score += pts;
  addPopup(world, x, y, `${label} +${pts}`, '#d8f6ff');
  return pts;
}

function loseLife(world, reason) {
  const p = world.player;
  world.lives -= 1;
  world.combo = 0;
  world.shake = 14;
  world.flash = 0.55;
  world.deathReason = reason;
  p.invulnerableUntil = world.time + PLAYER.invulnerableAfterHit;
  p.vx = -260;
  if (world.lives <= 0) {
    world.phase = PHASE.OVER;
    world.deathReason = reason;
  }
}

export function updateWorld(world, input, audio, dt) {
  world.time += dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 40);
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 1.4);
  for (const pop of world.popups) {
    pop.life -= dt;
    pop.y -= 34 * dt;
  }
  world.popups = world.popups.filter((p) => p.life > 0);

  if (world.phase === PHASE.TITLE || world.phase === PHASE.OVER) {
    updateEntities(world, dt * 0.4);
    return;
  }

  const p = world.player;
  // Steering: keyboard accelerates, mouse pulls toward the pointer.
  const axis = input.axis;
  if (axis.x !== 0 || axis.y !== 0) {
    p.vx += axis.x * PLAYER.accel * dt;
    p.vy += axis.y * PLAYER.accel * dt;
  } else if (input.usingMouse) {
    const m = input.mouse;
    const dx = m.x - p.x;
    const dy = m.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d > 12) {
      const pull = Math.min(1, d / 140);
      p.vx += (dx / d) * PLAYER.accel * 0.85 * pull * dt;
      p.vy += (dy / d) * PLAYER.accel * 0.85 * pull * dt;
    }
  }
  p.vx -= p.vx * PLAYER.drag * dt;
  p.vy -= p.vy * PLAYER.drag * dt;
  const speed = Math.hypot(p.vx, p.vy);
  if (speed > PLAYER.maxSpeed) {
    p.vx = (p.vx / speed) * PLAYER.maxSpeed;
    p.vy = (p.vy / speed) * PLAYER.maxSpeed;
  }

  // Dash: a short burst that smashes through hazards, then a cooldown.
  if (p.dashCooldown > 0) p.dashCooldown -= dt;
  if ((input.wasPressed(' ') || input.wasPressed('click')) && p.dashCooldown <= 0 && !p.dashing) {
    p.dashing = true;
    p.dashTimer = PLAYER.dashTime;
    p.dashCooldown = PLAYER.dashCooldown;
    const dir = speed > 40 ? { x: p.vx / speed, y: p.vy / speed } : { x: 1, y: 0 };
    p.vx = dir.x * PLAYER.dashSpeed;
    p.vy = dir.y * PLAYER.dashSpeed;
    audio.dash();
  }
  if (p.dashing) {
    p.dashTimer -= dt;
    if (p.dashTimer <= 0) p.dashing = false;
  }

  p.x = clamp(p.x + p.vx * dt, 30, VIEW.width - 30);
  p.y = clamp(p.y + p.vy * dt, 96, VIEW.height - 30);
  p.angle = clamp(p.vy * 0.0009, -0.5, 0.5);

  // Wave clock: a wave lasts its length, then a short break and the next.
  world.waveTime += dt;
  world.waveTimer -= dt;
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    world.spawnTimer = Math.max(WAVES.spawnIntervalMin, WAVES.spawnIntervalBase - world.wave * 0.06);
    const roll = world.rng();
    if (roll < 0.55) world.entities.push(makeUrchin(world.rng, world.wave));
    else if (roll < 0.75 && world.wave >= 2) world.entities.push(makeMine(world.rng, world.wave));
    else world.entities.push(makePlankton(world.rng));
  }
  if (world.waveTimer <= 0) {
    if (world.phase === PHASE.PLAYING) {
      world.stats.wavesCleared += 1;
      world.score += SCORING.waveClear * world.wave;
      addPopup(world, 640, 200, `WAVE ${world.wave} CLEAR  +${SCORING.waveClear * world.wave}`, '#ffd94d');
      audio.waveClear();
      world.phase = PHASE.BREAK;
      world.waveTimer = TIMING.waveBreak;
    } else {
      world.wave += 1;
      world.current = WAVES.currentBase + (world.wave - 1) * WAVES.currentPerWave;
      world.waveTime = 0;
      world.waveTimer = TIMING.waveLength;
      world.phase = PHASE.PLAYING;
      spawnWaveContent(world, world.wave);
    }
  }

  updateEntities(world, dt);
  for (const ev of collideEntities(world)) {
    if (ev.type === 'plankton') {
      removeEntity(world, ev.entity);
      world.combo += 1;
      world.bestCombo = Math.max(world.bestCombo, world.combo);
      world.stats.eaten += 1;
      award(world, SCORING.plankton, ev.entity.x, ev.entity.y, 'PLANKTON');
      audio.pickup(world.combo);
    } else if (ev.type === 'pearl') {
      removeEntity(world, ev.entity);
      world.stats.pearls += 1;
      award(world, SCORING.pearl, ev.entity.x, ev.entity.y, 'PEARL');
      audio.pearl();
    } else if (ev.type === 'nearMiss') {
      world.stats.nearMisses += 1;
      world.score += SCORING.nearMiss;
      addPopup(world, p.x, p.y - 44, `RISK +${SCORING.nearMiss}`, '#ff9ecf');
      audio.nearMiss();
    } else if (ev.type === 'dashKill') {
      removeEntity(world, ev.entity);
      world.stats.dashKills += 1;
      world.score += 40;
      addPopup(world, ev.entity.x, ev.entity.y, 'SMASH +40', '#4de8ff');
    } else if (ev.type === 'hit') {
      removeEntity(world, ev.entity);
      const name = ev.entity.kind === 'mine' ? 'Blown up by an ink mine!' : 'Speared by a spiky urchin!';
      audio.hit();
      loseLife(world, name);
      if (world.phase === PHASE.OVER) audio.gameOver();
    }
  }
}
