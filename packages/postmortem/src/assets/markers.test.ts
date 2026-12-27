import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { ROOM_KINDS } from '../lib/board';
import { MARKER_HEIGHTS, MARKERS } from './manifest';

type Rgb = readonly [number, number, number];

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  ensureAlpha: () => {
    raw: () => { toBuffer: () => Promise<Buffer> };
  };
};

const read = async (name: string): Promise<{ rgb: Rgb; alpha: number }[]> => {
  const path = fileURLToPath(
    new URL(`sources/pixel/${name}.png`, import.meta.url),
  );
  const data = await sharp(path).ensureAlpha().raw().toBuffer();
  return Array.from({ length: data.length / 4 }, (_, i) => ({
    rgb: [data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!],
    alpha: data[i * 4 + 3]!,
  }));
};

const linear = (value: number) => {
  const v = value / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

const dot = (a: Rgb, b: Rgb) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Machado, Oliveira and Fernandes 2009, at full severity
const SIGHT: Record<string, readonly [Rgb, Rgb, Rgb]> = {
  full: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

const luminance = (colour: Rgb, sight: readonly [Rgb, Rgb, Rgb]) => {
  const light = colour.map(linear) as unknown as Rgb;
  const seen = sight.map(row =>
    Math.min(1, Math.max(0, dot(row, light))),
  ) as unknown as Rgb;
  return dot([0.2126, 0.7152, 0.0722], seen);
};

const contrast = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** `TAKEN` in ui/building.tsx, multiplied onto the floor of a taken cell */
const TAKEN: Rgb = [172, 174, 191];

describe('floor markers', () => {
  // WCAG 1.4.11: 3:1 for what is needed to understand a graphic. One of a
  // marker's lines has to reach it on each floor
  it('stand out on every floor, open and taken, however colours are seen', async () => {
    const floors = await Promise.all(
      ROOM_KINDS.map(async room => {
        const pixels = await read(`floors/${room}`);
        const mean = [0, 1, 2].map(
          i =>
            pixels.reduce((sum, { rgb }) => sum + rgb[i]!, 0) / pixels.length,
        ) as unknown as Rgb;
        const taken = mean.map((v, i) => (v * TAKEN[i]!) / 255);
        return { room, open: mean, taken: taken as unknown as Rgb };
      }),
    );
    for (const marker of MARKERS)
      for (const height of MARKER_HEIGHTS) {
        const pixels = await read(`markers/${marker}-${height}`);
        const lines = [
          ...new Set(
            pixels
              .filter(({ alpha }) => alpha === 255)
              .map(({ rgb }) => rgb.join()),
          ),
        ].map(key => key.split(',').map(Number) as unknown as Rgb);
        for (const { room, open, taken } of floors)
          for (const [state, floor] of Object.entries({ open, taken }))
            for (const [name, sight] of Object.entries(SIGHT)) {
              const under = luminance(floor, sight);
              const best = Math.max(
                ...lines.map(line => contrast(luminance(line, sight), under)),
              );
              assert.ok(
                best >= 3,
                `${marker} ${height} on ${state} ${room}, ${name}: ${best.toFixed(2)}`,
              );
            }
      }
  });
});
