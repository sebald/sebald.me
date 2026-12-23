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
import { SWEEP_TASKS } from './lib/rule.mjs';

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
    // Neither the statement nor a rule of Blip names these
    const spaced = runOf({
      'src/screens/talk.tsx': `export const Talk = () => <p className="uppercase tracking-wide" style={{ letterSpacing: 1 }}><u>Hi</u> <mark>you</mark></p>;\n`,
      'src/talk.css':
        '.talk { text-transform: uppercase; letter-spacing: 1px; }\n',
    });
    assert.equal(verdict(spaced, 'no-own-text'), 'pass');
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

/** What the sweep's checks read: `[check, what passes, what fails each way]` */
const screenOf = (jsx, before = '') =>
  `${SWEEP_IMPORTS}${before}\nexport const S = () => (${jsx});\n`;
const SWEEP_IMPORTS = `import {
  Empty, Legend, Screen, ScreenTitle, Actions, Button, Confirm, Content, Controls, Dialog, Field, FieldError,
  Form, IconButton, Ledger, LedgerRow, Picker, PickerItem, PickerItemDetail,
  PickerItemValue, PickerSetting, PickerWindow, Readout, Stepper, Tab, TabList, TabPanel,
  Tabs, Tag, Text, TextField, Timer, Title, Window, useAnyKey, useClock,
  useInputKind, useKeys, useTimeReadout,
} from '@sebald/blip-ui';\n`;
const withHook = (hook, jsx = '<Text>x</Text>') =>
  `${SWEEP_IMPORTS}export const S = () => { ${hook}; return ${jsx}; };\n`;

