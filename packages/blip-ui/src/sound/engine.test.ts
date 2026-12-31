import assert from 'node:assert/strict';
import { test } from 'node:test';

const SOUND_KEY = 'game:sound';

let started = 0;
let convolvers = 0;
let disconnects = 0;
let lastSource: { onended?: (() => void) | null } | null = null;
let currentCtx: FakeContext | null = null;

const node = (): any => {
  const target: Record<string | symbol, unknown> = {};
  const fn = function () {};
  return new Proxy(fn, {
    get: (_, key) => {
      if (key in target) return target[key];
      if (key === 'then') return undefined;
      if (key === 'value') return 0;
      if (key === Symbol.toPrimitive) return () => 0;
      if (key === 'context') return currentCtx;
      if (key === 'start')
        return () => {
          started++;
          lastSource = target as { onended?: (() => void) | null };
        };
      if (key === 'disconnect')
        return () => {
          disconnects++;
        };
      return node();
    },
    set: (_, key, value) => {
      target[key] = value;
      return true;
    },
    apply: () => node(),
  });
};

let made = 0;
let startState = 'running';
class FakeContext {
  state = startState;
  sampleRate = 44100;
  currentTime = 0;
  destination = node();
  audioWorklet = undefined;
  constructor() {
    made++;
    const proxy = new Proxy(this, {
      get: (target, key, receiver) =>
        key === 'createConvolver'
          ? () => {
              convolvers++;
              return node();
            }
          : key in target
            ? Reflect.get(target, key, receiver)
            : node(),
    });
    currentCtx = proxy;
    return proxy;
  }
  resume = async () => {};
  suspend = async () => {};
}

const store = new Map<string, string>();
const listeners: Record<string, ((e: Event) => void)[]> = {};
const g = globalThis as any;
g.window = {
  AudioContext: FakeContext,
  addEventListener: (type: string, fn: (e: Event) => void) =>
    (listeners[type] ??= []).push(fn),
  removeEventListener: () => {},
};
g.AudioContext = FakeContext;
g.document = { hidden: false, addEventListener: () => {} };
g.localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
};
g.URL.createObjectURL = () => 'blob:x';
g.URL.revokeObjectURL = () => {};

const stored = () => JSON.parse(store.get(SOUND_KEY) ?? 'null');

const load = async () => {
  made = 0;
  convolvers = 0;
  disconnects = 0;
  lastSource = null;
  currentCtx = null;
  startState = 'running';
  store.clear();
  for (const k of Object.keys(listeners)) delete listeners[k];
  const engine = (await import(
    `./engine.ts?${Math.random()}`
  )) as typeof import('./engine');
  engine.setStorageKey(SOUND_KEY);
  return engine;
};

const press = (
  engine: typeof import('./engine'),
  order: 'arm-first' | 'key-first',
) => {
  const event = { key: 'm' } as unknown as Event;
  const arm = listeners.keydown![0]!;
  const onKey = () => engine.muteKey(event);
  for (const fn of order === 'arm-first' ? [arm, onKey] : [onKey, arm])
    fn(event);
};

for (const order of ['arm-first', 'key-first'] as const) {
  test(`first M with stored sound on starts it and keeps it on (${order})`, async () => {
    const engine = await load();
    store.set(SOUND_KEY, JSON.stringify({ sound: true, music: true }));
    engine.arm();
    assert.equal(made, 0);
    press(engine, order);
    assert.equal(made, 1, 'the key makes the context');
    assert.deepEqual(engine.getSettings(), { sound: true, music: true });
    assert.equal(store.get(SOUND_KEY), '{"sound":true,"music":true}');
  });

  test(`M once audio is running toggles it off (${order})`, async () => {
    const engine = await load();
    store.set(SOUND_KEY, JSON.stringify({ sound: true, music: true }));
    engine.arm();
    press(engine, order);
    press(engine, order);
    assert.deepEqual(engine.getSettings(), { sound: false, music: false });
    assert.deepEqual(stored(), { sound: false, music: false });
  });
}

test('M while a context exists but is not running starts it, not mutes it', async () => {
  const engine = await load();
  store.set(SOUND_KEY, JSON.stringify({ sound: false, music: true }));
  startState = 'suspended';
  engine.arm();
  listeners.pointerdown![0]!({ type: 'pointerdown' } as unknown as Event);
  assert.equal(made, 1, 'a tap made the context, which did not run');
  engine.muteKey({ key: 'm' } as unknown as Event);
  assert.deepEqual(engine.getSettings(), { sound: false, music: true });
});

