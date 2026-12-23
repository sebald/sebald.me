import type { StaticImageData } from 'next/image';
import { useEffect, useState } from 'react';

import bossMeta from '../assets/sheets/boss.json';
import boss from '../assets/sheets/boss.png';
import inesMeta from '../assets/sheets/designer-ines.json';
import ines from '../assets/sheets/designer-ines.png';
import kimMeta from '../assets/sheets/designer-kim.json';
import kim from '../assets/sheets/designer-kim.png';
import theoMeta from '../assets/sheets/designer-theo.json';
import theo from '../assets/sheets/designer-theo.png';
import boMeta from '../assets/sheets/dev-bo.json';
import bo from '../assets/sheets/dev-bo.png';
import lenaMeta from '../assets/sheets/dev-lena.json';
import lena from '../assets/sheets/dev-lena.png';
import samMeta from '../assets/sheets/dev-sam.json';
import sam from '../assets/sheets/dev-sam.png';
import ghostMeta from '../assets/sheets/ghost.json';
import ghost from '../assets/sheets/ghost.png';
import micdropMeta from '../assets/sheets/micdrop.json';
import micdrop from '../assets/sheets/micdrop.png';
import joMeta from '../assets/sheets/pm-jo.json';
import jo from '../assets/sheets/pm-jo.png';
import nadiaMeta from '../assets/sheets/pm-nadia.json';
import nadia from '../assets/sheets/pm-nadia.png';
import pietMeta from '../assets/sheets/pm-piet.json';
import piet from '../assets/sheets/pm-piet.png';
import type { SheetId, SheetMeta } from '../lib/sprites';

export type PlainKey = 'ghost' | 'micdrop';

export type SheetKey = SheetId | PlainKey;

export interface Sheet {
  image: StaticImageData;
  meta: SheetMeta;
}

export const SHEETS: Record<SheetKey, Sheet> = {
  'pm-jo': { image: jo, meta: joMeta },
  'pm-piet': { image: piet, meta: pietMeta },
  'pm-nadia': { image: nadia, meta: nadiaMeta },
  'dev-sam': { image: sam, meta: samMeta },
  'dev-lena': { image: lena, meta: lenaMeta },
  'dev-bo': { image: bo, meta: boMeta },
  'designer-ines': { image: ines, meta: inesMeta },
  'designer-theo': { image: theo, meta: theoMeta },
  'designer-kim': { image: kim, meta: kimMeta },
  boss: { image: boss, meta: bossMeta },
  ghost: { image: ghost, meta: ghostMeta },
  micdrop: { image: micdrop, meta: micdropMeta },
};

export interface Sprite {
  canvas: HTMLCanvasElement;
  meta: SheetMeta;
}

export const GHOST_KEY: PlainKey = 'ghost';
export const BURST_KEY: PlainKey = 'micdrop';

const images = new Map<string, Promise<HTMLImageElement>>();

export const loadImage = (src: string): Promise<HTMLImageElement> => {
  let pending = images.get(src);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => {
        // The next one to ask tries again
        images.delete(src);
        reject(new Error(`Could not load ${src}`));
      };
      image.src = src;
    });
    images.set(src, pending);
  }
  return pending;
};

const sprites = new Map<string, Sprite>();
const building = new Map<string, Promise<Sprite>>();

const toCanvas = (image: HTMLImageElement, meta: SheetMeta) => {
  const canvas = document.createElement('canvas');
  canvas.width = meta.cell.width * meta.count;
  canvas.height = meta.cell.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No 2d context');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, 0, 0);
  return { canvas, ctx };
};

const build = async (id: SheetKey): Promise<Sprite> => {
  const sheet = SHEETS[id];
  const image = await loadImage(sheet.image.src);
  return { canvas: toCanvas(image, sheet.meta).canvas, meta: sheet.meta };
};

export const loadSprite = (key: SheetKey): Promise<Sprite> => {
  const done = sprites.get(key);
  if (done) return Promise.resolve(done);
  let pending = building.get(key);
  if (!pending) {
    pending = build(key).then(sprite => {
      sprites.set(key, sprite);
      building.delete(key);
      return sprite;
    });
    building.set(key, pending);
  }
  return pending;
};

export const preloadSprites = (keys: Iterable<SheetKey>) => {
  for (const key of keys) loadSprite(key).catch(() => {});
};

export type Sprites = Partial<Record<SheetKey, Sprite>>;

export const useSprites = (keys: readonly SheetKey[]): Sprites => {
  const [, setReady] = useState(0);
  useEffect(() => {
    let live = true;
    for (const key of keys) {
      if (sprites.has(key)) continue;
      loadSprite(key)
        .then(() => live && setReady(n => n + 1))
        .catch(() => {});
    }
    return () => {
      live = false;
    };
  }, [keys]);
  const ready: Sprites = {};
  for (const key of keys) ready[key] = sprites.get(key);
  return ready;
};
