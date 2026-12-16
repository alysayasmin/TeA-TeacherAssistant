// Stable pastel tone (0-3) per id, so a class keeps its colour everywhere.
export const toneFor = (id = "") =>
  [...String(id)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 4;
// Pixel illustration per tone (see PixelIcon).
export const courseGlyph = ["book", "notes", "computer", "keyboard"];
// Boy or girl student art, stable per person id.
export const personArt = (id = "") => (toneFor(id) % 2 ? "girl" : "boy");
