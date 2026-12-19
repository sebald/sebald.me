import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { BrowseWares as BrowseWaresExample } from './examples/browse-wares';

const meta = {
  title: 'Patterns/Filtered list',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BrowseWares: Story = {
  name: 'Browse wares',
  tags: ['no-vrt-1x'],
  render: () => (
    <BrowseWaresExample
      onLeave={() => {
        const root = document.documentElement;
        root.dataset.left = String(Number(root.dataset.left ?? 0) + 1);
      }}
    />
  ),
};

export const BrowseWaresSearching: Story = {
  name: 'Browse wares, searching',
  tags: ['no-vrt-1x'],
  render: () => <BrowseWaresExample query="oil" searching />,
};

export const BrowseWaresFound: Story = {
  name: 'Browse wares, found',
  tags: ['no-vrt-1x'],
  render: () => <BrowseWaresExample query="oil" />,
};
