export const GRAVITY = 1850;
export const TERMINAL_VELOCITY = 1150;

function overlaps(a, b) {
  return a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y;
}

/**
 * Moves a rectangular body and resolves collisions one axis at a time.
 * Platforms are solid from every side in this prototype.
 */
export function moveAndCollide(body, dt, platforms, worldWidth) {
  body.onWall = 0;
  body.onCeiling = false;

  // Horizontal movement and side collisions.
  body.x += body.vx * dt;

  if (body.x < 0) {
    body.x = 0;
    body.vx = 0;
    body.onWall = -1;
  } else if (body.x + body.w > worldWidth) {
    body.x = worldWidth - body.w;
    body.vx = 0;
    body.onWall = 1;
  }

  for (const platform of platforms) {
    if (!overlaps(body, platform)) continue;

    if (body.vx > 0) {
      body.x = platform.x - body.w;
      body.onWall = 1;
    } else if (body.vx < 0) {
      body.x = platform.x + platform.w;
      body.onWall = -1;
    }
    body.vx = 0;
  }

  // Vertical movement and floor / ceiling collisions.
  const previousTop = body.y;
  const previousBottom = body.y + body.h;
  body.y += body.vy * dt;
  body.grounded = false;

  for (const platform of platforms) {
    if (body.x + body.w <= platform.x || body.x >= platform.x + platform.w) continue;

    const platformTop = platform.y;
    const platformBottom = platform.y + platform.h;
    const currentBottom = body.y + body.h;

    // Landing on a platform.
    if (body.vy >= 0 && previousBottom <= platformTop + 2 && currentBottom >= platformTop) {
      body.y = platformTop - body.h;
      body.vy = 0;
      body.grounded = true;
      continue;
    }

    // Hitting the underside of a platform.
    if (body.vy < 0 && previousTop >= platformBottom - 2 && body.y <= platformBottom) {
      body.y = platformBottom;
      body.vy = 0;
      body.onCeiling = true;
    }
  }
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function approach(value, target, amount) {
  if (value < target) return Math.min(value + amount, target);
  if (value > target) return Math.max(value - amount, target);
  return target;
}
