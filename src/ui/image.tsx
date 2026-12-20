import { Image as FumaImage } from 'fumadocs-core/framework';
import type { ComponentProps } from 'react';

import { cva } from '@/lib/styles.utils';
import { Figure } from '@/ui/figure';

const style = {
  image: cva({
    base: ['rounded-lg'],
  }),
};

export interface ImageProps extends ComponentProps<typeof FumaImage> {
  title?: string;
  alt: string;
}

export const Image = ({ title, alt, className, ...props }: ImageProps) => {
  const img = (
    <FumaImage {...props} alt={alt} className={style.image({ className })} />
  );

  return title ? <Figure caption={title}>{img}</Figure> : img;
};
