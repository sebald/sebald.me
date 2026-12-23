import { artFor } from '../assets/art';
import { loadImage } from '../assets/load';

export { BoardScreen } from './board';
export { Briefing } from './briefing';
export { IncidentList } from './incident-list';
export { OptionsDialog } from './options-dialog';
export { Result } from './result';
export { RulesDialog } from './rules-dialog';

/** What every board is drawn from, a picture of each atlas. Asked for only by the board, it opened without its floor */
const BOARD_ART = [
  'floor/openSpace',
  'wall/back/bossOffice',
  'furniture/desk',
  'token/boss/standing',
  'portrait/boss',
] as const;

export const loadBoardArt = () => {
  for (const name of BOARD_ART) {
    const art = artFor(name);
    if (art) loadImage(art.image.src).catch(() => {});
  }
};
