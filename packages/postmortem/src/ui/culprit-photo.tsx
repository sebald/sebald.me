import { usePixels } from '@sebald/blip-ui';

import { artFor } from '../assets/art';
import { isPerson } from '../lib/cast';
import type { CastMember, Incident } from '../lib/incident';
import { EDGE, Photo, PHOTO, PhotoStrip, usePhotoFit } from './photo';
import { figureHeight, RevealRoom } from './reveal-room';
import { artPx, artUnit, px } from './sprite';
import { cn } from './styles.utils';

export type PhotoSize = keyof typeof PHOTO;

/** From the picture's left edge to the culprit's middle, in art pixels: room for what is beside them */
const MIDDLE = { large: 43, small: 27 } as const;

/** Floor under the feet on the large one, less for who is too tall for it, and air over the head on the small one, which cuts the legs off */
const FLOOR = 7;
const AIR = 4;

/** Two on the small one stand closer, or the picture's edge cuts the face of who is behind */
const CLOSE = { middle: 23, left: 29, bottom: 5 } as const;

/** From the thing to the picture's right edge */
const BESIDE_THING = 3;

interface CulpritPhotoProps {
  scene: Incident['revealScene'];
  culprit: CastMember;
  target: CastMember;
  size: PhotoSize;
  /** It drops in, right after the flash. Else it lies there */
  lands: boolean;
  className?: string;
}

/** The picture the flash took: the culprit with what it was about, and under it who was the root cause */
export const CulpritPhoto = ({
  scene,
  culprit,
  target,
  size,
  lands,
  className,
}: CulpritPhotoProps) => {
  const { scale } = usePixels();
  const { art, zoom, height: picture } = usePhotoFit(size);
  // Enlarged, the paper is in art pixels too, else in stage pixels
  const paper =
    zoom > 1
      ? PHOTO[size].width
      : Math.floor((PHOTO[size].width * scale) / art);
  const width = paper - 2 * EDGE;
  const height = Math.floor((picture * scale) / art + 0.001);
  const feet =
    size === 'large'
      ? Math.max(height - FLOOR, figureHeight(culprit.character))
      : AIR + figureHeight(culprit.character);
  const close = size === 'small' && isPerson(target.character);
  const middle = close ? CLOSE.middle : MIDDLE[size];
  const thing = isPerson(target.character)
    ? undefined
    : artFor(`object/${target.character}`)?.box;
  return (
    <Photo
      size={size}
      className={cn(
        lands && 'animate-photo-lands motion-reduce:animate-none',
        className,
      )}
    >
      <div
        aria-hidden
        className="relative overflow-hidden"
        style={{ height: px(picture) }}
      >
        <div
          className="absolute"
          style={{
            ...artUnit(`${art}px`),
            left: artPx(middle),
            top: artPx(feet),
          }}
        >
          <RevealRoom
            scene={scene}
            culprit={culprit}
            target={target}
            pose="win"
            targetAt={
              close
                ? CLOSE
                : thing && {
                    left: width - middle - thing.width - BESIDE_THING,
                    // On the small one it stands on the picture's edge, before a leg
                    bottom: size === 'large' ? 0 : feet - height + 1,
                  }
            }
          />
        </div>
      </div>
      <PhotoStrip>
        <p className="m-0 font-bold">
          <span className={size === 'small' ? 'block' : undefined}>
            Root cause:
          </span>{' '}
          {culprit.name}
        </p>
      </PhotoStrip>
    </Photo>
  );
};
