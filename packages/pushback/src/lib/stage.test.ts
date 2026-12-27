import { bitmapTextSize } from '@sebald/blip-ui';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { RULES, STAKEHOLDER, type SceneId, characterById } from './characters';
import { type DuelState, createDuel, reduce, toWin } from './duel';
import { OFFLINE, PLAYER_BARKS, PAIRS, poolOf } from './lines';
import {
  AMBIENT,
  barsLabel,
  bob,
  BREATH,
  breathFrame,
  counterText,
  finishing,
  holdFor,
  LAYOUT,
  PACE,
  phraseText,
  poseOffset,
  posesFor,
  readingTime,
  roomBox,
  scaleBeam,
  scriptFor,
  STAGE,
  type Step,
  typedChars,
  typingDuration,
  viewFor,
} from './stage';

describe('bars', () => {
  it('draws the scale as a beam clash, the spark pushed toward the loser', () => {
    const even = scaleBeam({ scale: 0, toWin: 3, toLose: 3 });
    assert.equal(even.steps, 6);
    assert.equal(even.width, 6 * even.step);
    assert.equal(even.step, 44);
    assert.equal(even.x * 2 + even.width, 320);
    assert.equal(even.spark, 160);

    const ahead = scaleBeam({ scale: 2, toWin: 3, toLose: 3 });
    assert.equal(ahead.spark, 160 + 2 * ahead.step);
    const won = scaleBeam({ scale: 3, toWin: 3, toLose: 3 });
    assert.equal(won.spark, won.x + won.width);

    const boss = scaleBeam({ scale: 0, toWin: 4, toLose: 3 });
    assert.equal(boss.steps, 7);
    assert.equal(boss.spark, boss.x + 3 * boss.step);
  });

  it('notches the beam between its steps, not at its ends', () => {
    for (const [toWin, toLose] of [
      [3, 3],
      [4, 3],
    ] as const) {
      const beam = scaleBeam({ scale: 0, toWin, toLose });
      assert.equal(beam.notches.length, beam.steps - 1);
      assert.deepEqual(
        beam.notches,
        Array.from(
          { length: beam.steps - 1 },
          (_, i) => beam.x + (i + 1) * beam.step - 1,
        ),
      );
      assert.ok(beam.notches.every(n => n > beam.x));
      assert.ok(beam.notches.every(n => n < beam.x + beam.width - 1));
    }
  });

  it('gives the name plates a whole number of rows, as tall as the pips or taller', () => {
    assert.ok(Number.isInteger(LAYOUT.names.height));
    assert.ok(LAYOUT.names.height >= LAYOUT.pips.height);
    assert.ok(LAYOUT.names.y + LAYOUT.names.height <= LAYOUT.hud);
  });
});

describe('typing', () => {
  it('reveals characters at the speed', () => {
    assert.equal(typedChars(0, 'hello'), 0);
    assert.equal(typedChars(120, 'hello'), 3);
    assert.equal(typedChars(5000, 'hello'), 5);
    assert.equal(typingDuration('hello world!'), 480);
  });

  it('holds a line long enough to read it once more, capped', () => {
    assert.ok(holdFor('Hi.') < holdFor('A much longer line of dialogue.'));
    assert.ok(holdFor('x'.repeat(70)) >= 3000);
    assert.equal(holdFor('x'.repeat(500)), PACE.holdMax);
    assert.equal(holdFor('x'.repeat(500), 700), 700);
  });
});

