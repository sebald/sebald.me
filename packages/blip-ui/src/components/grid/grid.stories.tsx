import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { onAStage } from '../../../.storybook/stage';
import { SeatingPlan as SeatingPlanExample } from './examples/seating-plan';
import { Grid, GridCell, type GridPosition, type GridProps } from './grid';

const Tile = ({ at: [row, column] }: { at: GridPosition }) => (
  <span
    className={`block size-[calc(var(--px)*24)] ${
      (row + column) % 2 ? 'bg-(--bui-surface-shade)' : 'bg-(--bui-surface)'
    }`}
  />
);

const Board = (props: Omit<GridProps, 'children' | 'onActiveChange'>) => {
  const [active, setActive] = useState(props.active);
  return (
    <Grid {...props} active={active} onActiveChange={setActive}>
      {Array.from({ length: props.rows }, (_, r) =>
        Array.from({ length: props.columns }, (_, c) => (
          <GridCell
            key={`${r}-${c}`}
            row={r + 1}
            column={c + 1}
            aria-label={`Row ${r + 1}, column ${c + 1}`}
          >
            <Tile at={[r + 1, c + 1]} />
          </GridCell>
        )),
      )}
    </Grid>
  );
};

const meta = {
  title: 'Components/Grid',
  component: Grid,
  decorators: [
    Story => (
      <div className="p-edge">
        <Story />
      </div>
    ),
    ...onAStage,
  ],
  args: {
    'aria-label': 'Board',
    rows: 4,
    columns: 4,
    active: [1, 1],
    onActiveChange: () => {},
    children: null,
  },
  argTypes: {
    'aria-label': { control: 'text' },
    rows: { control: { type: 'number', min: 1, max: 9 } },
    columns: { control: { type: 'number', min: 1, max: 9 } },
    active: { control: 'object' },
    onActiveChange: { control: false },
    children: { control: false },
  },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: args => <Board key={`${args.rows}x${args.columns}`} {...args} />,
};

/**
 * A board of four with its active cell marked, the kit's frame inside the
 * cell over the game's drawing, and one of six at rest: the keys on a
 * layer are one grid's, and the other shows no mark until it takes them
 */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap items-start gap-section">
      <Board aria-label="Four by four" rows={4} columns={4} active={[2, 3]} />
      <Board aria-label="Six by six" rows={6} columns={6} active={[5, 2]} />
    </div>
  ),
};

export const SeatingPlan: Story = {
  parameters: { controls: { disable: true } },
  render: () => <SeatingPlanExample />,
};
