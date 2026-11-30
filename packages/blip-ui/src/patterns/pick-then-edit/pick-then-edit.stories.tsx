import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { NameASave as NameASaveExample } from './examples/name-a-save';

const meta = {
  title: 'Patterns/Pick then edit',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Saves to pick from, then a form window naming the one picked */
export const NameASave: Story = {
  name: 'Name a save',
  // A screen on a whole stage has no room for its words at 1x, which a
  // game never shows (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  // Leaving counted on the page, for the keys test: Esc in the stacked
  // window must never reach the screen
  render: () => (
    <NameASaveExample
      onLeave={() => {
        const root = document.documentElement;
        root.dataset.left = String(Number(root.dataset.left ?? 0) + 1);
      }}
    />
  ),
};

/** The second step: The mill picked, its window stacked beside the menu */
export const NameASaveEditing: Story = {
  name: 'Name a save, editing',
  tags: ['no-vrt-1x'],
  render: () => <NameASaveExample editing="slot-2" />,
};
