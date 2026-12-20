export interface HotspotInput {
  name: string;
  remark: string;
  at: [x: number, y: number, width: number, height: number];
}

export type Hotspot = Omit<HotspotInput, 'at'> & {
  left: number;
  top: number;
  width: number;
  height: number;
};

// Two decimals are plenty for a position in percent
const percent = (value: number, total: number) =>
  Math.round((value / total) * 10_000) / 100;

export const toHotspots = (
  spots: HotspotInput[],
  { width, height }: { width: number; height: number },
): Hotspot[] =>
  spots.map(({ name, remark, at: [x, y, w, h] }) => ({
    name,
    remark,
    left: percent(x, width),
    top: percent(y, height),
    width: percent(w, width),
    height: percent(h, height),
  }));

export const pngSize = (data: Uint8Array) => {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
};

/**
 * The hotspot under a point given in percent of the scene. Listed first wins,
 * so smaller objects go before the larger ones they sit on.
 */
export const hotspotAt = (spots: Hotspot[], x: number, y: number) =>
  spots.find(
    s =>
      x >= s.left &&
      x <= s.left + s.width &&
      y >= s.top &&
      y <= s.top + s.height,
  );
