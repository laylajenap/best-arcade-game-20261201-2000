// GLOWTIDE — entities: plankton, pearls, urchins, mines and bubbles.
// Every entity is a plain object; spawn/update/collide are pure-ish
// functions over the world state so the screenshot driver can reuse them.

import { VIEW } from './config.js';
import { range, pick, dist2 } from './random.js';

export function makePlankton(rng, x, y) {
  return {
    kind: 'plankton',
    x: x ?? range(rng, VIEW.width * 0.35, VIEW.width - 40),
    y: y ?? range(rng, 90, VIEW.height - 90),
    r: 12,
    seed: rng(),
    vx: -14,
    bob: range(rng, 0, Math.PI * 2),
  };
}

export function makePearl(rng) {
  return {
    kind: 'pearl',
    x: VIEW.width - 60,
    y: range(rng, 110, VIEW.height - 120),
    r: 16,
    seed: rng(),
    vx: -30,
  };
}

export function makeUrchin(rng, wave, x) {
  return {
    kind: 'urchin',
    x: x ?? VIEW.width + range(rng, 20, 160),
    y: range(rng, 90, VIEW.height - 90),
    r: 24,
    seed: rng(),
    vx: -(55 + wave * 9 + range(rng, 0, 30)),
    vy: pick(rng, [-1, 1]) * range(rng, 18, 46),
    scoredNearMiss: false,
  };
}

export function makeMine(rng, wave, x) {
  return {
    kind: 'mine',
    x: x ?? VIEW.width + range(rng, 40, 200),
    y: range(rng, 100, VIEW.height - 100),
    r: 22,
    seed: rng(),
    vx: -(40 + wave * 6 + range(rng, 0, 20)),
    vy: range(rng, -14, 14),
    scoredNearMiss: false,
  };
}

export function makeBubble(rng) {
  return {
    x: range(rng, 0, VIEW.width),
    y: range(rng, 0, VIEW.height),
    r: range(rng, 2, 7),
    speed: range(rng, 12, 34),
  };
}

export function updateEntities(world, dt) {
  const { rng } = world;
  for (const e of world.entities) {
    e.x += (e.vx - world.current) * dt;
    if (e.kind === 'urchin') {
      e.y += e.vy * dt;
      if (e.y < 80 || e.y > VIEW.height - 80) e.vy *= -1;
    }
    if (e.kind === 'mine') e.y += e.vy * dt + Math.sin(world.time * 1.5 + e.seed * 8) * 12 * dt;
    if (e.kind === 'plankton') e.y += Math.sin(world.time * 2 + e.bob) * 14 * dt;
    if (e.kind === 'pearl') e.y += Math.sin(world.time * 2.4 + e.seed * 6) * 22 * dt;
  }
  world.entities = world.entities.filter((e) => e.x > -80 && e.y > -60 && e.y < VIEW.height + 60);
  for (const b of world.bubbles) {
    b.y -= b.speed * dt;
    b.x += Math.sin(world.time + b.r * 7) * 6 * dt;
    if (b.y < -12) {
      b.y = VIEW.height + 12;
      b.x = range(rng, 0, VIEW.width);
    }
  }
}

// Returns a list of collision events for this tick: { type, entity }.
export function collideEntities(world) {
  const p = world.player;
  const events = [];
  const pr2 = (p.radius + 10) * (p.radius + 10);
  for (const e of world.entities) {
    const d2 = dist2(p.x, p.y, e.x, e.y);
    const touch = (e.r + p.radius - 6) * (e.r + p.radius - 6);
    if (e.kind === 'plankton' && d2 < touch) {
      events.push({ type: 'plankton', entity: e });
    } else if (e.kind === 'pearl' && d2 < touch) {
      events.push({ type: 'pearl', entity: e });
    } else if ((e.kind === 'urchin' || e.kind === 'mine') && d2 < touch) {
      // A dash smashes straight through a hazard; otherwise a touch hurts,
      // unless the squid is still flashing from the last hit.
      if (p.dashing) {
        events.push({ type: 'dashKill', entity: e });
      } else if (world.time >= p.invulnerableUntil) {
        events.push({ type: 'hit', entity: e });
      }
    } else if ((e.kind === 'urchin' || e.kind === 'mine') && !e.scoredNearMiss) {
      // Near miss: the hazard passed close without touching.
      const near = (e.r + p.radius + 52) * (e.r + p.radius + 52);
      if (d2 < near && e.x < p.x - 10) {
        e.scoredNearMiss = true;
        events.push({ type: 'nearMiss', entity: e });
      }
    }
  }
  return events;
}

export function removeEntity(world, entity) {
  const i = world.entities.indexOf(entity);
  if (i >= 0) world.entities.splice(i, 1);
}

export function spawnWaveContent(world, wave) {
  const { rng } = world;
  const urchins = 5 + wave * 2;
  const mines = wave >= 2 ? 1 + (wave - 1) : 0;
  const plankton = 9 + wave;
  for (let i = 0; i < urchins; i++) world.entities.push(makeUrchin(rng, wave));
  for (let i = 0; i < mines; i++) world.entities.push(makeMine(rng, wave));
  for (let i = 0; i < plankton; i++) world.entities.push(makePlankton(rng));
  if (wave % 2 === 0) world.entities.push(makePearl(rng));
}
