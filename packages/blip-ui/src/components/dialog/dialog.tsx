'use client';

import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';

import { KeyLayerContext, useKeyLayer } from '../../hooks/key-layer';
import { useFeedback } from '../../providers/feedback';
import { useStage } from '../../providers/pixels';
import { PartsContext, type PartsValue } from '../parts/parts';
import { WindowFrame } from '../window/window';
import { dialog as styles } from './dialog.styles';
import { ScrollContent } from './scroll-content';

const Description = (props: object) => (
  <BaseDialog.Description render={<div />} {...props} />
);

const PARTS: PartsValue = { title: BaseDialog.Title, content: Description };

/** No title of its own: a page's is a heading, as the dialog has many pages and one name */
const PAGE_PARTS: PartsValue = { content: ScrollContent };

export interface DialogProps {
  /** Whether it is open (controlled) */
  open?: boolean;
  /**
   * Whether it is open at first (uncontrolled)
   * @default false
   */
  defaultOpen?: boolean;
  /** It opens or closes: Escape, a tap outside, or a part asking */
  onOpenChange?: (open: boolean) => void;
  /**
   * `alertdialog` asks before something that cannot be undone: a tap
   * outside does not close it, only Escape or an answer does
   * @default 'dialog'
   */
  role?: 'dialog' | 'alertdialog';
  /**
   * How much of the stage it takes
   * @default 'default'
   */
  size?: 'default' | 'large';
  /** Its parts: a `Title` (it names the dialog), `Content`, `Actions`, a `Legend` */
  children: ReactNode;
  className?: string;
}

interface LayerProps extends DialogProps {
  'aria-label'?: string;
}

/** What every dialog does; its window is the caller's */
const Layer = ({
  open,
  defaultOpen = false,
  onOpenChange,
  role = 'dialog',
  size,
  className,
  children,
  'aria-label': label,
}: LayerProps) => {
  const play = useFeedback();
  const [inner, setInner] = useState(defaultOpen);
  const shown = open ?? inner;
  const layer = useKeyLayer(shown);
  const popup = useRef<HTMLDivElement>(null);
  // When it was shown: an Esc that opened it (heard by this dialog's own
  // dismiss listener, attached while that same key was still on its way)
  // is not one that closes it
  const openedAt = useRef(0);
  useLayoutEffect(() => {
    if (shown) openedAt.current = performance.now();
  }, [shown]);

  const stage = useStage();

  return (
    <BaseDialog.Root
      open={shown}
      // Modal: the focus stays in it, and a tap anywhere else (a corner
      // control) only closes it; the page holds still while it is open
      modal
      disablePointerDismissal={role === 'alertdialog'}
      onOpenChange={(next, details) => {
        if (
          !next &&
          details.reason === 'escape-key' &&
          details.event.timeStamp <= openedAt.current
        ) {
          details.cancel();
          return;
        }
        if (
          !next &&
          (details.reason === 'escape-key' ||
            details.reason === 'outside-press')
        )
          play('back');
        setInner(next);
        onOpenChange?.(next);
      }}
    >
      {stage !== null && (
        <BaseDialog.Portal
          container={stage}
          data-slot="dialog"
          className={styles.root()}
        >
          <BaseDialog.Popup
            ref={popup}
            role={role}
            aria-label={label}
            // On the window, not its first button: the keys pick, so a
            // focus ring on an item would only be a second cursor
            initialFocus={popup}
            className={styles.popup({ size, className })}
          >
            <KeyLayerContext value={layer}>{children}</KeyLayerContext>
          </BaseDialog.Popup>
        </BaseDialog.Portal>
      )}
    </BaseDialog.Root>
  );
};

/**
 * A window over the stage: the stage dimmed down to the bar of
 * controls, the window in the middle, drawn as a `Window` is. While it
 * is open it has the keys (the screen under it hears none) and the
 * focus; Escape or a tap outside closes it, and sounds like going back.
 * Modal: a tap on a control under it only closes it, and the page holds
 * still.
 * Place it anywhere inside the stage: it covers the stage, not its
 * parent. Built on Base UI's Dialog.
 */
export const Dialog = ({ children, ...props }: DialogProps) => (
  <Layer {...props}>
    <PartsContext value={PARTS}>
      <WindowFrame>{children}</WindowFrame>
    </PartsContext>
  </Layer>
);

export interface TabsDialogProps extends Omit<DialogProps, 'role'> {
  /** What the pages are together ("Office guide"): it names the dialog, as no title is seen round the tabs */
  'aria-label': string;
  /** One `Tabs`, with a `TabPanel` per page */
  children: ReactNode;
}

/**
 * A `Dialog` with pages: it does all a `Dialog` does, and its window is
 * the `Tabs`' in it. The tabs are as wide as the dialog; a page whose
 * `Content` is higher than the stage scrolls in its panel, by wheel,
 * touch, the arrows and Page Up and Page Down.
 */
export const TabsDialog = ({
  className,
  children,
  ...props
}: TabsDialogProps) => (
  <Layer {...props} className={styles.tabs({ className })}>
    <PartsContext value={PAGE_PARTS}>{children}</PartsContext>
  </Layer>
);
