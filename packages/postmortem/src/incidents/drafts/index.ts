/**
 * New incidents to be played before they ship, in order; read with
 * `parseIncident`. Their numbers go on after the shipped ones, so no case is
 * in both lists. To ship one, move its file up and into `INCIDENT_FILES`
 */
export const DRAFT_FILES: readonly unknown[] = [];
