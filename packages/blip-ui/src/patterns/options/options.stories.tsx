import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { GameOptions as GameOptionsExample } from './examples/game-options';
import { OptionsMenu as OptionsMenuExample } from './examples/options-menu';

const meta = {
  title: 'Patterns/Options',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const leave = () => {
  const root = document.documentElement;
  root.dataset.left = String(Number(root.dataset.left ?? 0) + 1);
};

export const GameOptions: Story = {
  name: 'Under tabs',
  // A screen on a whole stage has no room for its words at 1x, which a
  // game never shows (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  render: () => <GameOptionsExample onLeave={leave} />,
};

export const OptionsMenu: Story = {
  name: 'Menu and settings',
  tags: ['no-vrt-1x'],
  render: () => <OptionsMenuExample onLeave={leave} />,
};
