import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Stamp, stampSize, type StampProps } from './stamp';

const html = (size?: StampProps['size']) =>
  renderToStaticMarkup(createElement(Stamp, { word: 'ROOT CAUSE', size }));

const pixels = (markup: string) => markup.match(/<rect[^>]*>/g);

describe('a stamp', () => {
  it('takes one stage pixel a pixel, two when large', () => {
    assert.deepEqual(stampSize('root cause'), { width: 43, height: 12 });
    assert.deepEqual(stampSize('ROOT CAUSE', 'large'), {
      width: 86,
      height: 24,
    });
  });

  it('is as big as stampSize says, and the same drawing at both sizes', () => {
    assert.match(html(), /viewBox="0 0 43 12"/);
    assert.match(html('large'), /viewBox="0 0 43 12"/);
    assert.match(html(), /width:calc\(var\(--px\) ?\* ?43\)/);
    assert.match(html('large'), /width:calc\(var\(--px\) ?\* ?86\)/);
    assert.match(html('large'), /height:calc\(var\(--px\) ?\* ?24\)/);
    assert.deepEqual(pixels(html('large')), pixels(html()));
  });
});
