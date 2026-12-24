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
  const sources = [
    artFor(`scene/${revealScene}`),
    ...cast.flatMap(({ id, character }) =>
      (id === culprit || id === target) && isPerson(character)
        ? [artFor(`reveal/${character}`)]
        : [],
    ),
  ].flatMap(art => (art ? [art.image.src] : []));
  for (const src of sources)
    loadImage(src)
      .then(image => image.decode())
      // Without it the scene loads them itself
      .catch(() => {});
};
