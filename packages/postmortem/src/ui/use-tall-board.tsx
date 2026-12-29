'use client';

import { usePixels } from '@sebald/blip-ui';
import {
  createContext,
  type PropsWithChildren,
  useContext,
  useMemo,
  useState,
} from 'react';

import {
  keepsBoard,
  STAGE_WIDTH,
  type TallBoard,
  tallBoard,
  type TallPage,
} from './tall-board';
import { useDevicePixelRatio } from './use-device-pixel-ratio';

const Kept = createContext<TallBoard | null>(null);

const usePage = (): TallPage => {
  const { scale, rows } = usePixels();
  const dpr = useDevicePixelRatio();
  return useMemo(
    () => ({ width: STAGE_WIDTH * scale, height: rows * scale, dpr }),
    [scale, rows, dpr],
  );
};

/**
 * One size for a board as long as it is open: what is in it has the size
 * from when it opened, though the page gets a little lower or higher
 * (`keepsBoard`). The statements alone take or give the difference, and show
 * as many as the page has to as it is now
 */
export const TallBoardKept = ({
  size,
  children,
}: PropsWithChildren<{
  /** Cells a side */
  size: number;
}>) => {
  const page = usePage();
  const [decided, setDecided] = useState(page);
  const on = keepsBoard(decided, page) ? decided : page;
  if (on !== decided) setDecided(on);
  const board = useMemo(
    () => ({
      ...tallBoard(on, size),
      needed: tallBoard(page, size).needed,
    }),
    [on, page, size],
  );
  return <Kept value={board}>{children}</Kept>;
};

/** Outside an open board (the result's ghost) it is the page's as it is now */
export const useTallBoard = (): TallBoard => {
  const kept = useContext(Kept);
  const page = usePage();
  return kept ?? tallBoard(page);
};
