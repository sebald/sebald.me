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
    // Dropping and re-raising layers before the note ends does not double-synthesize it
    engine.layers(0);
    engine.layers(1);
    assert.equal(
      started,
      1,
      're-raising layers does not double-synthesize an already-running note',
    );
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
      'normal piece switches reuse a single shared ConvolverNode',
    );

    // cut() retires the shared convolver so a subsequent jingle gets a clean bus
    engine.cut();
    engine.music(pieceB);
    assert.equal(
      convolvers,
      2,
      'music after cut() allocates a clean ConvolverNode so the cut tail never bleeds',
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

test('backfill skips already-passed 1-step notes and unpausing mid-piece rewinds lookahead', async () => {
  const engine = await load();
  const unarm = engine.arm();
  engine.setSettings({ sound: false, music: true });
  // At 120 BPM, stepSeconds = 0.125s; step 0 starts at 0.05s, step 1 at 0.175s
  const piece = {
    name: 'arp-and-pad',
    bpm: 120,
    chords: ['Cm' as const],
    tracks: [
      {
        chip: 'psg' as const,
        voice: 'lead' as const,
        line: 'C5 - - - - - - - - - - - - - - -',
        layer: 0 as const,
      },
      {
        chip: 'psg' as const,
        voice: 'lead' as const,
        line: '. C5 . . . . . . . . . . . . . .',
        layer: 0 as const,
      },
      {
        chip: 'psg' as const,
        voice: 'arp' as const,
        line: 'C5 . . . . . . . . . . . . . . .',
        layer: 1 as const,
      },
    ],
  };
  try {
    started = 0;
    engine.music(piece);
    // At t = 0: horizon = 0.14s -> schedules step 0 (0.05s), next = 1
    assert.equal(started, 1);
    // Advance to t = 0.10s (mid step 0: startAt = 0.05 < now = 0.10 < endAt = 0.1625)
    currentCtx!.currentTime = 0.1;
    engine.layers(1);
    // 1-step arp at step 0 already passed -> must NOT fire off-beat
    assert.equal(
      started,
      1,
      'backfill does not fire an already-passed 1-step arp off-beat',
    );

    // Deterministic mid-piece rewind & expired backfill:
    // After cut(), origin = now + 0.05 = 1.05; at 240 BPM (stepSec = 0.0625),
    // horizon = 1.14 synchronously schedules step 0 (1.05, 16-step pad -> 1.95)
    // and step 1 (1.1125, 1-step note -> 1.16875), leaving next = 2.
    engine.cut();
    engine.layers(0);
    currentCtx!.currentTime = 1.0;
    started = 0;
    engine.music({ ...piece, name: 'resume-long', bpm: 240 });
    assert.equal(started, 2, 'step 0 pad and step 1 lookahead note scheduled');
    currentCtx!.currentTime = 1.06;
    engine.pause(true);
    started = 0;
    currentCtx!.currentTime = 5.06;
    engine.pause(false);
    assert.equal(
      started,
      2,
      'long pause restores both expired step 0 pad and rewound step 1 note',
    );

    // Quick pause (LOOKAHEAD <= delta < padDuration) must NOT double-trigger
    // a still-running sustained pad scheduled in pre-pause lookahead
    engine.cut();
    engine.layers(0);
    currentCtx!.currentTime = 10.0;
    started = 0;
    engine.music({
      name: 'resume-quick',
      bpm: 240,
      chords: ['Cm' as const],
      tracks: [
        {
          chip: 'psg' as const,
          voice: 'lead' as const,
          line: '. C5 - - - - - - - - - - - - - -',
          layer: 0 as const,
        },
      ],
    });
    // Step 1 pad starts at 10.1125 and ends at 10.95625 (scheduled in lookahead)
    assert.equal(started, 1);
    currentCtx!.currentTime = 10.06;
    engine.pause(true);
    started = 0;
    // Resume after delta = 0.20 >= LOOKAHEAD (10.26 < 10.95625: pad still running)
    currentCtx!.currentTime = 10.26;
    engine.pause(false);
    assert.equal(
      started,
      0,
      'quick pause does not double-trigger a still-running lookahead pad',
    );

    // Repeated pauses and lowering a layer while paused then raising after expiry
    engine.cut();
    engine.layers(1);
    currentCtx!.currentTime = 20.0;
    started = 0;
    engine.music({
      name: 'resume-repeat',
      bpm: 120,
      chords: ['Cm' as const],
      tracks: [
        {
          chip: 'psg' as const,
          voice: 'lead' as const,
          line: 'C5 - - - - - - - - - - - - - - -',
          layer: 0 as const,
        },
        {
          chip: 'psg' as const,
          voice: 'lead' as const,
          line: 'G5 - - - - - - - - - - - - - - -',
          layer: 1 as const,
        },
      ],
    });
    // Step 0 starts at 20.05, dur = 1.80s -> oscillators run until 21.85
    assert.equal(started, 2);
    // Pause 1: 20.50 -> 21.00 (oscillators still alive until 21.85)
    currentCtx!.currentTime = 20.5;
    engine.pause(true);
    started = 0;
    currentCtx!.currentTime = 21.0;
    engine.pause(false);
    assert.equal(started, 0, 'oscillators still live after first pause');
    // Pause 2: 21.50 -> 22.00 (oscillators expired at 21.85); lower layer to 0 while paused
    currentCtx!.currentTime = 21.5;
    engine.pause(true);
    engine.layers(0);
    started = 0;
    currentCtx!.currentTime = 22.0;
    engine.pause(false);
    assert.equal(
      started,
      1,
      'second pause restores layer-0 pad whose original oscillator died at 21.85',
    );
    // Now raise layer back to 1 while shifted note still has ~0.85s left
    currentCtx!.currentTime = 22.05;
    engine.layers(1);
    assert.equal(
      started,
      2,
      'raising layer after pause-expiry restores layer-1 pad',
    );
  } finally {
    engine.cut();
    unarm();
  }
});
