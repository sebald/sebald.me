import type { Meta, StoryObj } from '@storybook/react-vite';

import { Window } from '../window/window';
import { BesideAName as BesideANameExample } from './examples/beside-a-name';
import { KeyCap } from './key-cap';

const meta = {
  title: 'Components/KeyCap',
  component: KeyCap,
  args: { children: 'X' },
  argTypes: { children: { control: 'text' } },
} satisfies Meta<typeof KeyCap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Window>
      <div className="flex flex-col gap-regular">
        <span className="flex items-center gap-related">
          <KeyCap>1</KeyCap>
          <KeyCap>X</KeyCap>
          <KeyCap>↑</KeyCap>
          <KeyCap>Esc</KeyCap>
        </span>
        <span className="flex items-center gap-related text-[0.75em]">
          <KeyCap>1</KeyCap>
          <KeyCap>X</KeyCap>
          <KeyCap>↑</KeyCap>
          <KeyCap>Esc</KeyCap>
        </span>
        <span>
          Press <KeyCap>X</KeyCap> to cross out
        </span>
      </div>
    </Window>
  ),
};

export const BesideAName: Story = {
  name: 'Beside a name',
  parameters: { controls: { disable: true } },
  render: () => <BesideANameExample />,
};