test('the pause silences the music, whatever is said over it', async () => {
  const { musicLevel } = await load();
  assert.equal(musicLevel({ paused: true, quiet: false }), 0);
  assert.equal(musicLevel({ paused: true, quiet: true }), 0);
  assert.equal(musicLevel({ paused: false, quiet: true }), 0.5);
  assert.equal(musicLevel({ paused: false, quiet: false }), 1);
});

test('each game keeps its switches under its own key', async () => {
  const engine = await load();
  store.set('other:sound', JSON.stringify({ sound: true, music: false }));
  engine.setSettings({ sound: false, music: true });
  assert.deepEqual(stored(), { sound: false, music: true });
  engine.setStorageKey('other:sound');
  assert.deepEqual(engine.getSettings(), { sound: true, music: false });
});

test('what one game muted is not what the next one turns on', async () => {
  const { getSettings, setSettings, setStorageKey, toggle } = await load();
  setStorageKey('one:sound');
  setSettings({ sound: false, music: true });
  toggle();
  setStorageKey('two:sound');
  toggle();
  assert.deepEqual(getSettings(), { sound: true, music: true });
});

test('turned back on, the sound plays what says it worked', async () => {
  const engine = await load();
  engine.arm();
  engine.setSettings({ sound: true, music: false });
  engine.toggle();
  started = 0;
  engine.toggle({
    notes: [
      {
        channel: 'pulse',
        at: 0,
        duty: 0.25,
        midi: 83,
        seconds: 0.05,
        volume: 0.2,
      },
    ],
  });
  assert.deepEqual(engine.getSettings(), { sound: true, music: false });
  assert.equal(started, 1, 'its one note started');
});

test('an effect ends early when what it returned is called, on its own', async () => {
  const engine = await load();
  engine.arm();
  const end = engine.effect({ notes: [] });
  end();
  engine.setSettings({ sound: true, music: false });
  started = 0;
  const note = {
    channel: 'triangle',
    at: 0,
    midi: 60,
    seconds: 0.1,
    volume: 0.2,
  } as const;
  engine.effect({ notes: [note, note] })();
  engine.effect({ notes: [note] });
  assert.equal(started, 3, 'the one after it still starts');
});

test('does not synthesize muted layers or paused music, backfills on layer raise and unpause, and disconnects effects onended', async () => {
  const engine = await load();
  const unarm = engine.arm();
  engine.setSettings({ sound: true, music: true });
  const pieceA = {
    name: 'A',
    bpm: 120,
    chords: ['Cm' as const],
    tracks: [
      {
        chip: 'psg' as const,
        voice: 'lead' as const,
        line: 'C5 - - - - - - - - - - - - - - -',
        layer: 1 as const,
        reverb: 0.3,
      },
    ],
  };
  const pieceB = {
    name: 'B',
    bpm: 120,
    chords: ['Cm' as const],
    tracks: [
      {
        chip: 'psg' as const,
        voice: 'lead' as const,
        line: 'C5 - - - . . . . . . . . . . . .',
        layer: 0 as const,
        reverb: 0.3,
      },
    ],
  };
  try {
    started = 0;
    engine.music(pieceA);
    assert.equal(
      started,
      0,
      'layer 1 track is not synthesized while layer is 0',
    );
    // Raising layers mid-bar backfills the active sustained note immediately
    currentCtx!.currentTime = 0.2;
    engine.layers(1);
    assert.equal(started, 1, 'raising layers backfills the held note');
    engine.layers(0);

    // Pausing stops scheduling; advancing time while paused and unpausing still plays step 0
    started = 0;
    engine.pause(true);
    engine.music(pieceB);
    assert.equal(started, 0, 'paused music does not synthesize notes');
    currentCtx!.currentTime = 5;
    engine.pause(false);
    assert.equal(
      started,
      1,
      'unpausing resumes from the paused step without skipping',
    );
    assert.equal(
      convolvers,
      1,
      'switching pieces reuses a single shared ConvolverNode',
    );

    // Effect disconnects its gain node when the last scheduled source finishes
    disconnects = 0;
    lastSource = null;
    engine.effect({
      notes: [
        {
          channel: 'triangle',
          at: 0,
          midi: 60,
          seconds: 0.1,
          volume: 0.2,
        },
      ],
    });
    assert.equal(disconnects, 0, 'effect output stays connected while playing');
    const source = lastSource as { onended?: (() => void) | null } | null;
    assert.equal(
      typeof source?.onended,
      'function',
      'effect wires onended on the last source',
    );
    source!.onended!();
    assert.equal(disconnects, 1, 'effect output disconnects onended');
  } finally {
    engine.cut();
    unarm();
  }
});
