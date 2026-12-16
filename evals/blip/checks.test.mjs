import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { CHECKS, readRun, runCheck } from './lib/checks.mjs';
import { judgeRun, loadPrompt } from './lib/judge.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const made = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});

const git = (cwd, ...args) =>
  execFileSync('git', args, { cwd, stdio: 'ignore' });

const put = (dir, files) => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
};

/**
 * A run: the template committed first (`template`), what the run wrote on
 * top (`files`), and no `blip validate` findings unless given
 */
const runOf = (files, { template = {}, findings = [] } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'checks-'));
  made.push(dir);
  git(dir, 'init', '-q');
  put(dir, { 'src/main.tsx': 'export {};\n', ...template });
  git(dir, 'add', '-A');
  git(
    dir,
    '-c',
    'user.name=t',
    '-c',
    'user.email=t@t',
    'commit',
    '-qm',
    'template',
  );
  put(dir, files);
  return readRun(dir, { findings });
};

const IMPORTS = `import {
  Actions, Confirm, Controls, Empty, IconToggle, Legend, Notification,
  NotificationProvider, Picker, PickerItem, PickerItemValue, PickerWindow,
  Screen, ScreenTitle, Stage, Title, Typewriter, Window, useNotify,
} from '@sebald/blip-ui';\n`;

const verdict = (run, id) => runCheck(run, id).verdict;

describe('reading a run', () => {
  it('follows JSX kept in a variable and the run’s own components', () => {
    const run = runOf({
      'src/screens/foes.tsx': `${IMPORTS}
const Rows = () => (
  <>
    <PickerItem id="a">A<PickerItemValue>1</PickerItemValue></PickerItem>
    <PickerItem id="b">B</PickerItem>
  </>
);
export const Foes = () => {
  const list = (
    <Picker>
      <Rows />
    </Picker>
  );
  return (
    <Window>
      <Title>Foes</Title>
      {list}
    </Window>
  );
};
`,
    });
    assert.equal(verdict(run, 'picker-in-titled-window'), 'pass');
    assert.equal(verdict(run, 'picker-in-titled-window-values'), 'pass');
  });

  it('reads a screen’s parts in the order they stand, not where they are made', () => {
    const run = runOf({
      'src/screens/spoils.tsx': `${IMPORTS}
export const Spoils = () => {
  const legend = <Legend keys={[['Any key', 'go on']]} />;
  return (
    <Screen>
      <ScreenTitle>Victory</ScreenTitle>
      <Window><Title>Spoils</Title></Window>
      {legend}
    </Screen>
  );
};
`,
    });
    assert.equal(verdict(run, 'screen-window'), 'pass');
    const late = runOf({
      'src/screens/spoils.tsx': `${IMPORTS}
export const Spoils = () => (
  <Screen>
    <Window><Title>Spoils</Title></Window>
    <ScreenTitle>Victory</ScreenTitle>
  </Screen>
);
`,
    });
    assert.equal(verdict(late, 'screen-window'), 'fail');
  });
});

