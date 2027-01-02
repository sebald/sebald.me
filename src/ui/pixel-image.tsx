import type { Hotspot } from '@/lib/hotspots';
import { cva } from '@/lib/styles.utils';
import { PixelHotspots } from '@/ui/pixel-hotspots';

const style = {
  root: cva({
    base: ['relative isolate w-full overflow-hidden ui-lit', 'bg-mist-800'],
  }),
  // Smooth scaling on purpose: the image is pre-scaled with hard edges to
  // cover the widest header on a 2x screen, so the browser only scales down
  // and every art pixel stays the same size (`pixelated` would round them to
  // uneven widths)
  image: cva({
    base: ['absolute inset-0 -z-10 size-full object-cover'],
  }),
};

// One scene with a still per page
const SCENE_ID = 'scene';

export interface PixelImageProps {
  src: string;
  poster: string;
  /** The scene's first frame as a data URI, shown until the scene has loaded */
  still?: string;
  aspect: string;
  hotspots?: Hotspot[];
  className?: string;
}

export const PixelImage = ({
  src,
  poster,
  still,
  aspect,
  hotspots = [],
  className,
}: PixelImageProps) => (
  <div
    aria-hidden="true"
    className={style.root({ className })}
    style={{ aspectRatio: aspect }}
  >
    {still && (
      <>
        {/* Holds the first paint until the still, a few KB into the document,
              is parsed. Otherwise the title shows alone for a moment on a slow
              line. Names the element after the still, as Chrome stops waiting
              at a start tag. Browsers without `expect` ignore it */}
        <link rel="expect" href={`#${SCENE_ID}`} blocking="render" />
        {/* For those browsers: React moves it to the head, so the still has
              arrived before there is a page to paint. The copy costs next to
              nothing compressed. Not a preload link, which Next.js repeats in
              what it prefetches for every link to this page */}
        <meta name="still" content={still} />
        {/* An `<img>` like the scene, not a background: browsers round a
              background's size and position to whole pixels, and the picture
              would jump when the scene covers it. `sync`, or a frame without
              it can be painted */}
        {/* oxlint-disable-next-line nextjs/no-img-element -- part of the document, there is nothing to optimize */}
        <img src={still} alt="" decoding="sync" className={style.image()} />
      </>
    )}
    {/* No fade in: it needs JavaScript to end, and the scene is the note's
          largest paint, so it would wait for hydration */}
    <picture id={still && SCENE_ID}>
      <source media="(prefers-reduced-motion: reduce)" srcSet={poster} />
      {/* No preload link either: it ignores the reduced-motion source and
            would fetch the animation for everyone */}
      {/* oxlint-disable-next-line nextjs/no-img-element -- resizing would blur the pixels, and the optimizer passes animated images through at full size anyway */}
      <img
        src={src}
        alt=""
        fetchPriority="high"
        decoding="async"
        className={style.image()}
      />
    </picture>
    {hotspots.length ? <PixelHotspots hotspots={hotspots} /> : null}
  </div>
);
