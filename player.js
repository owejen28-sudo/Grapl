import { GRAVITY, TERMINAL_VELOCITY, moveAndCollide, approach, clamp } from './physics.js';

export class Player {
  constructor(spawn) {
    this.w = 28;
    this.h = 46;
    this.spawn = { x: spawn.x, y: spawn.y };
    this.reset();
  }

  reset() {
    this.x = this.spawn.x;
    this.y = this.spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.onWall = 0;
    this.onCeiling = false;
    this.facing = 1;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.runTime = 0;
    this.landImpact = 0;
  }

  update(dt, input, level) {
    // Coyote time lets a jump still register just after leaving a ledge.
    if (this.grounded) this.coyoteTimer = 0.12;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);

    // Jump buffering stores a press made just before touching the ground.
    if (input.jumpPressed) this.jumpBufferTimer = 0.14;
    else this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);

    if (this.jumpBufferTimer > 0 && (this.grounded || this.coyoteTimer > 0)) {
      this.vy = -690;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.landImpact = 0;
    }

    const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const maxSpeed = 365;
    const acceleration = this.grounded ? 2600 : 1550;
    const friction = this.grounded ? 2450 : 440;

    if (direction !== 0) {
      this.vx = clamp(this.vx + direction * acceleration * dt, -maxSpeed, maxSpeed);
      this.facing = direction;
      this.runTime += dt * (this.grounded ? Math.abs(this.vx) / 95 : 0.35);
    } else {
      this.vx = approach(this.vx, 0, friction * dt);
      if (this.grounded) this.runTime = 0;
    }

    // Releasing jump early cuts the rise, giving variable jump height.
    if (!input.jumpHeld && this.vy < -220) this.vy = -220;

    this.vy = Math.min(this.vy + GRAVITY * dt, TERMINAL_VELOCITY);
    const wasGrounded = this.grounded;
    moveAndCollide(this, dt, level.platforms, level.width);

    if (!wasGrounded && this.grounded) this.landImpact = 1;
    else this.landImpact = Math.max(0, this.landImpact - dt * 3.8);

    if (this.y > level.height + 180) this.reset();
  }

  get centerX() { return this.x + this.w * 0.5; }
  get centerY() { return this.y + this.h * 0.5; }
}
