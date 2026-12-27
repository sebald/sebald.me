import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { APP as POSTMORTEM } from '../app/(page)/lab/postmortem/app';
import { APP as PUSHBACK } from '../app/(page)/lab/pushback/app';
import { appManifest } from './app-manifest';

for (const app of [PUSHBACK, POSTMORTEM])
  describe(`the manifest of ${app.name}`, () => {
    const manifest = appManifest(app);

    it('opens the page and keeps to it', () => {
      const { id, start_url, scope } = manifest;
      assert.deepEqual([id, start_url, scope], [app.path, app.path, app.path]);
    });

    // A phone installs the app with a blank picture if an icon is missing
    it('names only icons that are in public, in the size it says', () => {
      const { icons = [] } = manifest;
      assert.equal(icons.length, 3);
      for (const { src, sizes } of icons) {
        const png = readFileSync(
          new URL(`../../public${src}`, import.meta.url),
        );
        // A PNG's width and height open its first chunk
        const size = `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
        assert.equal(size, sizes, src);
      }
    });
  });
