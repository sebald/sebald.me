import { usePixels } from '@sebald/blip-ui';

import { useShape } from './window-shape';

/** Art pixels in a stage pixel's length, as a fraction: three to two */
const ART = { pixels: 3, stage: 2 } as const;

/**
 * The scale the arena's art is drawn at: on a wide stage its pixel is the
 * stage's. Held upright the whole room is as wide as the phone and its
 * pixel two thirds of a stage pixel, whole on screen where the stage's is a
 * multiple of three; elsewhere the canvas is drawn at the next whole number
 * up and shown a little smaller, as the kit's are.
 */
export const useArtPixels = (): { backing: number; crisp: boolean } => {
  const { backing, crisp } = usePixels();
  const shape = useShape();
  if (shape) return { backing, crisp };
  return {
    backing: Math.ceil((backing * ART.stage) / ART.pixels),
    crisp: crisp && backing % ART.pixels === 0,
  };
};