describe('poses', () => {
  it('bobs one pixel on the period', () => {
    assert.equal(bob(0), 0);
    assert.equal(bob(300), -1);
    assert.equal(bob(600), 0);
  });

  it('steps towards the opponent on a taunt and back on a flinch', () => {
    assert.equal(poseOffset('taunt', 1000, 1).dx, 2);
    assert.equal(poseOffset('taunt', 1000, 1, true).dx, 4);
    assert.equal(poseOffset('taunt', 1000, -1).dx, -2);
    assert.equal(poseOffset('flinch', 0, 1).dx, -2);
    assert.ok(poseOffset('flinch', 0, 1).lighter);
    assert.ok(!poseOffset('flinch', 500, 1).lighter);
  });

  it('flickers a flinch for a second after the flash', () => {
    assert.ok(!poseOffset('flinch', 0, 1).hidden);
    assert.ok(poseOffset('flinch', 125, 1).hidden);
    assert.ok(!poseOffset('flinch', 250, 1).hidden);
    assert.ok(poseOffset('flinch', 875, 1).hidden);
    assert.ok(!poseOffset('flinch', 1125, 1).hidden);
    assert.ok(!poseOffset('taunt', 125, 1).hidden);
  });

  it('breathes idle, chuckles on a taunt, sobs on a loss, holds a flinch', () => {
    assert.equal(breathFrame('idle', 0), 0);
    assert.equal(breathFrame('idle', BREATH.period / 2), 1);
    assert.equal(breathFrame('taunt', BREATH.chuckle / 2), 1);
    assert.equal(breathFrame('taunt', BREATH.chuckle), 0);
    assert.equal(breathFrame('lose', BREATH.sob / 2), 1);
    assert.equal(breathFrame('lose', BREATH.period / 2), 0);
    assert.equal(breathFrame('flinch', BREATH.period / 2), 0);
  });
});

const pmPool = poolOf('pm').map(p => p.id);
const deck = PAIRS.map(p => p.id);

const start = (boss = false): DuelState =>
  createDuel({
    role: 'pm',
    character: boss ? STAKEHOLDER : characterById('junior'),
    slot: boss
      ? { tier: 'boss', accuracy: 1, menu: 6, decoys: 'all', silence: false }
      : { tier: 1, accuracy: 0, menu: 4, decoys: 'any', silence: false },
    attempt: 'first',
    deck,
    repertoire: deck,
    collected: pmPool,
    seed: 3,
    silence: false,
  });

