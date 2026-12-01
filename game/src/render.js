// GLOWTIDE — rendering: the reef, the entities, the HUD and the menus.
// The HUD is drawn on the canvas so every screenshot carries it: score
// across the top, lives as hearts in the top-left corner, wave number
// top-right, and the game-over screen with the final score.

import { VIEW, PALETTE, PLAYER } from './config.js';
import { PHASE } from './world.js';
import { drawSquid, drawPlankton, drawPearl, drawUrchin, drawMine, drawCoral, drawBubble } from './sprites.js';

const CORALS = [
  { x: 90, h: 120, hue: '#ff6fa5' },
  { x: 210, h: 80, hue: '#7dffb0' },
  { x: 1160, h: 140, hue: '#ff6fa5' },
  { x: 1040, h: 90, hue: '#c86bff' },
  { x: 640, h: 70, hue: '#4de8ff' },
];

function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, PALETTE.waterTop);
  g.addColorStop(1, PALETTE.waterBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // light rays from the surface
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#bff3ff';
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 240 + Math.sin(world.time * 0.3 + i) * 24;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 90, 0);
    ctx.lineTo(x + 190, VIEW.height);
    ctx.lineTo(x + 60, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // sandy floor
  ctx.fillStyle = '#0a1f33';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height - 46);
  ctx.quadraticCurveTo(320, VIEW.height - 70, 640, VIEW.height - 46);
  ctx.quadraticCurveTo(960, VIEW.height - 24, 1280, VIEW.height - 52);
  ctx.lineTo(1280, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
  for (const c of CORALS) drawCoral(ctx, c.x, VIEW.height - 40, c.h, c.hue, world.time);
  for (const b of world.bubbles) drawBubble(ctx, b.x, b.y, b.r);
}

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#ff4d6d' : 'rgba(255,255,255,0.18)';
  ctx.strokeStyle = filled ? '#ff8fa3' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-11, -2, -8, -12, 0, -5);
  ctx.bezierCurveTo(8, -12, 11, -2, 0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, world) {
  // Score, dead centre across the top.
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(2,8,18,0.55)';
  ctx.fillRect(480, 0, 320, 58);
  ctx.fillStyle = '#8fd8ff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('S C O R E', 640, 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), 640, 48);

  // Lives as hearts, top-left corner.
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(2,8,18,0.55)';
  ctx.fillRect(16, 10, 150, 40);
  ctx.fillStyle = '#8fd8ff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('LIVES', 28, 26);
  for (let i = 0; i < PLAYER.startLives; i++) drawHeart(ctx, 88 + i * 30, 30, i < world.lives);

  // Wave number, top-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(2,8,18,0.55)';
  ctx.fillRect(1114, 10, 150, 40);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('WAVE', 1140, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(String(world.wave), 1240, 38);
  ctx.textAlign = 'left';

  // Combo meter under the score, and the dash cooldown bar at the bottom.
  if (world.combo >= 2) {
    const mult = (1 + Math.min(world.combo, 8) * 0.25).toFixed(2).replace(/\.?0+$/, '');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7dffb0';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`COMBO x${mult}  (${world.combo} in a row)`, 640, 82);
    ctx.textAlign = 'left';
  }
  const p = world.player;
  const cd = p.dashCooldown > 0 ? 1 - p.dashCooldown / PLAYER.dashCooldown : 1;
  ctx.fillStyle = 'rgba(2,8,18,0.55)';
  ctx.fillRect(540, 690, 200, 12);
  ctx.fillStyle = cd >= 1 ? '#4de8ff' : '#2b6f8e';
  ctx.fillRect(540, 690, 200 * cd, 12);
  ctx.fillStyle = '#8fd8ff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cd >= 1 ? 'DASH READY — SPACE / CLICK' : 'DASH RECHARGING', 640, 684);
  ctx.textAlign = 'left';
}

function drawPopups(ctx, world) {
  ctx.textAlign = 'center';
  for (const pop of world.popups) {
    ctx.globalAlpha = Math.min(1, pop.life / pop.max + 0.3);
    ctx.fillStyle = pop.color;
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawEntities(ctx, world) {
  for (const e of world.entities) {
    if (e.kind === 'plankton') drawPlankton(ctx, e.x, e.y, world.time, e.seed);
    else if (e.kind === 'pearl') drawPearl(ctx, e.x, e.y, world.time);
    else if (e.kind === 'urchin') drawUrchin(ctx, e.x, e.y, world.time, e.seed);
    else if (e.kind === 'mine') drawMine(ctx, e.x, e.y, world.time, e.seed);
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(2,8,18,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4de8ff';
  ctx.font = 'bold 88px sans-serif';
  ctx.fillText('GLOWTIDE', 640, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('A lantern-squid arcade dive', 640, 296);
  ctx.fillStyle = '#bfe9ff';
  ctx.font = '20px sans-serif';
  ctx.fillText('Eat the glowing plankton. Dodge the urchins and ink mines.', 640, 352);
  ctx.fillText('Chain pickups for a combo — dash through danger with SPACE or CLICK.', 640, 382);
  ctx.fillText('Near misses pay RISK bonuses. Survive each wave to score more.', 640, 412);
  const blink = 0.6 + Math.sin(world.time * 4) * 0.4;
  ctx.fillStyle = `rgba(255,217,77,${blink})`;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press ENTER or CLICK to dive in', 640, 480);
  ctx.fillStyle = '#8fd8ff';
  ctx.font = '16px sans-serif';
  ctx.fillText('Arrows / WASD or mouse to swim  •  P pause  •  M mute', 640, 524);
  ctx.textAlign = 'left';
}

function drawBreak(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(2,8,18,0.5)';
  ctx.fillRect(340, 250, 600, 130);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`WAVE ${world.wave} CLEAR!`, 640, 305);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`Wave ${world.wave + 1} incoming — get ready`, 640, 348);
  ctx.textAlign = 'left';
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(2,8,18,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff4d5e';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText('GAME OVER', 640, 210);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px sans-serif';
  ctx.fillText(world.deathReason || 'The reef got you.', 640, 254);
  ctx.fillStyle = '#8fd8ff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('F I N A L   S C O R E', 640, 316);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), 640, 388);
  ctx.fillStyle = '#d8f6ff';
  ctx.font = '20px sans-serif';
  ctx.fillText(
    `Reached wave ${world.wave}  •  ${world.stats.eaten} plankton eaten  •  ${world.stats.pearls} pearls  •  ${world.stats.nearMisses} near misses  •  best combo x${world.bestCombo}`,
    640,
    436,
  );
  const blink = 0.6 + Math.sin(world.time * 4) * 0.4;
  ctx.fillStyle = `rgba(255,217,77,${blink})`;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press R or CLICK to dive again', 640, 500);
  ctx.textAlign = 'left';
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(2,8,18,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText('PAUSED', 640, 360);
  ctx.font = '20px sans-serif';
  ctx.fillText('Press P to keep swimming', 640, 400);
  ctx.textAlign = 'left';
}

export function render(ctx, world, paused) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawBackground(ctx, world);
  drawEntities(ctx, world);
  const p = world.player;
  if (world.phase !== PHASE.OVER) {
    drawSquid(ctx, p.x, p.y, p.angle, world.time, p.dashing, world.time < p.invulnerableUntil);
  }
  drawPopups(ctx, world);
  ctx.restore();
  if (world.phase === PHASE.TITLE) drawTitle(ctx, world);
  else if (world.phase === PHASE.BREAK) drawBreak(ctx, world);
  else if (world.phase === PHASE.OVER) drawGameOver(ctx, world);
  else if (paused) drawPaused(ctx);
  drawHud(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,40,60,${world.flash * 0.45})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (world.muted) {
    ctx.fillStyle = '#8fd8ff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', 1264, 700);
    ctx.textAlign = 'left';
  }
}
