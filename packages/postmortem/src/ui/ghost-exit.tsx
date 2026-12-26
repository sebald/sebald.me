'use client';

import { useReducedMotion } from '@sebald/blip-ui';
import {
  createContext,
  type ReactNode,
  type RefObject,
  use,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { GHOST, type GhostPose } from '../assets/manifest';
import { GONE, type Level, leavesFrom } from './ghost-dissolve';
import { GhostPicture, useLevel } from './ghost-picture';
import { artUnit } from './sprite';

interface Left {
  /** Another one each time it leaves */
  id: number;
  pose: GhostPose;
  level: Level;
  /** In CSS pixels from the stage's corner */
  x: number;
  y: number;
  width: number;
}

interface Exits {
  left: Left | null;
  come: () => void;
  leave: (figure: Element, pose: GhostPose, level: Level) => void;
}

const ExitsContext = createContext<Exits>({
  left: null,
  come: () => {},
  leave: () => {},
});

/**
 * Whoever shows the ghost drops it with the press that sends it away, and
 * play goes on: its way out is kept here, above them all
 */
export const GhostExits = ({
  stage,
  children,
}: {
  stage: RefObject<HTMLElement | null>;
  children: ReactNode;
}) => {
  const reduced = useReducedMotion();
  const [left, setLeft] = useState<Left | null>(null);
  const count = useRef(0);
  const exits = useMemo(
    (): Exits => ({
      left,
      come: () => setLeft(null),
      leave: (figure, pose, level) => {
        const root = stage.current?.getBoundingClientRect();
        if (!root || reduced || level === GONE) return;
        const { left: x, top: y, width } = figure.getBoundingClientRect();
        count.current += 1;
        setLeft({
          id: count.current,
          pose,
          level,
          x: x - root.left,
          y: y - root.top,
          width,
        });
      },
    }),
    [left, reduced, stage],
  );
  return <ExitsContext value={exits}>{children}</ExitsContext>;
};

/** For a ghost on show: it takes the place of one still leaving, and leaves itself as it is dropped */
export const useGhostExit = (
  figure: RefObject<Element | null>,
  pose: GhostPose | undefined,
  level: Level,
) => {
  const { come, leave } = use(ExitsContext);
  const comes = useEffectEvent(come);
  const leaves = useEffectEvent(() => {
    if (figure.current && pose) leave(figure.current, pose, level);
  });
  useLayoutEffect(() => {
    comes();
    return () => leaves();
  }, []);
};

const Leaving = ({ left }: { left: Left }) => {
  const level = useLevel(leavesFrom(left.level));
  if (level === GONE) return null;
  return (
    <span
      aria-hidden
      data-slot="ghost-leaving"
      className="pointer-events-none absolute top-0 left-0 z-30"
      style={{
        ...artUnit(`${left.width / GHOST.width}px`),
        translate: `${left.x}px ${left.y}px`,
        width: left.width,
        height: (left.width * GHOST.height) / GHOST.width,
      }}
    >
      <GhostPicture pose={left.pose} level={level} />
    </span>
  );
};

/** The ghost on its way out, placed in the stage; a press goes through it */
export const LeavingGhost = () => {
  const { left } = use(ExitsContext);
  return left && <Leaving key={left.id} left={left} />;
};
