import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { GiveACharm as GiveACharmExample } from './examples/give-a-charm';
import { NameAHero as NameAHeroExample } from './examples/name-a-hero';

const meta = {
  title: 'Patterns/Pick then edit',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Heroes to pick from, then a form window renaming the one picked */
export const NameAHero: Story = {
  name: 'Rename a hero',
  // A screen on a whole stage has no room for its words at 1x, which a
  // game never shows (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  // Leaving counted on the page, for the keys test: Esc in the stacked
  // window must never reach the screen
  render: () => (
    <NameAHeroExample
      onLeave={() => {
        const root = document.documentElement;
        root.dataset.left = String(Number(root.dataset.left ?? 0) + 1);
      }}
    />
  ),
};

/** The second step: Mira picked, its window stacked over the menu */
export const NameAHeroEditing: Story = {
  name: 'Rename a hero, editing',
  tags: ['no-vrt-1x'],
  render: () => <NameAHeroExample editing="hero-2" />,
};

/** Charms to pick from, then a second menu: who gets the one picked */
export const GiveACharm: Story = {
  name: 'Give a charm',
  tags: ['no-vrt-1x'],
  render: () => (
    <GiveACharmExample
      onLeave={() => {
        const root = document.documentElement;
        root.dataset.left = String(Number(root.dataset.left ?? 0) + 1);
      }}
    />
  ),
};

/** The second step: the wolf tooth picked, the heroes stacked over the menu */
export const GiveACharmGiving: Story = {
  name: 'Give a charm, giving',
  tags: ['no-vrt-1x'],
  render: () => <GiveACharmExample giving="tooth" />,
};
