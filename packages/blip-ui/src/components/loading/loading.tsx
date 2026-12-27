'use client';

import { type CSSProperties, useMemo } from 'react';

import { DOTS } from './dots';
import { loading } from './loading.styles';
import { type LoadingPicture, cuesOf } from './picture';

/** One picture of a round */
const PICTURE_MS = 100;

/** A fast load never shows it: that would only be a flash */
const WAIT_MS = 500;

/** Long enough to read a line twice */
const LINE_MS = 4000;

/** None, one, two, three. A line's time holds whole rounds, so each begins with none */
const DOTS_MS = LINE_MS / 2;

export interface LoadingProps {
  /**
   * What moves, such as `FULL_WEEK` or a game's own. Without one, three dots.
   * A constant, not made anew at each render
   */
  picture?: LoadingPicture;
  /**
   * What a screen reader hears
   * @default 'Loading'
   */
  children?: string;
  /**
   * Short lines under the picture, 29 letters at most, that take turns. The
   * best one first: many see no other. Three moving dots follow each, so they
   * end without a full stop. A screen reader hears `children` instead
   */
  lines?: readonly string[];
  className?: string;
}

/**
 * The game is not there yet: a moving picture in the middle of what holds it,
 * about a third of its height and 300 px at most. It comes after half a second,
 * so a fast load never shows it, and it needs no script, so it moves in the server's page.
 * It says nothing about how far the loading is.
 */
export const Loading = ({
  picture = DOTS,
  children = 'Loading',
  lines = [],
  className,
}: LoadingProps) => {
  const { width, height, length, start = 0, still } = picture;
  const round = lines.length * LINE_MS;
  const cues = useMemo(() => cuesOf(picture), [picture]);
  /**
   * When picture `t` has its turn, with `start` as the first one seen after the
   * wait. Never above zero, or every part would show until its first turn
   */
  const turn = (t: number) => {
    const ahead = t - start + WAIT_MS / PICTURE_MS + length;
    return `${((ahead % length) - length) * PICTURE_MS}ms`;
  };
  return (
    <div
      role="status"
      data-slot="loading"
      className={loading.root({ className })}
      style={{ animationDelay: `${WAIT_MS}ms` }}
    >
      <span className="sr-only">{children}</span>
      <svg
        aria-hidden
        viewBox={`0 0 ${width} ${height}`}
        shapeRendering="crispEdges"
        className={loading.picture()}
        style={{ '--columns': width, '--rows': height } as CSSProperties}
      >
        {cues.map(({ shape, x, y, from, to }) => {
          const always = to - from === length;
          return (
            <g
              key={`${from} ${x} ${y} ${shape.join()}`}
              transform={`translate(${x} ${y})`}
              className={
                always
                  ? undefined
                  : loading.cue({ still: from <= still && still < to })
              }
              // Two half rounds that overlap from its first picture to its last:
              // keyframes for each length of time would be most of the kit's CSS
              style={
                always
                  ? undefined
                  : {
                      animationDuration: `${length * PICTURE_MS}ms`,
                      animationDelay: `${turn(from)}, ${turn(to + length / 2)}`,
                    }
              }
            >
              {shape.map(([colour, path], i) => (
                <path
                  key={i}
                  d={path}
                  style={{ fill: `var(--bui-${colour})` }}
                />
              ))}
            </g>
          );
        })}
      </svg>
      {lines.length > 0 && (
        <div aria-hidden className={loading.lines()}>
          {lines.map((line, i) => (
            <span
              key={line}
              className={loading.line({
                turns: lines.length > 1,
                still: i === 0,
              })}
              // Two half rounds that overlap for its turn, as for the picture
              style={{
                animationDuration: `${round}ms`,
                animationDelay: `${WAIT_MS + i * LINE_MS - round}ms, ${WAIT_MS + (i + 1) * LINE_MS - 1.5 * round}ms`,
              }}
            >
              {line}
              <span
                className={loading.dots()}
                style={{
                  animationDuration: `${DOTS_MS}ms`,
                  animationDelay: `${WAIT_MS - DOTS_MS}ms`,
                }}
              >
                ...
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
