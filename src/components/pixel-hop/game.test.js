import assert from "node:assert/strict";
import test from "node:test";
import { finish, gems, newGame, platforms, step } from "./game.js";

function runUntil(game, done, direction) {
  for (let i = 0; i < 240 && !done(); i++) step(game, direction());
  assert.ok(done(), `Timed out at (${game.x}, ${game.y})`);
}

test("the entire course can be cleared with every gem and three lives", () => {
  const game = newGame();
  game.phase = "playing";
  for (const [i, [target]] of gems.entries()) {
    const [left, , width] = platforms[i];
    runUntil(game, () => game.x >= left + width / 2 + 3, () => 1);
    game.jumpBuffer = 0.14;
    step(game, 1);
    runUntil(game, () => game.grounded, () => game.x < target - 6 ? 1 : 0);
    assert.equal(game.ledge, platforms[i + 1]);
    runUntil(game, () => game.x >= target, () => 1);
    assert.equal(game.collected.size, i + 1);
  }
  runUntil(game, () => game.x >= finish, () => 1);
  assert.equal(game.phase, "won");
  assert.equal(game.lives, 3);
});

test("falls cost one life and restore the last landing until game over", () => {
  const game = newGame();
  game.phase = "playing";
  game.jumpBuffer = 0.14;
  runUntil(game, () => game.ledge === platforms[1], () => 1);
  for (let remaining = 2; remaining >= 0; remaining--) {
    runUntil(game, () => game.lives === remaining, () => 1);
    assert.equal(game.y, platforms[1][1]);
    assert.equal(game.collected.size, 1);
    assert.equal(game.phase, remaining ? "playing" : "lost");
  }
});

test("a late edge jump works once, with no extra mid-air jumps", () => {
  const game = newGame();
  game.phase = "playing";
  runUntil(game, () => !game.grounded, () => 1);
  game.jumpBuffer = 0.14;
  step(game, 1);
  const takeoff = game.vy;
  assert.ok(takeoff < 0);
  game.jumpBuffer = 0.14;
  step(game, 1);
  assert.ok(game.vy > takeoff);
});
