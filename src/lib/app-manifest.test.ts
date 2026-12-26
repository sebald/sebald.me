import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';

import { APP } from '../app/(page)/lab/pushback/app';
import { appManifest } from './app-manifest';

describe('appManifest', () => {
  const manifest = appManifest(APP);

  it('opens the page and keeps to it', () => {
    assert.equal(manifest.id, '/lab/pushback');
    assert.equal(manifest.start_url, '/lab/pushback');
    assert.equal(manifest.scope, '/lab/pushback');
  });

  it('names only icons that are there', () => {
    for (const { src } of manifest.icons!)
      assert.ok(existsSync(`public${src}`), src);
  });
});
