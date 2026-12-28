import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  createVisibleClock,
  isOutboundUrl,
  playedSeconds,
  postmortemAnalytics,
  pushbackAnalytics,
} from './analytics';

const ORIGIN = 'https://sebald.me';

describe('isOutboundUrl', () => {
  it('detects links to other sites', () => {
    assert.equal(
      isOutboundUrl(new URL('https://github.com/sebald'), ORIGIN),
      true,
    );
    assert.equal(isOutboundUrl(new URL('http://example.com'), ORIGIN), true);
  });

  it('ignores links on the same site', () => {
    assert.equal(
      isOutboundUrl(new URL('https://sebald.me/notes'), ORIGIN),
      false,
    );
    assert.equal(
      isOutboundUrl(new URL('https://sebald.me/rss.xml'), ORIGIN),
      false,
    );
  });

  it('treats subdomains as outbound', () => {
    assert.equal(isOutboundUrl(new URL('https://www.sebald.me'), ORIGIN), true);
  });

  it('ignores non-web links', () => {
    assert.equal(
      isOutboundUrl(new URL('mailto:me@example.com'), ORIGIN),
      false,
    );
    assert.equal(isOutboundUrl(new URL('tel:+49123'), ORIGIN), false);
  });
});

describe('createVisibleClock', () => {
  it('counts time while visible', () => {
    const clock = createVisibleClock(0, true);
    assert.equal(clock.elapsed(1000), 1000);
  });

  it('pauses while hidden', () => {
    const clock = createVisibleClock(0, true);
    clock.setVisible(false, 1000);
    assert.equal(clock.elapsed(5000), 1000);
    clock.setVisible(true, 5000);
    assert.equal(clock.elapsed(6000), 2000);
  });

  it('starts paused when the page is hidden', () => {
    const clock = createVisibleClock(0, false);
    assert.equal(clock.elapsed(1000), 0);
    clock.setVisible(true, 1000);
    assert.equal(clock.elapsed(1500), 500);
  });

  it('ignores repeated visibility changes', () => {
    const clock = createVisibleClock(0, true);
    clock.setVisible(true, 500);
    clock.setVisible(false, 1000);
    clock.setVisible(false, 2000);
    assert.equal(clock.elapsed(3000), 1000);
  });
});

describe('playedSeconds', () => {
  const ranges = (...list: [number, number][]) => ({
    length: list.length,
    start: (i: number) => list[i][0],
    end: (i: number) => list[i][1],
  });

  it('is 0 before anything played', () => {
    assert.equal(playedSeconds(ranges()), 0);
  });

  it('adds up the played ranges', () => {
    assert.equal(playedSeconds(ranges([0, 30], [120, 150.5])), 60.5);
  });
});

describe('pushbackAnalytics', () => {
  const duel = {
    role: 'pm',
    opponent: 'intern',
    tier: 1,
    attempt: 'first',
    mode: 'easy',
    tutorial: true,
  } as const;

  it('sends runs, duels and shares in two properties', () => {
    assert.deepEqual(
      pushbackAnalytics({
        type: 'run:start',
        role: 'dev',
        look: 'a',
        mode: 'easy',
        replaced: false,
      }),
      ['Pushback Run', { action: 'start', role: 'dev' }],
    );
    assert.deepEqual(
      pushbackAnalytics({
        type: 'duel:end',
        ...duel,
        result: 'won',
        score: 100,
        flawless: true,
        exchangesWon: 3,
        exchangesLost: 0,
        micDrops: 0,
      }),
      ['Pushback Duel', { result: 'won', opponent: 'intern' }],
    );
    assert.deepEqual(
      pushbackAnalytics({ type: 'duel:leave', ...duel, exchanges: 2 }),
      ['Pushback Duel', { result: 'left', opponent: 'intern' }],
    );
    assert.deepEqual(
      pushbackAnalytics({
        type: 'result:share',
        method: 'copied',
        finished: true,
      }),
      ['Pushback Share', { method: 'copied' }],
    );
  });

  it('keeps the rest in the game', () => {
    assert.equal(pushbackAnalytics({ type: 'screen', name: 'roster' }), null);
    assert.equal(pushbackAnalytics({ type: 'duel:start', ...duel }), null);
  });
});

describe('postmortemAnalytics', () => {
  const info = { incident: 'INC-004', severity: 'SEV-3' } as const;

  it('splits a resolve into the incident and how it went', () => {
    assert.deepEqual(
      postmortemAnalytics({
        type: 'incident:resolve',
        ...info,
        timeMs: 372_000,
        hints: 1,
        rejected: 0,
        misses: 1,
      }),
      [
        ['Postmortem Incident', { action: 'resolve', incident: 'INC-004' }],
        ['Postmortem Solve', { severity: 'SEV-3', hints: 1 }],
      ],
    );
  });

  it('sends every event in two properties or fewer', () => {
    const calls = [
      postmortemAnalytics({ type: 'incident:start', ...info, replay: false }),
      postmortemAnalytics({ type: 'hint:use', ...info, hints: 2 }),
      postmortemAnalytics({
        type: 'postmortem:reject',
        ...info,
        reason: 'culprit',
      }),
      postmortemAnalytics({ type: 'onboarding:skip' }),
      postmortemAnalytics({ type: 'result:share', ...info, method: 'copied' }),
    ].flat();
    assert.equal(calls.length, 5);
    for (const [, properties] of calls)
      assert.ok(Object.keys(properties ?? {}).length <= 2);
  });

  it('keeps screens in the game', () => {
    assert.deepEqual(
      postmortemAnalytics({ type: 'screen', name: 'board' }),
      [],
    );
  });
});
