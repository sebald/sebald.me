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

export const FightHud: Story = {
  name: 'Fight HUD',
  tags: ['no-vrt-1x'],
  render: () => <FightHudExample />,
};