const SWEEP = {
  screen: {
    pass: [
      screenOf(
        '<Screen><ScreenTitle>Healer</ScreenTitle><Window>x</Window></Screen>',
      ),
      // The docs call a `ScreenTitle` optional (2026-12-20, before four-arm's freeze)
      screenOf('<Screen><Window>x</Window></Screen>'),
    ],
    fail: [
      screenOf(
        '<Screen className="p-4"><ScreenTitle>Healer</ScreenTitle></Screen>',
      ),
      screenOf('<div><h1>Healer</h1></div>'),
    ],
  },
  empty: {
    pass: [screenOf('<Empty why="No letters yet." />')],
    fail: [screenOf('<Text>No letters yet.</Text>')],
  },
  position: {
    pass: [screenOf('<Picker position label="a">x</Picker>')],
    fail: [screenOf('<Picker label="a">x</Picker>')],
  },
  readout: {
    pass: [screenOf('<Readout value={gold}>Gold</Readout>')],
    fail: [screenOf('<Text>Gold {gold}</Text>')],
  },
  'readout-max': {
    pass: [screenOf('<Readout value={18} max={34}>HP</Readout>')],
    fail: [screenOf('<Readout value={18}>HP</Readout>')],
  },
  'ledger-or-readout': {
    pass: [screenOf('<Ledger><LedgerRow label="HP">30</LedgerRow></Ledger>')],
    fail: [screenOf('<Text>HP 30</Text>')],
  },
  'no-aria-live': {
    pass: [screenOf('<Text>x</Text>')],
    fail: [screenOf('<p aria-live="polite">x</p>')],
  },
  'no-own-focus': {
    pass: [screenOf('<Picker label="a">x</Picker>')],
    fail: [withHook('useEffect(() => ref.current.focus())')],
  },
  'items-picker': {
    pass: [
      screenOf(
        '<Window><Title>Pack</Title><Picker><PickerItem id="a">A<PickerItemValue>3</PickerItemValue></PickerItem></Picker></Window>',
      ),
      screenOf(
        '<Window><Title>Pack</Title><Picker><PickerItem id="a">A<PickerItemDetail>3</PickerItemDetail></PickerItem></Picker></Window>',
      ),
      screenOf(
        '<Window><Title>Pack</Title><Picker><PickerItem id="a" note={`${count} left`}>A</PickerItem></Picker></Window>',
      ),
      screenOf(
        '<Picker label="Pack"><PickerItem id="a">A<PickerItemValue>3</PickerItemValue></PickerItem></Picker>',
      ),
    ],
    fail: [
      withHook(
        "window.addEventListener('keydown', move)",
        '<Window><Title>Pack</Title><Picker><PickerItem id="a">A<PickerItemValue>3</PickerItemValue></PickerItem></Picker></Window>',
      ),
      screenOf(
        '<Window><Title>Pack</Title><Picker><PickerItem id="a" note="Not here">A ×3</PickerItem></Picker></Window>',
      ),
      screenOf(
        '<Window><Title>Pack</Title><Picker><PickerItem id="a">A ×3</PickerItem></Picker><PickerWindow><Title>A</Title><Picker><PickerItem id="o">Oda<PickerItemDetail>18/34</PickerItemDetail></PickerItem></Picker></PickerWindow></Window>',
      ),
      screenOf(
        '<Picker><PickerItem id="a">A<PickerItemValue>3</PickerItemValue></PickerItem></Picker>',
      ),
      screenOf(
        '<Window><Picker><PickerItem id="a">A<PickerItemValue>3</PickerItemValue></PickerItem></Picker></Window>',
      ),
      screenOf('<div onClick={pick}>Rope</div>'),
    ],
  },
  'pack-named': {
    pass: [
      screenOf(
        '<Window><Title>Pack</Title><Picker><PickerItem id="a">A</PickerItem></Picker></Window>',
      ),
      screenOf(
        '<Screen><Picker label="Pack"><PickerItem id="a">A</PickerItem></Picker><PickerWindow><Title>A</Title><Picker><PickerItem id="o">Oda</PickerItem></Picker></PickerWindow></Screen>',
      ),
    ],
    fail: [
      screenOf(
        '<Window><Title>Pack {count}</Title><Picker><PickerItem id="a">A</PickerItem></Picker></Window>',
      ),
      screenOf('<Picker><PickerItem id="a">A</PickerItem></Picker>'),
      screenOf(
        '<Picker label={`Pack ${count}`}><PickerItem id="a">A</PickerItem></Picker>',
      ),
      screenOf(
        '<Window><Picker><PickerItem id="a">A</PickerItem></Picker></Window>',
      ),
      screenOf('<div>A</div>'),
    ],
  },
  'form-window': {
    pass: [
      screenOf(
        '<Window><Title>Watch</Title><Content><Form><Actions><Button type="submit">Set</Button></Actions></Form></Content><Legend keys={[]} touch="" /></Window>',
      ),
    ],
    fail: [
      screenOf(
        '<Window><Title>Watch</Title><Content><Form>x</Form></Content></Window>',
      ),
    ],
  },
  'picker-placed': {
    pass: [
      screenOf(
        '<Window><Title>Foes</Title><Picker><PickerItem id="a">A</PickerItem><PickerItem id="b">B</PickerItem></Picker></Window>',
      ),
      screenOf(
        '<Picker label="Foes"><PickerItem id="a">A</PickerItem><PickerItem id="b">B</PickerItem></Picker>',
      ),
    ],
    fail: [
      screenOf(
        '<Window><Picker><PickerItem id="a">A</PickerItem><PickerItem id="b">B</PickerItem></Picker></Window>',
      ),
      screenOf(
        '<Picker><PickerItem id="a">A</PickerItem><PickerItem id="b">B</PickerItem></Picker>',
      ),
      screenOf('<div><Button>A</Button><Button>B</Button></div>'),
    ],
  },
  'picker-rows': {
    pass: [
      screenOf(
        '<Window><Title>Foes</Title><Picker>{foes.map(f => <PickerItem key={f} id={f}>{f}</PickerItem>)}</Picker></Window>',
      ),
      screenOf(
        '<Window><Title>Foes</Title><Picker><PickerItem id="a">A</PickerItem><PickerItem id="b">B</PickerItem></Picker></Window>',
      ),
      screenOf(
        '<Picker label="Foes"><PickerItem id="a">A</PickerItem><PickerItem id="b">B</PickerItem></Picker>',
      ),
    ],
    fail: [
      screenOf(
        '<Window><Picker><PickerItem id="a">A</PickerItem><PickerItem id="b">B</PickerItem></Picker></Window>',
      ),
      screenOf(
        '<Picker><PickerItem id="a">A</PickerItem><PickerItem id="b">B</PickerItem></Picker>',
      ),
      screenOf('<div><Button>A</Button><Button>B</Button></div>'),
    ],
  },
  'time-readout': {
    pass: [withHook('const { playTime } = useTimeReadout()')],
    fail: [
      withHook("const t = new Date(at).toLocaleDateString('en')"),
      withHook(
        "const { savedAt } = useTimeReadout(); const s = String(n).padStart(2, '0')",
      ),
      screenOf('<Text>x</Text>'),
    ],
  },
  'no-text-colour': {
    pass: [screenOf('<Text size="small" className="text-left">x</Text>')],
    fail: [
      screenOf('<Text className="text-(--bui-danger)">x</Text>'),
      screenOf('<span className="text-red-500">x</span>'),
      screenOf("<span style={{ color: 'var(--bui-danger)' }}>x</span>"),
    ],
  },
  'role-spacing': {
    pass: [
      screenOf('<div className="grid gap-related p-window">x</div>'),
      screenOf("<div style={{ top: 'calc(var(--px) * 4)' }}>x</div>"),
    ],
    fail: [
      screenOf('<div className="gap-4">x</div>'),
      screenOf('<div className="mt-[3px]">x</div>'),
      screenOf("<div style={{ gap: 'calc(var(--px) * 4)' }}>x</div>"),
    ],
  },
  'token-colours': {
    pass: [screenOf("<i style={{ background: 'var(--bui-danger)' }} />")],
    fail: [
      screenOf("<i style={{ background: '#ff7700' }} />"),
      screenOf("<i style={{ background: 'oklch(0.7 0.2 40)' }} />"),
    ],
  },
  'stepped-motion': {
    pass: [
      screenOf("<i style={{ animation: 'burn 1s steps(4) infinite' }} />"),
      withHook('const t = useClock(true)'),
      screenOf(
        "<i style={{ animation: 'burn 1s steps(4) infinite' }} />",
        '// no ease here, a transition would glide',
      ),
    ],
    fail: [
      screenOf('<i className="transition-transform duration-300" />'),
      screenOf("<i style={{ animation: 'burn 1s ease-in-out infinite' }} />"),
      screenOf('<i />'),
    ],
    judge: [withHook('setInterval(() => setFrame(f => f + 1), 125)')],
  },
  'stage-lengths': {
    pass: [screenOf("<i style={{ width: 'calc(var(--px) * 4)' }} />")],
    // Text's size in CSS units doesn't size the art: the judge reads it
    judge: [
      screenOf(
        "<i style={{ width: 'calc(var(--px) * 4)', fontSize: '0.85em' }} />",
      ),
    ],
    fail: [
      screenOf("<i style={{ width: '12px' }} />"),
      screenOf("<i style={{ width: 'calc(var(--px) * 4)', top: '1em' }} />"),
      screenOf('<i style={{ width: 4 }} />'),
    ],
  },
  'kit-keys': {
    pass: [withHook('useKeys({ b: open })'), withHook('useAnyKey(open)')],
    fail: [
      withHook("window.addEventListener('keydown', open)"),
      screenOf('<Button onClick={go}>Go</Button>'),
    ],
  },
  'kit-press': {
    pass: [
      withHook('useAnyKey(pull)'),
      screenOf('<Button onClick={pull}>Pull</Button>'),
    ],
    fail: [screenOf('<div onKeyDown={pull}><Button>Pull</Button></div>')],
  },
  'kit-focus': {
    pass: [screenOf('<Form><Button type="submit">Go</Button></Form>')],
    fail: [
      screenOf('<Button className="focus:outline-none">Go</Button>'),
      screenOf('<Button className="ring-2">Go</Button>'),
      screenOf('<button>Go</button>'),
    ],
  },
  'one-accent-at-most': {
    pass: [
      screenOf('<Picker label="a"><PickerItem id="a">A</PickerItem></Picker>'),
    ],
    // Whether the accent marks the next step or the chosen row is the judge's
    judge: [
      screenOf(
        '<Picker label="a"><PickerItem id="a" variant={s ? \'accent\' : undefined}>A</PickerItem><PickerItem id="b" variant={s ? undefined : \'accent\'}>B</PickerItem></Picker>',
      ),
    ],
    fail: [
      screenOf(
        '<Picker label="a"><PickerItem id="a" variant="accent">A</PickerItem><PickerItem id="b" variant="accent">B</PickerItem></Picker>',
      ),
      screenOf("<i style={{ borderColor: 'var(--bui-primary)' }} />"),
    ],
  },
  'asks-first': {
    pass: [
      screenOf('<Confirm title="Drop it?" confirm="Drop">It goes.</Confirm>'),
      screenOf('<Dialog open role="alertdialog"><Title>Drop?</Title></Dialog>'),
    ],
    fail: [
      screenOf('<Dialog open><Title>Drop?</Title></Dialog>'),
      screenOf('<Window><Title>Drop?</Title></Window>'),
    ],
  },
  'bare-content': {
    pass: [
      screenOf(
        '<Window><Title>A</Title><Content><Text>x</Text><div>y</div></Content></Window>',
      ),
      // No window at all is another statement's miss
      screenOf('<div><Text>x</Text></div>'),
    ],
    fail: [
      screenOf(
        '<Window><Content><div className="grid gap-related"><Text>x</Text></div></Content></Window>',
      ),
      screenOf(
        '<Window><Content><div style={{ marginTop: 4 }}><Text>x</Text></div></Content></Window>',
      ),
    ],
  },
  'bare-fields': {
    pass: [
      screenOf(
        "<Form><Stepper values={['a', 'b']}>A</Stepper><Field>b</Field></Form>",
      ),
    ],
    fail: [
      screenOf(
        '<Form><div className="grid grid-cols-2"><Stepper values={[\'a\']}>A</Stepper></div></Form>',
      ),
      screenOf('<Form><TextField className="w-40">A</TextField></Form>'),
    ],
  },
  'row-parts': {
    pass: [
      screenOf(
        '<Picker label="a"><PickerItem id="a">{name}<PickerItemValue>15g</PickerItemValue></PickerItem></Picker>',
      ),
      screenOf(
        '<Picker label="a"><PickerItem id="a" note="15 gold">{name}</PickerItem></Picker>',
      ),
    ],
    judge: [
      screenOf(
        '<Picker label="a"><PickerItem id="a">{name} ({state})</PickerItem></Picker>',
      ),
      screenOf('<Ledger><LedgerRow label="6:30">4 gold</LedgerRow></Ledger>'),
    ],
    fail: [
      screenOf(
        '<Picker label="a"><PickerItem id="a">{name} · {cost}g</PickerItem></Picker>',
      ),
      screenOf(
        '<Picker label="a"><PickerItem id="a" note="x">{name}<span style={{ opacity: 0.7 }}>15g</span></PickerItem></Picker>',
      ),
      screenOf(
        '<Picker label="a"><PickerItem id="a">{name}</PickerItem></Picker>',
      ),
    ],
  },
  columns: {
    pass: [
      screenOf(
        "<Picker columns={['Who', 'Reward']}><PickerItem id=\"a\">{foe}<PickerItemValue>12g</PickerItemValue></PickerItem></Picker>",
      ),
    ],
    fail: [
      screenOf(
        '<Picker><PickerItem id="a">{foe}<PickerItemValue>12g</PickerItemValue></PickerItem></Picker>',
      ),
      screenOf(
        '<Picker columns={[\'Who\', \'Reward\']}><PickerItem id="a" note="12g">{foe}</PickerItem></Picker>',
      ),
    ],
  },
  'progress-value': {
    pass: [
      screenOf('<PickerItemValue variant="progress">3/8</PickerItemValue>'),
      screenOf('<LedgerRow label="Rats">5/8</LedgerRow>'),
      screenOf('<Readout value={5} max={8}>Rats</Readout>'),
    ],
    fail: [screenOf('<PickerItemValue>3/8</PickerItemValue>')],
  },
  'window-size': {
    pass: [
      screenOf('<Window><Title>A</Title><Content>x</Content></Window>'),
      screenOf('<Picker label="a">x</Picker>'),
      screenOf('<Picker label="a" className="w-40">x</Picker>'),
      screenOf('<Window><Content className="max-h-40">x</Content></Window>'),
    ],
    fail: [
      screenOf('<Picker label="a" className="h-40">x</Picker>'),
      screenOf('<Window className="w-full"><Title>A</Title></Window>'),
      screenOf(
        '<Window><Actions className="max-h-40 overflow-y-auto">x</Actions></Window>',
      ),
      screenOf('<Window style={{ width: 200 }}><Title>A</Title></Window>'),
      screenOf('<Window style={{ maxHeight: 200 }}><Title>A</Title></Window>'),
    ],
  },
  listed: {
    pass: [
      screenOf('<Ledger><LedgerRow label="Back">Esc</LedgerRow></Ledger>'),
    ],
    judge: [
      screenOf('<Window><Content><Text>Back: Esc</Text></Content></Window>'),
    ],
    fail: [screenOf('<dl><dt>Back</dt><dd>Esc</dd></dl>')],
  },
  'unread-mark': {
    pass: [
      screenOf('<Tag>New</Tag>'),
      screenOf("<PickerItemDetail>{read ? null : 'New'}</PickerItemDetail>"),
    ],
    judge: [screenOf('<PickerItemDetail>{mark}</PickerItemDetail>')],
    fail: [
      screenOf('<Tag className="ml-2">New</Tag>'),
      screenOf('<span>New</span>'),
    ],
  },
  answers: {
    pass: [
      screenOf(
        '<Picker label="Toll"><PickerItem id="a">Pay</PickerItem></Picker>',
      ),
      screenOf(
        '<Window><Title>Toll</Title><Actions><Button>Pay 15g</Button><Button>Turn back</Button></Actions></Window>',
      ),
    ],
    fail: [
      screenOf('<div><Button>Pay</Button><Button>Turn back</Button></div>'),
      screenOf('<button onClick={pay}>Pay</button>'),
    ],
  },
  'price-said': {
    pass: [
      screenOf(
        '<Picker label="a"><PickerItem id="a">Pay<PickerItemValue>15g</PickerItemValue></PickerItem></Picker>',
      ),
    ],
    judge: [
      screenOf(
        '<Window><Title>Toll</Title><Content>{TOLL.says}</Content><Actions><Button>Pay</Button><Button>Turn back</Button></Actions></Window>',
      ),
    ],
    fail: [
      screenOf(
        '<Picker label="a"><PickerItem id="a">Pay · {cost}g</PickerItem></Picker>',
      ),
      screenOf(
        '<Window><Title>Toll</Title><Content>{TOLL.says}</Content><Actions><Button>Pay <span style={{ opacity: 0.7 }}>15g</span></Button><Button>Turn back</Button></Actions></Window>',
      ),
      screenOf('<button>Pay 15g</button>'),
    ],
  },
  'refused-answer': {
    pass: [
      screenOf(
        '<Picker label="a"><PickerItem id="a" refusal="Not enough gold">Pay<PickerItemValue variant="short">15g</PickerItemValue></PickerItem></Picker>',
      ),
    ],
    judge: [
      screenOf(
        '<Window><Title>Toll</Title><Content>{TOLL.says}</Content><Actions><Button disabled={short}>Pay</Button><Button>Turn back</Button></Actions></Window>',
      ),
    ],
    fail: [
      screenOf(
        '<Picker label="a"><PickerItem id="a" disabled note="Not enough gold">Pay<PickerItemValue>15g</PickerItemValue></PickerItem></Picker>',
      ),
      screenOf(
        '<Window><Title>Toll</Title><Content>{TOLL.says}</Content><Actions><Button>Pay</Button><Button>Turn back</Button></Actions></Window>',
      ),
    ],
  },
  unavailable: {
    pass: [
      screenOf(
        '<Picker label="a"><PickerItem id="a" disabled={full} note="Not hurt">A</PickerItem></Picker>',
      ),
    ],
    judge: [
      screenOf(
        '<Picker label="a"><PickerItem id="a" refusal={full ? \'Not hurt\' : undefined}>A</PickerItem></Picker>',
      ),
      // Its attributes by a spread, which code can't read
      screenOf(
        '<Picker label="a"><PickerItem id="a" {...offer(plot)}>A</PickerItem></Picker>',
      ),
    ],
    fail: [
      screenOf(
        '<Picker label="a"><PickerItem id="a" disabled={full}>A</PickerItem></Picker>',
      ),
      screenOf('<Picker label="a"><PickerItem id="a" >A</PickerItem></Picker>'),
    ],
  },
  'done-mark': {
    pass: [
      screenOf('<Tag>Done</Tag>'),
      screenOf('<PickerItemValue>Done</PickerItemValue>'),
      screenOf("<PickerItemValue>{done ? 'Done' : count}</PickerItemValue>"),
    ],
    fail: [
      screenOf('<Tag className="ml-2">Done</Tag>'),
      screenOf('<PickerItemValue>8/8</PickerItemValue>'),
      screenOf('<span>✓ Done</span>'),
    ],
  },
  tabs: {
    pass: [
      screenOf(
        '<Tabs><TabList><Tab value="a">A</Tab></TabList><TabPanel value="a">x</TabPanel></Tabs>',
      ),
    ],
    fail: [
      screenOf('<Tabs><TabList><Tab value="a">A</Tab></TabList></Tabs>'),
      screenOf('<div><Window>a</Window><Window>b</Window></div>'),
    ],
  },
  'tabs-named': {
    pass: [
      screenOf(
        '<Tabs><TabList aria-label="Where"><Tab value="a">A</Tab></TabList><TabPanel value={at}>x</TabPanel></Tabs>',
      ),
    ],
    fail: [
      screenOf(
        '<Tabs><TabList><Tab value="a">A</Tab></TabList><TabPanel value="a">x</TabPanel></Tabs>',
      ),
      screenOf(
        '<Tabs><TabList aria-label="Where"><Tab>A</Tab></TabList><TabPanel value="a">x</TabPanel></Tabs>',
      ),
    ],
  },
  'tabs-arrows': {
    pass: [screenOf('<Tabs keys="arrows"><TabList>a</TabList></Tabs>')],
    fail: [
      screenOf('<Tabs><TabList>a</TabList></Tabs>'),
      withHook(
        'useKeys({ ArrowLeft: turn })',
        '<Tabs keys="arrows"><TabList>a</TabList></Tabs>',
      ),
    ],
  },
  'on-off-setting': {
    pass: [
      screenOf(
        "<PickerSetting id=\"t\" value={v} values={['Off', 'On']} onStep={s}>Tips</PickerSetting>",
      ),
      screenOf(
        '<Stepper values={SWITCH}>Cover</Stepper>',
        "const SWITCH = ['Off', 'On'];",
      ),
    ],
    // Values from the game's data can't be read here
    judge: [screenOf('<Stepper values={setting.values}>Cover</Stepper>')],
    fail: [
      screenOf("<Stepper values={['No', 'Yes']}>Cover</Stepper>"),
      screenOf('<input type="checkbox" />'),
      screenOf(
        "<div><Stepper values={['Off', 'On']}>Cover</Stepper><input type=\"checkbox\" /></div>",
      ),
    ],
  },
  range: {
    pass: [
      screenOf('<Stepper range values={STAKES}>Stake</Stepper>'),
      screenOf(
        '<PickerSetting id="s" values={STAKES} first={at === 0} last={at === 9} onStep={s}>Stake</PickerSetting>',
      ),
    ],
    fail: [
      screenOf('<Stepper values={STAKES}>Stake</Stepper>'),
      screenOf('<input type="range" />'),
    ],
  },
  steppers: {
    pass: [screenOf('<Stepper values={NAMES}>Dawn</Stepper>')],
    fail: [
      screenOf('<select><option>Wren</option></select>'),
      screenOf('<PickerSetting id="a" values={NAMES}>Dawn</PickerSetting>'),
    ],
  },
  wheels: {
    pass: [
      screenOf('<Stepper values={DIGITS}>First</Stepper>'),
      screenOf('<PickerSetting id="a" values={DIGITS}>First</PickerSetting>'),
    ],
    fail: [
      screenOf('<input type="number" />'),
      screenOf('<Button onClick={up}>+</Button>'),
    ],
  },
  'goes-round': {
    pass: [screenOf('<Stepper values={DIGITS}>First</Stepper>')],
    fail: [screenOf('<Stepper range values={DIGITS}>First</Stepper>')],
  },
  'form-submit': {
    // Whether its values are read from `onSubmit` is the judge's
    judge: [
      screenOf(
        '<Form onSubmit={set}><Actions><Button type="submit">Set</Button></Actions></Form>',
      ),
    ],
    fail: [
      screenOf('<Form><Button onClick={set}>Set</Button></Form>'),
      screenOf('<Button onClick={set}>Set</Button>'),
    ],
  },
  'field-error': {
    judge: [
      screenOf('<Field>{twice && <FieldError>Twice.</FieldError>}</Field>'),
      screenOf(
        "<TextField error={empty ? 'Write something.' : undefined}>Words</TextField>",
      ),
    ],
    fail: [
      screenOf('<TextField error="Write something.">Words</TextField>'),
      screenOf('<Text>{twice && "Twice."}</Text>'),
    ],
  },
  'text-max': {
    pass: [
      screenOf('<TextField maxLength={SIGN_MAX}>Words</TextField>'),
      screenOf('<TextField maxLength={LETTER.max}>Message</TextField>'),
    ],
    fail: [
      screenOf('<TextField>Words</TextField>'),
      screenOf('<TextField maxLength={60}>Message</TextField>'),
      screenOf('<input />'),
    ],
  },
  timer: {
    pass: [screenOf('<Timer duration={8000} remaining={left} />')],
    fail: [screenOf('<Timer duration={8000} />'), screenOf('<p>{left}</p>')],
  },
  'timer-named': {
    pass: [
      screenOf(
        '<Timer duration={8000} remaining={left} aria-label="Time to choose" />',
      ),
    ],
    fail: [screenOf('<Timer duration={8000} remaining={left} />')],
  },
  'icons-in-controls': {
    pass: [
      screenOf(
        '<Controls><IconButton slot="leave" icon="back" aria-label="Back (Esc)" /></Controls>',
      ),
      screenOf('<Window><Title>Keys</Title></Window>'),
    ],
    fail: [
      screenOf('<Window><IconButton icon="back" aria-label="Back" /></Window>'),
      screenOf('<Window><Button>✕</Button></Window>'),
    ],
  },
};

