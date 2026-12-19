import type { Meta, StoryObj } from '@storybook/react-vite';

import { Actions } from '../parts/parts';
import { Window } from '../window/window';
import { Button } from './button';
import { Back as BackExample } from './examples/back';
import { Pair as PairExample } from './examples/pair';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: {
    children: 'Start',
    variant: 'primary',
    size: 'default',
    disabled: false,
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'destructive'],
      table: { defaultValue: { summary: 'primary' } },
    },
    size: {
      control: 'inline-radio',
      options: ['default', 'small'],
      table: { defaultValue: { summary: 'default' } },
    },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const VARIANTS = ['primary', 'secondary', 'destructive'] as const;
const SIZES = ['default', 'small'] as const;

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-regular">
      <div className="grid w-fit grid-cols-[auto_repeat(3,auto)] items-center gap-x-cursor-apart gap-y-4">
        {[...SIZES, 'disabled' as const].flatMap(row => [
          <span key={row} className="text-[0.75em] text-(--bui-dim)">
            {row}
          </span>,
          ...VARIANTS.map(variant => (
            <Button
              key={`${row}-${variant}`}
              variant={variant}
              size={row === 'disabled' ? 'default' : row}
              disabled={row === 'disabled'}
            >
              {variant}
            </Button>
          )),
        ])}
      </div>
      <Window className="w-fit">
        {[...SIZES, 'disabled' as const].map(row => (
          <Actions key={row}>
            {VARIANTS.map(variant => (
              <Button
                key={variant}
                variant={variant}
                size={row === 'disabled' ? 'default' : row}
                disabled={row === 'disabled'}
              >
                {variant}
              </Button>
            ))}
          </Actions>
        ))}
      </Window>
    </div>
  ),
};

export const Pair: Story = {
  parameters: { controls: { disable: true } },
  render: () => <PairExample />,
};

export const Back: Story = {
  parameters: { controls: { disable: true } },
  render: () => <BackExample />,
};
