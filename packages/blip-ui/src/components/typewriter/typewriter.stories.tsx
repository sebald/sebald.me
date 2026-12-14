import type { Meta, StoryObj } from '@storybook/react-vite';

import { Line } from '../line/line';
import { Window } from '../window/window';
import { Running as RunningExample } from './examples/running';
import { Typewriter } from './typewriter';

const LINE = "Let's take this offline and circle back next sprint.";

const meta = {
  title: 'Components/Typewriter',
  component: Typewriter,
  args: { children: LINE, rate: 30, skipped: false, sound: false },
  argTypes: {
    children: { control: 'text' },
    rate: {
      control: { type: 'range', min: 5, max: 60, step: 5 },
      table: { defaultValue: { summary: '30' } },
    },
    skipped: {
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } },
    },
    sound: {
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  decorators: [
    Story => (
      <div className="w-[calc(var(--px)*160)] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Typewriter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Typing on its own at `rate`; under reduced motion, the whole line at once */
export const Default: Story = {};

const POINTS = [
  { name: 'nothing yet', typed: 0 },
  { name: 'half way', typed: Math.floor(LINE.length / 2) },
  { name: 'typed out', typed: LINE.length },
] as const;

/**
 * A line at fixed points of its typing, each in a box that keeps its size:
 * the rest of the line holds its room (what the visual tests compare)
 */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-[calc(var(--px)*260)] max-w-full gap-4">
      {POINTS.map(({ name, typed }) => (
        <div key={name} className="grid gap-1">
          <span className="text-[0.75em] text-(--bui-dim)">{name}</span>
          <Window>
            <Line>
              <Typewriter typed={typed}>{LINE}</Typewriter>
            </Line>
          </Window>
        </div>
      ))}
    </div>
  ),
};

/** Dialogue typing on its own: a press skips, the next moves on */
export const Running: Story = {
  tags: ['no-vrt'],
  parameters: { controls: { disable: true } },
  render: () => <RunningExample />,
};
