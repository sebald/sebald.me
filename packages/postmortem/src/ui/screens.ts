import { artFor } from '../assets/art';
import { loadImage } from '../assets/load';

export { DAY_ONE_BEATS } from '../incidents/day-one';
export { BoardScreen } from './board';
export { Briefing } from './briefing';
export { IncidentList } from './incident-list';
export { InstallAsk } from './install-ask';
export { INCIDENTS, parseIncidents } from './incidents';
export { OptionsDialog } from './options-dialog';
export { Result } from './result';
export { RulesDialog } from './rules-dialog';

/** A picture from each atlas a board opens with. Asked for only by the board, it would open without its floor */
const BOARD_ART = [
  'floor/openSpace',
  'wall/back/bossOffice',
  'furniture/desk',
  'token/boss/standing',
  'portrait/boss',
] as const;

export const loadBoardArt = () => {
  for (const name of BOARD_ART)
    loadImage(artFor(name).image.src).catch(() => {});
};
