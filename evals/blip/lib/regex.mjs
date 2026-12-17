/** Shared regex helpers of the eval's scorers */

/** A string matched literally inside a RegExp */
export const escapeRe = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A shell glob (`*`, `?`) as a RegExp matching the whole string */
export const globRe = glob =>
  new RegExp(
    `^${escapeRe(glob).replace(/\\\*/g, '.*').replace(/\\\?/g, '.')}$`,
  );
