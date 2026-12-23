import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type Incident, parseIncident } from './incident';
import { validate } from './validate';

type File = typeof inc000;

const incident = (change: (file: File) => void = () => {}): Incident => {
  const file = structuredClone(inc000);
  change(file);
  const result = parseIncident(file);
  assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
  return result.incident;
};

const faults = (change: (file: File) => void) =>
  validate(incident(change)).join('\n');

const addClue = (clue: object) => (file: File) => {
  file.clues.push({ text: '.', ...clue } as File['clues'][number]);
};

describe('validate', () => {
  it('refuses a stored solution that breaks a rule', () => {
    assert.match(
      faults(file => {
        file.solution.jo = [4, 2];
      }),
      /solution: jo at \[4, 2\] is on a plant/,
    );
    assert.match(
      faults(file => {
        file.solution.jo = [4, 3];
        file.solution.intern = [3, 3];
      }),
      /solution: column 3 holds more than one/,
    );
    assert.match(
      faults(file => {
        file.solution.laptop = [2, 3];
        file.solution.it = [1, 4];
      }),
      /solution: laptop at \[2, 3\] is on a chair/,
    );
    assert.match(
      faults(file => {
        (file.clues[2] as { furniture: string }).furniture = 'chair';
      }),
      /solution: breaks clues\[2\] "Jo was sitting on the sofa\."/,
    );
  });

  it('refuses a puzzle with more than one solution', () => {
    assert.match(
      faults(file => {
        file.clues = [file.clues[0]!];
      }),
      /more than one solution/,
    );
  });

  it('refuses a stored culprit who is not alone with the target', () => {
    assert.match(
      faults(file => {
        file.culprit = 'intern';
      }),
      /culprit: it is alone with the target, not intern/,
    );
  });

  it('gives everyone one or two statements', () => {
    assert.match(
      faults(file => {
        file.clues = file.clues.filter(clue => clue.subject !== 'jo');
      }),
      /jo has no statement/,
    );
    assert.match(
      faults(file => {
        addClue({ subject: 'jo', type: 'rowOrColumn', axis: 'row', index: 4 })(
          file,
        );
        addClue({ subject: 'jo', type: 'notInRoom', room: 'K' })(file);
      }),
      /jo has 3 statements, at most 2/,
    );
    assert.equal(
      faults(file => {
        file.clues.push({
          subject: 'intern',
          type: 'notInRoom',
          room: 'K',
          text: 'Finn was not in the kitchen.',
        } as File['clues'][number]);
      }),
      '',
    );
  });

  it('never leaves a room count as someone’s only statement', () => {
    const roomCount = {
      subject: 'jo',
      type: 'roomCount',
      room: 'K',
      count: 0,
      text: 'Nobody was in the kitchen.',
    } as File['clues'][number];
    assert.match(
      faults(file => {
        file.clues = [
          ...file.clues.filter(clue => clue.subject !== 'jo'),
          roomCount,
        ];
      }),
      /jo's only statement is a room count, which does not name them/,
    );
    assert.doesNotMatch(
      faults(file => {
        file.clues.push(roomCount);
      }),
      /only statement/,
    );
  });

  it('refuses a cast in an order of its own', () => {
    const [first, second, ...rest] = inc000.cast;
    const orders = [[second!, first!, ...rest], inc000.cast.toReversed()];
    assert.doesNotMatch(
      faults(() => {}),
      /cast:/,
    );
    for (const cast of orders)
      assert.match(
        faults(file => {
          file.cast = cast;
        }),
        /cast: is not in the order of the roster, the target last/,
      );
  });

  it('refuses clues that give the culprit rule away', () => {
    const giveaways = [
      { subject: 'jo', type: 'sameRoomAs', other: 'laptop' },
      { subject: 'jo', type: 'besidePerson', other: 'laptop' },
      { subject: 'jo', type: 'aloneWith', other: 'laptop' },
      { subject: 'jo', type: 'roomCount', room: 'I', count: 2 },
      { subject: 'it', type: 'alone', room: 'I' },
    ];
    for (const clue of giveaways)
      assert.match(
        faults(addClue(clue)),
        /gives the culprit rule away/,
        JSON.stringify(clue),
      );
    for (const fair of [
      { subject: 'jo', type: 'differentRoomFrom', other: 'laptop' },
      { subject: 'jo', type: 'alone', room: null },
      { subject: 'jo', type: 'sameRoomAs', other: 'intern' },
    ])
      assert.doesNotMatch(
        faults(addClue(fair)),
        /gives the culprit rule away/,
        JSON.stringify(fair),
      );
    assert.match(
      faults(addClue({ subject: 'it', type: 'alone', room: null })),
      /gives the culprit rule away/,
    );
    assert.doesNotMatch(
      faults(
        addClue({ subject: 'intern', type: 'roomCount', room: 'R', count: 2 }),
      ),
      /gives the culprit rule away/,
    );
  });

  it('needs a solve without guessing at the stated severity', () => {
    assert.match(
      faults(file => {
        file.severity = 'SEV-2';
      }),
      /severity: rates onboarding, the file says SEV-2/,
    );
    assert.match(
      faults(file => {
        file.clues = [file.clues[0]!];
      }),
      /the step solver gets stuck/,
    );
  });

  it('holds every statement to its type’s fixed phrases', () => {
    assert.match(
      faults(file => {
        file.clues[0]!.text = 'Uwe was near the IT corner.';
      }),
      /clues\[0\]: "Uwe was near the IT corner\." needs one of "was in the IT corner"/,
    );
  });
});