describe('scriptFor', () => {
  it('opens with the intro bark', () => {
    const [step] = scriptFor(start());
    assert.deepEqual(step, {
      kind: 'line',
      speaker: 'opponent',
      text: characterById('junior').intros?.[0],
    });
  });

  it('picks the intro in turn by the encounter', () => {
    const later = { ...start(), setup: { ...start().setup, encounter: 4 } };
    const [step] = scriptFor(later);
    assert.equal(
      (step as { text: string }).text,
      characterById('junior').intros?.[1],
    );
  });

  it('types the phrase then shows the menu on defence', () => {
    const s = reduce(start(), { type: 'begin' });
    const steps = scriptFor(s);
    assert.equal(steps.length, 2);
    assert.equal(steps[0]?.kind, 'line');
    assert.equal(steps[1]?.kind, 'menu');
    assert.deepEqual(posesFor(s, steps[0]), {
      player: 'idle',
      opponent: 'talk',
    });
  });

  it('reveals the right counter after a miss, then taunt and flinch', () => {
    let s = reduce(start(), { type: 'begin' });
    const wrong = s.menu.find(id => id !== s.exchange!.answer)!;
    s = reduce(s, { type: 'counter', phrase: wrong });
    const steps = scriptFor(s);
    assert.deepEqual(
      steps.map(step => step.kind),
      ['line', 'reveal', 'beat'],
    );
    const phrase = phraseText(s.exchange!.phrase);
    const text = counterText(s.exchange!.answer);
    assert.deepEqual(steps[1], {
      kind: 'reveal',
      phrase,
      text,
      learned: true,
      ms: readingTime(`${phrase} ${text}`),
    });
    assert.deepEqual(posesFor(s, steps[2]), {
      player: 'flinch',
      opponent: 'taunt',
    });
  });

  it('calls nothing learned when the comeback missed was known', () => {
    const { setup } = start();
    let s = reduce(
      createDuel({ ...setup, collected: PAIRS.map(pair => pair.id) }),
      { type: 'begin' },
    );
    const wrong = s.menu.find(id => id !== s.exchange!.answer)!;
    s = reduce(s, { type: 'counter', phrase: wrong });
    const reveal = scriptFor(s).find(step => step.kind === 'reveal');
    assert.equal(reveal?.learned, false);
  });

  it('gives the longest pair of all the time it takes to read', () => {
    const longest = PAIRS.map(pair => `${pair.phrase} ${pair.counter}`).reduce(
      (a, b) => (b.length > a.length ? b : a),
    );
    assert.ok(readingTime(longest) > PACE.holdMax);
    assert.equal(holdFor(longest), PACE.holdMax);
  });

  it('types the thrown phrase and the answer on attack', () => {
    let s = reduce(start(), { type: 'begin' });
    s = reduce(s, { type: 'counter', phrase: s.exchange!.answer });
    s = reduce(s, { type: 'continue' });
    s = reduce(s, { type: 'throw', phrase: s.hand[0]! });
    const steps = scriptFor(s);
    assert.deepEqual(
      steps.map(step => step.kind),
      ['line', 'line', 'beat'],
    );
    assert.equal((steps[0] as { speaker: string }).speaker, 'player');
    assert.equal((steps[1] as { speaker: string }).speaker, 'opponent');
  });

  it('says offline on the interrupt', () => {
    let s = reduce(start(true), { type: 'begin' });
    for (let i = 0; i < RULES.momentum; i++) {
      s = reduce(s, { type: 'counter', phrase: s.exchange!.answer });
      s = reduce(s, { type: 'continue' });
    }
    assert.equal(s.phase, 'attack');
    s = reduce(s, { type: 'throw', phrase: s.hand[0]! });
    const texts = scriptFor(s).flatMap(step =>
      step.kind === 'line' ? [step.text] : [],
    );
    assert.ok(texts.includes(OFFLINE));
  });

  it('strikes after the last line in the arena, and only there', () => {
    let s = reduce(start(), { type: 'begin' });
    s = reduce(s, { type: 'counter', phrase: s.exchange!.answer });
    assert.ok(scriptFor(s).every(step => step.kind !== 'strike'));
    const steps = scriptFor(s, true);
    assert.deepEqual(
      steps.map(step => step.kind),
      ['line', 'strike', 'beat'],
    );
    const strike = steps[1] as Extract<
      (typeof steps)[number],
      { kind: 'strike' }
    >;
    assert.equal(strike.by, 'player');
    assert.equal(strike.epic, false);
    assert.equal(strike.short, true);
    assert.equal(strike.text, (steps[0] as { text: string }).text);
  });

  it('lets the opponent strike after a miss, and shows the right answer after it', () => {
    let s = reduce(start(), { type: 'begin' });
    const wrong = s.menu.find(id => id !== s.exchange!.answer)!;
    s = reduce(s, { type: 'counter', phrase: wrong });
    const steps = scriptFor(s, true);
    assert.deepEqual(
      steps.map(step => step.kind),
      ['line', 'strike', 'reveal', 'beat'],
    );
    assert.equal((steps[1] as { by: string }).by, 'opponent');
  });

  /** The duel up to its deciding exchange, won or lost by the player */
  const decided = (won: boolean) => {
    let s = reduce(start(), { type: 'begin' });
    while (s.winner === null) {
      if (s.phase === 'defend') {
        const { answer } = s.exchange!;
        const wrong = s.menu.find(id => id !== answer)!;
        s = reduce(s, { type: 'counter', phrase: won ? answer : wrong });
      } else if (s.phase === 'attack')
        s = reduce(s, { type: 'throw', phrase: s.hand[0]! });
      else s = reduce(s, { type: 'continue' });
    }
    return s;
  };

  it('calls the duel on the fall: nothing waits after the deciding strike', () => {
    const steps = scriptFor(decided(true), true);
    const strike = steps.at(-1)!;
    assert.equal(strike.kind, 'strike');
    assert.equal((strike as { ms: number }).ms, 0);
  });

  it('keeps the winning line up under the call, until the last word', () => {
    const s = decided(true);
    const strike = scriptFor(s, true).at(-1) as Extract<
      Step,
      { kind: 'strike' }
    >;
    const [beat] = scriptFor(reduce(s, { type: 'continue' }), true);
    assert.deepEqual(beat, {
      kind: 'beat',
      ms: PACE.endBeat,
      line: { speaker: strike.speaker, text: strike.text },
    });
  });

  it('keeps it up without a fight to watch, too', () => {
    const s = decided(true);
    const steps = scriptFor(s);
    const said = steps.at(-2) as Extract<Step, { kind: 'line' }>;
    const line = { speaker: said.speaker, text: said.text };
    assert.deepEqual(steps.at(-1), {
      kind: 'beat',
      ms: PACE.resolveBeat,
      line,
    });
    assert.deepEqual(scriptFor(reduce(s, { type: 'continue' }))[0], {
      kind: 'beat',
      ms: PACE.endBeat,
      line,
    });
  });

  it('shows the right answer before a lost duel is called, and no line under it', () => {
    const s = decided(false);
    assert.deepEqual(
      scriptFor(s, true).map(step => step.kind),
      ['line', 'strike', 'reveal', 'beat'],
    );
    const [beat] = scriptFor(reduce(s, { type: 'continue' }), true);
    assert.deepEqual(beat, { kind: 'beat', ms: PACE.endBeat });
  });

  it('lets the last opponent finish the duel with his own move, and only that', () => {
    let s = reduce(start(true), { type: 'begin' });
    const moves: boolean[] = [];
    while (s.phase !== 'end') {
      if (s.phase === 'defend') {
        const wrong = s.menu.find(id => id !== s.exchange!.answer)!;
        s = reduce(s, { type: 'counter', phrase: wrong });
        for (const step of scriptFor(s, true))
          if (step.kind === 'strike') moves.push(step.epic);
      } else s = reduce(s, { type: 'continue' });
    }
    assert.deepEqual(moves, [false, false, true]);
  });

  it('counts as finished from the finishing move on, to the end of its exchange', () => {
    let s = reduce(start(true), { type: 'begin' });
    const seen: string[] = [];
    while (s.phase !== 'end') {
      if (s.phase !== 'defend') {
        s = reduce(s, { type: 'continue' });
        continue;
      }
      const wrong = s.menu.find(id => id !== s.exchange!.answer)!;
      s = reduce(s, { type: 'counter', phrase: wrong });
      const steps = scriptFor(s, true);
      seen.push(
        steps
          .map(({ kind }, i) =>
            finishing(steps, i) ? kind.toUpperCase() : kind,
          )
          .join(' '),
      );
    }
    assert.deepEqual(seen, [
      'line strike reveal beat',
      'line strike reveal beat',
      'line STRIKE REVEAL BEAT',
    ]);
  });

  /** A comeback or a throw that lands on the Stakeholder, from this score */
  const hitsBoss = (move: 'counter' | 'throw', scale: number) => {
    let s = reduce(start(true), { type: 'begin' });
    while (move === 'throw' && s.phase !== 'attack')
      s = reduce(
        s,
        s.phase === 'defend'
          ? { type: 'counter', phrase: s.exchange!.answer }
          : { type: 'continue' },
      );
    s = { ...s, scale };
    s = reduce(
      s,
      move === 'throw'
        ? { type: 'throw', phrase: s.hand[0]! }
        : { type: 'counter', phrase: s.exchange!.answer },
    );
    const strike = scriptFor(s, true).find(step => step.kind === 'strike');
    return { winner: s.winner, strike };
  };

  it("cuts the Stakeholder's excuse off with the finishing move, on the deciding blow only", () => {
    const last = hitsBoss('throw', toWin(start(true)) - 1);
    assert.equal(last.winner, 'player');
    assert.equal(last.strike?.epic, true);
    assert.equal(last.strike?.by, 'player');
    assert.equal(last.strike?.text, OFFLINE);
    const middle = hitsBoss('throw', 0);
    assert.equal(middle.winner, null);
    assert.equal(middle.strike, undefined);
  });

  it('ends the last duel on the finishing move when a comeback wins it, too', () => {
    const last = hitsBoss('counter', toWin(start(true)) - 1);
    assert.equal(last.winner, 'player');
    assert.equal(last.strike?.epic, true);
    const middle = hitsBoss('counter', 0);
    assert.equal(middle.winner, null);
    assert.equal(middle.strike?.epic, false);
  });

  for (const won of [true, false])
    it(`gives the colleague the last word before the player's, ${won ? 'beaten' : 'victorious'}`, () => {
      let s = reduce(start(), { type: 'begin' });
      for (let guard = 0; guard < 40 && s.phase !== 'end'; guard++) {
        if (s.phase === 'defend') {
          const answer = s.exchange!.answer;
          const wrong = s.menu.find(id => id !== answer)!;
          s = reduce(s, { type: 'counter', phrase: won ? answer : wrong });
        } else if (s.phase === 'attack')
          s = reduce(s, { type: 'throw', phrase: s.hand[0]! });
        else s = reduce(s, { type: 'continue' });
      }
      assert.equal(s.winner, won ? 'player' : 'opponent');
      const { lastWord } = characterById('junior');
      const steps = scriptFor(s);
      assert.deepEqual(steps.slice(1), [
        {
          kind: 'line',
          speaker: 'opponent',
          text: won ? lastWord!.beaten : lastWord!.won,
        },
        {
          kind: 'line',
          speaker: 'player',
          text: PLAYER_BARKS.pm[won ? 'win' : 'lose'][0],
        },
        { kind: 'wait' },
      ]);
      for (const step of steps)
        assert.deepEqual(posesFor(s, step), {
          player: won ? 'win' : 'lose',
          opponent: won ? 'lose' : 'win',
        });
    });
});

