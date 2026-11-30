'use client';

import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { type ComponentProps, useContext, useRef } from 'react';

import { CORNERS, rounded } from '../../foundations/corners';
import { ReachContext, useKeyScope, useKeydown } from '../../hooks/key-layer';
import { useFeedback } from '../../providers/feedback';
import { allStops } from '../../utils/stops';
import { cn } from '../../utils/styles';
import { Step } from '../setting/setting';
import { WINDOW_LIGHT, WindowFrame } from '../window/window';
import { tabs as styles } from './tabs.styles';

/**
 * The next or previous tab that can be picked, round past the ends, as
 * a click on it; nothing when there is none
 */
const stepTab = (root: Element | null, by: number): HTMLElement | null => {
  if (!root) return null;
  const list = [
    ...root.querySelectorAll<HTMLElement>('[role=tab]:not([disabled])'),
  ];
  const at = list.findIndex(tab => tab.ariaSelected === 'true');
  const next = list[(at + by + list.length) % list.length];
  if (!next) return null;
  next.click();
  return next;
};

/** Which of the open page's stops has the focus, row by row as its form's */
const focusedRow = () => {
  const page = document.activeElement?.closest('[data-slot=tab-panel]');
  if (!page) return null;
  const at = allStops(page).indexOf(document.activeElement as HTMLElement);
  return at < 0 ? null : at;
};

/**
 * The focus to that stop of the tab's page, or its last, once the page is
 * open: Base UI opens it a frame or two after the tab is picked
 */
const focusRow = (tab: HTMLElement, row: number, frames = 6) => {
  const page = document.getElementById(tab.getAttribute('aria-controls') ?? '');
  if (!page || page.inert) {
    if (frames > 0) requestAnimationFrame(() => focusRow(tab, row, frames - 1));
    return;
  }
  const stops = allStops(page);
  // A page with no stops: the tab, so the focus is never lost
  (stops[Math.min(row, stops.length - 1)] ?? tab).focus({
    preventScroll: true,
  });
};

/** The keys that switch the tab, and which way, by `keys` */
const STEPS: Record<NonNullable<TabsProps['keys']>, Record<string, -1 | 1>> = {
  arrows: { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 },
  // A pad's shoulder buttons, on a keyboard Q and E: the arrows are the
  // rows' (a form's steppers), as in a game's options
  shoulders: { q: -1, Q: -1, e: 1, E: 1 },
};

export interface TabsProps extends Omit<
  BaseTabs.Root.Props,
  'className' | 'render' | 'onValueChange'
> {
  /** The active tab's value (controlled) */
  value?: BaseTabs.Tab.Value;
  /** The tab active at first (uncontrolled); the first one by default */
  defaultValue?: BaseTabs.Tab.Value;
  onValueChange?: (value: BaseTabs.Tab.Value) => void;
  /**
   * Keys that switch the tab from anywhere on the screen, as in a game
   * where no tab has focus; they wrap around. `arrows`: Left and Right
   * (or A and D), where nothing else on the screen uses them (a list);
   * `shoulders`: Q and E, a pad's shoulder buttons, where the rows take
   * Left and Right (a form of steppers). Arrow keys on a focused tab work
   * either way. None by default
   */
  keys?: 'arrows' | 'shoulders';
  className?: string;
}

/**
 * A window with pages: the panel is the window, and the tabs hang from
 * its top left as folder tabs, drawn in the window's layers; the current
 * one opens into it. Arrows at the row's ends switch them. Built on Base
 * UI's Tabs (roles, focus, arrow keys); `keys` adds the game's global
 * left and right.
 */
export const Tabs = ({
  keys,
  className,
  onValueChange,
  children,
  ...props
}: TabsProps) => {
  const play = useFeedback();
  const ref = useRef<HTMLDivElement>(null);
  // A boolean from an untyped caller (the old `keys`) turns nothing on
  const steps = typeof keys === 'string' ? STEPS[keys] : undefined;
  const { holds } = useKeyScope('tabs', ref, Boolean(steps));
  useKeydown(event => {
    // Another tabs on this layer has the keys
    if (!holds() || !steps) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const by = steps[event.key];
    if (!by) return;
    // The focus in the page goes to the same row of the next one
    const row = ref.current?.contains(document.activeElement)
      ? focusedRow()
      : null;
    const tab = stepTab(ref.current, by);
    if (!tab) return;
    event.preventDefault();
    if (row !== null) focusRow(tab, row);
  }, Boolean(steps));
  return (
    <BaseTabs.Root
      ref={ref}
      data-slot="tabs"
      className={styles.root({ className })}
      onValueChange={value => {
        play('move');
        onValueChange?.(value);
      }}
      {...props}
    >
      {children}
    </BaseTabs.Root>
  );
};

