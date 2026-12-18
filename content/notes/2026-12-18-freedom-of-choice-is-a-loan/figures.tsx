import type { PropsWithChildren, ReactNode } from 'react';

import { Figure } from '@/ui/figure';
import { Text } from '@/ui/text';

import type { RevealPhase } from './reveal';
import { RevealSvg } from './reveal';

// Drawing helpers
// ---------------
// Each chart is laid out once in a 580 wide space and drawn twice: as it is
// for phones, and stretched sideways to 760 for wider screens, so it can
// take more of the column without growing taller. Only x positions
// stretch, the text keeps its size. Font sizes are user units, so the text
// scales with the drawing.
const LAYOUT = 580;
const WIDE = 760;

// Positions along x, in the layout's units, for a drawing `width` wide
type Sx = (x: number) => number;
const stretch =
  (width: number): Sx =>
  x =>
    (x * width) / LAYOUT;

interface ChartProps {
  label: string;
  height: number;
  /**
   * What the drawing shows, read out instead of it
   */
  alt: string;
  /**
   * How it draws in, see `reveal.tsx`
   */
  phases: RevealPhase[];
  draw: (sx: Sx, width: number) => ReactNode;
}

const Chart = ({ label, height, alt, phases, draw }: ChartProps) => (
  <Figure>
    <div className="mx-auto grid w-full gap-2 md:w-4/5">
      <Text as="span" size="caption" variant="muted">
        {label}
      </Text>
      {/* Only one of the two is displayed, the other is not read out */}
      <RevealSvg
        width={LAYOUT}
        height={height}
        alt={alt}
        phases={phases}
        className="h-auto w-full md:hidden"
      >
        {draw(stretch(LAYOUT), LAYOUT)}
      </RevealSvg>
      <RevealSvg
        width={WIDE}
        height={height}
        alt={alt}
        phases={phases}
        className="hidden h-auto w-full md:block"
      >
        {draw(stretch(WIDE), WIDE)}
      </RevealSvg>
    </div>
  </Figure>
);

// What draws in: clipped by a rect the reveal scales from the left. Lines
// of reference stay outside, they are there from the start.
const Revealed = ({
  id,
  width,
  height,
  children,
}: PropsWithChildren<{ id: string; width: number; height: number }>) => (
  <>
    <defs>
      <clipPath id={id}>
        <rect
          data-reveal-clip=""
          width={width}
          height={height}
          style={{ transformBox: 'view-box', transformOrigin: '0 0' }}
        />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id})`}>{children}</g>
  </>
);

// Rounded stairs from (from, y0) to (to, y1): flat, then a short rise with
// soft corners. The rises vary a little, deliveries are never all the same
// size.
const RISES = [0.8, 1.2, 0.9, 1.1, 1, 0.7, 1.3, 1, 1];
const stairs = (sx: Sx, from: number, to: number, y0: number, y1: number) => {
  const run = (to - from) / RISES.length;
  const unit = (y0 - y1) / RISES.reduce((a, b) => a + b, 0);
  let d = '';
  let y = y0;
  RISES.forEach((r, i) => {
    const rise = r * unit;
    const edge = sx(from + (i + 1) * run) - 8;
    d += ` L ${edge} ${y} Q ${edge + 4} ${y} ${edge + 4} ${y - rise / 2} Q ${edge + 4} ${y - rise} ${edge + 8} ${y - rise}`;
    y -= rise;
  });
  return d;
};

// Where along the width (0..1) a layout x is, for the reveal
const at = (x: number) => x / LAYOUT;

// The loan
// ---------------
// One claim: credit takes months to earn and weeks to lose. The line starts
// at zero, dips below it with the first requests (the loan), climbs back in
// small rounded steps and drops off a sharp cliff, the only highlight. No
// axes, no numbers. It draws in the same way: the steps slowly, the cliff
// in a blink.
const LOAN = {
  height: 248,
  left: 28,
  zero: 144,
  dip: 188,
  peak: 52,
  climbFrom: 96,
  climbTo: 356,
  cliffTo: { x: 392, y: 128 },
};

const LOAN_PHASES: RevealPhase[] = [
  { to: at(LOAN.climbTo + 8), ms: 1400 },
  // Past the round cap and the end dot
  { to: at(LOAN.cliffTo.x + 8), ms: 120 },
];

const drawLoan = (sx: Sx, width: number) => {
  const line = `M ${sx(LOAN.left)} ${LOAN.zero} H ${sx(LOAN.left + 16)} C ${sx(LOAN.left + 44)} ${LOAN.zero} ${sx(LOAN.climbFrom - 34)} ${LOAN.dip} ${sx(LOAN.climbFrom)} ${LOAN.dip}${stairs(sx, LOAN.climbFrom, LOAN.climbTo, LOAN.dip, LOAN.peak)} H ${sx(LOAN.climbTo + 8)}`;
  const cliff = `M ${sx(LOAN.climbTo + 8)} ${LOAN.peak} L ${sx(LOAN.cliffTo.x)} ${LOAN.cliffTo.y}`;
  const area = `${line} L ${sx(LOAN.cliffTo.x)} ${LOAN.cliffTo.y} V ${LOAN.zero} H ${sx(LOAN.left)} Z`;
  const id = `loan-${width}`;

  return (
    <>
      <defs>
        <clipPath id={`${id}-below-zero`}>
          <rect y={LOAN.zero} width={width} height={LOAN.height - LOAN.zero} />
        </clipPath>
      </defs>

      <line
        x1={sx(LOAN.left)}
        x2={width - sx(LOAN.left)}
        y1={LOAN.zero}
        y2={LOAN.zero}
        className="stroke-mist-600"
        strokeWidth={1.5}
      />
      <text
        x={width - sx(LOAN.left)}
        y={LOAN.zero + 24}
        textAnchor="end"
        fontSize={18}
        className="fill-mist-500"
      >
        zero
      </text>

      <Revealed id={id} width={width} height={LOAN.height}>
        {/* What is borrowed: the area below zero */}
        <path
          d={area}
          clipPath={`url(#${id}-below-zero)`}
          className="fill-mist-800"
        />
        <path
          d={line}
          fill="none"
          className="stroke-mist-200"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={cliff}
          fill="none"
          className="stroke-highlight"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <circle
          cx={sx(LOAN.cliffTo.x)}
          cy={LOAN.cliffTo.y}
          r={5}
          className="fill-highlight"
        />
      </Revealed>

      <g fontSize={20}>
        <text
          x={sx(LOAN.left)}
          y={LOAN.dip + 40}
          className="fill-mist-300"
          data-reveal-x={at(LOAN.climbFrom)}
        >
          Borrowed up front
        </text>
        <text
          x={sx(LOAN.left + 40)}
          y={80}
          className="fill-mist-300"
          data-reveal-x={at(240)}
        >
          Months to earn
        </text>
        <text
          x={sx(LOAN.cliffTo.x) + 16}
          y={LOAN.peak + 54}
          className="fill-highlight"
          data-reveal-x={at(LOAN.cliffTo.x + 8)}
        >
          Weeks to lose
        </text>
      </g>
    </>
  );
};

