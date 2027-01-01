export interface Rune {
  name: string;
  /** Strokes on a 32 by 32 grid, as an SVG path. */
  path: string;
  color: string;
}

export const RUNES: Rune[] = [
  { name: "Fehu", path: "M12 28V4M12 11 22 5M12 18 22 12", color: "#ffb454" },
  { name: "Thurisaz", path: "M11 28V4M11 10 21 16 11 22", color: "#ff6a5c" },
  { name: "Raidho", path: "M11 28V4L21 10 11 16 21 28", color: "#ff8fb3" },
  { name: "Gebo", path: "M7 6 25 26M25 6 7 26", color: "#b79bff" },
  { name: "Algiz", path: "M16 28V4M16 15 7 6M16 15 25 6", color: "#5cc8ff" },
  { name: "Tiwaz", path: "M16 28V4M7 12 16 4 25 12", color: "#6fe3a5" },
];
