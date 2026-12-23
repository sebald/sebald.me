import { ACTORS, type ArenaId, PORTRAIT } from '../lib/arena/cast';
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

/** A face from the arena's sheet, at its own pixels */
export const ArenaPortrait = ({
  who,
  facing = 'right',
}: {
  who: ArenaId;
  facing?: Facing;
}) => {
  const { drawings, portrait } = ACTORS[who];
  const { x, y } = drawings.k1;
  const image = ARENA_SHEETS[who];
  const size = LAYOUT.arenaHeads;
  const art = size / PORTRAIT;
  return (
    <span
      aria-hidden
      className="block [image-rendering:pixelated]"
      style={{
        width: px(size),
        height: px(size),
        backgroundImage: `url(${image.src})`,
        backgroundSize: `${px(image.width * art)} ${px(image.height * art)}`,
        backgroundPosition: `${px(-(x + portrait[0]) * art)} ${px(-(y + portrait[1]) * art)}`,
        backgroundRepeat: 'no-repeat',
        transform: facing === 'left' ? 'scaleX(-1)' : undefined,
      }}
    />
  );
};
