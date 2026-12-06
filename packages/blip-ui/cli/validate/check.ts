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
   * string). A fault pointed at anything but the element's opening tag is
   * about what is written there: only a change to those lines reports it,
   * unless `scope` says otherwise
   */
  at?: Node;
  /**
   * `element` when the fault is pointed at a class or style but depends on
   * more than what is written there (the element's children, its ancestors,
   * its other class strings), so an edit elsewhere in the element may cause it
   */
  scope?: 'element';
  /** This instance's problem, specific: "A second primary Button in one Actions." */
  message: string;
  /** The rule, when the check is named by more than one */
  rule?: string;
  /** The tag the fingerprint counts by; the anchor's element name when left out */
  tag?: string;
}

export interface Check {
  /** The file's name in `checks/`, as a sidecar's `check` names it */
  name: string;
  run: (context: Context) => Fault[];
}