export const LoanFigure = () => (
  <Chart
    label="Credit over time"
    height={LOAN.height}
    alt="A line for a team's credit. It starts at zero and dips below it with the team's first requests: credit borrowed up front. It climbs back in many small steps over months, then falls off a cliff within weeks, almost back to zero."
    phases={LOAN_PHASES}
    draw={drawLoan}
  />
);

// Two plans
// ---------------
// One claim: a plan that pays off only at the end runs out of credit first.
// Both start at the same point. The big plan spends credit for years without
// a delivery and crosses the credit limit, the only highlight; where it
// would have paid off is dashed, it never gets there. Small steps climb.
// No zero line, the limit is the only reference. Both draw in until the big
// plan runs out, a beat, then the rest.
const PLANS = {
  height: 284,
  left: 28,
  right: 552,
  start: 124,
  limit: 208,
  payoff: 44,
  out: { x: 300, y: 208 },
  steps: { from: 60, to: 500, top: 60 },
};

const PLANS_PHASES: RevealPhase[] = [
  { to: at(PLANS.out.x + 8), ms: 1100 },
  { to: at(PLANS.out.x + 8), ms: 450 },
  { to: 1, ms: 700 },
];

const drawPlans = (sx: Sx, width: number) => {
  const { left, right, start, limit, payoff, out, steps } = PLANS;
  // Leaves the start flat, then bends down and crosses the limit at an angle
  const big = `M ${sx(left)} ${start} C ${sx(left + 90)} ${start} ${sx(out.x - 70)} ${out.y - 64} ${sx(out.x)} ${out.y}`;
  // Carries on in the same direction below the limit, then sweeps up
  const wouldBe = `M ${sx(out.x)} ${out.y} C ${sx(out.x + 40)} ${out.y + 37} ${sx(right - 50)} ${out.y + 10} ${sx(right)} ${payoff}`;
  const small = `M ${sx(left)} ${start}${stairs(sx, steps.from, steps.to, start, steps.top)} H ${sx(right)}`;

  return (
    <>
      <line
        x1={sx(left)}
        x2={sx(right)}
        y1={limit}
        y2={limit}
        className="stroke-mist-600"
        strokeWidth={1.5}
      />
      <text x={sx(left)} y={limit + 24} fontSize={18} className="fill-mist-500">
        credit runs out
      </text>

      <Revealed id={`plans-${width}`} width={width} height={PLANS.height}>
        <path
          d={wouldBe}
          fill="none"
          className="stroke-mist-500"
          strokeWidth={2}
          strokeDasharray="4 6"
          strokeLinecap="round"
        />
        <path
          d={small}
          fill="none"
          className="stroke-mist-400"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={big}
          fill="none"
          className="stroke-mist-200"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <circle cx={sx(out.x)} cy={out.y} r={6} className="fill-highlight" />
      </Revealed>

      <g fontSize={20}>
        <text
          x={sx(left)}
          y={start - 40}
          className="fill-mist-400"
          data-reveal-x={at(120)}
        >
          Small steps
        </text>
        <text
          x={sx(left)}
          y={limit - 14}
          className="fill-mist-200"
          data-reveal-x={at(120)}
        >
          One big plan
        </text>
        <text
          x={sx(out.x)}
          y={limit + 48}
          textAnchor="middle"
          className="fill-highlight"
          data-reveal-x={at(out.x + 8)}
        >
          Out of credit first
        </text>
      </g>
      <text
        x={sx(right)}
        y={payoff - 16}
        textAnchor="end"
        fontSize={18}
        className="fill-mist-500"
        data-reveal-x={1}
      >
        would pay off here
      </text>
    </>
  );
};

export const PlansFigure = () => (
  <Chart
    label="Two plans, the same credit"
    height={PLANS.height}
    alt="Two lines for a team's credit, starting at the same point. One big plan spends credit for years without a delivery and crosses the line where credit runs out, before the point where it would have paid off. A plan of small steps climbs in many small steps and never gets near that line."
    phases={PLANS_PHASES}
    draw={drawPlans}
  />
);
