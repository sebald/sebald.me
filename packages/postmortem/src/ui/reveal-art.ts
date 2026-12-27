import { artFor } from '../assets/art';
import { loadImage } from '../assets/load';
import { isPerson } from '../lib/cast';
import type { Incident } from '../lib/incident';

/** The room and whoever stands in it, loaded and unpacked before the scene shows them */
export const preloadReveal = ({
  cast,
  culprit,
  target,
  revealScene,
}: Incident) => {
  const art = [
    artFor(`scene/${revealScene}`),
    ...cast.flatMap(({ id, character }) =>
      (id === culprit || id === target) && isPerson(character)
        ? [artFor(`reveal/${character}`)]
        : [],
    ),
  ];
  for (const { image } of art)
    loadImage(image.src)
      .then(loaded => loaded.decode())
      // Without it the scene loads them itself
      .catch(() => {});
};
