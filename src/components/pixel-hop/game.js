export const WIDTH = 224;
export const HEIGHT = 192;
export const STEP = 1 / 120;

// Coordinates are in screen pixels, measured at the player's feet.
export const platforms = [
  // Left, top, width, floating
  [0, 161, 73],
  [94, 139, 46, true],
  [162, 117, 61],
  [249, 145, 42, true],
  [320, 156, 72],
  [420, 127, 40, true],
  [489, 98, 39, true],
  [566, 127, 47],
  [650, 153, 62],
  [742, 120, 36, true],
  [811, 87, 38, true],
  [885, 119, 36, true],
  [962, 146, 60],
  [1056, 117, 40, true],
  [1129, 92, 91],
];
export const gems = platforms.slice(1).map(([x, y, width]) => [x + Math.floor(width / 2), y - 20]);
const last = platforms.at(-1);
export const worldWidth = last[0] + last[2];
export const finish = worldWidth - 26;
const maxScroll = worldWidth - WIDTH;

export const newGame = () => ({
  phase: "ready",
  x: 30, y: platforms[0][1], vx: 0, vy: 0, facing: 1,
  grounded: true, ledge: platforms[0], grace: 0, jumpBuffer: 0,
  lives: 3, collected: new Set(), particles: [],
  camera: 0, time: 0, respawn: 0,
});

function burst(game, count, speed) {
  for (let i = 0; i < count; i++) {
    game.particles.push({
      x: game.x, y: game.y - 3,
      vx: (Math.random() - 0.5) * speed,
      vy: -(Math.random() + 0.4) * speed,
      life: speed / 250,
    });
  }
}

export function step(game, direction) {
  game.time += STEP;
  for (const dot of game.particles) {
    dot.life -= STEP;
    dot.x += dot.vx * STEP;
    dot.vy += 290 * STEP;
    dot.y += dot.vy * STEP;
  }
  if (game.particles.length) game.particles = game.particles.filter((dot) => dot.life > 0);

  if (game.respawn > 0) {
    game.respawn -= STEP;
    return;
  }
  // Allow a late jump just past an edge and an early press just before landing.
  game.grace = game.grounded ? 0.095 : game.grace - STEP;
  if (game.jumpBuffer > 0 && game.grace > 0) {
    game.vy = -264;
    game.grace = game.jumpBuffer = 0;
    game.grounded = false;
    burst(game, 5, 42);
  }
  game.jumpBuffer -= STEP;
  if (direction) game.facing = direction;
  const acceleration = game.grounded ? 1450 : 970;
  game.vx += Math.max(-acceleration * STEP, Math.min(acceleration * STEP, direction * 118 - game.vx));
  game.x = Math.min(finish + 12, Math.max(9, game.x + game.vx * STEP));
  game.vy += 710 * STEP;
  const feet = game.y;
  game.y += game.vy * STEP;
  game.grounded = false;
  for (const ledge of platforms) {
    const [left, top, width] = ledge;
    if (feet <= top && game.y >= top && game.x >= left - 4 && game.x <= left + width + 4) {
      if (game.vy > 100) burst(game, 4, 34);
      game.grounded = true;
      game.ledge = ledge;
      game.y = top;
      game.vy = 0;
      break;
    }
  }

  for (let i = 0; i < gems.length; i++) {
    const [x, y] = gems[i];
    if (!game.collected.has(i) && Math.abs(game.x - x) <= 12 && Math.abs(game.y - 11 - y) <= 16) {
      game.collected.add(i);
      burst(game, 10, 82);
    }
  }

  if (game.y > HEIGHT + 25) {
    game.lives--;
    if (!game.lives) game.phase = "lost";
    const [left, top, width] = game.ledge;
    game.x = left + Math.floor(width / 2);
    game.y = top;
    game.vx = game.vy = game.jumpBuffer = 0;
    game.grounded = true;
    game.respawn = game.lives ? 0.45 : 0;
  }
  if (game.x >= finish && game.grounded) game.phase = "won";
  // Leave space to see the next landing, with a dead zone when changing direction.
  game.camera = Math.min(maxScroll, Math.max(0, game.x - 79, Math.min(game.camera, game.x - 48)));
}
