import type { Route } from 'next';
import type { LinkProps as NextLinkProps } from 'next/link';
import NextLink from 'next/link';

import type { VariantProps } from '@/lib/styles.utils';
import { cva } from '@/lib/styles.utils';

export const styles = cva({
  base: [
    'inline-flex items-center gap-1.5',
    'transition-all duration-150',
    'outline-none focus-visible:ui-focus',
  ],
  variants: {
    variant: {
      // Text links hang into the margin, so the text lines up, not the padding
      default: [
        'px-1 -mx-1 rounded-lg',
        'text-link font-medium',
        'underline decoration-link/15 underline-offset-3',
        'hover:decoration-link/75',
      ],
      inherit: [
        'px-1 -mx-1 rounded-lg',
        'text-inherit decoration-inherit',
        'hover:text-link hover:decoration-link',
      ],
      icon: [
        'justify-center no-underline',
        'size-11 rounded-full',
        'bg-mist-800 text-mist-400',
        'hover:bg-mist-500/50 hover:text-mist-50',
        '[&_svg]:size-4.5',
      ],
      plain: '',
      // A title whose link covers its whole entry, up to the nearest
      // positioned parent: a press anywhere on the entry follows it, and the
      // title answers the pointer and the focus ring frames the entry
      stretched: [
        'text-inherit',
        'underline decoration-transparent underline-offset-3',
        'hover:text-link hover:decoration-link',
        "after:absolute after:-inset-2 after:rounded-xl after:content-['']",
        'focus-visible:outline-none focus-visible:after:ui-focus',
      ],
    },
  },
  defaultVariants: { variant: 'default' },
});

export interface LinkProps
  extends
    VariantProps<typeof styles>,
    Omit<NextLinkProps<'a'>, 'style' | 'href'> {
  href: NextLinkProps<'a'>['href'] | string;
}

// Other sites, and files like `/rss.xml` or `/notes/x.md`: Next.js would
// prefetch those as if they were pages
export const isPlainHref = (href: string) =>
  /^(https?:|\/\/|mailto:)/.test(href) || /\.[a-z]+$/.test(href);

export const Link = ({
  variant,
  children,
  href,
  target,
  rel,
  className,
  ...props
}: LinkProps) => {
  const Component =
    typeof href === 'string' && isPlainHref(href) ? 'a' : NextLink;

  const externalProps =
    target === '_blank'
      ? { target: '_blank', rel: rel || 'noopener noreferrer' }
      : { target, rel };

  return (
    <Component
      {...props}
      {...externalProps}
      href={href as Route}
      className={styles({ variant, className })}
    >
      {children}
    </Component>
  );
};
