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

export interface PixelImageProps {
  src: string;
  poster: string;
  aspect: string;
  hotspots?: Hotspot[];
  className?: string;
}

export const PixelImage = ({
  src,
  poster,
  aspect,
  hotspots = [],
  className,
}: PixelImageProps) => (
  <div
    aria-hidden="true"
    className={style.root({ className })}
    style={{ aspectRatio: aspect }}
  >
    {/* No fade in: it needs JavaScript to end, and the scene is the note's
          largest paint, so it would wait for hydration */}
    <picture>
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
