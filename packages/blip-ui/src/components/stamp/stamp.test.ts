import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { type Font, supported } from '../../foundations/bitmap';
import { Stamp, stampSize, type StampProps } from './stamp';
import { STAMP_FONT_LARGE, STAMP_FONT_SMALL } from './stamp.font';
import { stampLayout } from './stamp.layout';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const html = (size?: StampProps['size']) =>
  renderToStaticMarkup(createElement(Stamp, { word: 'ROOT CAUSE', size }));

describe('a stamp', () => {
  const fonts: [string, Font, number][] = [
    ['small', STAMP_FONT_SMALL, 5],
    ['large', STAMP_FONT_LARGE, 7],
  ];
  for (const [name, font, rows] of fonts)
    it(`has every letter in its ${name} font, each its own shape`, () => {
      assert.equal(supported(font), ALPHABET);
      const glyphs = Object.values(font);
      assert.equal(new Set(glyphs.map(String)).size, glyphs.length);
      for (const glyph of glyphs) {
        assert.equal(glyph.length, rows);
        assert.equal(new Set(glyph.map(row => row.length)).size, 1);
      }
    });

  it('has one line, and a line a word when large', () => {
    assert.deepEqual(stampSize('done'), { width: 22, height: 11 });
    assert.deepEqual(stampSize('DONE', 'large'), { width: 32, height: 15 });
    assert.equal(stampSize('ROOT CAUSE').height, 11);
    assert.equal(stampSize('ROOT CAUSE', 'large').height, 24);
    assert.equal(
      stampSize('ROOT CAUSE', 'large').width,
      stampSize('CAUSE', 'large').width,
    );
  });

  it('keeps the letters clear of the frame', () => {
    for (const size of ['default', 'large'] as const) {
      const { width, height, letters } = stampLayout(ALPHABET, size);
      for (const { x, y } of letters)
        assert.ok(x > 2 && x < width - 3 && y > 2 && y < height - 3);
    }
  });

  it('is as big as stampSize says', () => {
    for (const size of ['default', 'large'] as const) {
      const { width, height } = stampSize('ROOT CAUSE', size);
      assert.ok(html(size).includes(`viewBox="0 0 ${width} ${height}"`));
      assert.match(
        html(size),
        new RegExp(`width:calc\\(var\\(--px\\) ?\\* ?${width}\\)`),
      );
    }
  });

  it('stands without a word', () => {
    assert.deepEqual(stampLayout('', 'large').letters, []);
  });
});
