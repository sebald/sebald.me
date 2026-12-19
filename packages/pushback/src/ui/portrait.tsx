import type { Facing, SheetId } from '../lib/sprites';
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
