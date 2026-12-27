import { BitmapText } from '@sebald/blip-ui';
import type { CSSProperties } from 'react';

import { LAYOUT } from '../lib/stage';
import { PALETTE } from './palette';
import { px } from './stage';
import { cn } from './styles.utils';

const SPARKLE = [
  '....#....',
  '...#*#...',
  '...#+#...',
  '.###+###.',
  '#*++*++*#',
  '.###+###.',
  '...#+#...',
  '...#*#...',
  '....#....',
];

const SPARKLE_FILL: Record<string, string> = {
  '*': PALETTE.spark,
  '+': PALETTE.goldLight,
  '#': PALETTE.ink,
};

const SPARKLES = [
  { x: -0.04, y: 0.1, delay: 520 },
  { x: 1.02, y: 0.05, delay: 640 },
  { x: 0.98, y: 0.95, delay: 760 },
  { x: 0.03, y: 0.9, delay: 880 },
] as const;

const Sparkle = ({ style }: { style: CSSProperties }) => (
  <svg
    aria-hidden
    viewBox="0 0 9 9"
    shapeRendering="crispEdges"
    className="absolute -translate-1/2 animate-call-sparkle motion-reduce:hidden"
    style={{ width: px(9), height: px(9), ...style }}
  >
    {SPARKLE.flatMap((row, y) =>
      [...row].map((cell, x) =>
        cell === '.' ? null : (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={1}
            height={1}
            fill={SPARKLE_FILL[cell]}
          />
        ),
      ),
    )}
  </svg>
);

const LINE = { from: 380, each: 50 } as const;

const SAG = { from: 650, each: 90 } as const;

export type Call = 'win' | 'flawless' | 'lose' | 'offline';

export interface RoundCallProps {
  call: Call;
  className?: string;
  style?: CSSProperties;
}

export const RoundCall = ({ call, className, style }: RoundCallProps) => {
  if (call === 'lose' || call === 'offline') {
    return (
      <div
        data-slot="round-call"
        className={cn(
          'animate-call-drop motion-reduce:animate-none',
          className,
        )}
        style={style}
      >
        <BitmapText
          variant="neutral"
          size="large"
          className={cn(
            // A step lighter than the kit's grey, for the darkened room
            '[--t-light:var(--bui-text-bright)] [--t-main:var(--bui-neutral-light)] [--t-shade:var(--bui-neutral)]',
            '[--sag:2px] [&>:nth-child(even)]:[--sag:4px]',
            '*:animate-call-sag *:motion-reduce:animate-none',
            '*:[animation-delay:calc(var(--sag-from)+var(--i)*var(--sag-each))]',
          )}
          style={
            {
              '--sag-from': `${SAG.from}ms`,
              '--sag-each': `${SAG.each}ms`,
            } as CSSProperties
          }
        >
          {call === 'offline' ? 'OFFLINE' : 'YOU LOSE'}
        </BitmapText>
      </div>
    );
  }
  return (
    <div
      data-slot="round-call"
      className={cn('relative grid justify-items-center', className)}
      style={style}
    >
      <BitmapText
        size="large"
        className="animate-call-slam motion-reduce:animate-none"
      >
        YOU WIN
      </BitmapText>
      {call === 'flawless' && (
        <>
          <BitmapText
            variant="spark"
            className={cn(
              '*:animate-bui-appear *:motion-reduce:animate-none',
              '*:[animation-delay:calc(var(--line-from)+var(--i)*var(--line-each))]',
            )}
            style={
              {
                marginTop: px(LAYOUT.call.line),
                '--line-from': `${LINE.from}ms`,
                '--line-each': `${LINE.each}ms`,
              } as CSSProperties
            }
          >
            FLAWLESS
          </BitmapText>
          {SPARKLES.map(({ x, y, delay }, i) => (
            <Sparkle
              key={i}
              style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                animationDelay: `${delay}ms`,
              }}
            />
          ))}
        </>
      )}
    </div>
  );
};
