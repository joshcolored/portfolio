// Keep this order stable. Visitors save the index of their animal locally.
export const avatarPool = [
  "Cat", "Dog", "Rabbit", "Fox", "Owl", "Raccoon",
  "Mouse", "Bear", "Chick", "Penguin", "Frog", "Swan",
].map((name) => ({ name, src: `/live-viewer-avatars/${name.toLowerCase()}.png` }));
