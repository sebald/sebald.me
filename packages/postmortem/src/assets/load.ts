import { useEffect, useState } from 'react';

import { artFor, type SheetMeta, type SheetName } from './art';

/** A sheet drawn once onto a canvas, to copy cells and paste mouths from */
export interface LoadedSheet {
  canvas: HTMLCanvasElement;
  meta: SheetMeta;
}

const images = new Map<string, Promise<HTMLImageElement>>();

export const loadImage = (src: string): Promise<HTMLImageElement> => {
  let pending = images.get(src);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => {
        images.delete(src);
        reject(new Error(`Could not load ${src}`));
      };
      image.src = src;
    });
    images.set(src, pending);
  }
  return pending;
};

const sheets = new Map<SheetName, LoadedSheet>();
const building = new Map<SheetName, Promise<LoadedSheet>>();

const build = async (name: SheetName): Promise<LoadedSheet> => {
  const art = artFor(name);
  if (!art) throw new Error(`No art for ${name}`);
  const image = await loadImage(art.image.src);
  const canvas = document.createElement('canvas');
  canvas.width = art.meta.cell.width * art.meta.count;
  canvas.height = art.meta.cell.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No 2d context');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, 0, 0);
  return { canvas, meta: art.meta };
};

export const loadSheet = (name: SheetName): Promise<LoadedSheet> => {
  const done = sheets.get(name);
  if (done) return Promise.resolve(done);
  let pending = building.get(name);
  if (!pending) {
    pending = build(name).then(
      sheet => {
        sheets.set(name, sheet);
        building.delete(name);
        return sheet;
      },
      (error: unknown) => {
        building.delete(name);
        throw error;
      },
    );
    building.set(name, pending);
  }
  return pending;
};

export const preloadSheets = (names: Iterable<SheetName>) => {
  for (const name of names) loadSheet(name).catch(() => {});
};

/**
 * The sheets loaded so far; a missing one is still loading, or has no art
 * when `artFor` has none for it
 */
export const useSheets = (
  names: readonly SheetName[],
): Partial<Record<SheetName, LoadedSheet>> => {
  const [, setReady] = useState(0);
  const key = names.join();
  useEffect(() => {
    let live = true;
    for (const name of names) {
      if (sheets.has(name) || !artFor(name)) continue;
      loadSheet(name)
        .then(() => live && setReady(n => n + 1))
        .catch(() => {});
    }
    return () => {
      live = false;
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- keyed by the names, so an inline array does not rerun it
  }, [key]);
  const ready: Partial<Record<SheetName, LoadedSheet>> = {};
  for (const name of names) ready[name] = sheets.get(name);
  return ready;
};
