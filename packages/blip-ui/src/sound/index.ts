/**
 * Blip UI's sound as data, without a component: what a game's own tests
 * (a piece that fits the chip, an effect's notes) import in plain Node,
 * as `@sebald/blip-ui/sound`
 */
export {
  type ChipNote,
  type Duck,
  type Effect,
  LILT,
  type Voice,
} from './effect';
export {
  type BarChord,
  CHIP,
  PATTERNS,
  type Pattern,
  type Piece,
  STEPS_PER_BAR,
  type Track,
  chordOf,
  compile,
  fitsChip,
  hz,
  lineSteps,
  midiOf,
  parseLine,
} from './notes';
export { type SoundSettings, parseSettings } from './settings';
