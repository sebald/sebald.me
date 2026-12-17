import type { Context, Node } from './context.ts';

/**
 * What a check reports: the node it is about (its anchor, Q8), what is
 * wrong there in one sentence, and, for a check that several rules name,
 * which of them it broke.
 */
export interface Fault {
  /** The element (or import, or call) the fault belongs to */
  anchor: Node;
  /**
   * Where to point, when narrower than the anchor (an attribute, a class
   * string)
   */
  at?: Node;
  /**
   * `own` when the fault depends only on what is written at `at` (a class, a
   * style, a prop), so only a change to those lines reports it. Left out, it
   * is about the element: a change anywhere inside the anchor reports it
   */
  scope?: 'own';
  /** This instance's problem, specific: "A second primary Button in one Actions." */
  message: string;
  /** The rule, when the check is named by more than one */
  rule?: string;
  /**
   * `tsc`'s code (`TS2304`), for an error of the compiler pass that is about
   * no rule of Blip's: it is the finding's `rule`, without a fix or reference
   */
  code?: string;
  /** The tag the fingerprint counts by; the anchor's element name when left out */
  tag?: string;
}

export interface Check {
  /** The file's name in `checks/`, as a sidecar's `check` names it */
  name: string;
  run: (context: Context) => Fault[];
}
