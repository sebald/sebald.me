import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

import { serveLabels } from './lib/label-server.mjs';
import { mixName } from './lib/labels.mjs';

describe('serve --mix', () => {
  const root = mkdtempSync(join(tmpdir(), 'blip-mix-'));
  const name = 'bank.kit-1.abc123';
  const sources = ['four-arm', 'four-arm-5-6'].map(label => {
    const dir = join(root, label, 'cold');
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, `${name}.json`),
      JSON.stringify({
        name,
        task: 'bank',
        label,
        run: 'full/bank-1',
        statements: [
          { id: 'kit-1', text: 'a claim', from: 'diff', pass: null },
        ],
      }),
    );
    return {
      label,
      dir,
      labelDir: join(root, 'cache', label),
      runDirOf: () => join(root, 'cache', label, 'full', 'bank-1'),
      rename: own => mixName(label, own),
    };
  });
  const port = 4390 + Math.floor(Math.random() * 400);
  const server = serveLabels({
    sources,
    tasksDir: join(root, 'tasks'),
    diffOf: dir => `diff of ${dir.includes('four-arm-5-6') ? 'b' : 'a'}`,
    port,
  });
  after(() => server.close());
  const api = (path, init) =>
    fetch(`http://127.0.0.1:${port}${path}`, init).then(r => r.json());

  it('serves both, each by its own name, and writes back to its own folder', async () => {
    const tasks = await api('/api/tasks');
    assert.deepEqual(
      tasks.map(t => t.task).sort(),
      sources.map(s => mixName(s.label, name)).sort(),
    );
    const [first] = tasks;
    const page = await api(`/api/task/${first.task}`);
    assert.ok(
      !JSON.stringify(page).includes('four-arm'),
      'no label on the page',
    );
    await api(`/api/task/${first.task}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: 'kit-1', pass: true }),
    });
    const answered = sources.filter(
      s =>
        JSON.parse(readFileSync(join(s.dir, `${name}.json`), 'utf8'))
          .statements[0].pass === true,
    );
    assert.equal(answered.length, 1);
    assert.equal(mixName(answered[0].label, name), first.task);
  });
});
