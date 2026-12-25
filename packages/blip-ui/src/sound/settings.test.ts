import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SILENT, loadSettings, parseSettings, writeSettings } from './settings';

const memory = () => {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  };
};

describe('sound settings', () => {
  it('are off until the player turns them on', () => {
    assert.deepEqual(parseSettings(null), SILENT);
    assert.deepEqual(loadSettings('game:sound', memory()), SILENT);
  });

  it('read what was stored, and nothing else', () => {
    assert.deepEqual(parseSettings('{"sound":true,"music":false}'), {
      sound: true,
      music: false,
    });
    assert.deepEqual(parseSettings('{"sound":"yes","music":1}'), SILENT);
    assert.deepEqual(parseSettings('not json'), SILENT);
    assert.deepEqual(parseSettings('null'), SILENT);
  });

  it("keep a Pushback player's choice, stored as effects", () => {
    assert.deepEqual(parseSettings('{"music":false,"effects":true}'), {
      sound: true,
      music: false,
    });
  });

  it('live under the key the game names', () => {
    const storage = memory();
    writeSettings('postmortem:sound', { sound: true, music: true }, storage);
    assert.equal(
      storage.store.get('postmortem:sound'),
      '{"sound":true,"music":true}',
    );
    assert.deepEqual(loadSettings('pushback-sound', storage), SILENT);
    assert.deepEqual(loadSettings('postmortem:sound', storage), {
      sound: true,
      music: true,
    });
  });
});
