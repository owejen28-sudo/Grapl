import { Player } from './player.js';
import { LEVELS } from './levels.js';
import { clamp } from './physics.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const movementStatus = document.querySelector('#movement-status');
const pauseOverlay = document.querySelector('#pause-overlay');
const resumeButton = document.querySelector('#resume-button');
const restartButton = document.querySelector('#restart-button');

const level = LEVELS[0];
const player = new Player(level.spawn);
const keys = new Set();
const input = { left: false, right: false, jumpHeld: false, jumpPressed: false };

const camera = { x: 0, y: 0 };
let viewWidth = window.innerWidth;
let viewHeight = window.innerHeight;
let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
let paused = false;
let lastTime = 0;
let accumulator = 0;
const FIXED_STEP = 1 / 60;

const stars = Array.from({ length: 95 }, (_, index) => ({
  x: (index * 173.7 + 41) % 1800,
  y: (index * 83.1 + 19) % 640,
  size: 0.5 + ((index * 13) % 9) / 10,
  alpha: 0.18 + ((index * 7) % 10) / 32
}));

function resizeCanvas() {
  viewWidth = window.innerWidth;
  viewHeight = window.innerHeight;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(viewWidth * pixelRatio);
  canvas.height = Math.floor(viewHeight * pixelRatio);
  canvas.style.width = `${viewWidth}px`;
  canvas.style.height = `${viewHeight}px`;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  updateCamera(1);
}

function updateCamera(dt) {
  const lookAhead = clamp(player.vx * 0.28, -125, 125);
  const targetX = player.centerX - viewWidth * 0.43 + lookAhead;
  const targetY = player.centerY - viewHeight * 0.56;
  const smoothing = 1 - Math.exp(-6.5 * Math.max(0, dt));

  camera.x += (targetX - camera.x) * smoothing;
  camera.y += (targetY - camera.y) * smoothing;
  camera.x = clamp(camera.x, 0, Math.max(0, level.width - viewWidth));
  camera.y = clamp(camera.y, 0, Math.max(0, level.height - viewHeight));
}

function setPaused(value) {
  paused = value;
  pauseOverlay.hidden = !paused;
  if (paused) keys.clear();
}

function restartLevel() {
  player.reset();
  camera.x = 0;
  camera.y = 0;
  accumulator = 0;
  setPaused(false);
}

function keyIsDown(...codes) {
  return codes.some(code => keys.has(code));
}

window.addEventListener('keydown', event => {
  const code = event.code;
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(code)) event.preventDefault();

  if (code === 'Escape' && !event.repeat) {
    setPaused(!paused);
    return;
  }
  if (code === 'KeyR' && !event.repeat) {
    restartLevel();
    return;
  }
  if (paused) return;

  if (code === 'Space' && !keys.has(code)) input.jumpPressed = true;
  keys.add(code);
  input.jumpHeld = keyIsDown('Space', 'ArrowUp', 'KeyW');
});

window.addEventListener('keyup', event => {
  keys.delete(event.code);
  input.jumpHeld = keyIsDown('Space', 'ArrowUp', 'KeyW');
});

window.addEventListener('blur', () => {
  keys.clear();
  input.jumpHeld = false;
});

resumeButton.addEventListener('click', () => setPaused(false));
restartButton.addEventListener('click', restartLevel);
window.addEventListener('resize', resizeCanvas);

function update(dt) {
  input.left = keyIsDown('KeyA', 'ArrowLeft');
  input.right = keyIsDown('KeyD', 'ArrowRight');
  input.jumpHeld = keyIsDown('Space', 'ArrowUp', 'KeyW');

  player.update(dt, input, level);
  input.jumpPressed = false;
  updateCamera(dt);

  if (player.grounded && Math.abs(player.vx) > 25) movementStatus.textContent = 'RUNNING';
  else if (player.grounded) movementStatus.textContent = 'ON THE GROUND';
  else if (player.vy < 0) movementStatus.textContent = 'RISING';
  else movementStatus.textContent = 'AIRBORNE';
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, viewHeight);
  gradient.addColorStop(0, '#0b1724');
  gradient.addColorStop(0.58, '#102b39');
  gradient.addColorStop(1, '#173b43');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, viewWidth, viewHeight);

  // A distant teal glow gives the horizon a little depth.
  const glow = ctx.createRadialGradient(viewWidth * 0.72, viewHeight * 0.52, 10, viewWidth * 0.72, viewHeight * 0.52, viewWidth * 0.72);
  glow.addColorStop(0, 'rgba(70, 182, 174, 0.13)');
  glow.addColorStop(1, 'rgba(70, 182, 174, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, viewWidth, viewHeight);

  for (const star of stars) {
    const x = ((star.x - camera.x * 0.12) % (viewWidth + 80) + (viewWidth + 80)) % (viewWidth + 80) - 30;
    const y = star.y - camera.y * 0.07;
    ctx.globalAlpha = star.alpha;
    ctx.fillStyle = '#c5fff8';
    ctx.fillRect(x, y, star.size, star.size);
  }
  ctx.globalAlpha = 1;

  drawMountainLayer(0.14, viewHeight * 0.70, '#102b38', 210, 150);
  drawMountainLayer(0.24, viewHeight * 0.81, '#10232f', 270, 185);
}

