import { type ArenaId, type PortraitCut, portraitBox } from '../lib/arena/cast';
import type { Facing, SheetId } from '../lib/sprites';
import { LAYOUT } from '../lib/stage';
import { ARENA_SHEETS } from './arena-sheets';
import { SHEETS } from './sheets';
import { px } from './stage';

export const Portrait = ({
  sheet,
  scale = 2,
  facing = 'right',
  inset = 0,
}: {
  sheet: SheetId;
  scale?: number;
  facing?: Facing;
  inset?: number;
}) => {
  const { image, meta } = SHEETS[sheet];
  const head = meta.features?.head ?? {
    x: 24,
    y: 32,
    width: 24,
    height: 24,
  };
  const s = scale;
  return (
    <span
      aria-hidden
      className="block [image-rendering:pixelated]"
      style={{
        width: px((head.width - 2 * inset) * s),
        height: px((head.height - 2 * inset) * s),
        backgroundImage: `url(${image.src})`,
        backgroundSize: `${px(meta.cell.width * meta.count * s)} ${px(meta.cell.height * s)}`,
        backgroundPosition: `${px(-(head.x + inset) * s)} ${px(-(head.y + inset) * s)}`,
        backgroundRepeat: 'no-repeat',
        transform: facing === 'left' ? 'scaleX(-1)' : undefined,
      }}
    />
  );
};

/**
 * A face from the arena's sheet. A `size` keeps the art sharp when an art
 * pixel is whole screen pixels at the stage's 3x: 20 for the `face`, 16
 * for the `close` cut, a multiple of 24 for the `head` with its hair.
 */
export const ArenaPortrait = ({
  who,
  facing = 'right',
  size = LAYOUT.arenaHeads,
  cut = 'face',
}: {
  who: ArenaId;
  facing?: Facing;
  size?: number;
  cut?: PortraitCut;
}) => {
  const { x, y, size: crop } = portraitBox(who, cut);
  const image = ARENA_SHEETS[who];
  const art = size / crop;
  return (
    <span
      aria-hidden
      className="block [image-rendering:pixelated]"
      style={{
        width: px(size),
        height: px(size),
        backgroundImage: `url(${image.src})`,
        backgroundSize: `${px(image.width * art)} ${px(image.height * art)}`,
        backgroundPosition: `${px(-x * art)} ${px(-y * art)}`,
        backgroundRepeat: 'no-repeat',
        transform: facing === 'left' ? 'scaleX(-1)' : undefined,
      }}
    />
  );
};
