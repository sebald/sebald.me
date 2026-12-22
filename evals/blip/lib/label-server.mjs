// `labels.mjs serve`: the hand labels in a browser, one task at a time, with
// the ticket, the run's diff of `src/` and the screenshots beside each
// statement, and pass/fail written straight back to `labels/<label>/<task>.json`.
// Local only (127.0.0.1); it never reads or serves the `judge/` folder, so the
// judge's answers stay unseen until `compare`, and never names the run, so
// nor does which configuration made it.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

import { addedLines, evidenceFor } from './label-evidence.mjs';

const PAGE = readFileSync(
  new URL('./label-page.html', import.meta.url),
  'utf8',
);
const SAFE = /^[\w.@-]+$/;

const send = (res, status, body, type = 'application/json') => {
  // A run's screenshots never change; the labels do
  res.writeHead(status, {
    'content-type': type,
    'cache-control':
      type === 'image/png' ? 'private, max-age=3600' : 'no-store',
  });
  res.end(
    typeof body === 'string' || Buffer.isBuffer(body)
      ? body
      : JSON.stringify(body),
  );
};

const MAX_BODY = 4096;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};

/**
 * Serve a run's built game (`dist/`, the build `collect` renders) on its own
 * port, so the labeller can play it: its assets are on absolute paths, so it
 * can't live under a path of this server. Unknown paths get `index.html`
 */
const servePlay = (dist, port) =>
  createServer((req, res) => {
    const path = normalize(
      join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname)),
    );
    const file =
      path.startsWith(dist) && existsSync(path) && extname(path)
        ? path
        : join(dist, 'index.html');
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    });
    res.end(readFileSync(file));
  }).listen(port, '127.0.0.1');

const readBody = req =>
  new Promise((done, fail) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > MAX_BODY) {
        req.destroy();
        fail(new Error('body too large'));
      }
    });
    req.on('end', () => done(body));
    req.on('error', fail);
  });

/**
 * Serve a label's hand labels. `dir` is `labels/<label>/`, `labelDir` the
 * label's cache (runs and `.screenshots/`), `tasksDir` the tickets, `diffOf`
 * the run folder's diff of `src/` (`srcDiff`), `runDirOf` a run id's folder,
 * `kitOf` a run id's Blip parts by count (`blipInTree`, or null),
 * `explain` the statements in plain words, by `<task>/<statement>`. With
 * `sources` instead (`[{ dir, labelDir, runDirOf, kitOf, rename }]`) the
 * files of several labels on one page, each by its `rename`d name, written
 * back to its own folder
 */
