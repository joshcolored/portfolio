import { WIDTH, finish, gems } from "./game";
import { landscape } from "./landscape";
import { makeRunner } from "./sprites";

const ink = "#111113";
const white = "#fff";
const titles = { ready: "PIXEL HOP", paused: "PAUSED", lost: "GAME OVER", won: "YOU WIN" };

// Each row is a five-bit mask. Scale the same lettering for the HUD and title.
const glyphs = {
  A: [14,17,17,31,17,17,17], D: [30,17,17,17,17,17,30], E: [31,16,16,30,16,16,31],
  G: [15,16,16,23,17,17,14], H: [17,17,17,31,17,17,17], I: [31,4,4,4,4,4,31],
  L: [16,16,16,16,16,16,31], M: [17,27,21,21,17,17,17], N: [17,25,25,21,19,19,17],
  O: [14,17,17,17,17,17,14], P: [30,17,17,30,16,16,16], R: [30,17,17,30,20,18,17],
  S: [15,16,16,14,1,1,30], U: [17,17,17,17,17,17,14], V: [17,17,17,17,17,10,4],
  W: [17,17,17,21,21,21,10], X: [17,17,10,4,10,17,17], Y: [17,17,10,4,4,4,4],
  0: [14,17,19,21,25,17,14], 1: [4,12,4,4,4,4,14], 2: [14,17,1,6,8,16,31],
  3: [30,1,1,14,1,1,30], 4: [2,6,10,18,31,2,2], 5: [31,16,16,30,1,1,30],
  6: [14,16,16,30,17,17,14], 7: [31,1,2,4,8,8,8], 8: [14,17,17,14,17,17,14],
  9: [14,17,17,15,1,1,14], "/": [1,1,2,4,8,16,16],
};

function lettering(ctx, text, center, top, color, scale = 1, outline = 0) {
  const advance = scale === 1 ? 6 : 19;
  let left = center - Math.floor((text.length * advance - scale) / 2);
  ctx.fillStyle = color;
  for (const letter of text) {
    glyphs[letter]?.forEach((row, y) => {
      for (let x = 0; x < 5; x++) {
        if (row & (16 >> x)) {
          ctx.fillRect(left + x * scale - outline, top + y * scale - outline,
            scale * 2 - 1 + outline * 2, scale + outline * 2);
        }
      }
    });
    left += advance;
  }
}

function titleCard(text, dark) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  const edge = dark ? ink : white;
  lettering(ctx, text, WIDTH / 2, 7, edge, 3, 3);
  lettering(ctx, text, WIDTH / 2, 3, edge, 3, 3);
  lettering(ctx, text, WIDTH / 2, 6, dark ? "#72727d" : "#9a9a9d", 3);
  lettering(ctx, text, WIDTH / 2, 3, dark ? white : ink, 3);
  return canvas;
}

function crystal(ctx, x, y) {
  for (let i = -6; i <= 6; i++) {
    const radius = Math.min(4, 6 - Math.abs(i));
    ctx.fillStyle = white;
    ctx.fillRect(x - radius - 1, y + i, 2 * radius + 3, 1);
    ctx.fillStyle = ink;
    ctx.fillRect(x - radius, y + i, 2 * radius + 1, 1);
    if (radius > 1) {
      ctx.fillStyle = i > 0 ? "#888" : white;
      ctx.fillRect(x - radius + 2, y + i, radius - 1, 1);
    }
  }
}

