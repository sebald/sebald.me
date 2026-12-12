import type { Meta, StoryObj } from '@storybook/react-vite';

import { PartyCard as PartyCardExample } from './examples/party-card';
import {
  Face,
  SpeakerLine as SpeakerLineExample,
} from './examples/speaker-line';
import { Portrait } from './portrait';

const meta = {
  title: 'Components/Portrait',
  component: Portrait,
  args: { size: 'medium', 'aria-label': 'Mira', children: <Face /> },
  argTypes: {
    children: { control: false },
    'aria-label': { control: 'text' },
    size: {
      control: 'inline-radio',
      options: ['small', 'medium', 'large'],
      table: { defaultValue: { summary: 'medium' } },
    },
    state: {
      control: 'inline-radio',
      options: ['speaking', 'fallen'],
    },
  },
} satisfies Meta<typeof Portrait>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One portrait through the controls */
export const Default: Story = {};

const SIZES = ['small', 'medium', 'large'] as const;

/** Every size at rest, speaking and fallen */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-fit grid-cols-[auto_repeat(3,auto)] items-end gap-x-6 gap-y-3">
      <span />
      {['rest', 'speaking', 'fallen'].map(col => (
        <span key={col} className="text-[0.75em] text-(--bui-dim)">
          {col}
        </span>
      ))}
      {SIZES.flatMap(size => [
        <span key={size} className="text-[0.75em] text-(--bui-dim)">
          {size}
        </span>,
        <Portrait key={`${size}-rest`} size={size} aria-label="Mira">
          <Face />
        </Portrait>,
        <Portrait
          key={`${size}-speaking`}
          size={size}
          state="speaking"
          aria-label="Mira"
        >
          <Face />
        </Portrait>,
        <Portrait
          key={`${size}-fallen`}
          size={size}
          state="fallen"
          aria-label="Mira"
        >
          <Face />
        </Portrait>,
      ])}
    </div>
  ),
};

/** A conversation in a window, each speaker's portrait at the start of their line */
export const SpeakerLine: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    Story => (
      <div className="w-[calc(var(--px)*200)] max-w-full">
        <Story />
      </div>
    ),
  ],
  render: () => <SpeakerLineExample />,
};

/** Party members in readout windows: one picture with its initials as a fallback, one fallen */
export const PartyCard: Story = {
  parameters: { controls: { disable: true } },
  render: () => <PartyCardExample />,
};
