'use client';

import { Toast as Primitive } from '@base-ui/react/toast';
import { CheckIcon, WarningIcon, XIcon } from '@phosphor-icons/react/ssr';
import { useEffect } from 'react';

import { cva } from '@/lib/styles.utils';

import { styles as buttonStyles } from './button';

const styles = {
  viewport: cva({
    base: ['z-110', 'fixed inset-x-4 bottom-4'],
  }),
  root: cva({
    base: [
      'ui-panel-light',
      'flex items-center gap-3 py-2 pr-2 pl-4',
      'text-sm text-mist-800',
      // Stack upwards with transforms instead of layout, so the older
      // toasts glide up when a new one arrives instead of jumping
      'absolute bottom-0 left-1/2 w-max max-w-full [--gap:0.5rem]',
      'z-[calc(1000-var(--toast-index))]',
      '[translate:-50%_calc(-1*(var(--toast-offset-y)+var(--toast-index)*var(--gap)))]',
      'transition-[translate,opacity,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
      'data-starting-style:[translate:-50%_150%] data-starting-style:opacity-0',
      'data-ending-style:opacity-0 data-ending-style:scale-95',
      'data-limited:opacity-0',
      '[&_svg]:size-4 [&_svg]:shrink-0',
    ],
  }),
  close: cva({
    base: [
      buttonStyles({ variant: 'icon' }),
      'size-8 bg-transparent text-mist-500',
      'hover:bg-mist-800/10 hover:text-mist-900',
    ],
  }),
};

const manager = Primitive.createToastManager();

export type ToastManager = typeof manager;

const ToastList = () => {
  const { toasts } = Primitive.useToastManager();

  return toasts.map(t => (
    <Primitive.Root key={t.id} toast={t} className={styles.root()}>
      {t.type === 'error' ? (
        <WarningIcon weight="bold" aria-hidden />
      ) : (
        <CheckIcon weight="bold" aria-hidden />
      )}
      <Primitive.Title />
      <Primitive.Close aria-label="Dismiss" className={styles.close()}>
        <XIcon aria-hidden />
      </Primitive.Close>
    </Primitive.Root>
  ));
};

export interface ToastRegionProps {
  onReady: (manager: ToastManager) => void;
}

const ToastRegion = ({ onReady }: ToastRegionProps) => {
  // Runs after the provider's own effect, which subscribes to the manager: a
  // toast added before that is lost
  useEffect(() => onReady(manager), [onReady]);

  return (
    <Primitive.Provider toastManager={manager} timeout={3000}>
      <Primitive.Portal>
        <Primitive.Viewport className={styles.viewport()}>
          <ToastList />
        </Primitive.Viewport>
      </Primitive.Portal>
    </Primitive.Provider>
  );
};

export default ToastRegion;
