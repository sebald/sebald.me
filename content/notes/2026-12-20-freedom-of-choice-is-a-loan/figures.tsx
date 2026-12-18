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

// Credit over time
// ---------------
// No numbers on purpose: the shape is the point. Eight deliveries earn a
// step each, three breaking changes in a row take it below the start, and
// changes shipped with a script and a guide earn it back slowly.
const CREDIT = { left: 8, right: 416, zero: 150, unit: 12 };
const creditY = (v: number) => CREDIT.zero - v * CREDIT.unit;

const DELIVERIES = Array.from({ length: 8 }, (_, i) => ({
  x: 36 + i * 20,
  v: i + 1,
}));
const BREAKING = [
  { x: 196, v: 4 },
  { x: 214, v: 1 },
  { x: 232, v: -2 },
];
const RECOVERY = [
  { x: 266, v: -1 },
  { x: 292, v: 0 },
  { x: 318, v: 1 },
  { x: 344, v: 2 },
];

// A step line: flat until each change, then straight up or down
const stepPath = (from: number, steps: { x: number; v: number }[]) =>
  steps.reduce(
    (d, { x, v }) => `${d} H ${x} V ${creditY(v)}`,
    `M ${from} ${creditY(0)}`,
  );

const START = DELIVERIES[DELIVERIES.length - 1];
const FALL = BREAKING[BREAKING.length - 1];

export const CreditFigure = () => (
  <Figure>
    <div className="mx-auto max-w-md">
      <Panel
        label="Credit over time"
        width={424}
        height={214}
        alt="A step line of a team's credit with colleagues. Eight deliveries raise it one small step at a time. Then three breaking changes in a row drop it below where it started. Changes shipped with a script and a guide raise it again, slowly."
      >
        <line
          x1={CREDIT.left}
          x2={CREDIT.right}
          y1={CREDIT.zero}
          y2={CREDIT.zero}
          strokeDasharray="3 4"
          className="stroke-mist-600"
        />
        <text
          x={CREDIT.left}
          y={CREDIT.zero + 16}
          fontSize={10}
          className="fill-mist-400"
        >
          Where we started
        </text>
        <path
          d={stepPath(CREDIT.left, DELIVERIES)}
          fill="none"
          strokeWidth={2}
          className="stroke-mist-300"
        />
        <path
          d={`M ${START.x} ${creditY(START.v)} ${BREAKING.map(
            ({ x, v }) => `H ${x} V ${creditY(v)}`,
          ).join(' ')}`}
          fill="none"
          strokeWidth={2}
          className="stroke-highlight"
        />
        <path
          d={`M ${FALL.x} ${creditY(FALL.v)} ${RECOVERY.map(
            ({ x, v }) => `H ${x} V ${creditY(v)}`,
          ).join(' ')} H ${CREDIT.right}`}
          fill="none"
          strokeWidth={2}
          className="stroke-mist-300"
        />
        <text
          x={(DELIVERIES[0].x + START.x) / 2}
          y={200}
          fontSize={11}
          textAnchor="middle"
          className="fill-mist-200"
        >
          Eight deliveries
        </text>
        <text
          x={BREAKING[0].x + 16}
          y={creditY(START.v) + 4}
          fontSize={11}
          className="fill-highlight"
        >
          Three breaking changes
        </text>
        <text
          x={(RECOVERY[0].x + RECOVERY[RECOVERY.length - 1].x) / 2}
          y={200}
          fontSize={11}
          textAnchor="middle"
          className="fill-mist-200"
        >
          With a script and a guide
        </text>
      </Panel>
    </div>
  </Figure>
);

// Adoption overview
// ---------------
// One panel, a table of product teams: two behind, one on its own
const CURRENT = 'v5';
const TEAMS = [
  { team: 'Checkout', version: 'v5', note: 'Uses the shared button' },
  { team: 'Search', version: 'v5', note: 'Uses the shared button' },
  { team: 'Accounts', version: 'v4', note: 'Upgrade moved to next quarter' },
  { team: 'Reporting', version: 'v4', note: 'Upgrade moved to next quarter' },
  { team: 'Partner portal', version: 'v5', note: 'Built its own button' },
];
const OWN = 'Partner portal';
const TABLE = {
  version: 140,
  note: 196,
  rowTop: 28,
  rowHeight: 30,
  right: 424,
};
const tableRowY = (i: number) => TABLE.rowTop + i * TABLE.rowHeight;