export interface TabListProps extends Omit<
  BaseTabs.List.Props,
  'className' | 'render'
> {
  className?: string;
}

/** The row of tabs; give it an accessible name with `aria-label` */
export const TabList = ({ className, ...props }: TabListProps) => {
  const ref = useRef<HTMLDivElement>(null);
  // For a pointer; the keys switch the tabs already
  const arrow = (by: -1 | 1) => (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      className={styles.arrow()}
      onClick={() => stepTab(ref.current, by)}
    >
      <Step points={by < 0 ? 'left' : 'right'} />
    </button>
  );
  return (
    <div ref={ref} className={styles.row({ className })}>
      {arrow(-1)}
      <BaseTabs.List
        data-slot="tab-list"
        className={styles.list()}
        {...props}
      />
      {arrow(1)}
    </div>
  );
};

export interface TabProps extends Omit<
  BaseTabs.Tab.Props,
  'className' | 'render'
> {
  className?: string;
}

/** The rings of a window tab, as the window's: ink, frame, inner line */
const RINGS = ['var(--bui-ink)', 'var(--t-frame)', 'var(--t-inner)'];

/**
 * The feet's pixels, three by three, the left one: the frame's row, the
 * inner line's and the light row, each run on under the tab's columns
 * to where it turns up (the inner line's column on the frame's row)
 */
const foot = (side: 'left' | 'right') => ({
  [side]: 0,
  background: [
    `linear-gradient(var(--bui-frame-inner), var(--bui-frame-inner)) ${side === 'left' ? 'right' : 'left'} top / calc(100% / 3) calc(100% / 3) no-repeat`,
    'linear-gradient(to bottom, var(--bui-frame) calc(100% / 3), var(--bui-frame-inner) 0 calc(200% / 3), var(--bui-surface-light) 0)',
  ].join(', '),
});

/** The face's and its light's box: inside the rings, down to the panel */
const FACE_INSET = 'var(--t-ring) var(--t-ring) var(--t-below, 0)';

/** One tab; its `value` names the `TabPanel` it shows */
export const Tab = ({ className, children, ...props }: TabProps) => (
  <BaseTabs.Tab
    data-slot="tab"
    className={styles.tab({ className })}
    {...props}
  >
    {RINGS.map((colour, i) => (
      <span
        key={colour}
        aria-hidden
        className={styles.ring()}
        style={{
          inset: `calc(var(--px) * ${i}) calc(var(--px) * ${i}) 0`,
          backgroundColor: colour,
          clipPath: rounded(CORNERS[i]!, '--px', 'top'),
        }}
      />
    ))}
    <span aria-hidden className={styles.face()} style={{ inset: FACE_INSET }} />
    <span
      aria-hidden
      className={styles.light()}
      style={{
        inset: FACE_INSET,
        ...WINDOW_LIGHT,
      }}
    />
    <span aria-hidden className={styles.foot()} style={foot('left')} />
    <span aria-hidden className={styles.foot()} style={foot('right')} />
    <span className={styles.label()}>{children}</span>
  </BaseTabs.Tab>
);

/**
 * A page as Base UI renders it, kept when not open: not `hidden`, which
 * would take its room, but unseen (`data-shut`, in the styles) and out of
 * reach of the keys from the moment it closes, as Base UI makes it
 * `inert`. A page inside a page out of reach is out of reach too
 */
const Page = ({
  children,
  ...page
}: ComponentProps<'div'> & { inert?: boolean }) => {
  const open = useContext(ReachContext) && !page.inert;
  return (
    <div {...page} hidden={undefined} data-shut={page.inert || undefined}>
      <ReachContext value={open}>{children}</ReachContext>
    </div>
  );
};
const renderPage: BaseTabs.Panel.Props['render'] = page => <Page {...page} />;

export interface TabPanelProps extends Omit<
  BaseTabs.Panel.Props,
  'className' | 'render'
> {
  className?: string;
}

/**
 * What a tab shows, by the same `value`: the window itself. A `Legend`
 * last in it sits along its bottom edge
 */
export const TabPanel = ({ className, children, ...props }: TabPanelProps) => (
  <BaseTabs.Panel
    data-slot="tab-panel"
    className={styles.panel()}
    // Every page stays, stacked in one place, the others unseen and out
    // of reach: the window takes the size of its largest page and keeps
    // it as the tabs turn, as a game's window does
    keepMounted
    render={renderPage}
    {...props}
  >
    <WindowFrame className={cn('min-h-0 w-full flex-1', className)}>
      {children}
    </WindowFrame>
  </BaseTabs.Panel>
);
