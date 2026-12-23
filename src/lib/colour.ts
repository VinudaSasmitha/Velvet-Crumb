export function isDark(hex: string): boolean {
  const [r, g, b] = rgb(hex);
  return r * 0.299 + g * 0.587 + b * 0.114 < 130;
}

const names: readonly (readonly [string, string])[] = [
  ['#FFFFFF', 'White'], ['#F6E7CB', 'Cream'], ['#FFE08A', 'Light yellow'], ['#FFD21F', 'Yellow'], ['#FF9A4D', 'Orange'], ['#F2684A', 'Coral'], ['#D7263D', 'Red'], ['#7A1020', 'Dark red'],
  ['#F1B3B5', 'Light pink'], ['#F06A9B', 'Pink'], ['#D81B78', 'Hot pink'], ['#C9A2E0', 'Lilac'], ['#8B5FBF', 'Purple'], ['#4B2E83', 'Dark purple'], ['#A7C7F2', 'Light blue'],
  ['#3D7FE0', 'Blue'], ['#2A3560', 'Navy'], ['#7FD3D0', 'Aqua'], ['#1F8A8A', 'Teal'], ['#B4C78F', 'Light green'], ['#4CAF50', 'Green'], ['#2F5D3A', 'Dark green'],
  ['#C98945', 'Caramel'], ['#5A2F1E', 'Chocolate brown'], ['#3A1810', 'Dark chocolate'], ['#9AA0A8', 'Grey'], ['#1D1B22', 'Black'], ['#DDB56C', 'Gold'],
];
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

/** The nearest everyday name, so the baker does not have to read a colour code. */
export function colourName(hex: string): string {
  const [r, g, b] = rgb(hex);
  const far = (other: string) => {
    const [x, y, z] = rgb(other);
    return 3 * (r - x) ** 2 + 6 * (g - y) ** 2 + 2 * (b - z) ** 2;
  };
  return names.reduce((best, n) => (far(n[0]) < far(best[0]) ? n : best))[1];
}