describe('barsLabel', () => {
  it('reads the bars in words', () => {
    const s = start();
    assert.equal(barsLabel(s, 'player'), 'Even, momentum 0 of 2');
    const full = { ...s, momentum: { ...s.momentum, player: RULES.momentum } };
    assert.equal(barsLabel(full, 'player'), 'Even, momentum full');
    assert.equal(
      barsLabel({ ...s, scale: 2 }, 'player'),
      'You lead, 2 of 3, momentum 0 of 2',
    );
    assert.equal(
      barsLabel({ ...s, scale: -1 }, 'player'),
      'They lead, 1 of 3, momentum 0 of 2',
    );
  });
});

describe('the round call', () => {
  const LARGE = 5;
  const DEFAULT = 2;

  it('fits the narrowest stage', () => {
    for (const word of ['YOU WIN', 'YOU LOSE', 'OFFLINE']) {
      const { width } = bitmapTextSize(word, LARGE);
      assert.ok(width <= STAGE.width - 2 * LAYOUT.heads.x, `${word}: ${width}`);
    }
  });

  it('is over with FLAWLESS under it before the fighters’ hands', () => {
    const bottom =
      LAYOUT.call.y +
      bitmapTextSize('YOU WIN', LARGE).height +
      LAYOUT.call.line +
      bitmapTextSize('FLAWLESS', DEFAULT).height;
    assert.ok(bottom <= LAYOUT.feet / 2, `the call ends at row ${bottom}`);
  });
});

