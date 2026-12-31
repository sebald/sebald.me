import type { Meta, StoryObj } from '@storybook/react-vite';

import { KeyCap } from '../key-cap/key-cap';
import { CastWithKeys as CastWithKeysExample } from './examples/cast-with-keys';
import { OnABoard as OnABoardExample } from './examples/on-a-board';
import { Nameplate } from './nameplate';

const meta = {
  title: 'Components/Nameplate',
  component: Nameplate,
  args: { children: 'Nadia', variant: 'default' },
  argTypes: {
    children: { control: 'text' },
    variant: {
      control: 'inline-radio',
      options: ['default', 'place', 'special'],
      table: { defaultValue: { summary: 'default' } },
    },
  },
} satisfies Meta<typeof Nameplate>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const VARIANTS = ['default', 'place', 'special'] as const;
const NAMES = { default: 'Nadia', place: 'Kitchen', special: 'Yoghurt' };

/** Each variant plain, with a key, and in a container too narrow for its letters */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-fit grid-cols-[auto_auto_auto] items-center gap-section">
      {VARIANTS.flatMap(variant => [
        <Nameplate key={variant} variant={variant}>
          {NAMES[variant]}
        </Nameplate>,
        <Nameplate key={`${variant}-key`} variant={variant}>
          {NAMES[variant]}
          <KeyCap aria-hidden>6</KeyCap>
        </Nameplate>,
        <div key={`${variant}-narrow`} className="w-[3.5em]">
          <Nameplate variant={variant}>Production</Nameplate>
        </div>,
      ])}
    </div>
  ),
};

export const CastWithKeys: Story = {
  name: 'A cast with keys',
  parameters: { controls: { disable: true } },
  render: () => <CastWithKeysExample />,
};

export const OnABoard: Story = {
  name: 'On a board',
  parameters: { controls: { disable: true } },
  render: () => <OnABoardExample />,
};
