import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { NAMES } from '../lib/cast';
import { parseIncident } from '../lib/incident';
import { GHOST_LINES, inWords, sayTo } from './ghost-lines';
import { INCIDENT_FILES } from './index';

/** A phone 375 pixels wide; three lines of it, as in Day One */
const LINE_LENGTH = 30;
const BUBBLE_LENGTH = 3 * LINE_LENGTH;

const incidents = INCIDENT_FILES.map(file => {
  const parsed = parseIncident(file);
  if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
  return parsed.incident;
});

describe('the ghost’s lines after Day One', () => {
  // A save holds these: a changed id says its line again to everyone
  it('keep their ids', () => {
    assert.deepEqual(
      GHOST_LINES.map(({ id }) => id),
      [
        'first-incident',
        'leni',
        'beside',
        'tick',
        'hints-count',
        'maybe',
        'move-first',
        'number-keys',
      ],
    );
  });

  it('fit a phone’s bubble', () => {
    const longest = Object.values(NAMES).reduce((a, b) =>
      a.length >= b.length ? a : b,
    );
    for (const line of GHOST_LINES.flatMap(line => [
      inWords(line, false),
      inWords(line, true),
    ])) {
      const { how } = line;
      const say = sayTo(line, { name: longest, key: 9 });
      assert.ok(say.length < BUBBLE_LENGTH, `${say.length}: ${say}`);
      if (how) assert.ok(how.touch.length <= LINE_LENGTH, how.touch);
    }
  });

  it('leave no placeholder in what is said', () => {
    for (const line of GHOST_LINES)
      for (const who of [{ name: 'Theo', key: 4 }, null])
        assert.doesNotMatch(sayTo(line, who), /[{}]/, line.id);
  });

  it('ask for a tick only where the game leaves it to the player', () => {
    const said = (ticksOff: boolean) =>
      GHOST_LINES.map(line => inWords(line, ticksOff)).find(
        ({ id }) => id === 'tick',
      )!.say;
    assert.match(said(false), /^Finished with a statement\? Tick it off/);
    assert.match(said(true), /^A tick only means .* right or wrong/);
  });

  it('name who they are about', () => {
    const maybe = GHOST_LINES.find(({ id }) => id === 'maybe')!;
    assert.equal(
      sayTo(maybe, { name: 'Lena', key: 2 }),
      'Not sure? Tap the ? on Lena, then each cell where they could be.',
    );
    const move = GHOST_LINES.find(({ id }) => id === 'move-first')!;
    assert.equal(
      sayTo(move, { name: 'the coffee pot', key: 6 }),
      'To move the coffee pot, pick the coffee pot first, then the new cell.',
    );
    const keys = GHOST_LINES.find(({ id }) => id === 'number-keys')!;
    assert.equal(
      sayTo(keys, { name: 'Theo', key: 4 }),
      'The numbers are keys, by the way. 4 picks Theo.',
    );
  });

  it('wait for incidents the game has', () => {
    for (const { id, when } of GHOST_LINES) {
      if (when.kind === 'openedIncident')
        assert.ok(
          incidents.some(incident => incident.id === when.incident),
          id,
        );
      if (when.kind === 'openedSeverity')
        for (const severity of when.severities)
          assert.ok(
            incidents.some(incident => incident.severity === severity),
            `${id}: ${severity}`,
          );
      if (when.kind === 'pickedCharacter')
        assert.ok(
          incidents.some(({ cast }) =>
            cast.some(({ character }) => character === when.character),
          ),
          id,
        );
    }
  });
});
