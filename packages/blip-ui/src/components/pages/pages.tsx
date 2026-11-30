'use client';

import { type ComponentProps, type ReactNode, createContext, use } from 'react';

import { ReachContext } from '../../hooks/key-layer';
import { pages as styles } from './pages.styles';

const PagesContext = createContext<string | undefined>(undefined);

/**
 * A page kept while it is not open: its room held, unseen, `inert`, and
 * out of reach of the keys, so a menu or a form on it takes none. Inside
 * a page out of reach it is out of reach too. Also a `TabPanel`'s
 */
export const StackedPage = ({
  shut,
  children,
  ...props
}: ComponentProps<'div'> & { shut: boolean }) => {
  const open = use(ReachContext) && !shut;
  return (
    <div {...props} inert={shut || undefined} data-shut={shut || undefined}>
      <ReachContext value={open}>{children}</ReachContext>
    </div>
  );
};

export interface PagesProps {
  /** The open page, by its `value` */
  value: string;
  /** Its `Page`s */
  children: ReactNode;
  className?: string;
}

/**
 * A window's rows in pages, one open at a time: options by kind, the
 * open one picked by tabs or a menu beside. Every page stays, stacked in
 * one place, so the window takes the size of the largest and keeps it,
 * and what follows them (a `Form`'s `Actions`) stays put. Put it in a
 * `Form`, around the fields that change with the page
 */
export const Pages = ({ value, children, className }: PagesProps) => (
  <PagesContext value={value}>
    <div data-slot="pages" className={styles.root({ className })}>
      {children}
    </div>
  </PagesContext>
);

export interface PageProps {
  /** Names it, for the `Pages`' `value` */
  value: string;
  /** Its rows: `Field`s, as a `Form`'s */
  children: ReactNode;
  className?: string;
}

/** One page of `Pages`: its rows, seen while it is the open one */
export const Page = ({ value, children, className }: PageProps) => (
  <StackedPage
    data-slot="page"
    shut={use(PagesContext) !== value}
    className={styles.page({ className })}
  >
    {children}
  </StackedPage>
);
