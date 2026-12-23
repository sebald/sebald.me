import { getImageProps } from 'next/image';
import type { PropsWithChildren } from 'react';

import type { VariantProps } from '@/lib/styles.utils';
import { cva } from '@/lib/styles.utils';

const styles = {
  root: cva({
    base: [
      'grid aspect-12/5 w-full grid-rows-2 gap-1.5',
      '[&>[data-slot=bento-tile]:nth-child(1)]:[grid-area:a]',
      '[&>[data-slot=bento-tile]:nth-child(2)]:[grid-area:b]',
      '[&>[data-slot=bento-tile]:nth-child(3)]:[grid-area:c]',
      '[&>[data-slot=bento-tile]:nth-child(4)]:[grid-area:d]',
    ],
    variants: {
      layout: {
        'hero-and-three': [
          'grid-cols-[4fr_3fr_2fr]',
          "[grid-template-areas:'a_b_b'_'a_c_d']",
        ],
        'four-piece': [
          'grid-cols-[2fr_2fr_1fr_1fr]',
          "[grid-template-areas:'a_a_b_b'_'a_a_c_d']",
        ],
        'film-strip': [
          'grid-cols-3 grid-rows-[3fr_1.15fr]',
          "[grid-template-areas:'a_a_a'_'b_c_d']",
        ],
        'center-stage-left': [
          'grid-cols-[2fr_5fr_2fr]',
          "[grid-template-areas:'a_b_c'_'a_b_d']",
        ],
        'center-stage-right': [
          'grid-cols-[2fr_5fr_2fr]',
          "[grid-template-areas:'a_c_d'_'b_c_d']",
        ],
      },
    },
    defaultVariants: {
      layout: 'hero-and-three',
    },
  }),
  tile: cva({
    base: ['group/tile relative overflow-hidden rounded-lg bg-mist-800'],
  }),
  picture: cva({
    base: [
      'object-cover',
      'motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out',
      'motion-safe:group-hover/tile:scale-105',
    ],
  }),
};

export type BentoLayout = NonNullable<
  VariantProps<typeof styles.root>['layout']
>;

export interface BentoProps
  extends PropsWithChildren, VariantProps<typeof styles.root> {
  className?: string;
}

const Root = ({ layout, className, children }: BentoProps) => (
  <span data-slot="bento" className={styles.root({ layout, className })}>
    {children}
  </span>
);

export interface BentoTileProps {
  src: string;
  alt?: string;
  sizes?: string;
  className?: string;
}

const Tile = ({
  src,
  alt = '',
  sizes = '(min-width: 768px) 480px, 66vw',
  className,
}: BentoTileProps) => {
  const { props } = getImageProps({
    src,
    alt,
    fill: true,
    sizes,
    className: styles.picture(),
  });

  return (
    <span data-slot="bento-tile" className={styles.tile({ className })}>
      {/* oxlint-disable-next-line nextjs/no-img-element, jsx-a11y/alt-text -- optimized through `getImageProps`, which spares the page next/image's client code */}
      <img {...props} />
    </span>
  );
};

export const Bento = Object.assign(Root, { Tile });