export const AdoptionFigure = () => (
  <Figure>
    <div className="mx-auto max-w-md">
      <Panel
        label="Design system adoption, five product teams"
        width={TABLE.right}
        height={tableRowY(TEAMS.length) + 8}
        alt={`A table of five product teams. Checkout and Search are on the current version ${CURRENT} and use the shared button. Accounts and Reporting are still on v4 and moved the upgrade to next quarter. Partner portal is on ${CURRENT} but built its own button.`}
      >
        {['Team', 'Version', 'Button'].map((heading, i) => (
          <text
            key={heading}
            x={[8, TABLE.version, TABLE.note][i]}
            y={16}
            fontSize={10}
            className="fill-mist-400"
          >
            {heading}
          </text>
        ))}
        {TEAMS.map(({ team, version, note }, row) => {
          const y = tableRowY(row) + TABLE.rowHeight / 2 + 4;
          const behind = version !== CURRENT;
          const own = team === OWN;
          return (
            <g key={team}>
              <line
                x1={8}
                x2={TABLE.right}
                y1={tableRowY(row)}
                y2={tableRowY(row)}
                className="stroke-mist-800"
              />
              <text x={8} y={y} fontSize={11} className="fill-mist-200">
                {team}
              </text>
              <text
                x={TABLE.version}
                y={y}
                fontSize={11}
                className={behind ? 'fill-mist-500' : 'fill-mist-200'}
              >
                {version}
              </text>
              <text
                x={TABLE.note}
                y={y}
                fontSize={11}
                className={
                  own
                    ? 'fill-highlight'
                    : behind
                      ? 'fill-mist-500'
                      : 'fill-mist-200'
                }
              >
                {note}
              </text>
            </g>
          );
        })}
        <line
          x1={8}
          x2={TABLE.right}
          y1={tableRowY(TEAMS.length)}
          y2={tableRowY(TEAMS.length)}
          className="stroke-mist-800"
        />
      </Panel>
    </div>
  </Figure>
);

// The opening
// ---------------
// Two lanes on one time axis. The integration ships long before the company
// changes course; when the window opens, the design system is already there.
const LANE = { label: 8, start: 104, end: 416, team: 64, company: 140 };
const SHIPPED = { from: 104, to: 172 };
const WINDOW = { from: 236, to: 292 };
const READY = WINDOW.from + 12;

export const OpeningFigure = () => (
  <Figure>
    <div className="mx-auto max-w-md">
      <Panel
        label="The legacy integration and the opening"
        width={424}
        height={192}
        alt="A timeline in two lanes. In the design system lane, the legacy integration ships early. In the company lane, the plan is to drop the legacy system, until the company changes course. A short window opens, and the design system is ready on day one. After the window, teams start building."
      >
        <text
          x={LANE.label}
          y={LANE.team + 4}
          fontSize={11}
          className="fill-mist-200"
        >
          Design system
        </text>
        <text
          x={LANE.label}
          y={LANE.company + 4}
          fontSize={11}
          className="fill-mist-200"
        >
          Company
        </text>

        {/* Design system lane */}
        <line
          x1={LANE.start}
          x2={LANE.end}
          y1={LANE.team}
          y2={LANE.team}
          className="stroke-mist-700"
        />
        <rect
          x={SHIPPED.from}
          y={LANE.team - 8}
          width={SHIPPED.to - SHIPPED.from}
          height={16}
          rx={3}
          className="fill-mist-600"
        />
        <text
          x={SHIPPED.from}
          y={LANE.team - 16}
          fontSize={10}
          className="fill-mist-400"
        >
          Legacy integration
        </text>

        {/* Company lane */}
        <line
          x1={LANE.start}
          x2={WINDOW.from}
          y1={LANE.company}
          y2={LANE.company}
          strokeDasharray="3 4"
          className="stroke-mist-600"
        />
        <text
          x={LANE.start}
          y={LANE.company - 10}
          fontSize={10}
          className="fill-mist-400"
        >
          Plans to drop legacy
        </text>
        <line
          x1={WINDOW.from}
          x2={LANE.end}
          y1={LANE.company}
          y2={LANE.company}
          className="stroke-mist-500"
        />
        <text
          x={WINDOW.to + 8}
          y={LANE.company - 10}
          fontSize={10}
          className="fill-mist-400"
        >
          Teams start building
        </text>

        {/* The window, across both lanes */}
        <rect
          x={WINDOW.from}
          y={LANE.team - 24}
          width={WINDOW.to - WINDOW.from}
          height={LANE.company - LANE.team + 40}
          rx={4}
          className="fill-highlight/10 stroke-highlight"
        />
        <text
          x={(WINDOW.from + WINDOW.to) / 2}
          y={LANE.company + 36}
          fontSize={11}
          textAnchor="middle"
          className="fill-highlight"
        >
          The opening
        </text>
        <line
          x1={WINDOW.from}
          x2={WINDOW.from}
          y1={LANE.company - 6}
          y2={LANE.company + 6}
          className="stroke-mist-300"
        />
        <text
          x={WINDOW.from - 8}
          y={LANE.company + 20}
          fontSize={10}
          textAnchor="end"
          className="fill-mist-400"
        >
          Changes course
        </text>
        <circle cx={READY} cy={LANE.team} r={5} className="fill-highlight" />
        <text
          x={READY + 10}
          y={LANE.team + 4}
          fontSize={11}
          className="fill-highlight"
        >
          Ready on day one
        </text>
      </Panel>
    </div>
  </Figure>
);
