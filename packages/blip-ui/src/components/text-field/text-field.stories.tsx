import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { Pixels, usePixels } from '../../providers/pixels';
import { Content } from '../parts/parts';
import { Window } from '../window/window';
import { NameHero } from './examples/name-hero';
import { OptionsRows as OptionsRowsExample } from './examples/options-rows';
import { TextField } from './text-field';

const Stage = ({ children }: { children: ReactNode }) => {
  const pixels = usePixels();
  return (
    <Pixels
      {...pixels}
      className="bg-(--bui-ground) p-edge text-(--bui-text)"
      style={{
        width: pixels.tall
          ? 'max(calc(var(--px) * 134), 20em)'
          : 'max(calc(var(--px) * 160), 22em)',
      }}
    >
      {children}
    </Pixels>
  );
};

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { children: 'Name', defaultValue: '' },
  argTypes: {
    children: { control: 'text' },
    defaultValue: { control: 'text' },
    maxLength: { control: 'number' },
    description: { control: 'text' },
    error: { control: 'text' },
    placeholder: { control: 'text' },
    disabled: {
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } },
    },
    value: { control: false },
    onValueChange: { control: false },
    onSubmit: { control: false },
  },
} satisfies Meta<typeof TextField>;

const InWindow = ({ children }: { children: ReactNode }) => (
  <Stage>
    <Window>
      <Content>{children}</Content>
    </Window>
  </Stage>
);

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  decorators: [
    Story => (
      <InWindow>
        <Story />
      </InWindow>
    ),
  ],
};

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    Story => (
      <div className="flex flex-wrap gap-section">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <InWindow>
        <TextField
          maxLength={10}
          placeholder="Hero"
          description="Up to ten letters."
        >
          Empty
        </TextField>
      </InWindow>
      <InWindow>
        <TextField maxLength={10} defaultValue="Mira">
          Filled
        </TextField>
      </InWindow>
      <InWindow>
        <TextField maxLength={10} defaultValue="Bartholome">
          At its limit
        </TextField>
      </InWindow>
      <InWindow>
        <TextField
          maxLength={10}
          defaultValue="Mira!"
          error="Letters only, no marks."
        >
          Invalid
        </TextField>
      </InWindow>
      <InWindow>
        <TextField maxLength={10} defaultValue="Mira" disabled>
          Disabled
        </TextField>
      </InWindow>
    </>
  ),
};

export const OptionsRows: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    Story => (
      <Stage>
        <Story />
      </Stage>
    ),
  ],
  render: () => <OptionsRowsExample />,
};

export const NamingTheHero: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    Story => (
      <Stage>
        <Story />
      </Stage>
    ),
  ],
  render: () => <NameHero />,
};