export const serveLabels = ({
  dir,
  labelDir,
  runDirOf,
  kitOf = () => null,
  sources = [{ dir, labelDir, runDirOf, kitOf }],
  tasksDir,
  diffOf,
  explain = {},
  port,
}) => {
  // Served name -> its source and file, read again on each request: answers
  // are written while the page is open
  const index = () => {
    const files = new Map();
    for (const source of sources)
      for (const file of existsSync(source.dir)
        ? readdirSync(source.dir).filter(name => name.endsWith('.json'))
        : []) {
        const own = file.slice(0, -'.json'.length);
        files.set(source.rename ? source.rename(own) : own, {
          source,
          path: join(source.dir, file),
        });
      }
    return new Map([...files].sort(([a], [b]) => (a < b ? -1 : 1)));
  };
  const entryOf = task => (SAFE.test(task) ? index().get(task) : undefined);
  const readTask = entry => JSON.parse(readFileSync(entry.path, 'utf8'));
  const diffs = new Map();
  // A run's game, started the first time its label is opened, on the ports
  // after this one; it stops with this server
  const plays = new Map();
  const playOf = runDir => {
    if (!plays.has(runDir)) {
      const dist = join(runDir, 'dist');
      if (!existsSync(join(dist, 'index.html'))) return null;
      const playPort = port + 1 + plays.size;
      servePlay(dist, playPort);
      plays.set(runDir, `http://127.0.0.1:${playPort}/`);
    }
    return plays.get(runDir);
  };

  // The task's screens, one link each: the game's own start is another screen,
  // one of those built by hand without Blip
  const playsOf = ({ source }, { run, task }) => {
    const play = playOf(source.runDirOf(run));
    const rubric = join(tasksDir, task, 'rubric.json');
    if (!play || !existsSync(rubric)) return [];
    return JSON.parse(readFileSync(rubric, 'utf8')).urls.map(({ id, url }) => ({
      id,
      url: new URL(url, play).href,
    }));
  };

  // Every picture of a run, to see what the code makes: those taken while
  // playing it (`.played/<run>/<n> <caption>.png`, put there by hand) first,
  // then the collector's, the wide ones before the phone's
  const picturesOf = ({ source }, run) => {
    const names = folder => {
      const path = join(source.labelDir, folder, ...run.split('/'));
      return existsSync(path)
        ? readdirSync(path)
            .filter(name => name.endsWith('.png'))
            .sort()
            .map(name => ({
              path: join(path, name),
              name: name.slice(0, -'.png'.length),
            }))
        : [];
    };
    const collected = names('.screenshots');
    const phone = p => p.name.endsWith('@phone');
    return [
      ...names('.played').map(p => ({
        ...p,
        caption: p.name.replace(/^\d+ /, ''),
      })),
      ...[...collected.filter(p => !phone(p)), ...collected.filter(phone)].map(
        p => ({ ...p, caption: p.name.replace('@', ', ') }),
      ),
    ];
  };

  const server = createServer(async (req, res) => {
    try {
      // Only this page: another site open in the browser can't read the
      // labels through a rebound name, nor write them with a simple request
      const own = [`127.0.0.1:${port}`, `localhost:${port}`];
      if (!own.includes(req.headers.host ?? ''))
        return send(res, 403, { error: 'wrong host' });
      if (
        req.method === 'POST' &&
        (!req.headers['content-type']?.startsWith('application/json') ||
          (req.headers.origin &&
            !own.some(host => req.headers.origin === `http://${host}`)))
      )
        return send(res, 403, { error: 'not from this page' });
      const url = new URL(req.url, 'http://localhost');
      const parts = url.pathname
        .split('/')
        .filter(Boolean)
        .map(decodeURIComponent);
      if (parts.some(part => part === '.' || part === '..'))
        return send(res, 404, { error: 'not found' });
      if (parts.length === 0)
        return send(res, 200, PAGE, 'text/html; charset=utf-8');

      if (parts[0] === 'api' && parts[1] === 'tasks' && parts.length === 2)
        return send(
          res,
          200,
          [...index()].map(([task, entry]) => {
            const file = readTask(entry);
            return {
              task,
              total: file.statements.length,
              done: file.statements.filter(s => typeof s.pass === 'boolean')
                .length,
            };
          }),
        );

      if (
        parts[0] === 'api' &&
        parts[1] === 'task' &&
        SAFE.test(parts[2] ?? '')
      ) {
        const task = parts[2];
        const entry = entryOf(task);
        if (!entry) return send(res, 404, { error: 'no such task' });
        if (req.method === 'POST') {
          const { id, pass } = JSON.parse(await readBody(req));
          if (pass !== true && pass !== false && pass !== null)
            return send(res, 400, { error: 'pass is true, false or null' });
          const file = readTask(entry);
          const statement = file.statements.find(s => s.id === id);
          if (!statement) return send(res, 404, { error: 'no such statement' });
          statement.pass = pass;
          writeFileSync(entry.path, `${JSON.stringify(file, null, 2)}\n`);
          return send(res, 200, { ok: true });
        }
        const file = readTask(entry);
        const runDir = entry.source.runDirOf(file.run);
        if (!diffs.has(runDir)) diffs.set(runDir, diffOf(runDir));
        const ticket = join(tasksDir, file.task, 'task.md');
        // Blind: no run name, so the labeller can't tell which configuration
        // made it (`cli/…` or `no-cli/…`); screenshots go by task too, and
        // no validate findings (a run with the CLI has none left)
        const lines = addedLines(diffs.get(runDir));
        return send(res, 200, {
          task,
          recheck: file.recheck === true,
          statements: file.statements.map(statement => ({
            ...statement,
            explain: explain[`${file.task}/${statement.id}`],
            evidence:
              statement.from === 'diff'
                ? evidenceFor(statement.text, lines)
                : undefined,
          })),
          kit: (entry.source.kitOf ?? (() => null))(file.run),
          ticket: existsSync(ticket) ? readFileSync(ticket, 'utf8') : '',
          diff: diffs.get(runDir),
          plays: playsOf(entry, file),
          pictures: picturesOf(entry, file.run).map(p => p.caption),
        });
      }

      // /picture/<task>/<n>: the nth of `pictures`
      if (parts[0] === 'picture' && parts.length === 3 && entryOf(parts[1])) {
        const entry = entryOf(parts[1]);
        const picture = picturesOf(entry, readTask(entry).run)[
          Number(parts[2])
        ];
        return picture
          ? send(res, 200, readFileSync(picture.path), 'image/png')
          : send(res, 404, 'no picture', 'text/plain');
      }

      // /shot/<task>/<name>: a screenshot the collector rendered of the task's labelled run
      if (
        parts[0] === 'shot' &&
        parts.length === 3 &&
        parts.slice(1).every(p => SAFE.test(p)) &&
        entryOf(parts[1])
      ) {
        const entry = entryOf(parts[1]);
        const { run } = readTask(entry);
        const path = join(
          entry.source.labelDir,
          '.screenshots',
          ...run.split('/'),
          `${parts[2]}.png`,
        );
        if (!existsSync(path))
          return send(res, 404, 'no screenshot', 'text/plain');
        return send(res, 200, readFileSync(path), 'image/png');
      }

      send(res, 404, { error: 'not found' });
    } catch (error) {
      send(res, 500, {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });
  server.listen(port, '127.0.0.1');
  return server;
};
