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

/** A shop's wares in columns, a filter and a search under them */
export const BrowseWares: Story = {
  name: 'Browse wares',
  // A screen on a whole stage has no room for its words at 1x, which a
  // game never shows (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  // Leaving counted on the page, for the keys test: Esc in the search
  // window must never reach the screen
  render: () => (
    <BrowseWaresExample
      onLeave={() => {
        const root = document.documentElement;
        root.dataset.left = String(Number(root.dataset.left ?? 0) + 1);
      }}
    />
  ),
};

/** The search step: its window hung from the Search row over the menu */
export const BrowseWaresSearching: Story = {
  name: 'Browse wares, searching',
  tags: ['no-vrt-1x'],
  render: () => <BrowseWaresExample query="oil" searching />,
};

/** Narrowed by a search: the title and the position say what it shows */
export const BrowseWaresFound: Story = {
  name: 'Browse wares, found',
  tags: ['no-vrt-1x'],
  render: () => <BrowseWaresExample query="oil" />,
};
