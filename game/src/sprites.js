// GLOWTIDE — every sprite is drawn with canvas paths, no image files.
// The art is one lantern squid, glowing plankton, golden pearls, spiky
// urchins, ink mines, coral fans and drifting bubbles, all in code.

export function drawSquid(ctx, x, y, angle, time, dashing, invulnerable) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * 0.35);
  if (invulnerable && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  const wiggle = Math.sin(time * 9) * 3;
  // lantern glow
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 74);
  glow.addColorStop(0, 'rgba(77,232,255,0.55)');
  glow.addColorStop(1, 'rgba(77,232,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  // tentacles trail behind
  ctx.strokeStyle = '#ff9ecf';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(-14, i * 7);
    ctx.quadraticCurveTo(-30, i * 9 + wiggle * (i % 2 === 0 ? 1 : -1), -44 - Math.abs(i) * 3, i * 11 + wiggle);
    ctx.stroke();
  }
  // mantle: teardrop body
  const body = ctx.createLinearGradient(-26, -16, 26, 16);
  body.addColorStop(0, '#ff7fc0');
  body.addColorStop(0.55, '#ff5da8');
  body.addColorStop(1, '#c93a86');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.bezierCurveTo(14, -20, -12, -18, -24, -4);
  ctx.bezierCurveTo(-28, 0, -28, 0, -24, 4);
  ctx.bezierCurveTo(-12, 18, 14, 20, 26, 0);
  ctx.fill();
  // belly stripe
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.quadraticCurveTo(0, 0, 18, 6);
  ctx.stroke();
  // big eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(12, -6, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#06263f';
  ctx.beginPath();
  ctx.arc(14.5, -6, 3.6, 0, Math.PI * 2);
  ctx.fill();
  // lantern bulb on the head
  ctx.fillStyle = dashing ? '#ffffff' : '#ffe98a';
  ctx.beginPath();
  ctx.arc(4, -20, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ff9ecf';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -14);
  ctx.quadraticCurveTo(6, -10, 8, -8);
  ctx.stroke();
  ctx.restore();
}

export function drawPlankton(ctx, x, y, time, seed) {
  const pulse = 0.75 + Math.sin(time * 3 + seed * 6) * 0.25;
  const glow = ctx.createRadialGradient(x, y, 1, x, y, 26 * pulse);
  glow.addColorStop(0, 'rgba(125,255,176,0.85)');
  glow.addColorStop(1, 'rgba(125,255,176,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 26 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9ffe9';
  ctx.beginPath();
  ctx.arc(x, y, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(125,255,176,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + seed;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
    ctx.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13);
    ctx.stroke();
  }
}

export function drawPearl(ctx, x, y, time) {
  const pulse = 1 + Math.sin(time * 5) * 0.08;
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 40 * pulse);
  glow.addColorStop(0, 'rgba(255,217,77,0.9)');
  glow.addColorStop(1, 'rgba(255,217,77,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 40 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('+50', x, y - 24);
}

export function drawUrchin(ctx, x, y, time, seed) {
  const breathe = 1 + Math.sin(time * 2.2 + seed * 9) * 0.06;
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 46);
  glow.addColorStop(0, 'rgba(200,107,255,0.4)');
  glow.addColorStop(1, 'rgba(200,107,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e9b3ff';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + seed;
    const len = 20 * breathe;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10);
    ctx.lineTo(x + Math.cos(a) * (10 + len), y + Math.sin(a) * (10 + len));
    ctx.stroke();
  }
  ctx.fillStyle = '#5b2a86';
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c86bff';
  ctx.beginPath();
  ctx.arc(x - 3, y - 3, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawMine(ctx, x, y, time, seed) {
  const blink = 0.5 + Math.sin(time * 4 + seed * 5) * 0.5;
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 42);
  glow.addColorStop(0, `rgba(255,77,94,${0.25 + blink * 0.45})`);
  glow.addColorStop(1, 'rgba(255,77,94,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#23233d';
  ctx.beginPath();
  ctx.arc(x, y, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8d8db0';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + seed * 0.7;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15);
    ctx.lineTo(x + Math.cos(a) * 22, y + Math.sin(a) * 22);
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(255,77,94,${0.4 + blink * 0.6})`;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCoral(ctx, x, y, height, hue, time) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(time * 0.8 + x * 0.01) * 6;
  ctx.strokeStyle = hue;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.4, -height * 0.5, sway, -height);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(sway * 0.2, -height * 0.45);
  ctx.quadraticCurveTo(sway * 0.7 + 14, -height * 0.7, sway + 22, -height * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sway * 0.2, -height * 0.55);
  ctx.quadraticCurveTo(sway * 0.7 - 14, -height * 0.75, sway - 22, -height * 0.9);
  ctx.stroke();
  ctx.restore();
}

export function drawBubble(ctx, x, y, r) {
  ctx.strokeStyle = 'rgba(216,246,255,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
}
