import type { Meta, StoryObj } from '@storybook/react-vite';

import { PartyCard as PartyCardExample } from './examples/party-card';
import { SpeakerBubble as SpeakerBubbleExample } from './examples/speaker-bubble';
import { SpeakerLine as SpeakerLineExample } from './examples/speaker-line';
import { WithFallback as WithFallbackExample } from './examples/with-fallback';
import { Portrait } from './portrait';

const ROWS = [
  '..HHHH..',
  '.HHHHHH.',
  '.HSSSSH.',
  '.SESSES.',
  '.SSSSSS.',
  '.SSMMSS.',
  '..SSSS..',
  '...SS...',
];

const FILL = {
  H: 'fill-(--bui-secondary-shade)',
  S: 'fill-(--bui-neutral-light)',
  E: 'fill-(--bui-ink)',
  M: 'fill-(--bui-danger-shade)',
} as const;

/** A pixel face standing in for the game's art, the portrait's child */
const Face = () => (
  <svg viewBox="0 0 8 8" aria-hidden>
    {ROWS.flatMap((row, y) =>
      [...row].map((cell, x) =>
        cell === '.' ? null : (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={1}
            height={1}
            className={FILL[cell as keyof typeof FILL]}
          />
        ),
      ),
    )}
  </svg>
);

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

/** One portrait through the controls */
export const Default: Story = {};

const SIZES = ['small', 'medium', 'large'] as const;

/** Every size at rest, speaking and fallen, and with each side's mark */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-fit grid-cols-[auto_repeat(5,auto)] items-end gap-x-6 gap-y-3">
      <span />
      {['rest', 'speaking', 'fallen', 'primary', 'secondary'].map(col => (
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
        <Portrait
          key={`${size}-primary`}
          size={size}
          variant="primary"
          aria-label="Mira"
        >
          <Face />
        </Portrait>,
        <Portrait
          key={`${size}-secondary`}
          size={size}
          variant="secondary"
          aria-label="Mira"
        >
          <Face />
        </Portrait>,
      ])}
    </div>
  ),
};

/** The words of a conversation in a window, each speaker's portrait at the start of their line */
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

/** A speech bubble with the speaker's portrait at the start of its words */
export const SpeakerBubble: Story = {
  parameters: { controls: { disable: true } },
  render: () => <SpeakerBubbleExample />,
};

/** Party members in readout windows, one fallen */
export const PartyCard: Story = {
  parameters: { controls: { disable: true } },
  render: () => <PartyCardExample />,
};

/** Art that is a picture file, with its initials while it loads */
export const WithFallback: Story = {
  parameters: { controls: { disable: true } },
  render: () => <WithFallbackExample />,
};
