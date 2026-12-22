import { HEIGHT, WIDTH, platforms, worldWidth } from "./game";

// Prepaint each depth plane once. Scrolling only moves the layers.
function layer(width) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = HEIGHT;
  return canvas.getContext("2d");
}

function brush(ctx, palette) {
  return (tone, x, y, w = 1, h = 1) => {
    ctx.fillStyle = palette[tone];
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
  };
}

const palettes = {
  light: ["#131315", "#2d2d30", "#48484b", "#646467", "#88888b", "#a4a4a7", "#b9b9bc", "#ccccce", "#dddddf", "#ebebec", "#f5f5f6", "#fff"],
  dark: ["#09090e", "#171720", "#262631", "#383844", "#4a4a59", "#626272", "#808090", "#a3a3b2", "#c5c5cf", "#dddde6", "#efeff6", "#fff"],
  "light-green": ["#0e251a", "#203d2d", "#33533e", "#48664e", "#648169", "#83a089", "#9ab79e", "#b4cfb6", "#c8e0cb", "#dceede", "#ecf8ee", "#fafff9"],
};

function cloud(paint, x, y, dark) {
  const light = dark ? 3 : 11;
  const shade = dark ? 2 : 8;
  for (const [dx, w, h] of [[0, 39, 3], [4, 30, 6], [9, 14, 9], [13, 9, 11], [22, 6, 7], [36, 7, 1]]) {
    paint(shade, x + dx, y - h + 2, w, h);
    paint(light, x + dx, y - h, w, h);
  }
  paint(light, x - 6, y, 9);
  paint(light, x - 11, y, 3);
  paint(light, x + 23, y + 4, 10);
  paint(light, x + 35, y + 4, 3);
}

function mountains(paint, width, random, dark) {
  let x = -26;
  let peak = 0;
  while (x < width) {
    const height = [79, 61, 84, 65, 82][peak++ % 5];
    const center = x + height;
    const top = 155 - height;
    // Stepped snow line and two ridges for each mountain.
    let edge = 0;
    for (let dx = -height; dx <= height; dx++) {
      edge = edge * 0.76 + (random() - 0.5) * 3;
      const slope = Math.abs(dx) * 0.91 + Math.sin(dx * 0.38) * 1.5 + 0.5 * edge;
      const y = Math.floor(top + slope);
      const bright = dx < -3 + edge;
      const tone = (dark ? 3 : 6) + (bright ? 1 : 0);
      paint(tone, center + dx, y, 1, 156 - y);
      const ridge = Math.floor(1.7 * Math.abs(dx) + edge * 3);
      if (ridge > slope) paint(tone + 1, center + dx, y, 1, Math.min(155 - y, ridge - slope));
      const snow = Math.floor(height / 4 + 3 * Math.sin(dx * 0.6) + edge * 2 - slope);
      if (snow > 0) paint(bright ? (dark ? 7 : 11) : (dark ? 5 : 9), center + dx, y, 1, snow);
      if (random() < 0.4) paint(tone + 1, center + dx, y + 7 + random() * 18, 1, 3);
    }
    x += height + 18;
  }
}

function pine(paint, x, y, height, color) {
  paint(color, x, y - height, 1, height);
  for (let h = 3; h < height - 1; h += 2) {
    const radius = Math.floor(h * 0.17 + (h % 6) * 0.6);
    paint(color, x - radius, y - height + h, radius * 2 + 1, 2);
    if (height > 18) paint(color, x - radius - 1, y - height + h + 1, radius * 2 + 3);
  }
}

function terrain(paint, random, [left, top, width, floating]) {
  const height = floating ? 13 : HEIGHT - top;
  for (let i = 0; i < width; i++) {
    const x = left + i;
    const edge = Math.min(i, width - i - 1);
    const bottom = top + height - (floating ? Math.max(0, 7 - edge) + Math.floor(random() * 2) : 0);
    const turf = top + 4 + Math.floor(random() * 3);
    paint(0, x, top + (edge === 0 ? 1 : 0), 1, bottom - top);
    if (edge === 0) continue;
    paint(2, x, turf, 1, Math.max(0, bottom - turf - 1));
    for (let y = turf + 1; y < bottom - 2; y += 2) {
      if (random() < 0.12) paint(random() < 0.5 ? 1 : 3, x, y, 1, 1);
    }
    paint(9, x, top + 1, 1, 2);
    paint(5, x, top + 3, 1, turf - top - 3);
    paint(0, x, turf, 1, 1 + Math.floor(random() * 2));
    if (random() < 0.27) paint(11, x, top + 1);
    if (random() < 0.16) paint(0, x, top - 1, 1, 2);
  }
  // Clumps of grass, flowers and trailing vines at the edges.
  for (const x of [left + 5, left + width - 8]) {
    paint(1, x, top - 4, 1, 5);
    paint(1, x - 2, top - 3, 1, 2);
    paint(1, x - 1, top - 2, 1, 2);
    paint(1, x + 1, top - 2, 2, 2);
    const length = 9 + Math.floor(random() * 12);
    paint(1, x, top + 5, 1, length);
    for (let h = 5; h < length; h += 4) {
      paint(0, x - 1, top + h, 3, 3);
      paint(6, x - 1, top + h, 2, 1);
      paint(4, x + 1, top + h + 2, 2, 1);
    }
  }
  if (!floating) {
    const x = left + width - 13;
    paint(1, x, top - 7, 1, 7);
    paint(1, x + 1, top - 4, 2);
    paint(0, x - 2, top - 9, 5, 3);
    paint(0, x - 1, top - 10, 3, 5);
    paint(11, x - 1, top - 8, 3);
    paint(11, x, top - 9, 1, 3);
    paint(0, x, top - 8);
  }
}

