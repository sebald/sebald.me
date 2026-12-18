import type { PropsWithChildren } from 'react';

import { Figure } from '@/ui/figure';
import { Text } from '@/ui/text';

// Drawing helpers
// ---------------
// Each panel is drawn in its own fixed coordinate space and scales with the
// column. Font sizes are user units, so the text scales with the drawing.

interface PanelProps extends PropsWithChildren {
  label: string;
  width: number;
  height: number;
  /**
   * What the drawing shows, read out instead of it
   */
  alt: string;
}

const Panel = ({ label, width, height, alt, children }: PanelProps) => (
  <div className="grid gap-2">
    <Text as="span" size="caption" variant="muted">
      {label}
    </Text>
    {/* A described inline drawing is an image, there is no `img` tag for it */}
    {/* oxlint-disable jsx-a11y/prefer-tag-over-role */}
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={alt}
      className="h-auto w-full"
    >
      {/* The label stands in for the drawing, its parts are not read out */}
      <g aria-hidden="true">{children}</g>
    </svg>
    {/* oxlint-enable jsx-a11y/prefer-tag-over-role */}
  </div>
);

// The loan
// ---------------
// One claim: credit takes months to earn and weeks to lose. The line starts
// at zero, dips below it with the first requests (the loan), climbs back in
// small rounded steps and drops off a sharp cliff, the only highlight. No
// axes, no numbers.
const LOAN = {
  width: 580,
  height: 272,
  left: 28,
  zero: 156,
  dip: 200,
  peak: 64,
  climbFrom: 96,
  climbTo: 356,
  cliffTo: { x: 392, y: 140 },
};

// Rounded stairs: flat, then a short rise with soft corners. The rises
// vary a little, deliveries are never all the same size.
const RISES = [0.8, 1.2, 0.9, 1.1, 1, 0.7, 1.3, 1, 1];
const stairs = () => {
  const { climbFrom, climbTo, dip, peak } = LOAN;
  const run = (climbTo - climbFrom) / RISES.length;
  const unit = (dip - peak) / RISES.reduce((a, b) => a + b, 0);
  let d = '';
  let y = dip;
  RISES.forEach((r, i) => {
    const rise = r * unit;
    const edge = climbFrom + (i + 1) * run - 8;
    d += ` L ${edge} ${y} Q ${edge + 4} ${y} ${edge + 4} ${y - rise / 2} Q ${edge + 4} ${y - rise} ${edge + 8} ${y - rise}`;
    y -= rise;
  });
  return d;
};

const LOAN_LINE = `M ${LOAN.left} ${LOAN.zero} H ${LOAN.left + 16} C ${LOAN.left + 44} ${LOAN.zero} ${LOAN.climbFrom - 34} ${LOAN.dip} ${LOAN.climbFrom} ${LOAN.dip}${stairs()} H ${LOAN.climbTo + 8}`;
const LOAN_CLIFF = `M ${LOAN.climbTo + 8} ${LOAN.peak} L ${LOAN.cliffTo.x} ${LOAN.cliffTo.y}`;
const LOAN_AREA = `${LOAN_LINE} L ${LOAN.cliffTo.x} ${LOAN.cliffTo.y} V ${LOAN.zero} H ${LOAN.left} Z`;

export const LoanFigure = () => (
  <Figure>
    <div className="mx-auto max-w-md">
      <Panel
        label="Credit over time"
        width={LOAN.width}
        height={LOAN.height}
        alt="A line for a team's credit. It starts at zero and dips below it with the team's first requests: credit borrowed up front. It climbs back in many small steps over months, then falls off a cliff within weeks, almost back to zero."
      >
        <defs>
          <clipPath id="loan-below-zero">
            <rect
              x={0}
              y={LOAN.zero}
              width={LOAN.width}
              height={LOAN.height - LOAN.zero}
            />
          </clipPath>
        </defs>

        {/* What is borrowed: the area below zero */}
        <path
          d={LOAN_AREA}
          clipPath="url(#loan-below-zero)"
          className="fill-mist-800"
        />
        <line
          x1={LOAN.left}
          x2={LOAN.width - LOAN.left}
          y1={LOAN.zero}
          y2={LOAN.zero}
          className="stroke-mist-600"
          strokeWidth={1.5}
        />
        <text
          x={LOAN.width - LOAN.left}
          y={LOAN.zero + 24}
          textAnchor="end"
          fontSize={16}
          className="fill-mist-500"
        >
          zero
        </text>

        <path
          d={LOAN_LINE}
          fill="none"
          className="stroke-mist-200"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={LOAN_CLIFF}
          fill="none"
          className="stroke-highlight"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <circle
          cx={LOAN.cliffTo.x}
          cy={LOAN.cliffTo.y}
          r={5}
          className="fill-highlight"
        />

        <g fontSize={20}>
          <text x={LOAN.left} y={LOAN.dip + 40} className="fill-mist-300">
            Borrowed up front
          </text>
          <text x={LOAN.left + 40} y={92} className="fill-mist-300">
            Months to earn
          </text>
          <text
            x={LOAN.cliffTo.x + 16}
            y={LOAN.peak + 54}
            className="fill-highlight"
          >
            Weeks to lose
          </text>
        </g>
      </Panel>
    </div>
  </Figure>
);
