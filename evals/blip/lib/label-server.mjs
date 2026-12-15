// `labels.mjs serve`: the hand labels in a browser, one task at a time, with
// the ticket, the run's diff of `src/` and the screenshots beside each
// statement, and pass/fail written straight back to `labels/<label>/<task>.json`.
// Local only (127.0.0.1); it never reads or serves the `judge/` folder, so the
// judge's answers stay unseen until `compare`, and never names the run, so
// nor does which configuration made it.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

import { addedLines, evidenceFor } from './label-evidence.mjs';
import { readJsonFiles } from './labels.mjs';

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
 * `findingsOf` a run folder's `validate --json` (`validateFindings`)
 */
export const serveLabels = ({
  dir,
  labelDir,
  tasksDir,
  diffOf,
  runDirOf,
  kitOf = () => null,
  findingsOf = () => ({ ran: false, reason: 'not asked' }),
  port,
}) => {
  const fileOf = task => join(dir, `${task}.json`);
  const readTask = task => JSON.parse(readFileSync(fileOf(task), 'utf8'));
  const diffs = new Map();
  // validate runs once per run, the first time its label is opened
  const findings = new Map();
  const findingsFor = run => {
    if (!findings.has(run)) {
      const out = findingsOf(runDirOf(run));
      findings.set(
        run,
        'findings' in out
          ? out.findings.map(({ file, line, severity, rule, message }) => ({
              file,
              line,
              severity,
              rule,
              message,
            }))
          : { error: out.reason },
      );
    }
    return findings.get(run);
  };
  // A run's game, started the first time its label is opened, on the ports
  // after this one; it stops with this server
  const plays = new Map();
  const playOf = run => {
    if (!plays.has(run)) {
      const dist = join(runDirOf(run), 'dist');
      if (!existsSync(join(dist, 'index.html'))) return null;
      const playPort = port + 1 + plays.size;
      servePlay(dist, playPort);
      plays.set(run, `http://127.0.0.1:${playPort}/`);
    }
    return plays.get(run);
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
          readJsonFiles(dir).map(file => ({
            // A spot label goes by its own name (`labels.mjs serve --spot`)
            task: file.name ?? file.task,
            total: file.statements.length,
            done: file.statements.filter(s => typeof s.pass === 'boolean')
              .length,
          })),
        );

      if (
        parts[0] === 'api' &&
        parts[1] === 'task' &&
        SAFE.test(parts[2] ?? '')
      ) {
        const task = parts[2];
        if (!existsSync(fileOf(task)))
          return send(res, 404, { error: 'no such task' });
        if (req.method === 'POST') {
          const { id, pass } = JSON.parse(await readBody(req));
          if (pass !== true && pass !== false && pass !== null)
            return send(res, 400, { error: 'pass is true, false or null' });
          const file = readTask(task);
          const statement = file.statements.find(s => s.id === id);
          if (!statement) return send(res, 404, { error: 'no such statement' });
          statement.pass = pass;
          writeFileSync(fileOf(task), `${JSON.stringify(file, null, 2)}\n`);
          return send(res, 200, { ok: true });
        }
        const file = readTask(task);
        if (!diffs.has(file.run))
          diffs.set(file.run, diffOf(runDirOf(file.run)));
        const ticket = join(tasksDir, file.task, 'task.md');
        // Blind: no run name, so the labeller can't tell which configuration
        // made it (`cli/…` or `no-cli/…`); screenshots go by task too
        const lines = addedLines(diffs.get(file.run));
        return send(res, 200, {
          task,
          statements: file.statements.map(statement => ({
            ...statement,
            evidence:
              statement.from === 'diff'
                ? evidenceFor(statement.text, lines)
                : undefined,
          })),
          kit: kitOf(file.run),
          findings: findingsFor(file.run),
          ticket: existsSync(ticket) ? readFileSync(ticket, 'utf8') : '',
          diff: diffs.get(file.run),
          play: playOf(file.run),
        });
      }

      // /shot/<task>/<name>: a screenshot the collector rendered of the task's labelled run
      if (
        parts[0] === 'shot' &&
        parts.length === 3 &&
        parts.slice(1).every(p => SAFE.test(p)) &&
        existsSync(fileOf(parts[1]))
      ) {
        const { run } = readTask(parts[1]);
        const path = join(
          labelDir,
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