export function landscape(theme) {
  const colors = palettes[theme] ?? palettes.light;
  const dark = theme === "dark";
  let seed = 23;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const sky = layer(WIDTH + 100);
  const far = brush(sky, colors);
  far(dark ? 1 : 8, 0, 0, sky.canvas.width, HEIGHT);
  for (let y = 0; y < 125; y++) {
    const tone = Math.floor(y / 42);
    far((dark ? 1 : 8) + tone, 0, y, sky.canvas.width);
    if (y % 42 > 29) {
      for (let x = y % 2; x < sky.canvas.width; x += 2) {
        if (random() < (y % 42 - 29) / 12) far((dark ? 2 : 9) + tone, x, y);
      }
    }
  }
  if (dark) {
    for (let i = 0; i < 74; i++) far(7, random() * sky.canvas.width, random() * 92);
  }
  for (let y = -12; y <= 12; y++) {
    const w = Math.round(Math.sqrt(156 - y * y));
    far(11, 179 - w, 75 + y, 2 * w + 1);
  }
  far(dark ? 2 : 9, 163, 77, 20);
  far(dark ? 2 : 9, 175, 80, 20);
  for (const [x, y] of [[-14, 38], [13, 74], [191, 32], [198, 70], [98, 100], [260, 56]]) {
    cloud(far, x, y, dark);
  }
  for (const [x, y] of [[55, 70], [62, 65], [67, 73], [245, 43]]) {
    far(dark ? 7 : 3, x, y, 2);
    far(dark ? 7 : 3, x + 2, y + 1);
    far(dark ? 7 : 3, x + 3, y, 2);
  }
  mountains(far, sky.canvas.width, random, dark);

  const forest = layer(WIDTH + 350);
  const near = brush(forest, colors);
  for (let row = 0; row < 3; row++) {
    const color = (dark ? 3 : 6) - row;
    for (let x = 0; x < forest.canvas.width; x++) {
      const wave = Math.sin(x * 0.031 + row * 1.2) * 11 + Math.cos(x * 0.057 + row) * 6;
      const y = Math.floor(120 + wave + 13 * row);
      near(color, x, y, 1, HEIGHT - y);
      if (x % 4 === 0) pine(near, x, y + 2, Math.floor(7 + random() * (9 + 4 * row)), color);
    }
  }
  near(dark ? 3 : 7, 0, 166, forest.canvas.width, 26);
  for (let i = 0; i < 170; i++) {
    near((dark ? 2 : 6) + (i % 3), random() * forest.canvas.width, 166 + random() * 26, random() * 14);
  }
  for (let x = 0; x < forest.canvas.width; x += 143) {
    pine(near, x + 15, 168, 50, dark ? 1 : 3);
    pine(near, x + 4, 168, 63, dark ? 1 : 3);
    pine(near, x + 132, 168, 31, dark ? 1 : 3);
  }

  const land = layer(worldWidth);
  const paint = brush(land, colors);
  for (const platform of platforms) terrain(paint, random, platform);
  for (const [x, y] of [[49, 161], [360, 156], [689, 153], [995, 146]]) {
    paint(0, x + 6, y - 11, 4, 11);
    paint(6, x + 7, y - 10, 1, 9);
    paint(0, x, y - 19, 16, 11);
    paint(9, x + 1, y - 18, 14, 9);
    paint(0, x + 3, y - 14, 9, 2);
    for (let i = 0; i < 3; i++) {
      paint(0, x + 8 + i, y - 17 + i, 2, 1);
      paint(0, x + 8 + i, y - 10 - i, 2, 1);
    }
  }

  return (ctx, camera) => {
    ctx.drawImage(sky.canvas, -Math.round(camera * 0.1), 0);
    ctx.drawImage(forest.canvas, -Math.round(camera * 0.35), 0);
    ctx.drawImage(land.canvas, -camera, 0);
  };
}