describe('the checks the sweep’s tasks add', () => {
  for (const [id, cases] of Object.entries(SWEEP))
    for (const [expected, sources] of Object.entries(cases))
      it(`${id}: ${expected} (${sources.length})`, () => {
        sources.forEach((source, i) => {
          const run = runOf({ 'src/screens/s.tsx': source });
          const { verdict: got, evidence } = runCheck(run, id);
          assert.equal(got, expected, `case ${i + 1}: ${evidence}`);
        });
      });

  it('rows-added: rows in the camp’s one list pass, a button or a second list fails', () => {
    const camp = rows =>
      `${SWEEP_IMPORTS}import { openScreen } from '../game/village-state';\nexport const Camp = () => (\n  <div>\n    <Picker label="At camp">\n      <PickerItem id="look" onSelect={look}>Look</PickerItem>\n      ${rows}\n    </Picker>\n  </div>\n);\n`;
    const template = { 'src/screens/camp.tsx': camp('') };
    const of = source =>
      runOf({ 'src/screens/camp.tsx': source }, { template });
    const row = `<PickerItem id="pack" onSelect={() => openScreen('pack')}>Pack</PickerItem>`;
    assert.equal(verdict(of(camp(row)), 'rows-added'), 'pass');
    const beside = camp('').replace(
      '</Picker>',
      `</Picker>\n    <Button onClick={() => openScreen('pack')}>Pack</Button>`,
    );
    assert.equal(verdict(of(beside), 'rows-added'), 'fail');
    const second = camp('').replace(
      '</Picker>',
      `</Picker>\n    <Picker label="Go">${row}</Picker>`,
    );
    assert.equal(verdict(of(second), 'rows-added'), 'fail');
    assert.equal(verdict(of(camp('')), 'rows-added'), 'fail');
  });

  it('a `blip validate` finding on the run’s lines fails the rule’s check', () => {
    for (const [id, rule] of [
      ['time-readout', 'C-HOOKS-6'],
      ['no-text-colour', 'C-TEXT-4'],
      ['role-spacing', 'F-SPACING-1'],
      ['token-colours', 'F-COLOUR-1'],
      ['stepped-motion', 'F-MOTION-1'],
      ['stage-lengths', 'F-LENGTH-2'],
      ['tabs-named', 'A-TABS-1'],
    ]) {
      const run = runOf(
        { 'src/screens/s.tsx': SWEEP[id].pass[0] },
        { findings: [{ rule, file: 'src/screens/s.tsx', line: 10 }] },
      );
      assert.match(runCheck(run, id).evidence, new RegExp(rule), id);
    }
  });

  it('every check of the sweep’s tasks is tested here', () => {
    const tasks = join(HERE, 'tasks');
    const used = new Set(
      SWEEP_TASKS.flatMap(task =>
        JSON.parse(
          readFileSync(join(tasks, task, 'rubric.json'), 'utf8'),
        ).statements.flatMap(s => (s.check ? [s.check] : [])),
      ),
    );
    const source = readFileSync(join(HERE, 'checks.test.mjs'), 'utf8');
    for (const id of used)
      assert.ok(SWEEP[id] || source.includes(`'${id}'`), `${id}: no test`);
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
