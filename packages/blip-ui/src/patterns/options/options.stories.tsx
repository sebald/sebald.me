import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { GameOptions as GameOptionsExample } from './examples/game-options';

const meta = {
  title: 'Patterns/Options',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A game's options: pages of steppers under tabs, each change at once */
export const GameOptions: Story = {
  name: 'Game options',
  // A screen on a whole stage has no room for its words at 1x, which a
  // game never shows (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  // Leaving counted on the page, for the keys test
  render: () => (
    <GameOptionsExample
      onLeave={() => {
        const root = document.documentElement;
        root.dataset.left = String(Number(root.dataset.left ?? 0) + 1);
      }}
    />
  ),
};
