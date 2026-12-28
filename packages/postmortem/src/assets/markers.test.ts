import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { ROOM_KINDS } from '../lib/board';
import { SHEET_TONES } from '../ui/sheet-tones';
import { MARKER_HEIGHTS, MARKERS } from './manifest';
import { contrast, linear, readPicture } from './read-picture';

type Rgb = readonly [number, number, number];

const read = async (name: string): Promise<{ rgb: Rgb; alpha: number }[]> => {
  const { data } = await readPicture(`sources/pixel/${name}.png`);
  return Array.from({ length: data.length / 4 }, (_, i) => ({
    rgb: [data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!],
    alpha: data[i * 4 + 3]!,
  }));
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

const seenLuminance = (colour: Rgb, sight: readonly [Rgb, Rgb, Rgb]) => {
  const light = colour.map(linear) as unknown as Rgb;
  const seen = sight.map(row =>
    Math.min(1, Math.max(0, dot(row, light))),
  ) as unknown as Rgb;
  return dot([0.2126, 0.7152, 0.0722], seen);
};

/** `TAKEN` in ui/building.tsx, multiplied onto the floor of a taken cell */
const TAKEN: Rgb = [172, 174, 191];

const TOKENS = readFileSync(
  new URL('../../../blip-ui/src/tokens.css', import.meta.url),
  'utf8',
);

/** A token, or a mix of two */
const rgbOf = (colour: string): Rgb => {
  const mix = colour.match(
    /^color-mix\(in srgb, (var\(.+?\)) (\d+)%, (var\(.+?\))\)$/,
  );
  if (mix) {
    const [a, b] = [rgbOf(mix[1]!), rgbOf(mix[3]!)];
    const share = Number(mix[2]) / 100;
    return a.map((v, i) => v * share + b[i]! * (1 - share)) as unknown as Rgb;
  }
  const token = colour.match(/^var\((.+)\)$/)![1]!;
  const hex = TOKENS.match(new RegExp(`${token}: #([0-9a-f]{6});`))![1]!;
  return [0, 2, 4].map(i =>
    Number.parseInt(hex.slice(i, i + 2), 16),
  ) as unknown as Rgb;
};

const floors = await Promise.all(
  ROOM_KINDS.map(async room => {
    const pixels = await read(`floors/${room}`);
    const mean = [0, 1, 2].map(
      i => pixels.reduce((sum, { rgb }) => sum + rgb[i]!, 0) / pixels.length,
    ) as unknown as Rgb;
    const taken = mean.map((v, i) => (v * TAKEN[i]!) / 255);
    return { room, open: mean, taken: taken as unknown as Rgb };
  }),
);

/**
 * WCAG 1.4.11: 3:1 for what is needed to understand a graphic. One of a
 * marker's lines has to reach it on each floor
 */
const assertSeen = (name: string, lines: readonly Rgb[]) => {
  for (const { room, open, taken } of floors)
    for (const [state, floor] of Object.entries({ open, taken }))
      for (const [sightName, sight] of Object.entries(SIGHT)) {
        const under = seenLuminance(floor, sight);
        const best = Math.max(
          ...lines.map(line => contrast(seenLuminance(line, sight), under)),
        );
        assert.ok(
          best >= 3,
          `${name} on ${state} ${room}, ${sightName}: ${best.toFixed(2)}`,
        );
      }
};

describe('floor markers', () => {
  it('stand out on every floor, open and taken, however colours are seen', async () => {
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
        assertSeen(`${marker} ${height}`, lines);
      }
  });

  for (const [tone, { rim, line }] of Object.entries(SHEET_TONES))
    it(`the ${tone} sheet stands out on them too`, () => {
      assertSeen(tone, [rgbOf(rim), rgbOf(line)]);
    });
});
