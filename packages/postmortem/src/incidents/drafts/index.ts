/**
 * New incidents to be played before they ship, in order; read with
 * `parseIncident`. Their numbers go on after the shipped ones, so no case is
 * in both lists; `pnpm postmortem:renumber` ships them
 */
export const DRAFT_FILES: readonly unknown[] = [];
