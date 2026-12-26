import { getImageProps } from 'next/image';

import { cva } from '@/lib/styles.utils';

const styles = {
  root: cva({
    base: [
      'relative block size-12 shrink-0 overflow-hidden sm:size-24',
      'rounded-xl sm:rounded-2xl',
      'ui-lit bg-mist-800',
    ],
  }),
  image: cva({
    base: ['size-full object-cover'],
    variants: {
      pixelated: { true: '[image-rendering:pixelated]', false: '' },
    },
  }),
};

export interface AppIconProps {
  src: string;
  alt?: string;
  /** Pixel art in its own size: served as it is and scaled with hard edges */
  pixelated?: boolean;
  className?: string;
}

export const AppIcon = ({
  src,
  alt = '',
  pixelated = false,
  className,
}: AppIconProps) => {
  const { props } = getImageProps({
    src,
    alt,
    width: 96,
    height: 96,
    unoptimized: pixelated,
    className: styles.image({ pixelated }),
  });

  return (
    <span data-slot="app-icon" className={styles.root({ className })}>
      {/* oxlint-disable-next-line nextjs/no-img-element, jsx-a11y/alt-text -- through `getImageProps`, which spares the page next/image's client code */}
      <img {...props} />
    </span>
  );
};