function hud(ctx, game, dark) {
  for (let heart = 0; heart < 3; heart++) {
    const x = 11 + 14 * heart;
    ctx.fillStyle = dark ? white : ink;
    [2, 7, 11, 11, 11, 9, 7, 5, 3, 1].forEach((w, row) => {
      if (!row) {
        ctx.fillRect(x + 1, 11, 3, 1);
        ctx.fillRect(x + 7, 11, 3, 1);
      } else if (row === 1) {
        ctx.fillRect(x, 12, 5, 1);
        ctx.fillRect(x + 6, 12, 5, 1);
      } else ctx.fillRect(x + (11 - w) / 2, 11 + row, w, 1);
    });
    ctx.fillStyle = dark ? ink : white;
    if (heart >= game.lives) {
      for (let y = 0; y < 7; y++) {
        const r = Math.min(4, 6 - y);
        ctx.fillRect(x + 5 - r, 13 + y, 2 * r + 1, 1);
      }
    }
    ctx.fillRect(x + 2, 13, 2, 1);
  }
  crystal(ctx, 176, 15);
  const count = String(game.collected.size).padStart(2, "0");
  lettering(ctx, count + "/" + gems.length, 199, 12, dark ? white : ink);
}

function flag(ctx, time) {
  ctx.fillStyle = ink;
  ctx.fillRect(finish - 1, 50, 3, 42);
  ctx.fillRect(finish - 2, 48, 5, 4);
  for (let i = 0; i < 20; i++) {
    const offset = Math.round(Math.sin(i / 4 + time * 5) * 1.5);
    ctx.fillStyle = ink;
    ctx.fillRect(finish - i, 53 + offset, 1, 14);
    for (let y = 0; y < 12; y += 4) {
      if ((Math.floor(i / 4) + y / 4) % 2) {
        ctx.fillStyle = white;
        ctx.fillRect(finish - i, 54 + offset + y, 1, 4);
      }
    }
  }
}

export function createRenderer(canvas, avatar, theme) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const runner = makeRunner(avatar);
  const background = landscape(theme);
  const dark = theme === "dark";
  const banners = {};
  ctx.imageSmoothingEnabled = false;
  return (game, time) => {
    const camera = Math.round(game.camera);
    background(ctx, camera);
    ctx.save();
    ctx.translate(-camera, 0);
    flag(ctx, time);
    gems.forEach(([x, y], i) => {
      if (x < camera - 6 || x > camera + WIDTH + 6 || game.collected.has(i)) return;
      const offset = Math.round(Math.sin(time * 3 + i) * 2);
      crystal(ctx, x, y + offset);
      const side = offset < 0 ? -7 : 7;
      ctx.fillStyle = white;
      ctx.fillRect(x + side - 1, y - 5, 3, 1);
      ctx.fillRect(x + side, y - 6, 1, 3);
    });
    for (const dot of game.particles) {
      ctx.fillStyle = dot.vx > 0 ? white : ink;
      ctx.fillRect(Math.round(dot.x), Math.round(dot.y), 2, 2);
    }
    const x = Math.round(game.x);
    const y = Math.round(game.y);
    if (game.phase === "ready") {
      const top = 117 + Math.round(Math.sin(time * 3));
      ctx.fillStyle = ink;
      ctx.fillRect(x - 12, top, 25, 11);
      ctx.fillRect(x - 2, top + 11, 5, 1);
      ctx.fillRect(x - 1, top + 12, 3, 1);
      ctx.fillRect(x, top + 13, 1, 1);
      lettering(ctx, "YOU", x, top + 2, white);
    }
    const running = Math.abs(game.vx) > 10;
    const pose = !game.grounded ? 2 : running && Math.sin(time * 30) > 0 ? 1 : 0;
    const bob = !running && game.grounded && Math.sin(time * 4) > 0.5 ? 1 : 0;
    ctx.translate(x, y);
    ctx.scale(game.facing, 1);
    if (game.respawn > 0 && Math.floor(game.respawn * 12) % 2) ctx.globalAlpha = 0.4;
    ctx.drawImage(runner[pose], -13, -24 + bob, 26, 26 - bob);
    ctx.restore();
    hud(ctx, game, dark);
    const text = titles[game.phase];
    if (text) {
      banners[text] ??= titleCard(text, dark);
      ctx.drawImage(banners[text], 0, 30);
    }
  };
}
