import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { FightHud as FightHudExample } from './examples/fight-hud';

const meta = {
  title: 'Patterns/HUD',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Enemies at the top with how hurt they are, the party's cards along the bottom */
export const FightHud: Story = {
  name: 'Fight HUD',
  // A screen on a whole stage has no room for its words at 1x, which a
  // game never shows (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  render: () => <FightHudExample />,
};
