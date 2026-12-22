// Half-faces, mirrored down the middle. The game uses the same species as
// the visitor badge, with its own small sprite sheet for the running poses.
const faces = {
  Cat: [
    ".##.....", ".###....", ".#w#####", ".#wg####", ".#######",
    ".#######", "####w###", "####w##w", "####wwww", ".##wwww#", ".##wwwww", "..######",
  ],
  Dog: [
    "...#####", "..#ggggg", ".#ddgggg", "#g#dgggg", "#g#dgggg",
    "#g#g##gg", "#d#g##ww", ".##gwww#", "..#gwwww", "...#gww#", "....####",
  ],
  Rabbit: [
    "..##....", ".#ww#...", ".#wg#...", ".#wg#...", ".#wg#...",
    "..#ww###", "..#wwwww", ".#wwwwww", ".#ww##ww", ".#ww##ww",
    ".#wwwww#", ".#wgwwww", "..######",
  ],
  Fox: [
    "##......", "#g##....", "#gwg####", "#gwdgggg", ".#dggggg",
    ".#gg##gg", ".#gg##gg", "#wwwgggw", ".#wwwww#", "..#wwwww", "...#####",
  ],
  Owl: [
    ".##.....", ".#######", ".#ddgggg", "#dwwwwgg", "#wwwwwwd",
    "#ww##www", "#ww##ww#", "#gwwwwgg", ".#dgggdd", "..######",
  ],
  Raccoon: [
    ".###....", ".#gg####", ".#dgdddd", "..#gwwww", ".#gw###w",
    ".###w###", "####w###", "#dd###ww", ".#ggwww#", "..#wwwww", "...#####",
  ],
  Mouse: [
    "..##....", ".#gg#...", "#gwwg#..", "#gwww###", ".#gg#ggg",
    "..##gggg", "..#gg##g", "..#gg##g", "..#gwww#", "...#wwww", "....####",
  ],
  Bear: [
    "..##....", ".#gg####", ".#gdgggg", "..#ggggg", ".#gggggg",
    ".#gg##gg", ".#gg##ww", ".#gggww#", ".#gggwww", "..#gggww", "...#####",
  ],
  Chick: [
    "......##", ".....#ww", "...##www", "..#wwwww", "..#wwwww",
    ".#ww##ww", ".#ww##w#", ".#wwww#g", "..#wgww#", "...#wwww", "....####",
  ],
  Penguin: [
    "....####", "...#####", "..######", "..##www#", ".##wwwww",
    ".##w##ww", ".##w##w#", ".##www#g", ".##wwww#", "..#wwwww", "...#####",
  ],
  Frog: [
    "..###...", ".#www#..", "#wwwww##", "#ww##w#g", "#gw##wgg",
    ".#gggggg", "#ggggggg", "#gg#gggg", "#gww####", ".#wwwwww", "..######",
  ],
  Swan: [
    "......##", ".....#ww", "....#www", "...#wwww", "...#w##w",
    "...#w###", "...#ww#g", "....#ww#", ".....#ww", ".....#ww", ".....#ww",
  ],
};

const ink = "#111113";
const white = "#fff";

export function makeRunner(avatar) {
  const face = faces[avatar];
  const fur = { Cat: ink, Penguin: ink, Rabbit: white, Chick: white, Swan: white }[avatar] ?? "#929295";
  const tones = { "#": ink, d: "#545459", g: "#a3a3a6", w: white };

  return ["idle", "stride", "air"].map((pose) => {
    const canvas = document.createElement("canvas");
    canvas.width = 26;
    canvas.height = 26;
    const ctx = canvas.getContext("2d");
    const box = (fill, x, y, w, h) => {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
    };
    const airborne = pose === "air";
    const spread = pose === "idle" ? 0 : 2;
    const bob = pose === "stride" ? 1 : 0;
    // Scarf tails, swinging paws and boots.
    box(ink, 4, 14 - spread, 5, 3);
    box(ink, 2, 12 - spread, 4, 4);
    box(white, 3, 13 - spread, 2, 2);
    box(white, 5, 15 - spread, 2, 1);
    box(ink, 5, 15 + bob, 15, 5);
    box(ink, 7, 14 + bob, 11, 8);
    box(fur, 8, 15 + bob, 9, 6);
    box(white, 11, 17 + bob, 5, 4);
    box(ink, 6 - spread, 21, 6, 3);
    box(ink, 14 + spread, airborne ? 19 : 21, 6, 3);
    box(ink, 6, 12 + bob, 13, 5);
    box(white, 7, 14 + bob, 11, 1);
    face.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const color = tones[row[x]];
        if (!color) continue;
        box(color, x + 6, 14 - face.length + y + bob, 1, 1);
        box(color, 21 - x, 14 - face.length + y + bob, 1, 1);
      }
    });
    // Keep the silhouette legible against both cliffs and sky.
    const sprite = canvas.cloneNode();
    const tile = sprite.getContext("2d");
    tile.drawImage(canvas, -1, 0);
    tile.drawImage(canvas, 1, 0);
    tile.drawImage(canvas, 0, -1);
    tile.drawImage(canvas, 0, 1);
    tile.globalCompositeOperation = "source-in";
    tile.fillStyle = white;
    tile.fillRect(0, 0, 26, 26);
    tile.globalCompositeOperation = "source-over";
    tile.drawImage(canvas, 0, 0);
    return sprite;
  });
}
