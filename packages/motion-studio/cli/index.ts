import { parseArgs } from 'node:util';

import { check } from './check';
import { review } from './review';
import { strip } from './strip';
import { validate } from './validate';
import { view } from './view';

const usage = `Usage: pnpm motion:studio check <set>
       pnpm motion:studio review <set> [--out <page.html>]
       pnpm motion:studio view <set> [<older set>] [--out <page.html>]
       pnpm motion:studio strip <set> <move> [<move> ...] [--out <strip.png>]
       pnpm motion:studio validate <set>

check     judges every drawing and every move, exit 1 on a fault
review    writes a page to look at every finding and decide on it (default motion-review.html)
view      writes a page to step through every move, an older set beside it (default motion-studio.html)
strip     writes the pictures drawn at these moments (default motion-strip.png), a move is jo:bo:win:2,12,26
validate  plants known faults in the set and counts how many the studio notices

A set is a folder with an art cast and its player, see packages/motion-studio/README.md`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' },
    help: { type: 'boolean', short: 'h', default: false },
  },
});
const [command, set, ...rest] = positionals;

if (values.help) console.log(usage);
else if (!set) fail();
else if (command === 'check') process.exitCode = (await check(set)) ? 0 : 1;
else if (command === 'validate') await validate(set);
else if (command === 'review') {
  const out = values.out ?? 'motion-review.html';
  await review(set, out);
  console.log(`Wrote ${out}, open it in a browser`);
} else if (command === 'view') {
  const out = values.out ?? 'motion-studio.html';
  await view([set, ...rest], out);
  console.log(`Wrote ${out}`);
} else if (command === 'strip' && rest.length > 0) {
  const out = values.out ?? 'motion-strip.png';
  await strip(set, out, rest);
  console.log(`Wrote ${out}`);
} else fail();

function fail() {
  console.error(usage);
  process.exitCode = 1;
}
