import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SOUND_KEY } from '../../lib/audio/settings';

/** Any node: every property is a callable, settable stand-in */
const node = (): any =>
  new Proxy(function () {}, {
    get: (_, key) =>
      key === 'then' ? undefined : key === 'value' ? 0 : node(),
    set: () => true,
    apply: () => node(),
  });

let made = 0;
/** The state a new context starts in */
let startState = 'running';
class FakeContext {
  state = startState;
  sampleRate = 44100;
  currentTime = 0;
  destination = node();
  audioWorklet = undefined;
  constructor() {
    made++;
    return new Proxy(this, {
      get: (target, key, receiver) =>
        key in target ? Reflect.get(target, key, receiver) : node(),
    });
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

/** A fresh page: the engine's state is per module, so load it anew */
const load = async () => {
  made = 0;
  startState = 'running';
  store.clear();
  for (const k of Object.keys(listeners)) delete listeners[k];
  return import(`./engine.ts?${Math.random()}`) as Promise<
    typeof import('./engine')
  >;
};

/** One keydown: the arm listener and the M key's, in either order */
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
    store.set(SOUND_KEY, JSON.stringify({ music: true, effects: true }));
    engine.arm();
    assert.equal(made, 0);
    press(engine, order);
    assert.equal(made, 1, 'the key makes the context');
    assert.deepEqual(engine.getSettings(), { music: true, effects: true });
    assert.equal(store.get(SOUND_KEY), '{"music":true,"effects":true}');
  });

  test(`M once audio is running toggles it off (${order})`, async () => {
    const engine = await load();
    store.set(SOUND_KEY, JSON.stringify({ music: true, effects: true }));
    engine.arm();
    press(engine, order);
    press(engine, order);
    assert.deepEqual(engine.getSettings(), { music: false, effects: false });
    assert.deepEqual(stored(), { music: false, effects: false });
  });
}

test('M while a context exists but is not running starts it, not mutes it', async () => {
  const engine = await load();
  store.set(SOUND_KEY, JSON.stringify({ music: true, effects: false }));
  startState = 'suspended';
  engine.arm();
  listeners.pointerdown![0]!({ type: 'pointerdown' } as unknown as Event);
  assert.equal(made, 1, 'a tap made the context, which did not run');
  engine.muteKey({ key: 'm' } as unknown as Event);
  assert.deepEqual(engine.getSettings(), { music: true, effects: false });
});

test('the pause silences the music, whatever is said over it', async () => {
  const { musicLevel } = await load();
  assert.equal(musicLevel({ paused: true, quiet: false }), 0);
  assert.equal(musicLevel({ paused: true, quiet: true }), 0);
  assert.equal(musicLevel({ paused: false, quiet: true }), 0.5);
  assert.equal(musicLevel({ paused: false, quiet: false }), 1);
});
