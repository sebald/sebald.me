import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { timeReadout } from './use-time-readout.ts';

const iso = '2025-11-02T10:00:00Z';

describe('timeReadout', () => {
  const { playTime, duration, savedAt } = timeReadout({ timeZone: 'UTC' });

  it('writes m:ss below an hour', () => {
    assert.equal(playTime(205), '3:25');
    assert.equal(playTime(0), '0:00');
    assert.equal(playTime(3599), '59:59');
  });

  it('writes h:mm:ss from an hour', () => {
    assert.equal(playTime(3723), '1:02:03');
    assert.equal(playTime(3600), '1:00:00');
  });

  it('treats odd seconds as zero or whole ones', () => {
    assert.equal(playTime(-5), '0:00');
    assert.equal(playTime(Number.NaN), '0:00');
    assert.equal(playTime(61.9), '1:01');
  });

  it('writes the machine duration', () => {
    assert.equal(duration(205), 'PT3M25S');
    assert.equal(duration(3723), 'PT1H2M3S');
    assert.equal(duration(3600), 'PT1H0M0S');
    assert.equal(duration(7), 'PT7S');
  });

  it('writes the date in the locale', () => {
    const at = (locale: string) =>
      timeReadout({ locale, timeZone: 'UTC' }).savedAt(iso);
    assert.match(at('en-GB'), /^2 Nov,? 10:00$/);
    assert.match(at('de'), /^2\. Nov\.?,? 10:00$/);
    assert.equal(at('en'), 'Nov 2, 10:00 AM');
  });

  it('gives back a bad date as it was given, never throwing', () => {
    assert.equal(savedAt('not a date'), 'not a date');
    assert.equal(savedAt(''), '');
    assert.equal(
      timeReadout({ locale: 'xx-invalid-@@' }).savedAt('later'),
      'later',
    );
    assert.equal(timeReadout({ timeZone: 'Nowhere/Land' }).savedAt(iso), iso);
  });
});
