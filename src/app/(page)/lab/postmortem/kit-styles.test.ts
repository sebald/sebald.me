import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { describe, it } from 'node:test';

const KIT = 'packages/blip-ui/src';
const GAME = 'packages/postmortem/src';
const SHEET = 'src/app/(page)/lab/postmortem/postmortem.css';

const read = (path: string) => readFileSync(path, 'utf8');
const code = (folder: string) =>
  globSync(`${folder}/**/*.{ts,tsx}`).filter(
    path => !/\.(test|stories)\.tsx?$|\/examples\//.test(path),
  );

/** The kit's components whose styles the page leaves out */
const leftOut = read(SHEET)
  .match(/@source not '[^']*blip-ui\/src\/components\/\{([^}]+)\}/)![1]!
  .split(',');
const isLeftOut = (path: string) =>
  leftOut.some(name => path.startsWith(`${KIT}/components/${name}/`));

/** What a file takes from others: the names and where from, types aside */
const imports = (path: string) =>
  [
    ...read(path).matchAll(
      /(?:import|export)\s+(?!type\b)(?:\{([^}]*)\}|[\w*\s]+)\s*from\s*'([^']+)'/g,
    ),
  ].map(([, names = '', from]) => ({
    from: from!,
    names: names
      .split(',')
      .map(name => name.trim())
      .filter(name => name && !name.startsWith('type '))
      .map(name => name.split(' as ')[0]!),
  }));

describe('the kit’s styles on the Postmortem page', () => {
  it('leaves out only components that are there', () => {
    for (const name of leftOut)
      assert.ok(code(`${KIT}/components/${name}`).length > 0, name);
  });

  it('leaves out no component the game uses', () => {
    const names = new Map(
      imports(`${KIT}/index.ts`)
        .filter(({ from }) => isLeftOut(`${join(KIT, from)}/`))
        .flatMap(({ names, from }) => names.map(name => [name, from])),
    );
    assert.ok(names.size > 0);
    for (const path of code(GAME))
      for (const { from, names: taken } of imports(path))
        if (from.startsWith('@sebald/blip-ui'))
          for (const name of taken)
            assert.ok(
              !names.has(name),
              `${path} uses ${name}: take it off the list in ${SHEET}`,
            );
  });

  // The screens come by a dynamic import: every file of the game is read,
  // however it is loaded, but only names taken one by one can be told apart
  it('is taken by name in every file, the screens that load later too', () => {
    const files = code(GAME);
    assert.ok(files.includes(`${GAME}/ui/screens.ts`));
    for (const path of files)
      assert.doesNotMatch(
        read(path),
        /import\(\s*'@sebald\/blip-ui|\*\s*(?:as \w+\s*)?from\s*'@sebald\/blip-ui/,
        path,
      );
  });

  it('leaves out no component another one is built on', () => {
    for (const path of code(KIT)) {
      if (isLeftOut(path) || /\/(index\.ts|compositions\/.*)$/.test(path))
        continue;
      for (const { from } of imports(path))
        if (from.startsWith('.')) {
          const target = relative('.', join(dirname(path), from));
          // A plain module has no styles to miss
          const styled =
            target.endsWith('.styles') || existsSync(`${target}.tsx`);
          assert.ok(
            !(styled && isLeftOut(target)),
            `${path} uses ${target}: take it off the list in ${SHEET}`,
          );
        }
    }
  });
});