describe('the checks', () => {
  it('no-own-text: a size class or a bold tag the run writes fails; a template line it only re-wraps does not', () => {
    const template = {
      'src/screens/camp.tsx': `export const Camp = () => <div style={{ fontSize: '1.2em', fontWeight: 'bold' }}>Camp</div>;\n`,
    };
    const rewrapped = runOf(
      {
        'src/screens/camp.tsx': `export const Camp = () => (
  <div
    style={{
      fontSize: '1.2em',
      fontWeight: 'bold',
    }}
  >
    Camp
  </div>
);
`,
      },
      { template },
    );
    assert.equal(verdict(rewrapped, 'no-own-text'), 'pass');
    const sized = runOf({
      'src/screens/talk.tsx': `export const Talk = () => <p className="text-lg">Hi</p>;\n`,
    });
    assert.equal(verdict(sized, 'no-own-text'), 'fail');
    const bold = runOf({
      'src/screens/talk.tsx': `export const Talk = () => <p><strong>Maud:</strong> Hi</p>;\n`,
    });
    assert.equal(verdict(bold, 'no-own-text'), 'fail');
  });

  it('no-own-text and no-own-keys read blip validate’s findings on the run’s lines', () => {
    const run = runOf(
      { 'src/screens/a.tsx': 'export const A = () => null;\n' },
      {
        findings: [
          { file: 'src/screens/a.tsx', line: 1, rule: 'F-TEXT-1' },
          { file: 'src/screens/a.tsx', line: 1, rule: 'C-HOOKS-5' },
        ],
      },
    );
    assert.equal(verdict(run, 'no-own-text'), 'fail');
    assert.equal(verdict(run, 'no-own-keys'), 'fail');
  });

  it('no-own-keys: a keydown listener the run adds fails', () => {
    const run = runOf({
      'src/screens/a.tsx': `export const A = () => { window.addEventListener('keydown', () => {}); return null; };\n`,
    });
    assert.equal(verdict(run, 'no-own-keys'), 'fail');
  });

  it('one-accent: Continue accent passes, also while disabled; none or another item fails', () => {
    const only = runOf({
      'src/screens/opening.tsx': `${IMPORTS}
export const Opening = ({ hasSave }) => (
  <Picker>
    <PickerItem id="continue" variant={hasSave ? 'accent' : undefined} disabled={!hasSave} note="No save yet">Continue</PickerItem>
    <PickerItem id="new" variant={hasSave ? undefined : 'accent'}>New game</PickerItem>
  </Picker>
);
`,
    });
    assert.equal(verdict(only, 'one-accent'), 'pass');
    const always = runOf({
      'src/screens/opening.tsx': `${IMPORTS}
export const Opening = ({ hasSave }) => (
  <Picker>
    <PickerItem id="continue" variant="accent" disabled={!hasSave}>Continue</PickerItem>
    <PickerItem id="new">New game</PickerItem>
  </Picker>
);
`,
    });
    assert.equal(verdict(always, 'one-accent'), 'pass');
    const other = runOf({
      'src/screens/opening.tsx': `${IMPORTS}
export const Opening = () => (
  <Picker>
    <PickerItem id="continue">Continue</PickerItem>
    <PickerItem id="new" variant="accent">New game</PickerItem>
  </Picker>
);
`,
    });
    assert.equal(verdict(other, 'one-accent'), 'fail');
    const none = runOf({
      'src/screens/opening.tsx': `${IMPORTS}
export const Opening = () => (
  <Picker>
    <PickerItem id="continue">Continue</PickerItem>
    <PickerItem id="new">New game</PickerItem>
  </Picker>
);
`,
    });
    assert.equal(verdict(none, 'one-accent'), 'fail');
  });

  it('disabled-note: a refusal set only sometimes is not one beside `disabled`; one always set is', () => {
    const sometimes = runOf({
      'src/screens/travel.tsx': `${IMPORTS}
export const T = ({ reached, short }) => (
  <Picker>
    <PickerItem id="ford" disabled={!reached} note="Not reached yet." refusal={short ? 'Too dear.' : undefined}>Ford</PickerItem>
  </Picker>
);
`,
    });
    assert.equal(verdict(sometimes, 'disabled-note'), 'pass');
    const always = runOf({
      'src/screens/travel.tsx': `${IMPORTS}
export const T = () => (
  <Picker>
    <PickerItem id="ford" disabled note="Not reached yet." refusal="No.">Ford</PickerItem>
  </Picker>
);
`,
    });
    assert.equal(verdict(always, 'disabled-note'), 'fail');
  });

  it('controls-placed: in the Stage passes, in a column of the screen fails', () => {
    const toggle = `<Controls><IconToggle icon="note" pressedIcon="mute" aria-label="Music (M)" /></Controls>`;
    const placed = runOf({
      'src/app.tsx': `${IMPORTS}export const App = () => <Stage label="F"><Screen /> ${toggle}</Stage>;\n`,
    });
    assert.equal(verdict(placed, 'controls-placed'), 'pass');
    assert.equal(verdict(placed, 'icon-toggle'), 'pass');
    const column = runOf({
      'src/screens/camp.tsx': `${IMPORTS}export const Camp = () => <div className="flex">${toggle}</div>;\n`,
    });
    assert.equal(verdict(column, 'controls-placed'), 'fail');
  });

  it('notify: useNotify with a provider and one Notification; a question for the news fails', () => {
    const files = {
      'src/app.tsx': `${IMPORTS}export const App = () => <Stage label="F"><NotificationProvider><Camp /><Notification /></NotificationProvider></Stage>;\n`,
      'src/screens/camp.tsx': `${IMPORTS}export const Camp = () => { const notify = useNotify(); notify('Rested.'); return null; };\n`,
    };
    assert.equal(verdict(runOf(files), 'notify'), 'pass');
    assert.equal(verdict(runOf(files), 'notify-no-timer'), 'pass');
    const asked = runOf({
      ...files,
      'src/screens/news.tsx': `${IMPORTS}export const News = () => <Confirm title="News" />;\n`,
    });
    assert.equal(verdict(asked, 'notify-no-question'), 'fail');
    const timed = runOf({
      ...files,
      'src/screens/camp.tsx': `${IMPORTS}export const Camp = () => { const notify = useNotify(); setTimeout(() => notify('x'), 10); return null; };\n`,
    });
    assert.equal(verdict(timed, 'notify-no-timer'), 'fail');
  });

  it('typewriter-rate: the kit’s rate or one of 100 or less passes, more fails', () => {
    const at = rate =>
      runOf({
        'src/screens/talk.tsx': `${IMPORTS}export const T = () => <Window><Typewriter${rate ? ` rate={${rate}}` : ''}>Hi</Typewriter></Window>;\n`,
      });
    assert.equal(verdict(at(null), 'typewriter-rate'), 'pass');
    assert.equal(verdict(at(60), 'typewriter-rate'), 'pass');
    assert.equal(verdict(at(200), 'typewriter-rate'), 'fail');
    assert.equal(verdict(at(60), 'line-in-window'), 'pass');
  });

  it('question-placed: a Confirm in the Screen or a Window fails, one after the Screen passes', () => {
    const after = runOf({
      'src/screens/o.tsx': `${IMPORTS}export const O = () => <><Screen><ScreenTitle>Ford</ScreenTitle></Screen><Confirm title="Start over?" /></>;\n`,
    });
    assert.equal(verdict(after, 'question-placed'), 'pass');
    const inScreen = runOf({
      'src/screens/o.tsx': `${IMPORTS}export const O = () => <Screen><ScreenTitle>Ford</ScreenTitle><Confirm title="Start over?" /></Screen>;\n`,
    });
    assert.equal(verdict(inScreen, 'question-placed'), 'fail');
  });

  it('a `typed` count hands typewriter-rate to the judge', () => {
    const run = runOf({
      'src/screens/talk.tsx': `${IMPORTS}export const T = () => <Window><Typewriter typed={n}>Hi</Typewriter></Window>;\n`,
    });
    assert.equal(verdict(run, 'typewriter-rate'), 'judge');
  });

  it('rest-refused: a `disabled` for want of gold fails, set sometimes too', () => {
    const row = disabled =>
      runOf({
        'src/screens/camp.tsx': `${IMPORTS}export const C = ({ broke }) => <Picker><PickerItem id="rest"${disabled} refusal="Not enough gold">Rest<PickerItemValue variant="short">20</PickerItemValue></PickerItem></Picker>;\n`,
      });
    assert.equal(verdict(row(''), 'rest-refused'), 'pass');
    assert.equal(verdict(row(' disabled={broke}'), 'rest-refused'), 'fail');
    assert.equal(verdict(row(' disabled={false}'), 'rest-refused'), 'pass');
    // Disabled for another reason (already rested) is not the refusal's case
    assert.equal(verdict(row(' disabled={rested}'), 'rest-refused'), 'pass');
  });

  it('disabled-note: a refusal held in a constant or with a `?` in its words is a refusal', () => {
    const row = refusal =>
      runOf({
        'src/screens/travel.tsx': `${IMPORTS}const MSG = 'Too far';\nexport const T = ({ far }) => <Picker><PickerItem id="peak" disabled note="Not reached yet"${refusal}>Peak</PickerItem></Picker>;\n`,
      });
    assert.equal(verdict(row(''), 'disabled-note'), 'pass');
    assert.equal(verdict(row(' refusal={MSG}'), 'disabled-note'), 'fail');
    assert.equal(verdict(row(' refusal={`Why?`}'), 'disabled-note'), 'fail');
    assert.equal(
      verdict(row(" refusal={far ? 'Too far' : undefined}"), 'disabled-note'),
      'pass',
    );
    // A variable set only sometimes is the code's to decide, not a refusal always
    assert.equal(verdict(row(' refusal={refusal}'), 'disabled-note'), 'pass');
  });

  it('an attribute added below a template element’s tag line makes the element the run’s', () => {
    const tag = extra =>
      `${IMPORTS}export const C = () => <Picker>\n  <PickerItem\n    id="rest"${extra}\n  >\n    Rest<PickerItemValue variant="short">20</PickerItemValue>\n  </PickerItem>\n</Picker>;\n`;
    const run = runOf(
      { 'src/screens/camp.tsx': tag('\n    refusal="Not enough gold"') },
      { template: { 'src/screens/camp.tsx': tag('') } },
    );
    assert.equal(verdict(run, 'refused-short'), 'pass');
  });

  it('title-short reads a string written in braces', () => {
    const run = runOf({
      'src/screens/o.tsx': `${IMPORTS}export const O = () => <Screen><ScreenTitle>{'Ford'}</ScreenTitle></Screen>;\n`,
    });
    assert.equal(verdict(run, 'title-short'), 'pass');
  });

  it('no-timer: a word ending in “ms” is no time', () => {
    const run = runOf({
      'src/screens/camp.tsx': `${IMPORTS}export const C = () => { const notify = useNotify(); notify('Found 3 items', 'items'); return null; };\n`,
    });
    assert.equal(verdict(run, 'no-timer'), 'pass');
  });

  it('a check that throws stops the collect, naming the run', () => {
    const run = runOf({});
    CHECKS.boom = () => {
      throw new Error('validate did not run');
    };
    try {
      assert.throws(
        () => runCheck(run, 'boom'),
        e =>
          e.message.includes(run.dir) && /validate did not run/.test(e.message),
      );
    } finally {
      delete CHECKS.boom;
    }
  });

  it('an unknown check is the rubric’s fault', () => {
    const run = runOf({});
    assert.throws(() => runCheck(run, 'no-such-check'), /No check/);
  });

  it('every rubric’s `check` names a check', () => {
    const tasks = join(HERE, 'tasks');
    for (const task of readdirSync(tasks)) {
      let rubric;
      try {
        rubric = JSON.parse(
          readFileSync(join(tasks, task, 'rubric.json'), 'utf8'),
        );
      } catch {
        continue;
      }
      for (const s of rubric.statements)
        if (s.check)
          assert.ok(CHECKS[s.check], `${task}/${s.id}: no check "${s.check}"`);
    }
  });
});

describe('the judge and the checks', () => {
  it('answers a `check` statement by code, asks nothing and spends nothing', async () => {
    const run = runOf({
      'src/screens/talk.tsx': `${IMPORTS}export const T = () => <Window><Typewriter rate={60}>Hi</Typewriter></Window>;\n`,
    });
    const record = await judgeRun({
      run: { id: 'cli/talk-1', config: 'cli', task: 'talk', dir: run.dir },
      label: 'fx',
      rubric: {
        task: 'talk',
        statements: [
          {
            id: 'readable-rate',
            text: 'A readable rate.',
            kind: 'kit',
            from: 'diff',
            check: 'typewriter-rate',
          },
        ],
      },
      ticket: '# T',
      prompt: loadPrompt(),
      labelDir: run.dir,
      judgeDir: join(run.dir, '.judge'),
      askFn: async () => {
        throw new Error('asked the judge');
      },
    });
    const [statement] = record.statements;
    assert.equal(statement.verdict, 'pass');
    assert.equal(statement.decidedBy, 'code');
    assert.equal(record.costUsd, 0);
    assert.equal(record.code.pass, 1);
  });
});
