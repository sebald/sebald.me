'use client';

import { type ComponentProps, type ReactNode, createContext, use } from 'react';

import { ReachContext } from '../../hooks/key-layer';
import { formPages as styles } from './form-pages.styles';

const FormPagesContext = createContext<string | undefined>(undefined);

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

export interface FormPagesProps {
  /** The open page, by its `value` */
  value: string;
  /** Its `FormPage`s */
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
export const FormPages = ({ value, children, className }: FormPagesProps) => (
  <FormPagesContext value={value}>
    <div data-slot="form-pages" className={styles.root({ className })}>
      {children}
    </div>
  </FormPagesContext>
);

export interface FormPageProps {
  /** Names it, for the `FormPages`' `value` */
  value: string;
  /** Its rows: `Field`s, as a `Form`'s */
  children: ReactNode;
  className?: string;
}

/** One page of `FormPages`: its rows, seen while it is the open one */
export const FormPage = ({ value, children, className }: FormPageProps) => (
  <StackedPage
    data-slot="form-page"
    shut={use(FormPagesContext) !== value}
    className={styles.page({ className })}
  >
    {children}
  </StackedPage>
);