describe('viewFor', () => {
  it('centres the window on the duellists and puts the floor on the feet line', () => {
    assert.deepEqual(viewFor({ left: 124, right: 284 }), { x: 80, y: 102 });
    assert.equal(viewFor({ left: 0, right: 60 }).x, 0);
    assert.equal(viewFor({ left: 400, right: 408 }).x, 160);
  });

  it("puts a scene's own feet row on the feet line", () => {
    assert.equal(viewFor({ left: 124, right: 284, feet: 242 }).y, 114);
  });
});

describe('roomBox', () => {
  const frame = async (scene: SceneId) => {
    const local = createRequire(import.meta.url);
    const sharp = createRequire(local.resolve('next/package.json'))(
      'sharp',
    ) as (
      file: string,
      options: { page: number },
    ) => {
      removeAlpha(): {
        raw(): {
          toBuffer(options: { resolveWithObject: true }): Promise<{
            data: Buffer;
            info: { width: number; height: number };
          }>;
        };
      };
    };
    const file = fileURLToPath(
      new URL(`../assets/scenes/${scene}/scene-1x.webp`, import.meta.url),
    );
    const { data, info } = await sharp(file, { page: 0 })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const at = (x: number, y: number) => {
      const i = (y * info.width + x) * 3;
      return [data[i]!, data[i + 1]!, data[i + 2]!];
    };
    return { data, width: info.width, height: info.height, at };
  };

  for (const scene of ['floor', 'meeting', 'studio', 'office'] as const) {
    it(`matches the room in the ${scene} scene's files`, async () => {
      const box = roomBox(scene);
      const { width, height, at } = await frame(scene);
      const right = box.x + box.width - 1;
      const bottom = box.y + box.height - 1;
      const same = (a: number[], b: number[]) => a.join() === b.join();
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          if (x >= box.x && x <= right && y >= box.y && y <= bottom) continue;
          const near = at(
            Math.min(right, Math.max(box.x, x)),
            Math.min(bottom, Math.max(box.y, y)),
          );
          assert.ok(
            same(at(x, y), near),
            `${x},${y} is not padding: the room is larger than rooms.json says`,
          );
        }
      const IN = 3;
      const differs = (
        n: number,
        a: (i: number) => number[],
        b: (i: number) => number[],
      ) => Array.from({ length: n }, (_, i) => i).some(i => !same(a(i), b(i)));
      const edges = {
        left: differs(
          box.height,
          i => at(box.x, box.y + i),
          i => at(box.x + IN, box.y + i),
        ),
        right: differs(
          box.height,
          i => at(right, box.y + i),
          i => at(right - IN, box.y + i),
        ),
        top: differs(
          box.width,
          i => at(box.x + i, box.y),
          i => at(box.x + i, box.y + IN),
        ),
        bottom: differs(
          box.width,
          i => at(box.x + i, bottom),
          i => at(box.x + i, bottom - IN),
        ),
      };
      for (const [edge, ok] of Object.entries(edges))
        assert.ok(
          ok,
          `the ${edge} edge is padding: the room is smaller than rooms.json says`,
        );
    });

    it(`gives the ${scene} room hard edges`, async () => {
      const box = roomBox(scene);
      const { at } = await frame(scene);
      const between = (a: number[], m: number[], b: number[]) => {
        let clearly = false;
        for (let c = 0; c < 3; c++) {
          const lo = Math.min(a[c]!, b[c]!);
          const hi = Math.max(a[c]!, b[c]!);
          if (m[c]! < lo || m[c]! > hi) return false;
          if (hi - lo > 24 && m[c]! > lo + 4 && m[c]! < hi - 4) clearly = true;
        }
        return clearly;
      };
      let meetings = 0;
      let soft = 0;
      for (const dx of [1, 0] as const) {
        const outer = dx ? box.height : box.width;
        const inner = dx ? box.width : box.height;
        for (let o = 0; o < outer; o++) {
          let run = 1;
          for (let i = 1; i < inner; i++) {
            const p = (k: number) =>
              dx ? at(box.x + k, box.y + o) : at(box.x + o, box.y + k);
            if (p(i).join() === p(i - 1).join()) {
              run++;
              continue;
            }
            meetings++;
            if (run === 1 && i >= 2 && between(p(i - 2), p(i - 1), p(i)))
              soft++;
            run = 1;
          }
        }
      }
      const share = (100 * soft) / meetings;
      assert.ok(share <= 4, `${share.toFixed(1)} % of the edges are soft`);
    });
  }
});

describe('a room’s light', () => {
  it('washes the duellists only in the night office, and only a little', () => {
    assert.deepEqual(Object.keys(AMBIENT), ['office']);
    for (const { colour, amount } of Object.values(AMBIENT)) {
      assert.match(colour, /^#[0-9a-f]{6}$/);
      assert.ok(amount > 0 && amount <= 0.3, `${amount}`);
    }
  });
});
