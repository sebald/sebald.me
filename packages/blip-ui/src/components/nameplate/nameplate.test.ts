import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Nameplate, type NameplateProps, nameplateSize } from './nameplate';
import { nameplate } from './nameplate.styles';

const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual}, not ${expected}`);

describe('nameplateSize', () => {
  it('follows from the letters: how many and how large', () => {
    const { width, height } = nameplateSize('Kitchen', { variant: 'place' });
    near(width, 26);
    near(height, 8.5);
    const small = nameplateSize('Kitchen', { variant: 'place', letters: 4 });
    near(small.width, 26 * 0.8);
    near(small.height, 8.5 * 0.8);
  });

  it('has more room at the ends of a special one, for its screws', () => {
    near(
      nameplateSize('Yoghurt', { variant: 'special' }).width -
        nameplateSize('Yoghurt').width,
      3.5,
    );
  });

  it('takes a name as the plate shows it, in one line without spaces round it', () => {
    assert.deepEqual(nameplateSize('Cross\nout'), nameplateSize('Cross out'));
    assert.deepEqual(
      nameplateSize('  Cross   out '),
      nameplateSize('Cross out'),
    );
    assert.match(
      renderToStaticMarkup(
        createElement(Nameplate, {} as NameplateProps, ' Cross\nout '),
      ),
      />Cross out</,
    );
  });

  it('counts a typographic apostrophe and an emoji as one letter', () => {
    assert.deepEqual(nameplateSize('Boss’s'), nameplateSize('Lounge'));
    assert.deepEqual(nameplateSize('🍓'), nameplateSize('a'));
  });
});

describe('a nameplate', () => {
  it('is hidden from screen readers, with screws only when special', () => {
    const html = (variant?: 'special') =>
      renderToStaticMarkup(
        createElement(Nameplate, { variant } as NameplateProps, 'Yoghurt'),
      );
    assert.match(html(), /^<span aria-hidden="true" data-slot="nameplate"/);
    assert.ok(!html().includes('--screw'));
    assert.ok(html('special').includes('--screw'));
  });
});

const TOKENS = readFileSync(
  join(import.meta.dirname, '../../tokens.css'),
  'utf8',
);

const channels = (token: string) => {
  const hex = new RegExp(`${token}: #([0-9a-f]{6});`).exec(TOKENS)?.[1];
  assert.ok(hex, token);
  return [0, 2, 4].map(at => parseInt(hex.slice(at, at + 2), 16) / 255);
};

const contrast = (one: string, other: string, brightness = 1) => {
  const [light, dark] = [one, other]
    .map(token => {
      const [r, g, b] = channels(token).map(channel => {
        const value = channel * brightness;
        return value <= 0.04045
          ? value / 12.92
          : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    })
    .sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
};

describe('the plates’ colours', () => {
  const quiet =
    Number(/brightness-(\d+)/.exec(nameplate.plate())?.[1] ?? NaN) / 100;

  for (const face of [
    '--bui-nameplate',
    '--bui-nameplate-place',
    '--bui-nameplate-special',
  ])
    it(`${face} reads at 7:1, and at 4.5:1 when quiet`, () => {
      assert.ok(contrast(face, `${face}-foreground`) >= 7);
      assert.ok(contrast(face, `${face}-foreground`, quiet) >= 4.5);
    });

  it('the brass is darker than the primary', () => {
    assert.ok(contrast('--bui-nameplate-special', '--bui-primary') > 1.5);
  });
});
