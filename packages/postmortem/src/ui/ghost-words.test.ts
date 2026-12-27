import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { GHOST } from '../assets/manifest';
import { isPerson } from '../lib/cast';
import { namedText } from '../lib/ending';
import { carriedSpot } from './float-spot';
import { ghostRise } from './ghost-moves';
import { spotBeside, spotOff, stirBox } from './ghost-spot';
import { INCIDENTS } from './incidents';
import { area, type Box, personBoxes } from './room-signs';
import { buildingSize } from './walls';

const WIDE = [154, 125, 100, 80];
const TALL = [200, 160, 130, 100];

/**
 * The room around the building, a letter and a line in CSS pixels as
 * measured on the board. `most` of someone's box, which is wider than
 * they are, may go under the words: a low phone has no other room
 */
const stages = [
  {
    name: 'wide',
    widths: WIDE,
    px: 3,
    left: 20,
    right: 620,
    top: 45,
    bottom: 20,
    height: 800,
    letter: 9.5,
    line: 21,
    most: 0.2,
  },
  {
    name: 'low window',
    widths: WIDE,
    px: 2,
    left: 12,
    right: 420,
    top: 30,
    bottom: 10,
    height: 500,
    letter: 6.3,
    line: 14,
    most: 0.2,
  },
  {
    name: 'phone',
    widths: TALL,
    px: 1.17,
    left: 12,
    right: 12,
    top: 70,
    bottom: 370,
    height: 839,
    letter: 8.7,
    line: 19,
    most: 0.2,
  },
  {
    name: 'low phone',
    widths: TALL,
    px: 1.17,
    left: 12,
    right: 12,
    top: 25,
    bottom: 148,
    height: 553,
    letter: 8.7,
    line: 19,
    most: 0.35,
  },
];

const wrapped = (text: string, most: number) => {
  const rows = [''];
  for (const word of text.split(' ')) {
    const longer = `${rows.at(-1)} ${word}`.trim();
    if (longer.length <= most) rows[rows.length - 1] = longer;
    else rows.push(word);
  }
  return rows;
};

describe('who it was, said by the ghost over the board', () => {
  for (const { name, widths, px, letter, line, most, ...room } of stages)
    it(`${name}: on every board the words are whole and leave the culprit and the target in sight, all along the ghost's way`, () => {
      for (const incident of INCIDENTS) {
        const { id, board, solution, culprit, target, cast } = incident;
        const building = buildingSize(board.size);
        const isTall = widths === TALL;
        const high = (room.height - room.top - room.bottom) / building.height;
        const across = (375 - room.left - room.right) / building.width;
        const art = isTall ? Math.min(high, across) : high;
        const left = isTall ? (375 - building.width * art) / 2 : room.left;
        const stage = {
          width: isTall ? 375 : left + building.width * art + room.right,
          height: room.height,
        };
        const bubbles = widths.map(width => {
          const inset = 12 * px;
          const rows = wrapped(
            namedText(incident, culprit),
            Math.floor((width * px - inset) / letter),
          );
          return {
            width:
              rows.length > 1 ? width * px : rows[0]!.length * letter + inset,
            height: rows.length * line + inset,
          };
        });
        const onStage = (box: Box): Box => ({
          x: left + box.x * art,
          y: room.top + box.y * art,
          width: box.width * art,
          height: box.height * art,
        });
        const at = solution.get(culprit)!;
        const targetAt = solution.get(target)!;
        const { character } = cast.find(member => member.id === target)!;
        const to = spotBeside(board.size, at, [...solution.values()]);
        const off = spotOff(
          board.size,
          to,
          { at: targetAt, isObject: !isPerson(character) },
          at,
        );
        const { height } = ghostRise({
          kind: 'found',
          to,
          off,
          size: board.size,
        })!;
        const ghosts = [to, { ...to, y: to.y - height }, off].map(({ x, y }) =>
          onStage({ x, y, ...GHOST }),
        );
        const { of, ...spot } = carriedSpot({
          stage,
          ghosts,
          obstacles: [at, targetAt].flatMap(each => [
            { box: onStage(personBoxes(each).figure), weight: 500 },
            { box: onStage(stirBox(each)), weight: 50 },
          ]),
          bubbles,
          px,
        })!;
        for (const ghost of ghosts) {
          const words = {
            x: ghost.x + spot.x,
            y: ghost.y + spot.y,
            width: bubbles[of]!.width,
            height: bubbles[of]!.height,
          };
          for (const each of [at, targetAt]) {
            const figure = onStage(personBoxes(each).figure);
            const hidden = area(words, figure) / area(figure, figure);
            assert.ok(hidden <= most, `${id} hides ${hidden}`);
          }
          assert.equal(area(words, ghost), 0, id);
          const whole = area(words, { x: 0, y: 0, ...stage });
          assert.ok(whole > 0.99 * area(words, words), `${id} is cut off`);
        }
      }
    });
});