function drawMountainLayer(parallax, baseY, color, width, height) {
  const offset = -((camera.x * parallax) % width);
  ctx.beginPath();
  ctx.moveTo(-width, viewHeight);
  for (let x = offset - width; x <= viewWidth + width; x += width) {
    ctx.lineTo(x, baseY);
    ctx.lineTo(x + width * 0.48, baseY - height * (0.55 + ((Math.floor(x / width) + 5) % 3) * 0.12));
    ctx.lineTo(x + width, baseY + 8);
  }
  ctx.lineTo(viewWidth + width, viewHeight);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawPlatform(platform) {
  const isGround = platform.kind === 'ground';
  const isPillar = platform.kind === 'pillar';
  const radius = isGround ? 9 : 6;

  ctx.save();
  ctx.shadowColor = isPillar ? 'rgba(34, 121, 132, .16)' : 'rgba(49, 210, 198, .13)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = isPillar ? '#183541' : (isGround ? '#193b47' : '#214653');
  roundedRect(ctx, platform.x, platform.y, platform.w, platform.h, radius);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = 'rgba(127, 222, 213, .16)';
  ctx.lineWidth = 1;
  roundedRect(ctx, platform.x + .5, platform.y + .5, platform.w - 1, platform.h - 1, radius);
  ctx.stroke();

  if (!isPillar) {
    ctx.fillStyle = 'rgba(105, 234, 218, .78)';
    roundedRect(ctx, platform.x + 7, platform.y + 2, Math.max(14, platform.w - 14), 2, 1);
    ctx.fill();
    ctx.fillStyle = 'rgba(5, 17, 25, .22)';
    ctx.fillRect(platform.x + 8, platform.y + 9, Math.max(0, platform.w - 16), 2);

    if (isGround) {
      ctx.fillStyle = 'rgba(94, 186, 179, .12)';
      for (let x = platform.x + 22; x < platform.x + platform.w - 12; x += 48) {
        ctx.fillRect(x, platform.y + 22, 15, 2);
      }
    }
  }
  ctx.restore();
}

function roundedRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function drawDecorations() {
  for (const item of level.decorations) {
    if (item.type !== 'lamp') continue;
    const x = item.x;
    const y = item.y;
    const halo = ctx.createRadialGradient(x, y, 1, x, y, 34);
    halo.addColorStop(0, 'rgba(103, 246, 220, .23)');
    halo.addColorStop(1, 'rgba(103, 246, 220, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 34, y - 34, 68, 68);
    ctx.fillStyle = '#76f0dc';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlayer(time) {
  const runBob = player.grounded ? Math.sin(player.runTime * 10) * Math.min(2.2, Math.abs(player.vx) / 100) : 0;
  const lean = clamp(player.vx / 900, -0.22, 0.22);
  const centerX = player.centerX;
  const centerY = player.centerY + runBob;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(lean);

  // Flowing back-cloak silhouette.
  ctx.fillStyle = '#102a38';
  ctx.beginPath();
  ctx.moveTo(-8 * player.facing, -9);
  ctx.quadraticCurveTo(-19 * player.facing, 1, -15 * player.facing - Math.abs(player.vx) * .025, 17);
  ctx.quadraticCurveTo(-4 * player.facing, 13, 5 * player.facing, 10);
  ctx.lineTo(8 * player.facing, -8);
  ctx.closePath();
  ctx.fill();

  // Body and hood.
  ctx.shadowColor = 'rgba(87, 244, 221, .3)';
  ctx.shadowBlur = 15;
  ctx.fillStyle = '#d8f2e9';
  roundedRect(ctx, -10, -13, 20, 29, 8);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#102a38';
  roundedRect(ctx, -11, -18, 22, 19, 9);
  ctx.fill();
  ctx.fillStyle = '#6ce7d7';
  roundedRect(ctx, player.facing > 0 ? -3 : -8, -10, 11, 3, 1.5);
  ctx.fill();

  // Small boots make the silhouette readable in motion.
  ctx.fillStyle = '#071720';
  roundedRect(ctx, -10, 12, 8, 8, 3);
  ctx.fill();
  roundedRect(ctx, 2, 12, 8, 8, 3);
  ctx.fill();

  ctx.restore();

  // A subtle shadow under the character helps judge landing height.
  if (!player.grounded) {
    const shadowWidth = clamp(24 - Math.abs(player.y - 794) * .012, 9, 24);
    ctx.fillStyle = 'rgba(1, 9, 14, .28)';
    ctx.beginPath();
    ctx.ellipse(centerX, 834, shadowWidth, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function render(time) {
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawBackground();

  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  drawDecorations();
  for (const platform of level.platforms) drawPlatform(platform);
  drawPlayer(time);
  ctx.restore();

  // A quiet vignette frames the action without hiding platforms.
  const vignette = ctx.createRadialGradient(viewWidth * .5, viewHeight * .48, viewHeight * .25, viewWidth * .5, viewHeight * .48, viewWidth * .78);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(1, 7, 12, .3)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
}

function frame(now) {
  if (!lastTime) lastTime = now;
  const frameTime = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (!paused) {
    accumulator += frameTime;
    while (accumulator >= FIXED_STEP) {
      update(FIXED_STEP);
      accumulator -= FIXED_STEP;
    }
  } else {
    accumulator = 0;
  }

  render(now / 1000);
  requestAnimationFrame(frame);
}

resizeCanvas();
requestAnimationFrame(frame);
