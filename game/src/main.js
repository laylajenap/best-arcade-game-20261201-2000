// GLOWTIDE — boot and game loop.
// Normal play runs requestAnimationFrame; ?shot=kind renders one fixed
// frame for the screenshot driver and stops, so the shot is stable.

import { VIEW } from './config.js';
import { PHASE, createWorld, startRun, updateWorld } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { render } from './render.js';
import { buildShotWorld } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotKind = params.get('shot');
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) && seedParam > 0 ? seedParam : undefined;

const audio = createAudio();
const input = createInput(canvas);
let world = shotKind ? buildShotWorld(shotKind) : createWorld(seed);
let paused = false;
let last = performance.now();

function handleMenuKeys() {
  if (input.wasPressed('Enter') || input.wasPressed('click')) {
    if (world.phase === PHASE.TITLE) {
      audio.unlock();
      startRun(world);
    } else if (world.phase === PHASE.OVER) {
      audio.unlock();
      startRun(world);
    }
  }
  if (input.wasPressed('r') && world.phase === PHASE.OVER) {
    audio.unlock();
    startRun(world);
  }
  if (input.wasPressed('p') && world.phase === PHASE.PLAYING) paused = !paused;
  if (input.wasPressed('m')) world.muted = audio.toggleMute();
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleMenuKeys();
  if (!paused) updateWorld(world, input, audio, dt);
  render(ctx, world, paused);
  input.consumePressed();
  requestAnimationFrame(frame);
}

if (shotKind) {
  // One deterministic frame, then signal the screenshot driver.
  render(ctx, world, false);
  document.title = `GLOWTIDE — ${shotKind}`;
  window.__glowtideShot = shotKind;
} else {
  document.title = 'GLOWTIDE — a lantern-squid arcade dive';
  requestAnimationFrame(frame);
}

void VIEW;
