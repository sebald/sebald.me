import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { cheatsOn } from './cheats.utils';

describe('cheatsOn', () => {
  it('is on for the dev server', () => {
    assert.equal(cheatsOn({ NODE_ENV: 'development' }), true);
  });

  it('is on for preview deployments', () => {
    assert.equal(
      cheatsOn({ NODE_ENV: 'production', VERCEL_ENV: 'preview' }),
      true,
    );
  });

  it('is off in production', () => {
    assert.equal(
      cheatsOn({ NODE_ENV: 'production', VERCEL_ENV: 'production' }),
      false,
    );
  });

  it('is off in a local production build', () => {
    assert.equal(cheatsOn({ NODE_ENV: 'production' }), false);
  });
});
