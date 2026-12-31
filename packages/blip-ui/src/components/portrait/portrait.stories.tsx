import type { Meta, StoryObj } from '@storybook/react-vite';

import { PartyCard as PartyCardExample } from './examples/party-card';
import {
  Face,
  SpeakerLine as SpeakerLineExample,
} from './examples/speaker-line';
import { Suspects as SuspectsExample } from './examples/suspects';
import { Portrait } from './portrait';

const meta = {
  title: 'Components/Portrait',
  component: Portrait,
  args: {
    size: 'medium',
    chosen: false,
    blink: false,
    'aria-label': 'Mira',
    children: <Face />,
  },
  argTypes: {
    children: { control: false },
    'aria-label': { control: 'text' },
    size: {
      control: 'inline-radio',
      options: ['small', 'compact', 'medium', 'large', 'huge'],
      table: { defaultValue: { summary: 'medium' } },
    },
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary'],
    },
    state: {
      control: 'inline-radio',
      options: ['speaking', 'fallen'],
    },
  },
} satisfies Meta<typeof Portrait>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const SIDES = ['primary', 'secondary'] as const;
const SIZES = ['small', 'compact', 'medium', 'large', 'huge'] as const;

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-fit grid-cols-[auto_repeat(6,auto)] items-end gap-x-6 gap-y-3">
      <span />
      {['rest', 'primary', 'secondary', 'chosen', 'speaking', 'fallen'].map(
        col => (
          <span key={col} className="text-[0.75em] text-(--bui-dim)">
            {col}
          </span>
        ),
      )}
      {SIZES.flatMap(size => [
        <span key={size} className="text-[0.75em] text-(--bui-dim)">
          {size}
        </span>,
        <Portrait key={`${size}-rest`} size={size} aria-label="Mira">
          <Face />
        </Portrait>,
        ...SIDES.map(variant => (
          <Portrait
            key={`${size}-${variant}`}
            size={size}
            variant={variant}
            aria-label="Mira"
          >
            <Face />
          </Portrait>
        )),
        <Portrait key={`${size}-chosen`} size={size} chosen aria-label="Mira">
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

export const PartyCard: Story = {
  parameters: { controls: { disable: true } },
  render: () => <PartyCardExample />,
};

export const Suspects: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    Story => (
      <div className="w-fit max-w-[calc(var(--px)*290)]">
        <Story />
      </div>
    ),
  ],
  render: () => <SuspectsExample />,
};
