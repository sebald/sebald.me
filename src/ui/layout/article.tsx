import { getImageProps } from 'next/image';
import type { AriaAttributes, PropsWithChildren } from 'react';

import { cva } from '@/lib/styles.utils';
import { Headline } from '@/ui/headline';
import type { HeadlineProps } from '@/ui/headline';
import { PixelImage } from '@/ui/pixel-image';
import type { PixelImageProps } from '@/ui/pixel-image';

const styles = {
  root: cva({
    base: ['flex flex-col'],
  }),
  header: cva({
    base: ['flex flex-col pb-8'],
  }),
  title: cva({
    base: ['flex flex-col'],
  }),
  content: cva({
    base: ['prose'],
  }),
  image: cva({
    base: [
      // Edge to edge on phones with the same gap above and below (40px),
      // rounded inside the column from `md` up
      'mt-2 mb-10 md:mt-0 md:mb-14',
      '-mx-content-padding w-[calc(100%+var(--spacing-content-padding)*2)] rounded-none',
      'md:mx-0 md:w-full md:rounded-2xl',
    ],
  }),
};

interface HeaderProps extends PropsWithChildren, AriaAttributes {
  className?: string;
}

const Header = ({ children, className, ...ariaProps }: HeaderProps) => (
  <header className={styles.header({ className })} {...ariaProps}>
    {children}
  </header>
);

interface TitleProps extends HeadlineProps {}

const Title = ({ children, ...props }: TitleProps) => (
  <div className={styles.title()}>
    <Headline {...props}>{children}</Headline>
  </div>
);

interface ContentProps extends PropsWithChildren, AriaAttributes {
  className?: string;
}

const Content = ({ children, className, ...ariaProps }: ContentProps) => (
  <div className={styles.content({ className })} {...ariaProps}>
    {children}
  </div>
);

interface ImageSectionProps {
  src: string | Pick<PixelImageProps, 'src' | 'poster' | 'still' | 'hotspots'>;
  aspect?: string;
}

const ImageSection = ({ src, aspect = '5/2' }: ImageSectionProps) => {
  if (typeof src === 'object') {
    return (
      <PixelImage
        src={src.src}
        poster={src.poster}
        still={src.still}
        hotspots={src.hotspots}
        aspect={aspect}
        className={styles.image()}
      />
    );
  }

  const { props } = getImageProps({
    src,
    alt: '',
    fill: true,
    loading: 'eager',
    fetchPriority: 'high',
    sizes: '(min-width: 768px) 720px, 100vw',
    className: 'object-cover',
  });

  return (
    <div
      className={styles.image({
        className: 'relative overflow-hidden',
      })}
      style={{ aspectRatio: aspect }}
      aria-hidden="true"
    >
      {/* oxlint-disable-next-line nextjs/no-img-element, jsx-a11y/alt-text -- optimized through `getImageProps`, which spares the page next/image's client code */}
      <img {...props} />
    </div>
  );
};

interface RootProps extends PropsWithChildren, AriaAttributes {
  className?: string;
}

const Root = ({ children, className, ...ariaProps }: RootProps) => (
  <article className={styles.root({ className })} {...ariaProps}>
    {children}
  </article>
);

export const Article = Object.assign(Root, {
  Header,
  Title,
  Image: ImageSection,
  Content,
});
