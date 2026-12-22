export type Lab = [lightness: number, a: number, b: number];

const linear = (channel: number) => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** sRGB to OKLab, where a distance is close to how different two colours look */
export const lab = (red: number, green: number, blue: number): Lab => {
  const [r, g, b] = [linear(red), linear(green), linear(blue)];
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b);
  const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b);
  const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [
    0.2105 * l + 0.7936 * m - 0.0041 * s,
    1.978 * l - 2.4286 * m + 0.4506 * s,
    0.0259 * l + 0.7828 * m - 0.8087 * s,
  ];
};

export const distance = (a: Lab, b: Lab) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export const rgbAt = (pixels: Buffer, index: number) =>
  (pixels[index * 4] << 16) |
  (pixels[index * 4 + 1] << 8) |
  pixels[index * 4 + 2];

export const labOf = (rgb: number) =>
  lab(rgb >> 16, (rgb >> 8) & 255, rgb & 255);

export const hex = (rgb: number) => `#${rgb.toString(16).padStart(6, '0')}`;

export const median = (values: number[]) =>
  values.toSorted((a, b) => a - b)[values.length >> 1] ?? 0;
