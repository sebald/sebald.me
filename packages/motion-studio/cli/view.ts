import { readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

import { pictures, playerScript } from './art-set';
import { checkSet } from './check';
import { GESTURES, LEAD_IN } from './player';
import { LONGEST } from './trace';

/** `<` would end the page's script early if it came as part of `</script>` */
export const inScript = (value: unknown) =>
  JSON.stringify(value).replaceAll('<', '\\u003c');

/** Writes one self-contained page to step through every move, an older set beside the new one */
export async function view(dirs: string[], out: string) {
  const checked = await Promise.all(dirs.map(checkSet));
  const sets = checked.map(({ set, verdicts }) => ({
    name: basename(resolve(set.dir)),
    atlas: set.atlas,
    pictures: pictures(set),
    verdicts,
  }));
  const { people, rooms, attacks = [] } = checked[0].set.manifest;
  const players = checked.map(
    ({ set }) => `(() => {${playerScript(set)}\nreturn makeDuel})()`,
  );
  const page = readFileSync(new URL('viewer.html', import.meta.url), 'utf8');
  writeFileSync(
    out,
    page.replace(
      '/* studio data */',
      () => `const SETS = ${inScript(sets)};
const PEOPLE = ${inScript(people)};
const ROOMS = ${inScript(rooms)};
const MOVES = ${inScript(['attack', ...attacks, ...GESTURES])};
const GESTURES = ${inScript(GESTURES)};
const LONGEST = ${LONGEST};
const LEAD_IN = ${LEAD_IN};
const PLAYERS = [${players.join(',')}];`,
    ),
  );
}
