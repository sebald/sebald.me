import type { Check } from '../check.ts';
import { PACKAGE } from '../context.ts';

/** X-IMPORT-1: a name imported from `@sebald/blip-ui` that it does not export */
export default {
  name: 'import-not-exported',
  run: ({ imports, manifest }) =>
    manifest
      ? imports
          .filter(
            entry =>
              entry.source === PACKAGE &&
              entry.imported !== '*' &&
              !(entry.imported in manifest.exports),
          )
          .map(entry => ({
            anchor: entry.node,
            message:
              entry.imported === 'default'
                ? `${PACKAGE} has no default export: import each part by its name.`
                : `${PACKAGE} exports no ${entry.imported}: blip search names what there is.`,
            tag: entry.imported,
          }))
      : [],
} satisfies Check;
